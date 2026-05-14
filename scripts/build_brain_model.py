"""
build_brain_model.py
====================
Üretir: public/models/brain.glb

Harvard-Oxford kortikal + subkortikal atlasını alır, her etiketi ayrı bir mesh'e
dönüştürür ve isimlendirilmiş node'lar halinde tek bir .glb içine paketler.

Kullanım:
    python scripts/build_brain_model.py

Bağımlılıklar:
    pip install nibabel numpy scikit-image trimesh

Notlar:
    - FSL Harvard-Oxford atlas dosyalarını ($FSLDIR/data/atlases/HarvardOxford/)
      veya https://identifiers.org/neurovault.collection:262 üzerinden indirin.
    - Atlas etiket adlarının `regions.ts` içindeki `slug` değerleriyle eşleşmesi gerekir.
    - .glb içindeki node isimleri slug ile aynı olmalıdır (örn. "frontal-lobe").

Bu script CARVIS tanıtım sitesinin ek bir varlığıdır; production akışın parçası değildir.
"""

from __future__ import annotations
import os
import sys
from pathlib import Path
from typing import Iterable

try:
    import nibabel as nib
    import numpy as np
    from skimage import measure
    import trimesh
except ImportError:
    print(
        "Eksik bağımlılık. Lütfen şunu çalıştırın:\n"
        "    pip install nibabel numpy scikit-image trimesh",
        file=sys.stderr,
    )
    raise


# Atlas etiket numarasından slug'a eşleme (Harvard-Oxford kortikal + subkortikal birleşik).
# Bu sözlük örnektir; gerçek etiketlerle kontrol edilerek doldurulmalıdır.
LABEL_TO_SLUG = {
    # cortical (örn. değerler)
    1: "frontal-lobe",
    2: "parietal-lobe",
    3: "temporal-lobe",
    4: "occipital-lobe",
    5: "insular-cortex",
    # subcortical
    10: "thalamus",
    11: "basal-ganglia",
    12: "hippocampus",
    13: "amygdala",
    14: "brainstem",
    15: "cerebellum",
    16: "corpus-callosum",
}


def mask_to_mesh(mask: np.ndarray, affine: np.ndarray, step_size: int = 2) -> trimesh.Trimesh:
    verts, faces, normals, _ = measure.marching_cubes(mask.astype(np.uint8), level=0.5, step_size=step_size)
    # uygula affine
    verts_h = np.hstack([verts, np.ones((verts.shape[0], 1))])
    verts_w = (affine @ verts_h.T).T[:, :3]
    return trimesh.Trimesh(vertices=verts_w, faces=faces, vertex_normals=normals, process=True)


def iter_labels(atlas_volume: np.ndarray) -> Iterable[int]:
    labels = np.unique(atlas_volume)
    return [int(l) for l in labels if l != 0]


def build(atlas_path: Path, out_path: Path) -> None:
    img = nib.load(str(atlas_path))
    data = np.asanyarray(img.dataobj)
    affine = img.affine

    scene = trimesh.Scene()
    for label in iter_labels(data):
        slug = LABEL_TO_SLUG.get(label)
        if not slug:
            continue
        mask = (data == label)
        if not mask.any():
            continue
        mesh = mask_to_mesh(mask, affine)
        if mesh.is_empty:
            continue
        # smoothing + decimation (boyutu küçük tut)
        mesh = mesh.simplify_quadric_decimation(face_count=max(1500, len(mesh.faces) // 3))
        scene.add_geometry(mesh, node_name=slug, geom_name=slug)
        print(f"  + {slug}: {len(mesh.faces)} faces")

    out_path.parent.mkdir(parents=True, exist_ok=True)
    scene.export(out_path)  # .glb
    print(f"Yazıldı: {out_path}")


def main() -> None:
    atlas_env = os.environ.get(
        "HARVARD_OXFORD_ATLAS",
        # FSL varsayılan yolu — kuruluma göre değişir
        "/usr/share/fsl/data/atlases/HarvardOxford/HarvardOxford-cort-maxprob-thr25-2mm.nii.gz",
    )
    atlas_path = Path(atlas_env)
    if not atlas_path.exists():
        print(
            f"Atlas bulunamadı: {atlas_path}\n"
            "Lütfen HARVARD_OXFORD_ATLAS ortam değişkenini ayarlayın veya FSL'i yükleyin.",
            file=sys.stderr,
        )
        sys.exit(1)

    out = Path(__file__).resolve().parents[1] / "public" / "models" / "brain.glb"
    print(f"Atlas: {atlas_path}")
    print(f"Çıktı: {out}")
    build(atlas_path, out)


if __name__ == "__main__":
    main()
