# Aethelgard Cartography Studio `v3.14.0`

[![Version: 3.14.0](https://img.shields.io/badge/Version-3.14.0-c89d42.svg)](./js/version.js)
[![License: MIT](https://img.shields.io/badge/License-MIT-d4af5f.svg)](./LICENSE)

A **local-first, zero-dependency HTML5 Canvas & WebGL fantasy mapmaking studio** featuring an **Interactive 3D Topographical Terrain Extruder (Outdoor World/City/Village/Camp → NWN2 Relief, Draped 2D Map & Contour Modes + 1-Click Wavefront `.OBJ`, NWN2/Unity Heightmap `.PNG`, Blender `.PY` & Unity C# `.CS` Exporters)**, **24 Distinct Cartographic Palettes**, **141 Structural Archetypes synced across both the LCARS Startup Wizard and Studio Worldgen (20 World · 25 City · 20 Village · 36 Dungeon & Planar Realms · 20 Interior · 20 Camp)**, **Programmable Mega-Dungeon Size (5–36 Rooms & 0–6 Grand Public Spaces)**, **12 Dungeon & Planar Atmosphere Styles**, **100% Editable City Curtain Walls, Main Roads & Fortified Harbor Breakwaters**, **Wall/Road/Gate Collision Guard & 1-Click Auto-Cleanup**, **5°/45° Precision Rotation (`Q/E`, `Shift+Q/E`)**, **Accessible Collapsible Docked Panels & Keyboard-Navigable Stencils**, **Wall-Occluded 2D Dungeon Raycast Lighting**, **CoK-Style Live Environment & Shadow Sculptor**, **Smart Symbols (`Align-to-Edge`, `Mirror`, `Sprinkle Painter`)**, **Tapered Color-Graded Rivers**, **419+ unique objects across 18 categories**, **Professor Charlie voiced Wizard Guide**, and a **streaming local LM Studio AI Cartographer**.

100% original IP — zero copyrighted names or third-party assets. Runs completely offline on your machine for full privacy.

---

## Key Features

- **Expanded 5-Step LCARS × Heraldic Command Deck:** Widescreen startup console (*01 AI Core & Chaos → 02 Canvas Origin → 03 Style & World → 04 Embedded Name Forge → 05 Engage Atlas*) with upfront LM Studio model testing/selection and instant **Blank Open Sea**, **Blank Parchment Land**, **Procedural / AI Realm**, and **Sample Showcase Atlas** options.
- **Persistent On-Screen AI Telemetry Monitor:** Always-visible bottom LCARS dock reporting live **Process X of Y**, current stage, progress bar, real-time SSE streaming **tokens/sec (`tok/s`)**, token count, elapsed seconds, and active model name.
- **AI Chaos Injection & Sampling Presets:** Prevents repeated outputs from the same local model via cryptographic seeds, randomized geographic twists, era motifs, phonetic guidance, a rolling 28-name Anti-Repeat Banlist, and tunable `Temperature`, `Top-P`, `Repeat Penalty`, and `Presence Penalty` (*Structured*, *Balanced Atlas*, and *Maximum Chaos* presets — fully documented in [`help.html`](./help.html)).
- **6 Original Cartographic Style Models:**
  - **Sovereign Painted Atlas** — warm painted parchment, deep cerulean seas, soft dark coast halo, concentric surf ripples, royal crimson citadels.
  - **World of Wonder Atlas** — vibrant cobalt-to-turquoise seas, soft dark coast halo, twin painted continents, swirling central Maelstrom, snowy northern crown, emerald & golden biomes.
  - **Iron Crown (Dark Sea & Pale Gold)** — high-contrast near-black textured sea, pale gold parchment continents, restrained relief, crisp imperial typography.
  - **Chronicler's Ink & Vellum** — aged calfskin vellum, iron-gall calligraphy, hand-hatched relief.
  - **Draftsman's Architectural Ink** — crisp archival ivory, fine dip-pen cross-hatching, sun-cast structural shadows.
  - **Obsidian Folio / Nightfall** — charred vellum, gilded brass coastlines, abyssal indigo seas.
- **Accessible High-Contrast Left Rail & Stencil Drawer:** Large LCARS color-coded tool pills with clear icons, hotkeys, and WCAG AA+ labels, paired with a full-height searchable stencil library across categorized painted & hand-inked stamps.
- **Hand-Inked & Painted Stencils:** Mountains & Peaks, Hills & Badlands, Forests & Flora, Cities & Castles, Ruins & Landmarks, Nautical & Monsters, Top-Down Town & Keep, Dungeon & Interior, Tavern, Caverns, Lights & Fires, Ornaments & Heraldry, and DM Markers — rendered with Y-coordinate 2.5D depth sorting, **Scatter Brush** painting, and **Sprinkle Painter**.
- **Paintable & Procedural Terrain Engine:** Domain-warped fBm + ridged elevation heightfield, live Sea Level slider, **Raise Land / Lower Sea** coastline sculpting, **7 watercolor biome wash brushes** (*Lush Plains, Highland Ochre, Arid Desert, Frozen Tundra, Mire & Marsh, Ashen Wastes, Erase*), and click-drag **Tapered Rivers, Imperial Roads, and Realm Borders**.
- **9-Culture Phonological Name Forge:** Multi-syllable synthesizer with crypto-random entropy and a 600-name session anti-repeat memory across *Cosmopolitan, Classic Fantasy/Medieval, Sylvan High-Elven, Deepforge Dwarven, Imperial Classical (Roman), Nordic Frostfjord, Celtic Mythic, Astral Sultanate (Desert),* and *Gothic Barony*.
- **Edit Anything Live:** Double-click any map label for floating **inline calligraphic editing**, or select any Label, Stamp, River/Road/Border Spline, or the Title Cartouche to edit live in the **Inspector** (text, arch curvature, font size, scale, rotation, opacity, flip, duplicate, delete).
- **Full-State Undo / Redo (`Ctrl+Z` / `Ctrl+Y`):** Snapshots terrain, painted biome/marsh washes, stamps, splines, labels, title, and theme (up to 30 steps).
- **Local-First AI Cartographer (LM Studio Hook):** Automatically probes LAN (`http://192.168.4.152:1234/v1`) and Localhost (`http://127.0.0.1:1234/v1`) LM Studio on startup, auto-selects the best loaded chat/instruct model, logs all transactions, and falls back gracefully to the deterministic local engine when offline.
- **High-Res Export & Clipboard Copy:** One-click **📋 Copy** (`3200×2000` PNG straight to clipboard), **🖼 Export PNG**, and **💾 Save / Load `.fmap.json`** project files.

---

## Quick Start

### Option 1 — Local Python Server (Recommended, CORS-free LM Studio proxy)
Double-click `run_mapmaker.bat` on Windows, or run:

```bash
python server.py
```

Then open **http://127.0.0.1:8766** in your browser.

### Option 2 — Static HTTP Server
Serve the project directory with any static web server (`npx serve .`, `python -m http.server 8766`, etc.).

---

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `V` | Select, Move & Edit Anything |
| `S` | Stamp / Scatter Brush |
| `T` | Place / Edit Calligraphic Text |
| `L` | Raise Land (Sculpt Continents) |
| `O` | Lower Sea (Carve Bays & Straits) |
| `B` | Watercolor Biome Wash |
| `R` | Draw Tapered River |
| `P` | Draw Dashed Imperial Road |
| `K` | Draw Political Realm Border |
| `E` | Eraser (Stamps & Labels) |
| `Space + Drag` / `Middle-Click` | Pan Canvas |
| `Scroll Wheel` | Zoom In / Out |
| `Double-Click Text` | Inline Text Editor |
| `Ctrl+Z` / `Ctrl+Y` | Undo / Redo (Full State incl. Biomes) |
| `Delete` / `Backspace` | Delete Selected Element |

---

## Project Structure

```text
fantasy-mapmaker/
├── index.html          # Main 4-column studio workspace + stepped startup console
├── help.html           # Built-in Cartographer's Field Guide & reference
├── styles.css          # Dark obsidian & antique brass studio theme
├── server.py           # Lightweight Python dev server + CORS-free LM Studio proxy
├── run_mapmaker.bat    # Windows 1-click launcher
├── LICENSE             # MIT License
└── js/
    ├── app.js          # UI controller, Visio-style tool rail, inline editor, inspector
    ├── engine.js       # Multi-layer canvas renderer, heightfield, biomes, undo/redo, PNG export
    ├── stamps.js       # 318 procedural hand-inked cartographic stencils + retina sprite cache
    ├── namegen.js      # 9-culture phonological syllable Name Forge + anti-repeat memory
    ├── ai_hook.js      # Local LM Studio auto-probe, best-model picker, blueprint engine
    └── noise.js        # Seeded PRNG (Mulberry32) + fBm / ridged / domain-warped 2D noise
```

---

## License

Released under the [MIT License](./LICENSE). Free for personal, tabletop, streaming, and commercial mapmaking.
