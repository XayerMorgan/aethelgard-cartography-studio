"""
2x2 Quadrant Sprite Sheet Extractor & Alpha Cleaner for Aethelgard Cartography Studio.
Slices each 2x2 Nano-Banana sheet into 4 high-res (320px retina) transparent PNGs,
flood-filling exterior white backgrounds from quadrant borders with 1px de-fringing.
"""
from collections import deque
from pathlib import Path
import json
import sys
from PIL import Image

OUT_DIR = Path(__file__).resolve().parent.parent / "assets" / "sprites"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def clean_quadrant(img: Image.Image, max_dim: int = 320) -> Image.Image:
    img = img.convert("RGBA")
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
        return r > 230 and g > 230 and b > 230 and (max(r, g, b) - min(r, g, b)) < 26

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

    # 1px edge de-fringe to eliminate any pale white halo on dark dungeon flagstones
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            idx = y * w + x
            if bg_mask[idx]:
                continue
            if bg_mask[idx - 1] or bg_mask[idx + 1] or bg_mask[idx - w] or bg_mask[idx + w]:
                r, g, b, a = px[x, y]
                lum = (r + g + b) / 3.0
                if lum > 198:
                    new_a = int(max(0, min(255, (244 - lum) * 5.2)))
                    px[x, y] = (r, g, b, new_a)

    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)
    img.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
    return img


def extract_sheet(src_path: Path, names: list[str], max_dim: int = 320):
    img = Image.open(src_path).convert("RGBA")
    w, h = img.size
    mx, my = w // 2, h // 2
    quads = [
        img.crop((0, 0, mx, my)),
        img.crop((mx, 0, w, my)),
        img.crop((0, my, mx, h)),
        img.crop((mx, my, w, h)),
    ]
    for q_img, name in zip(quads, names):
        cleaned = clean_quadrant(q_img, max_dim=max_dim)
        dst = OUT_DIR / f"{name}.png"
        cleaned.save(dst, "PNG", optimize=True)
        print(f"OK {name}.png -> {cleaned.size} ({dst.stat().st_size} bytes)")


if __name__ == "__main__":
    manifest_path = Path(sys.argv[1])
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    for entry in manifest:
        extract_sheet(Path(entry["src"]), entry["names"], max_dim=entry.get("max_dim", 320))
