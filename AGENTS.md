# Agent & Build Conventions — Aethelgard Cartography Studio

- **Standalone Project Repo:** `D:\Vibe Code Repo\NWN2\fantasy-mapmaker` (`XayerMorgan/aethelgard-cartography-studio`, branch `main`).
- **Single Source of Truth for Version:** `package.json` (`version`) and `js/version.js` (`APP_VERSION`) (keep `README.md` and `help.html` in sync).
- **Build & Windows Installer:** Run `npm run dist:win`.
  - Cleans old EXEs and unpacked folders via `scripts/clean_exes.js`, compiles the Windows NSIS Setup Installer via `electron-builder --win nsis`, and removes `dist\win-unpacked` & `.blockmap` files via `scripts/stage_installer.js`.
  - Final output inside this repo's `dist/` folder: **`dist\Aethelgard_Cartography_Studio_Setup_<version>.exe`** (Windows NSIS Setup Installer with Start Menu shortcut, Desktop shortcut & Uninstaller).
- **Tests:** Run `npm test` (`node scripts/check-studio.mjs`) before committing or building.
- **No Detritus:** Never leave `build/`, `dist/win-unpacked/`, `dist/review-*/`, duplicate EXEs, or one-off asset-slicing scripts in `scripts/`.
