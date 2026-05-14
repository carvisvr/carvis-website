"""
Convert BraTS20_Validation_001 segmentation mask → GLB with 3 meshes:
  - Label 1 (NCR/NET): blue
  - Label 2 (ED/Edema): orange
  - Label 4 (ET): red

Outputs:
  public/brain_mesh.glb  — three sub-meshes, one per label
"""

import sys, json, struct, zlib, io
import numpy as np
import nibabel as nib
from skimage import measure

MASK_PATH = r"C:\Users\User\OneDrive\Desktop\ai_asistan_workspace6 - app\output_brain\BraTS20_Validation_001.nii.gz"
OUT_GLB   = r"C:\Users\User\OneDrive\Desktop\websitesi\websitesi\public\brain_mesh.glb"

# ── Marching cubes per label ──────────────────────────────────────────────
img  = nib.load(MASK_PATH)
arr  = np.asarray(img.dataobj, dtype=np.uint8)
zoom = img.header.get_zooms()      # voxel spacing mm

LABELS = {
    1: {"name": "ncr",   "color": [0.227, 0.435, 0.659]},   # blue
    2: {"name": "edema", "color": [0.831, 0.510, 0.165]},   # orange
    4: {"name": "et",    "color": [0.910, 0.365, 0.290]},   # red
}

def smooth_mesh(verts, faces, iterations=2):
    """Simple Laplacian smoothing."""
    for _ in range(iterations):
        new_v = verts.copy()
        # build adjacency sum
        counts = np.zeros(len(verts))
        sums   = np.zeros_like(verts)
        for face in faces:
            for a, b in [(0,1),(1,2),(2,0)]:
                sums[face[a]] += verts[face[b]]
                sums[face[b]] += verts[face[a]]
                counts[face[a]] += 1
                counts[face[b]] += 1
        mask = counts > 0
        new_v[mask] = 0.5 * verts[mask] + 0.5 * (sums[mask] / counts[mask, None])
        verts = new_v
    return verts

all_meshes = []
for label, meta in LABELS.items():
    binary = (arr == label).astype(np.uint8)
    if binary.sum() < 100:
        continue
    # Marching cubes — use level=0.5 on binary volume
    verts, faces, normals, _ = measure.marching_cubes(
        binary, level=0.5, spacing=zoom, allow_degenerate=False
    )
    # Decimate: keep every Nth face to reduce size
    step = max(1, len(faces) // 6000)
    faces  = faces[::step]
    # Reindex vertices actually used
    used = np.unique(faces)
    remap = np.zeros(len(verts), dtype=np.int32)
    remap[used] = np.arange(len(used))
    verts  = verts[used]
    faces  = remap[faces]
    verts  = smooth_mesh(verts, faces, iterations=3)
    # Centre + normalise to unit sphere-ish
    centre = verts.mean(axis=0)
    verts -= centre
    scale  = np.abs(verts).max()
    verts /= scale
    normals_mc = np.zeros_like(verts)
    # Recompute normals after smoothing
    for f in faces:
        v0, v1, v2 = verts[f[0]], verts[f[1]], verts[f[2]]
        n = np.cross(v1-v0, v2-v0)
        normals_mc[f[0]] += n; normals_mc[f[1]] += n; normals_mc[f[2]] += n
    lengths = np.linalg.norm(normals_mc, axis=1, keepdims=True)
    lengths[lengths == 0] = 1
    normals_mc /= lengths
    all_meshes.append({
        "name": meta["name"],
        "color": meta["color"],
        "verts": verts.astype(np.float32),
        "faces": faces.astype(np.uint32),
        "normals": normals_mc.astype(np.float32),
    })
    print(f"  {meta['name']}: {len(verts)} verts, {len(faces)} faces")

# ── Build GLB (binary glTF 2.0) ──────────────────────────────────────────
# We build a minimal valid glTF JSON + binary buffer

bin_chunks = []     # list of bytes
accessors  = []
buffer_views = []
meshes_json  = []
nodes_json   = []

def add_buffer_view(data: bytes, target: int) -> int:
    offset = sum(len(c) for c in bin_chunks)
    # pad to 4-byte boundary
    pad = (4 - len(data) % 4) % 4
    bin_chunks.append(data + b'\x00' * pad)
    idx = len(buffer_views)
    buffer_views.append({"buffer": 0, "byteOffset": offset, "byteLength": len(data), "target": target})
    return idx

def add_accessor(bv_idx, count, ctype, comp_type, min_v=None, max_v=None) -> int:
    acc = {"bufferView": bv_idx, "componentType": comp_type, "count": count, "type": ctype}
    if min_v is not None: acc["min"] = min_v
    if max_v is not None: acc["max"] = max_v
    accessors.append(acc)
    return len(accessors) - 1

ARRAY_BUFFER       = 34962
ELEMENT_ARRAY_BUFFER = 34963
FLOAT              = 5126
UNSIGNED_INT       = 5125

for mesh in all_meshes:
    verts   = mesh["verts"]    # (N,3) float32
    norms   = mesh["normals"]  # (N,3) float32
    faces   = mesh["faces"]    # (F,3) uint32

    # Position BV + accessor
    bv_pos  = add_buffer_view(verts.tobytes(), ARRAY_BUFFER)
    ac_pos  = add_accessor(bv_pos, len(verts), "VEC3", FLOAT,
                           verts.min(axis=0).tolist(), verts.max(axis=0).tolist())
    # Normal BV + accessor
    bv_norm = add_buffer_view(norms.tobytes(), ARRAY_BUFFER)
    ac_norm = add_accessor(bv_norm, len(norms), "VEC3", FLOAT)
    # Index BV + accessor
    bv_idx  = add_buffer_view(faces.tobytes(), ELEMENT_ARRAY_BUFFER)
    ac_idx  = add_accessor(bv_idx, int(faces.size), "SCALAR", UNSIGNED_INT,
                           [int(faces.min())], [int(faces.max())])

    r, g, b = mesh["color"]
    mat_idx = len(meshes_json)   # same index as mesh for simplicity

    meshes_json.append({
        "name": mesh["name"],
        "primitives": [{
            "attributes": {"POSITION": ac_pos, "NORMAL": ac_norm},
            "indices": ac_idx,
            "material": mat_idx,
        }]
    })
    nodes_json.append({"mesh": mat_idx, "name": mesh["name"]})

materials_json = [
    {
        "name": m["name"],
        "pbrMetallicRoughness": {
            "baseColorFactor": [*m["color"], 1.0],
            "metallicFactor":  0.05,
            "roughnessFactor": 0.55,
        },
        "doubleSided": True,
    }
    for m in all_meshes
]

bin_data = b"".join(bin_chunks)

gltf = {
    "asset": {"version": "2.0", "generator": "CARVIS-export"},
    "scene": 0,
    "scenes": [{"name": "Scene", "nodes": list(range(len(nodes_json)))}],
    "nodes": nodes_json,
    "meshes": meshes_json,
    "materials": materials_json,
    "accessors": accessors,
    "bufferViews": buffer_views,
    "buffers": [{"byteLength": len(bin_data)}],
}

json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
# Pad JSON to 4-byte boundary
json_pad  = (4 - len(json_bytes) % 4) % 4
json_bytes += b" " * json_pad

# GLB format: header + JSON chunk + BIN chunk
def chunk(chunk_type: bytes, data: bytes) -> bytes:
    return struct.pack("<II", len(data), struct.unpack("<I", chunk_type)[0]) + data

header    = struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(json_bytes) + 8 + len(bin_data))
json_chunk = chunk(b"JSON", json_bytes)
bin_chunk  = chunk(b"BIN\x00", bin_data)

with open(OUT_GLB, "wb") as f:
    f.write(header + json_chunk + bin_chunk)

size_kb = len(header + json_chunk + bin_chunk) // 1024
print(f"\nWrote {OUT_GLB}  ({size_kb} KB)")
