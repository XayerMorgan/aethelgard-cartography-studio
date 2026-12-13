"""
3x3 Grid Sprite Sheet Extractor & Alpha Cleaner for Aethelgard Cartography Studio.
Slices each 3x3 Nano-Banana sheet into 9 crisp transparent PNGs (300px retina),
flood-filling exterior white backgrounds from cell borders with 1px de-fringing.
"""
from collections import deque
from pathlib import Path
import json
import sys
from PIL import Image

OUT_DIR = Path(__file__).resolve().parent.parent / "assets" / "sprites"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def clean_cell(img: Image.Image, max_dim: int = 300) -> Image.Image:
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
        return r > 228 and g > 228 and b > 228 and (max(r, g, b) - min(r, g, b)) < 28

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

    # 1px edge de-fringe
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            idx = y * w + x
            if bg_mask[idx]:
                continue
            if bg_mask[idx - 1] or bg_mask[idx + 1] or bg_mask[idx - w] or bg_mask[idx + w]:
                r, g, b, a = px[x, y]
                lum = (r + g + b) / 3.0
                if lum > 196:
                    new_a = int(max(0, min(255, (242 - lum) * 5.2)))
                    px[x, y] = (r, g, b, new_a)

    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)
    img.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
    return img


def extract_sheet_3x3(src_path: Path, names: list[str], max_dim: int = 300):
    img = Image.open(src_path).convert("RGBA")
    w, h = img.size
    cw, ch = w / 3.0, h / 3.0
    cells = []
    for r in range(3):
        for c in range(3):
            x0, y0 = int(round(c * cw)), int(round(r * ch))
            x1, y1 = int(round((c + 1) * cw)), int(round((r + 1) * ch))
            cells.append(img.crop((x0, y0, x1, y1)))
    for cell_img, name in zip(cells, names):
        cleaned = clean_cell(cell_img, max_dim=max_dim)
        dst = OUT_DIR / f"{name}.png"
        cleaned.save(dst, "PNG", optimize=True)
        print(f"OK {name}.png -> {cleaned.size}")


if __name__ == "__main__":
    manifest_path = Path(sys.argv[1])
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    for entry in manifest:
        extract_sheet_3x3(Path(entry["src"]), entry["names"], max_dim=entry.get("max_dim", 300))
