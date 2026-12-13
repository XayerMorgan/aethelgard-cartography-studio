"""
Builds the unified standalone Windows Electron .exe for Aethelgard Cartography Studio.
Zero separate server executable, zero console window, zero external browser spawned:
Electron's single native process hosts both the embedded LM Studio proxy and the Chromium UI.
"""
from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def get_version() -> str:
    vf = ROOT / "js" / "version.js"
    m = re.search(r'APP_VERSION\s*=\s*"([^"]+)"', vf.read_text(encoding="utf-8"))
    if not m:
        raise RuntimeError("Could not find APP_VERSION in js/version.js")
    return m.group(1)


def sync_package_version(version: str):
    pkg_path = ROOT / "package.json"
    pkg = json.loads(pkg_path.read_text(encoding="utf-8"))
    if pkg.get("version") != version:
        pkg["version"] = version
        pkg_path.write_text(json.dumps(pkg, indent=2) + "\n", encoding="utf-8")


def npm_cmd(*args: str) -> list[str]:
    builtin = Path(r"C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js")
    if builtin.exists():
        return ["node", str(builtin), *args]
    return ["npm", *args]


def main():
    version = get_version()
    sync_package_version(version)
    print(f"Building unified Electron Windows .exe for v{version} ...")
    subprocess.run(npm_cmd("run", "dist:win"), check=True, cwd=str(ROOT))
    exe_file = ROOT / "dist" / f"Aethelgard_Cartography_Studio_v{version}.exe"
    size_mb = exe_file.stat().st_size / (1024 * 1024)
    print(f"SUCCESS: {exe_file} ({size_mb:.1f} MB)")


if __name__ == "__main__":
    main()
