# Aethelgard Cartography Studio (`v3.17.0`)

A 100% local-first **HTML5 Canvas & Electron Fantasy Mapmaking Studio** for world atlases, walled cities, villages, dungeons, tavern interiors, and wilderness encounters — featuring an illustrated 3-step map wizard, **419 hand-inked stencils**, **24 map palettes**, **3D terrain relief**, **DM vs. Player handout views**, and optional local/cloud AI naming & geography hooks.

![Aethelgard Illustrated Map Wizard](docs/screenshots/studio_wizard.png)

![Aethelgard Live World Atlas Editor](docs/screenshots/world_editor.png)

## Highlights (`v3.17.0`)

- **Illustrated 3-Step Map Wizard:** Start offline in seconds with visual cards for **World Atlas**, **City**, **Village**, **Dungeon**, **Interior**, **Wilderness**, or **Blank Land / Sea** canvases — preview live layouts, swap palettes, roll place names, and enter the editor in one click.
- **419 Hand-Inked Stencils & 24 Map Palettes:** Full illustrated library spanning Mountains, Hills, Forests, Cities, Ruins, Nautical, Top-Down, Rural, Military, Magic, Arctic, Dungeon, Tavern, and **DM Tactical Markers**.
- **Live Terrain Sculpting, Biomes & Architectural Brushes:** Heightfield **Land+ / Sea-** sculpting, watercolor biome washes, tapered rivers, dashed imperial roads, political borders, **Plot Brush** polygon auto-fill, and **Wall & Path** brushes with auto-spaced bastion towers.
- **DM View vs. Player Handout & 3D Relief:** Toggle **View: DM** and **View: PLAYER** in one click, export clean PNG/VTT/3D/Blender/OBJ assets, and inspect live 3D terrain relief.
- **Full-State Undo/Redo & Portable Projects:** Save and reopen complete editable `.fmap.json` projects locally with zero cloud lock-in.

## Getting Started

- **Windows Setup Installer (Recommended):** Download and run **`Aethelgard_Cartography_Studio_Setup_3.17.0.exe`** from **[Releases](../../releases)** (adds Start Menu & Desktop shortcuts plus Windows Uninstaller), or double-click `run_mapmaker.bat` from source.
- **Python Local Dev Server:** Run `python server.py` and open [http://127.0.0.1:8766](http://127.0.0.1:8766).
- **Electron Development, Tests & Installer Build:** Run `npm ci` then `npm start`. Run `npm test` (`node scripts/check-studio.mjs`, Node 22.12+) to verify all 419 stencils, 24 palettes, 141 layouts, 36 dungeon plans, and offline/mocked AI wizard paths. Run `npm run dist:win` to build a clean Windows Setup Installer in `dist/`.
- See the built-in **[Cartographer's Field Guide](./help.html)** for complete tool, shortcut, and DM marker documentation.

## Optional AI

The studio starts **100% offline** with zero startup network calls. Open **Create with AI** in the Names step or the editor's **AI** tab to suggest names or redesign world geography:

- **LM Studio (Local/LAN):** Load a chat model, start the server, and confirm its base URL (default `http://127.0.0.1:1234/v1`).
- **OpenAI & OpenAI-Compatible APIs:** Enter your base URL, model ID, and API key (held in memory for the session only, excluded from saved `.fmap.json` files; click **Clear connection** to discard).

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `V` | Select, Move & Edit Anything |
| `S` | Stamp / Scatter Brush |
| `T` | Place / Edit Calligraphic Text |
| `L` / `O` | Raise Land / Lower Sea (Heightfield Sculpting) |
| `B` | Watercolor Biome Wash |
| `R` / `P` / `K` | Tapered River / Imperial Road / Political Border |
| `G` / `Tab` | Plot Brush Polygon Fill / Re-Roll Fill |
| `W` | Wall & Architectural Path Brush |
| `E` | Universal Eraser (Stamps, Labels & Biomes) |
| `[` / `]` | Shrink / Enlarge Selected Stamp |
| `Space + Drag` / `Middle-Click` | Pan Canvas (`Scroll Wheel` zooms) |
| `Double-Click Text` | Inline Calligraphic Text Editor |
| `Ctrl+Z` / `Ctrl+Y` | Full-State Undo / Redo |
| `Delete` / `Backspace` | Delete Selected Element |

---

## Project Structure

- `index.html`, `styles.css`, `assets/studio.css` — Workspace shell and illustrated wizard gallery.
- `js/wizard.js` & `js/app.js` — 3-step map wizard, live previews, editor UI, tabs, and inspector.
- `js/engine.js`, `js/stamps.js`, `js/noise.js`, `js/namegen.js` — Procedural generation, heightfield rendering, 419 stencils, and 9-culture Name Forge.
- `js/relief.js`, `js/terrain3d.js`, `js/exporters.js` — 3D relief engine and PNG / VTT / OBJ / Blender exporters.
- `js/provider.js`, `js/ai_hook.js`, `electron/main.js`, `server.py` — Optional local/cloud AI provider relay and offline desktop/web servers.
- `scripts/check-studio.mjs` & `scripts/clean_exes.js` — Automated verification suite and release packaging helper.

## License

Released under the [MIT License](./LICENSE). Free for personal, tabletop, streaming, and commercial mapmaking.
