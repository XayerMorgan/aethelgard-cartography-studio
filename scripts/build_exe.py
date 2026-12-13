"""
Builds the standalone Windows .exe for Aethelgard Cartography Studio using PyInstaller.
Reads APP_VERSION from js/version.js, builds a compass-rose .ico from assets/sprites/nb_compass_rose.png,
bundles all HTML/JS/CSS/sprites/audio into dist/Aethelgard_Cartography_Studio_v<VERSION>.exe,
and runs a built-in --smoke-test against the compiled executable.
"""
from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent


def get_version() -> str:
    vf = ROOT / "js" / "version.js"
    m = re.search(r'APP_VERSION\s*=\s*"([^"]+)"', vf.read_text(encoding="utf-8"))
    if not m:
        raise RuntimeError("Could not find APP_VERSION in js/version.js")
    return m.group(1)


def ensure_icon() -> Path:
    ico_path = ROOT / "assets" / "aethelgard_icon.ico"
    src_png = ROOT / "assets" / "sprites" / "nb_compass_rose.png"
    if src_png.exists():
        img = Image.open(src_png).convert("RGBA")
        # Pad to square so Windows taskbar icon is centered
        side = max(img.size)
        sq = Image.new("RGBA", (side, side), (0, 0, 0, 0))
        sq.paste(img, ((side - img.width) // 2, (side - img.height) // 2))
        sq.save(ico_path, format="ICO", sizes=[(256, 256), (128, 128), (64, 64), (48, 48), (32, 32), (16, 16)])
        print(f"Built Windows icon: {ico_path}")
    return ico_path


def main():
    version = get_version()
    exe_name = f"Aethelgard_Cartography_Studio_v{version}"
    ico_path = ensure_icon()

    cmd = [
        sys.executable, "-m", "PyInstaller",
        "--noconfirm",
        "--clean",
        "--onefile",
        "--name", exe_name,
        "--distpath", str(ROOT / "dist"),
        "--workpath", str(ROOT / "build"),
        "--specpath", str(ROOT / "build"),
        "--add-data", f"{ROOT / 'index.html'};.",
        "--add-data", f"{ROOT / 'styles.css'};.",
        "--add-data", f"{ROOT / 'help.html'};.",
        "--add-data", f"{ROOT / 'js'};js",
        "--add-data", f"{ROOT / 'assets'};assets",
        "--add-data", f"{ROOT / 'audio'};audio",
    ]
    if ico_path.exists():
        cmd += ["--icon", str(ico_path)]
    cmd.append(str(ROOT / "launcher.py"))

    print(f"Compiling {exe_name}.exe ...")
    subprocess.run(cmd, check=True, cwd=str(ROOT))

    exe_file = ROOT / "dist" / f"{exe_name}.exe"
    size_mb = exe_file.stat().st_size / (1024 * 1024)
    print(f"SUCCESS: {exe_file} ({size_mb:.1f} MB)")

    print("Running compiled .exe smoke test ...")
    subprocess.run([str(exe_file), "--smoke-test"], check=True)


if __name__ == "__main__":
    main()
