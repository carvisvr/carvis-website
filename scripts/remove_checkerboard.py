"""
Remove a checkerboard (transparency-preview) background from an image and write
a real RGBA PNG.

Algorithm:
  1. Load the source image.
  2. Run a 4-connected flood fill from every border pixel. Mark a pixel as
     "background" iff it is desaturated (R≈G≈B) AND its luminance falls in the
     light-gray (~190-225) or near-white (~240-255) bands typical of the
     checkerboard preview.
  3. Set alpha=0 on flagged pixels; keep the rest opaque.
  4. Save as PNG.

This preserves white/desaturated pixels that are interior to the headset
because the fill only reaches them through a connected path of background-
matching pixels.
"""

import sys
from collections import deque
from pathlib import Path

from PIL import Image


SRC = Path(r"C:\Users\sezer\OneDrive\Desktop\Meta-Quest-3-PNG.png")
DST = Path(__file__).resolve().parent.parent / "public" / "quest3.png"
assert DST.parent.parent.joinpath("package.json").exists(), (
    f"DST does not look like the Next project root: {DST.parent.parent}"
)

# Luminance bands of the typical Photoshop/web transparency checkerboard.
LIGHT_GRAY_LO, LIGHT_GRAY_HI = 190, 225
WHITE_LO = 240
DESAT_TOL = 10  # max channel spread to consider a pixel "gray"


def is_bg(r: int, g: int, b: int) -> bool:
    spread = max(r, g, b) - min(r, g, b)
    if spread > DESAT_TOL:
        return False
    lum = (r + g + b) // 3
    return (LIGHT_GRAY_LO <= lum <= LIGHT_GRAY_HI) or (lum >= WHITE_LO)


def main() -> int:
    img = Image.open(SRC).convert("RGBA")
    w, h = img.size
    px = img.load()

    visited = bytearray(w * h)
    queue: deque[tuple[int, int]] = deque()

    # Seed: every border pixel that already looks like background.
    for x in range(w):
        for y in (0, h - 1):
            r, g, b, _ = px[x, y]
            if is_bg(r, g, b):
                visited[y * w + x] = 1
                queue.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if visited[y * w + x]:
                continue
            r, g, b, _ = px[x, y]
            if is_bg(r, g, b):
                visited[y * w + x] = 1
                queue.append((x, y))

    # 4-connected flood fill.
    while queue:
        x, y = queue.popleft()
        px[x, y] = (px[x, y][0], px[x, y][1], px[x, y][2], 0)
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[ny * w + nx]:
                r, g, b, _ = px[nx, ny]
                if is_bg(r, g, b):
                    visited[ny * w + nx] = 1
                    queue.append((nx, ny))

    DST.parent.mkdir(parents=True, exist_ok=True)
    img.save(DST, "PNG", optimize=True)
    cleared = sum(visited)
    print(f"Cleared {cleared}/{w*h} px ({cleared*100/(w*h):.1f}%) -> {DST}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
