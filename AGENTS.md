# Agent & Build Conventions — Aethelgard Cartography Studio (Fantasy Map Maker)

- **Canonical Repo Directory:** `D:\Vibe Code Repo\NWN2\fantasy-mapmaker` (`XayerMorgan/aethelgard-cartography-studio`, branch `main`). Both Antigravity and ChatGPT/Codex work in this exact folder.
- **Single Source of Truth for Version:** `package.json` (`version`) and `js/version.js` (`APP_VERSION`) (keep `README.md` and `help.html` in sync).
- **Build & Windows Installer:** Run `npm run dist:win`.
  - Cleans old EXEs and unpacked folders via `scripts/clean_exes.js`, compiles the Windows NSIS Setup Installer via `electron-builder --win nsis`, and removes `dist\win-unpacked` & `.blockmap` files via `scripts/stage_installer.js`.
  - Final `dist\` inside this repo contains ONLY `Aethelgard_Cartography_Studio_Setup_<version>.exe` (never copy installers into any shared parent directory).
- **Tests:** Run `npm test` (`node scripts/check-studio.mjs`) before committing or building.
- **No Detritus:** Never leave `build/`, `dist/win-unpacked/`, `dist/review-*/`, or one-off asset-slicing scripts in `scripts/`.
