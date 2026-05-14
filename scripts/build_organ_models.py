"""
build_organ_models.py
=====================
Ana CARVIS projesinden tibbi segmentasyon verisini web tarayicisinda
gosterilebilen .glb modellerine cevirir.

Cikti:
    public/models/brain.glb   Harvard-Oxford atlas, 10 anatomik bolge ile node'lara ayrilmis
    public/models/liver.glb   Karaciger segmentasyon kabugu
    public/models/lung.glb    Akciger segmentasyon kabugu

Calistirma (PowerShell):
    & "C:\\Users\\ABC-5070\\Desktop\\sonai_asistan_workspace6 - app\\.venv\\Scripts\\python.exe" `
      "C:\\Users\\ABC-5070\\Desktop\\websitesi\\scripts\\build_organ_models.py"

Notlar:
    - Brain icin: Harvard-Oxford kortikal + subkortikal atlas (CC-BY-uyumlu).
    - Liver/lung: ana projedeki nnUNet inference ciktilarindan kabuk.
    - Tum mesh'ler [-1, 1] kupune normalize edilir; site tarafinda ek transform yok.
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Dict, List

import numpy as np
import nibabel as nib
from skimage import measure
from scipy import ndimage
import trimesh


SRC = Path(r"C:\Users\ABC-5070\Desktop\sonai_asistan_workspace6 - app")
OUT = Path(__file__).resolve().parents[1] / "public" / "models"
OUT.mkdir(parents=True, exist_ok=True)


# ---------- Atlas dosyalari ----------
HO_BASE = SRC / r".claude\worktrees\dreamy-agnesi-9bfe2e\ai_assistant\assets\atlases\fsl\data\atlases\HarvardOxford"
HO_CORT = HO_BASE / "HarvardOxford-cort-maxprob-thr25-2mm.nii.gz"
HO_SUB = HO_BASE / "HarvardOxford-sub-maxprob-thr25-2mm.nii.gz"

# Slug -> (kortikal etiket indeksleri, subkortikal etiket indeksleri)
# HO etiket index'leri 1-tabanli (volume verisi); XML index'leri 0-tabanli.
# Yani XML "index=0" volume'de "1" olarak gorulur.
BRAIN_MAP: Dict[str, Dict[str, List[int]]] = {
    "frontal-lobe": {
        # Frontal pole, Sup/Mid/Inf Frontal Gyrus, Precentral, Frontal medial, JLC, Subcallosal, Paracingulate,
        # Cingulate ant, Frontal orbital, Frontal operculum
        "cort": [1, 3, 4, 5, 6, 7, 25, 26, 27, 28, 29, 33, 41],
        "sub": [],
    },
    "parietal-lobe": {
        # Postcentral, Sup parietal lobule, Supramarginal ant/post, Angular, Precuneous, Cingulate post,
        # Parietal operculum, Postcentral cont.
        "cort": [17, 18, 19, 20, 21, 30, 31, 43],
        "sub": [],
    },
    "temporal-lobe": {
        # Temporal pole, Sup/Mid/Inf Temporal Gyrus (all subdivisions), Parahippocampal ant/post,
        # Temporal Fusiform ant/post, Temporal Occipital Fusiform, Planum Polare, Planum Temporale
        "cort": [8, 9, 10, 11, 12, 13, 14, 15, 16, 34, 35, 37, 38, 39, 44, 45],
        "sub": [],
    },
    "occipital-lobe": {
        # Lateral Occipital Cortex sup/inf, Intracalcarine, Cuneal, Lingual, Occipital Fusiform,
        # Occipital Pole, Supracalcarine
        "cort": [22, 23, 24, 32, 36, 40, 47, 48],
        "sub": [],
    },
    "insular-cortex": {
        "cort": [2],  # XML index=1 → volume value=2
        "sub": [],
    },
    "thalamus": {"cort": [], "sub": [4, 15]},        # Left + Right Thalamus
    "basal-ganglia": {"cort": [], "sub": [5, 6, 7, 16, 17, 18]},  # Caudate + Putamen + Pallidum (L+R)
    "hippocampus": {"cort": [], "sub": [9, 19]},
    "amygdala": {"cort": [], "sub": [10, 20]},
    "brainstem": {"cort": [], "sub": [8]},
}

# ---------- Liver / Lung kaynaklari (binary kabuk) ----------
LIVER_NII = SRC / r"outputs\segmentations\liver\liver_160\liver_160.nii.gz"
LUNG_CT = SRC / r"lung_data\lung_001\lung_001_0000.nii.gz"  # ham CT (HU)


# ---------- Mesh yardimcilari ----------
def _to_unit_cube(verts: np.ndarray) -> np.ndarray:
    """Mesh'i [-1, 1] kupune yerlestir (oran korunarak)."""
    mn = verts.min(axis=0)
    mx = verts.max(axis=0)
    center = (mn + mx) / 2.0
    scale = (mx - mn).max()
    if scale <= 0:
        return verts
    return (verts - center) / (scale / 2.0)


def _mask_to_mesh(mask: np.ndarray, affine: np.ndarray, smooth_sigma: float = 1.0,
                  step: int = 1, decimate_face_target: int = 6000) -> trimesh.Trimesh | None:
    """Binary mask -> Trimesh."""
    if not mask.any():
        return None
    # Gaussian smoothing icin float'a cevir
    vol = mask.astype(np.float32)
    if smooth_sigma > 0:
        vol = ndimage.gaussian_filter(vol, sigma=smooth_sigma)

    try:
        verts, faces, normals, _ = measure.marching_cubes(vol, level=0.5, step_size=step)
    except (ValueError, RuntimeError):
        return None

    # Voxel uzayindan dunya uzayina
    verts_h = np.hstack([verts, np.ones((verts.shape[0], 1))])
    verts_w = (affine @ verts_h.T).T[:, :3]

    mesh = trimesh.Trimesh(vertices=verts_w, faces=faces, vertex_normals=normals, process=True)
    if mesh.is_empty:
        return None

    # En buyuk baglantili bileseni al (kucuk parcalari at)
    components = mesh.split(only_watertight=False)
    if len(components) > 1:
        components = sorted(components, key=lambda c: len(c.faces), reverse=True)
        # Kucuk parcalari (top en buyukten %5'inden kucuk olanlar) at
        biggest = len(components[0].faces)
        keep = [c for c in components if len(c.faces) >= max(50, biggest * 0.05)]
        mesh = trimesh.util.concatenate(keep) if keep else components[0]

    # Decimation (target face count)
    if len(mesh.faces) > decimate_face_target:
        ratio = decimate_face_target / len(mesh.faces)
        try:
            import fast_simplification
            new_verts, new_faces = fast_simplification.simplify(
                mesh.vertices.astype(np.float32),
                mesh.faces.astype(np.int32),
                target_reduction=1.0 - ratio,
            )
            mesh = trimesh.Trimesh(vertices=new_verts, faces=new_faces, process=True)
        except Exception as e:
            try:
                mesh = mesh.simplify_quadric_decimation(face_count=decimate_face_target)
            except Exception:
                print(f"    (decimation atlandi: {e})")

    return mesh


# ---------- BRAIN ----------
def build_brain() -> None:
    print(f"\n[brain] Kaynaklar:\n  cort: {HO_CORT}\n  sub:  {HO_SUB}")
    if not HO_CORT.exists() or not HO_SUB.exists():
        print("  HATA: atlas dosyalari bulunamadi.", file=sys.stderr)
        return

    cort_img = nib.load(str(HO_CORT))
    sub_img = nib.load(str(HO_SUB))
    cort_data = np.asanyarray(cort_img.dataobj)
    sub_data = np.asanyarray(sub_img.dataobj)

    # Tum bolge mesh'lerini ortak kupte tutmak icin once tum bolgelerin birlesik bbox'ini bul
    # (tum atlasin bbox'i = tum beyin bbox'i)
    combined_mask = (cort_data > 0) | (sub_data > 0)
    if not combined_mask.any():
        print("  HATA: bos atlas.", file=sys.stderr)
        return
    coords = np.argwhere(combined_mask)
    bbox_min = coords.min(axis=0)
    bbox_max = coords.max(axis=0)
    bbox_center = (bbox_min + bbox_max) / 2.0
    bbox_scale = float((bbox_max - bbox_min).max())

    affine = cort_img.affine  # cort ve sub ayni grid (2mm MNI)

    scene = trimesh.Scene()

    for slug, lab in BRAIN_MAP.items():
        mask = np.zeros_like(cort_data, dtype=bool)
        for v in lab["cort"]:
            mask |= cort_data == v
        for v in lab["sub"]:
            mask |= sub_data == v
        if not mask.any():
            print(f"  - {slug}: etiketler bulunamadi, atlanidi")
            continue

        mesh = _mask_to_mesh(mask, affine, smooth_sigma=1.0, step=1, decimate_face_target=2500)
        if mesh is None or mesh.is_empty:
            print(f"  - {slug}: mesh uretilemedi")
            continue

        # Tum beyin bbox merkezine gore normalize et (her bolge kendi orijinine degil)
        # Once dunya koord -> volume koord cevirmemiz gerekiyor cunku bbox_center voxel
        # uzayinda; mesh ise affine ile dunya uzayinda. Kolay yol: tum birlesik
        # mesh'i hesaplayip onun min/max'ini ortak normalizer olarak kullanmak.
        # Bunun yerine: butun mesh'leri scene'e ekleyip son adimda hepsini birlikte
        # normalize edelim.
        scene.add_geometry(mesh, node_name=slug, geom_name=slug)
        print(f"  + {slug}: {len(mesh.faces)} faces")

    if len(scene.geometry) == 0:
        print("  HATA: hicbir mesh uretilmedi.", file=sys.stderr)
        return

    # Tum sahnenin bbox'ina gore normalize et
    all_v = np.vstack([g.vertices for g in scene.geometry.values()])
    mn = all_v.min(axis=0)
    mx = all_v.max(axis=0)
    center = (mn + mx) / 2.0
    scale = float((mx - mn).max())
    if scale > 0:
        for geom in scene.geometry.values():
            geom.apply_translation(-center)
            geom.apply_scale(2.0 / scale)
            # MNI uzayindan three.js uzayina dondur (Y-up + LR)
            # MNI default: X=R-L, Y=P-A, Z=I-S
            # three.js: X right, Y up, Z out
            # Swap: three_X = -mni_X (LR), three_Y = mni_Z (IS = up), three_Z = mni_Y (AP)
            R = np.array([
                [-1, 0, 0, 0],
                [ 0, 0, 1, 0],
                [ 0, 1, 0, 0],
                [ 0, 0, 0, 1],
            ], dtype=np.float64)
            geom.apply_transform(R)

    out = OUT / "brain.glb"
    scene.export(out)
    print(f"  Yazildi: {out} ({out.stat().st_size / 1024:.1f} KB)")


# ---------- LIVER ----------
def build_liver() -> None:
    print(f"\n[liver] Kaynak: {LIVER_NII}")
    if not LIVER_NII.exists():
        print("  HATA: kaynak yok.", file=sys.stderr)
        return
    img = nib.load(str(LIVER_NII))
    data = np.asanyarray(img.dataobj)
    # nnUNet liver output: 1=liver, 2=tumor (genelde). Hepsini al -> kabuk
    organ_mask = data > 0
    mesh = _mask_to_mesh(organ_mask, img.affine, smooth_sigma=1.5, step=2, decimate_face_target=8000)
    if mesh is None:
        print("  HATA: mesh uretilemedi.", file=sys.stderr)
        return
    # Normalize + rotate to three.js orientation
    mesh.apply_translation(-mesh.bounding_box.centroid)
    mesh.apply_scale(2.0 / mesh.bounding_box.extents.max())
    # CT default orientation: X=R-L, Y=A-P, Z=I-S
    R = np.array([
        [-1, 0, 0, 0],
        [ 0, 0, 1, 0],
        [ 0, 1, 0, 0],
        [ 0, 0, 0, 1],
    ], dtype=np.float64)
    mesh.apply_transform(R)
    scene = trimesh.Scene()
    scene.add_geometry(mesh, node_name="liver-shell", geom_name="liver-shell")
    out = OUT / "liver.glb"
    scene.export(out)
    print(f"  + liver-shell: {len(mesh.faces)} faces")
    print(f"  Yazildi: {out} ({out.stat().st_size / 1024:.1f} KB)")


# ---------- LUNG ----------
def build_lung() -> None:
    """Akciger icin: ham CT'den HU windowing ile akciger parankim maskesini cikartip kabuk uret."""
    print(f"\n[lung] Kaynak (CT): {LUNG_CT}")
    if not LUNG_CT.exists():
        print("  HATA: kaynak yok.", file=sys.stderr)
        return
    img = nib.load(str(LUNG_CT))
    data = np.asanyarray(img.dataobj).astype(np.float32)
    # Air-filled lung is roughly -1000..-300 HU; soft tissue > -200 HU.
    # CT volumetric data may need rescale slope/intercept; nib.load handles header but dataobj
    # returns raw values — RescaleSlope/Intercept in nii.gz is typically already applied.
    lung_mask = (data < -300) & (data > -1100)
    # Sadece ic boslugu degil parankimi istiyoruz; binary opening ile temizleyelim
    lung_mask = ndimage.binary_opening(lung_mask, iterations=2)
    # En buyuk iki bagli bileseni (sag + sol akciger) tut
    labeled, n = ndimage.label(lung_mask)
    if n == 0:
        print("  HATA: akciger maskesi cikartilamadi.", file=sys.stderr)
        return
    sizes = ndimage.sum(lung_mask, labeled, range(1, n + 1))
    # En buyuk 2 bilesen (sol + sag) — havayolu/trachea daha kucuk
    top2 = np.argsort(sizes)[-2:] + 1
    final = np.isin(labeled, top2)
    mesh = _mask_to_mesh(final, img.affine, smooth_sigma=1.2, step=2, decimate_face_target=10000)
    if mesh is None:
        print("  HATA: mesh uretilemedi.", file=sys.stderr)
        return
    mesh.apply_translation(-mesh.bounding_box.centroid)
    mesh.apply_scale(2.0 / mesh.bounding_box.extents.max())
    R = np.array([
        [-1, 0, 0, 0],
        [ 0, 0, 1, 0],
        [ 0, 1, 0, 0],
        [ 0, 0, 0, 1],
    ], dtype=np.float64)
    mesh.apply_transform(R)
    scene = trimesh.Scene()
    scene.add_geometry(mesh, node_name="lung-shell", geom_name="lung-shell")
    out = OUT / "lung.glb"
    scene.export(out)
    print(f"  + lung-shell: {len(mesh.faces)} faces")
    print(f"  Yazildi: {out} ({out.stat().st_size / 1024:.1f} KB)")


def main() -> None:
    print(f"Cikti klasoru: {OUT}")
    build_brain()
    build_liver()
    build_lung()
    print("\nTamam.")


if __name__ == "__main__":
    main()
