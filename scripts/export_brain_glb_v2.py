"""
export_brain_glb_v2.py
─────────────────────
Exports the EXACT same brain shell + tumour meshes that the CARVIS app renders,
using the same _build_brain_binary logic from routes_viewer.py.

Outputs: public/brain_mesh.glb
Meshes:
  "brain"  – real patient brain shell (from T1ce MRI)
  "ncr"    – necrotic core      (label 1)
  "ed"     – peritumoral edema  (label 2)
  "et"     – enhancing tumour   (label 4)
"""

import sys, json, struct, zlib, io
import numpy as np
import nibabel as nib
from skimage.measure import marching_cubes
from scipy import ndimage as ndi

T1CE_PATH = r"C:\Users\User\OneDrive\Desktop\ai_asistan_workspace6 - app\brain_data\BraTS20_Validation_001\BraTS20_Validation_001_t1ce.nii"
MASK_PATH = r"C:\Users\User\OneDrive\Desktop\ai_asistan_workspace6 - app\output_brain\BraTS20_Validation_001.nii.gz"
OUT_GLB   = r"C:\Users\User\OneDrive\Desktop\websitesi\websitesi\public\brain_mesh.glb"

# ── Load volumes ──────────────────────────────────────────────────────────────
print("Loading T1ce …")
t1ce_img = nib.load(T1CE_PATH)
t1ce_vol = t1ce_img.get_fdata(dtype=np.float32)
zoom      = t1ce_img.header.get_zooms()
print(f"  T1ce shape: {t1ce_vol.shape}, voxel size: {zoom}")

print("Loading segmentation mask …")
mask_img = nib.load(MASK_PATH)
mask_vol = np.asarray(mask_img.dataobj, dtype=np.int32)
print(f"  Mask shape: {mask_vol.shape}")

# ── Build brain shell binary (same as app's _build_brain_binary) ──────────────
def build_brain_binary(vol: np.ndarray) -> np.ndarray:
    vol = np.asarray(vol, dtype=np.float32)
    positive = vol[vol > 0]
    if positive.size == 0:
        return np.zeros_like(vol, dtype=np.float32)

    # Mild smoothing suppresses speckle → more realistic shell
    blurred = ndi.gaussian_filter(vol, sigma=1.15)
    thr = max(float(np.percentile(blurred[blurred > 0], 12)) * 0.42, 1e-3)
    binary = blurred > thr

    # Keep only the dominant brain component
    labeled, n = ndi.label(binary)
    if n > 1:
        counts = np.bincount(labeled.ravel())
        counts[0] = 0
        binary = labeled == int(counts.argmax())

    # Fill holes + close/open for smooth surface
    binary = ndi.binary_fill_holes(binary)
    binary = ndi.binary_closing(binary, structure=np.ones((3, 3, 3), dtype=bool), iterations=1)
    binary = ndi.binary_opening(binary, structure=np.ones((2, 2, 2), dtype=bool), iterations=1)
    return binary.astype(np.float32)

print("Building brain shell binary …")
brain_binary = build_brain_binary(t1ce_vol)
print(f"  Brain voxels: {brain_binary.sum():.0f}")

# ── Marching cubes helper ─────────────────────────────────────────────────────
def run_mc(binary: np.ndarray, step: int, max_faces: int = 8000):
    """Run marching cubes, decimate, reindex, smooth, normalise."""
    if binary.sum() < 100:
        return None
    verts, faces, normals, _ = marching_cubes(
        binary, level=0.5, spacing=zoom,
        step_size=step, allow_degenerate=False
    )
    # Decimate to max_faces
    s = max(1, len(faces) // max_faces)
    faces = faces[::s]
    # Reindex
    used = np.unique(faces)
    remap = np.zeros(len(verts), dtype=np.int32)
    remap[used] = np.arange(len(used))
    verts = verts[used]
    faces = remap[faces]
    # Laplacian smoothing
    for _ in range(2):
        new_v = verts.copy()
        counts = np.zeros(len(verts))
        sums   = np.zeros_like(verts)
        for i0, i1 in [(0,1),(1,2),(2,0)]:
            sums[faces[:,i0]] += verts[faces[:,i1]]
            sums[faces[:,i1]] += verts[faces[:,i0]]
            counts[faces[:,i0]] += 1
            counts[faces[:,i1]] += 1
        mask2 = counts > 0
        new_v[mask2] = 0.5 * verts[mask2] + 0.5 * (sums[mask2] / counts[mask2, None])
        verts = new_v
    # Recompute normals
    normals2 = np.zeros_like(verts)
    v0 = verts[faces[:,0]]; v1 = verts[faces[:,1]]; v2 = verts[faces[:,2]]
    n  = np.cross(v1 - v0, v2 - v0)
    np.add.at(normals2, faces[:,0], n)
    np.add.at(normals2, faces[:,1], n)
    np.add.at(normals2, faces[:,2], n)
    lengths = np.linalg.norm(normals2, axis=1, keepdims=True)
    lengths[lengths == 0] = 1
    normals2 /= lengths
    return verts.astype(np.float32), faces.astype(np.uint32), normals2.astype(np.float32)

# ── Build meshes ──────────────────────────────────────────────────────────────
MESH_DEFS = [
    # name,   binary,                           step, max_faces, color (RGB 0-1)
    ("brain", brain_binary,                     2,    12000,     [0.749, 0.627, 0.690]),  # pinkish-gray cortex
    ("ncr",   (mask_vol == 1).astype(np.float32), 1,  3000,     [0.753, 0.224, 0.169]),  # deep red
    ("ed",    (mask_vol == 2).astype(np.float32), 1,  6000,     [0.102, 0.561, 0.627]),  # teal
    ("et",    (mask_vol == 4).astype(np.float32), 1,  7000,     [0.910, 0.627, 0.000]),  # amber-gold
]

all_meshes = []
# We need a shared coordinate frame — compute from brain shell
brain_result = run_mc(brain_binary, step=2, max_faces=12000)
if brain_result is None:
    print("ERROR: Could not build brain shell!"); sys.exit(1)

b_verts, b_faces, b_normals = brain_result
centre = b_verts.mean(axis=0)
scale  = np.abs(b_verts - centre).max()

def normalise(v):
    return (v - centre) / scale

b_verts = normalise(b_verts)
print(f"  brain:  {len(b_verts)} verts, {len(b_faces)} faces")
all_meshes.append({"name":"brain", "color":[0.749,0.627,0.690], "verts":b_verts, "faces":b_faces, "normals":b_normals})

for name, binary, step, max_f, color in MESH_DEFS[1:]:
    result = run_mc(binary, step, max_f)
    if result is None:
        print(f"  {name}: SKIPPED (no voxels)")
        continue
    v, f, n = result
    v = normalise(v)
    print(f"  {name}: {len(v)} verts, {len(f)} faces")
    all_meshes.append({"name":name, "color":color, "verts":v, "faces":f, "normals":n})

# ── Build GLB ─────────────────────────────────────────────────────────────────
bin_chunks  = []
accessors   = []
buffer_views= []
meshes_json = []
nodes_json  = []

ARRAY_BUFFER        = 34962
ELEMENT_ARRAY_BUFFER= 34963
FLOAT               = 5126
UNSIGNED_INT        = 5125

def add_bv(data: bytes, target: int) -> int:
    offset = sum(len(c) for c in bin_chunks)
    pad = (4 - len(data) % 4) % 4
    bin_chunks.append(data + b'\x00' * pad)
    idx = len(buffer_views)
    buffer_views.append({"buffer":0,"byteOffset":offset,"byteLength":len(data),"target":target})
    return idx

def add_acc(bv, count, ctype, comp, mn=None, mx=None) -> int:
    a = {"bufferView":bv,"componentType":comp,"count":count,"type":ctype}
    if mn is not None: a["min"] = mn
    if mx is not None: a["max"] = mx
    accessors.append(a)
    return len(accessors)-1

for i, mesh in enumerate(all_meshes):
    v, f, n = mesh["verts"], mesh["faces"], mesh["normals"]
    bv_p = add_bv(v.tobytes(), ARRAY_BUFFER)
    ac_p = add_acc(bv_p, len(v), "VEC3", FLOAT, v.min(axis=0).tolist(), v.max(axis=0).tolist())
    bv_n = add_bv(n.tobytes(), ARRAY_BUFFER)
    ac_n = add_acc(bv_n, len(n), "VEC3", FLOAT)
    bv_i = add_bv(f.tobytes(), ELEMENT_ARRAY_BUFFER)
    ac_i = add_acc(bv_i, int(f.size), "SCALAR", UNSIGNED_INT, [int(f.min())], [int(f.max())])
    meshes_json.append({"name":mesh["name"],"primitives":[{"attributes":{"POSITION":ac_p,"NORMAL":ac_n},"indices":ac_i,"material":i}]})
    nodes_json.append({"mesh":i,"name":mesh["name"]})

materials_json = [
    {"name":m["name"],"pbrMetallicRoughness":{"baseColorFactor":[*m["color"],1.0],"metallicFactor":0.0,"roughnessFactor":0.65},"doubleSided":True}
    for m in all_meshes
]

bin_data   = b"".join(bin_chunks)
json_bytes = json.dumps({"asset":{"version":"2.0","generator":"CARVIS-v2"},"scene":0,
    "scenes":[{"name":"Scene","nodes":list(range(len(nodes_json)))}],
    "nodes":nodes_json,"meshes":meshes_json,"materials":materials_json,
    "accessors":accessors,"bufferViews":buffer_views,
    "buffers":[{"byteLength":len(bin_data)}]
}, separators=(",",":")).encode()
json_pad  = (4 - len(json_bytes)%4)%4
json_bytes += b" "*json_pad

def chunk(t, d): return struct.pack("<II",len(d),struct.unpack("<I",t)[0])+d
header = struct.pack("<III", 0x46546C67, 2, 12+8+len(json_bytes)+8+len(bin_data))

with open(OUT_GLB,"wb") as f:
    f.write(header + chunk(b"JSON",json_bytes) + chunk(b"BIN\x00",bin_data))

kb = (12+8+len(json_bytes)+8+len(bin_data))//1024
print(f"\n✓ Wrote {OUT_GLB}  ({kb} KB)")
print(f"  Meshes: {[m['name'] for m in all_meshes]}")
