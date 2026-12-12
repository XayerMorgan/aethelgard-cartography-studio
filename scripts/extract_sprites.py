"""
Batch alpha-transparent PNG sprite extractor for Aethelgard Cartography Studio.
Flood-fills exterior near-white background from all 4 edges (preserving interior
snowcaps, sails, and highlights), applies 1px edge de-fringing, tight-crops, and
saves optimized PNGs into assets/sprites/.
"""
from collections import deque
from pathlib import Path
import sys
from PIL import Image

OUT_DIR = Path(__file__).resolve().parent.parent / "assets" / "sprites"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def extract_sprite(src_path: Path, dst_name: str, max_dim: int = 280):
    img = Image.open(src_path).convert("RGBA")
    img.thumbnail((512, 512), Image.Resampling.LANCZOS)
    w, h = img.size
    px = img.load()

    visited = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.append((x, 0))
        q.append((x, h - 1))
    for y in range(h):
        q.append((0, y))
        q.append((w - 1, y))

    def is_bg(r, g, b):
        return r > 234 and g > 234 and b > 234 and (max(r, g, b) - min(r, g, b)) < 24

    bg_mask = bytearray(w * h)
    while q:
        x, y = q.popleft()
        idx = y * w + x
        if visited[idx]:
            continue
        visited[idx] = 1
        r, g, b, a = px[x, y]
        if is_bg(r, g, b):
            bg_mask[idx] = 1
            px[x, y] = (r, g, b, 0)
            if x > 0 and not visited[idx - 1]: q.append((x - 1, y))
            if x < w - 1 and not visited[idx + 1]: q.append((x + 1, y))
            if y > 0 and not visited[idx - w]: q.append((x, y - 1))
            if y < h - 1 and not visited[idx + w]: q.append((x, y + 1))

    for y in range(1, h - 1):
        for x in range(1, w - 1):
            idx = y * w + x
            if bg_mask[idx]:
                continue
            if bg_mask[idx - 1] or bg_mask[idx + 1] or bg_mask[idx - w] or bg_mask[idx + w]:
                r, g, b, a = px[x, y]
                lum = (r + g + b) / 3.0
                if lum > 202:
                    new_a = int(max(0, min(255, (246 - lum) * 5.0)))
                    px[x, y] = (r, g, b, new_a)

    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)
    img.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
    dst_path = OUT_DIR / dst_name
    img.save(dst_path, "PNG", optimize=True)
    print(f"OK {dst_name}: {img.size}, {dst_path.stat().st_size} bytes")


if __name__ == "__main__":
    # Usage: python extract_sprites.py src1=dst1.png src2=dst2.png ...
    for arg in sys.argv[1:]:
        src, dst = arg.split("=", 1)
        extract_sprite(Path(src), dst)
