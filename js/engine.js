/* ============================================================================
   Aethelgard Cartography Studio — Multi-Layer Cartographic Rendering Engine
   Parchment Substrate + Heightfield + Coastal Ripples + Biomes + Splines +
   Y-Sorted Hand-Inked Stamps + Calligraphic Curved Labels + Ornate Frame
   ============================================================================ */

import { Noise2D, SeededRNG } from "./noise.js";
import { STAMP_CATALOG, STAMP_BY_ID, getStampSprite, getPaintedSpriteImage, clearStampCache } from "./stamps.js";
import { GazetteerForge, cryptoSeed } from "./namegen.js";

export const MAP_THEMES = {
  sovereign_atlas: {
    id: "sovereign_atlas",
    name: "Sovereign Painted Atlas",
    parchmentBase: [232, 217, 183],
    landHigh: [204, 184, 144],
    seaDeep: [48, 86, 114],
    seaMid: [79, 121, 145],
    seaShallow: [134, 169, 179],
    ink: "#261B12",
    inkMuted: "rgba(38,27,18,0.44)",
    coastInk: "rgba(32,22,14,0.88)",
    rippleColor: "rgba(235,244,246,0.42)",
    rippleInk: "rgba(32,56,74,0.32)",
    mountainLit: "#E5D8BF",
    mountainDark: "#877A68",
    hillFill: "#D9C7A3",
    forestFill: "#5C7847",
    forestDark: "#3B522D",
    roofColor: "#A63B2B",
    accent: "#9E2F23",
    riverColor: "#3D6E8C",
    roadColor: "#6B3820",
    borderColor: "#8C2820",
    labelHalo: "rgba(236,223,193,0.72)",
    oceanLabelColor: "#E8F1F4",
    oceanLabelHalo: "rgba(32,62,84,0.65)",
    vignette: "rgba(38,24,12,0.34)",
  },
  chronicler_vellum: {
    id: "chronicler_vellum",
    name: "Chronicler's Ink & Vellum",
    parchmentBase: [241, 226, 196],
    landHigh: [222, 202, 166],
    seaDeep: [218, 204, 176],
    seaMid: [226, 214, 188],
    seaShallow: [234, 224, 198],
    ink: "#2B1D12",
    inkMuted: "rgba(43,29,18,0.42)",
    coastInk: "rgba(43,29,18,0.92)",
    rippleColor: "rgba(43,29,18,0.22)",
    rippleInk: "rgba(43,29,18,0.28)",
    mountainLit: "#EFE2C6",
    mountainDark: "#A48D6D",
    hillFill: "#E5D4B2",
    forestFill: "#898E63",
    forestDark: "#5F6644",
    roofColor: "#8F3424",
    accent: "#8E281C",
    riverColor: "#576B75",
    roadColor: "#6E3520",
    borderColor: "#8E281C",
    labelHalo: "rgba(241,226,196,0.82)",
    oceanLabelColor: "#3D2B1D",
    oceanLabelHalo: "rgba(234,224,198,0.78)",
    vignette: "rgba(56,36,16,0.38)",
  },
  draftsman_ink: {
    id: "draftsman_ink",
    name: "Draftsman's Architectural Ink",
    parchmentBase: [244, 239, 227],
    landHigh: [230, 224, 210],
    seaDeep: [195, 201, 204],
    seaMid: [212, 217, 219],
    seaShallow: [229, 232, 233],
    ink: "#1E1D1B",
    inkMuted: "rgba(30,29,27,0.40)",
    coastInk: "rgba(24,23,21,0.94)",
    rippleColor: "rgba(30,29,27,0.20)",
    rippleInk: "rgba(30,29,27,0.28)",
    mountainLit: "#F2EDE3",
    mountainDark: "#8F8B84",
    hillFill: "#E5DFD3",
    forestFill: "#9B9E8E",
    forestDark: "#6A6D60",
    roofColor: "#635E58",
    accent: "#3B3732",
    riverColor: "#6D7980",
    roadColor: "#4A453F",
    borderColor: "#302D29",
    labelHalo: "rgba(244,239,227,0.84)",
    oceanLabelColor: "#2C2B29",
    oceanLabelHalo: "rgba(229,232,233,0.76)",
    vignette: "rgba(20,18,16,0.28)",
  },
  world_of_wonder: {
    id: "world_of_wonder",
    name: "World of Wonder (Painted MMO Atlas)",
    parchmentBase: [238, 224, 182],
    landHigh: [208, 178, 122],
    seaDeep: [26, 68, 108],
    seaMid: [38, 108, 138],
    seaShallow: [104, 182, 188],
    ink: "#231910",
    inkMuted: "rgba(35,25,16,0.46)",
    coastInk: "rgba(30,20,10,0.92)",
    rippleColor: "rgba(218,248,248,0.52)",
    rippleInk: "rgba(22,74,98,0.36)",
    mountainLit: "#F0DFB8",
    mountainDark: "#6E657A",
    hillFill: "#D9C386",
    forestFill: "#468943",
    forestDark: "#245429",
    roofColor: "#C84B28",
    accent: "#C9891F",
    riverColor: "#2C8AB5",
    roadColor: "#7D441B",
    borderColor: "#B83B28",
    labelHalo: "rgba(246,232,190,0.86)",
    oceanLabelColor: "#F6E7B8",
    oceanLabelHalo: "rgba(18,46,78,0.82)",
    vignette: "rgba(32,20,8,0.34)",
  },
  iron_crown: {
    id: "iron_crown",
    name: "Iron Crown (Dark Sea & Pale Gold)",
    parchmentBase: [238, 224, 184],
    landHigh: [206, 184, 136],
    seaDeep: [13, 16, 22],
    seaMid: [20, 25, 34],
    seaShallow: [34, 42, 54],
    ink: "#1E160F",
    inkMuted: "rgba(30,22,15,0.46)",
    coastInk: "rgba(18,13,9,0.96)",
    rippleColor: "rgba(218,196,142,0.22)",
    rippleInk: "rgba(16,20,26,0.55)",
    mountainLit: "#ECE0C0",
    mountainDark: "#7D6F57",
    hillFill: "#D8C598",
    forestFill: "#5C6D46",
    forestDark: "#38472A",
    roofColor: "#9E3124",
    accent: "#B88A2E",
    riverColor: "#2C485C",
    roadColor: "#61361E",
    borderColor: "#A67B28",
    labelHalo: "rgba(242,229,192,0.86)",
    oceanLabelColor: "#E8D5A3",
    oceanLabelHalo: "rgba(10,13,18,0.88)",
    vignette: "rgba(8,10,14,0.46)",
  },
  obsidian_folio: {
    id: "obsidian_folio",
    name: "Obsidian Folio / Nightfall",
    parchmentBase: [38, 34, 31],
    landHigh: [56, 49, 43],
    seaDeep: [16, 22, 30],
    seaMid: [22, 31, 42],
    seaShallow: [32, 45, 58],
    ink: "#D6B56E",
    inkMuted: "rgba(214,181,110,0.42)",
    coastInk: "rgba(224,191,116,0.86)",
    rippleColor: "rgba(214,181,110,0.18)",
    rippleInk: "rgba(214,181,110,0.24)",
    mountainLit: "#594D3E",
    mountainDark: "#241E19",
    hillFill: "#473E34",
    forestFill: "#3B4A36",
    forestDark: "#243021",
    roofColor: "#B34B36",
    accent: "#E3B85B",
    riverColor: "#547B96",
    roadColor: "#C79846",
    borderColor: "#C74F3A",
    labelHalo: "rgba(22,19,17,0.82)",
    oceanLabelColor: "#D6B56E",
    oceanLabelHalo: "rgba(16,22,30,0.78)",
    vignette: "rgba(0,0,0,0.58)",
  },
};

export const BIOME_BRUSHES = {
  grassland: { name: "Lush Plains",    color: "rgba(128, 154, 92, 0.36)" },
  highland:  { name: "Highland Ochre", color: "rgba(182, 143, 86, 0.36)" },
  desert:    { name: "Arid Desert",    color: "rgba(216, 184, 118, 0.42)" },
  tundra:    { name: "Frozen Tundra",  color: "rgba(232, 240, 244, 0.52)" },
  swamp:     { name: "Mire & Marsh",   color: "rgba(86, 108, 78, 0.42)" },
  volcanic:  { name: "Ashen Wastes",   color: "rgba(74, 64, 60, 0.48)" },
  erase:     { name: "Erase Wash",     color: "erase" },
};

export class CartographyEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");

    // Master logical map resolution
    this.mapW = 1600;
    this.mapH = 1000;

    // Heightfield grid (fast real-time sculpting + smooth rendering)
    this.gridW = 240;
    this.gridH = 150;
    this.heightmap = new Float32Array(this.gridW * this.gridH);

    // Offscreen layers
    this.parchmentCanvas = document.createElement("canvas");
    this.parchmentCanvas.width = this.mapW;
    this.parchmentCanvas.height = this.mapH;

    this.terrainCanvas = document.createElement("canvas");
    this.terrainCanvas.width = this.mapW;
    this.terrainCanvas.height = this.mapH;

    this.biomeCanvas = document.createElement("canvas");
    this.biomeCanvas.width = this.mapW;
    this.biomeCanvas.height = this.mapH;
    this.biomeCtx = this.biomeCanvas.getContext("2d");

    this.modeOverlayCanvas = document.createElement("canvas");
    this.modeOverlayCanvas.width = this.mapW;
    this.modeOverlayCanvas.height = this.mapH;
    this.modeOverlayCtx = this.modeOverlayCanvas.getContext("2d");

    // State
    this.studioMode = "world"; // "world" | "city" | "dungeon"
    this.themeId = "sovereign_atlas";
    this.seed = 4207;
    this.archetype = "crown_spine";
    this.culture = "mixed";
    this.seaLevel = 0.46;
    this.mapTitle = "UNCHARTED REALM";
    this.mapSubtitle = "Blank Cartographer's Folio";
    this.globalObjectScale = 1.0;
    this.compass = { x: this.mapW - 124, y: this.mapH - 124, scale: 1.0, rotation: 0 };

    // Atmosphere & Layer toggles
    this.settings = {
      showGrid: "none", // none | square | hex | graticule
      showFrame: true,
      showCompass: true,
      showScaleBar: true,
      showRhumbLines: true,
      showRipples: true,
      showLabels: true,
      showStamps: true,
      showSplines: true,
      vignetteStrength: 0.75,
      rippleIntensity: 1.0,
    };

    // Map entities
    this.stamps = [];  // { id, stampId, x, y, scale, rotation, flipX, opacity }
    this.splines = []; // { id, type: 'river'|'road'|'border'|'sealane', points: [{x,y}], width }
    this.labels = [];  // { id, text, x, y, style: 'kingdom'|'ocean'|'region'|'city', size, curve, rotation }

    // Camera (Pan & Zoom)
    this.camera = { x: 0, y: 0, zoom: 1.0 };

    // Undo / Redo history
    this.history = [];
    this.historyIndex = -1;
    this.dirtyTerrain = true;
    this.dirtyParchment = true;

    this.selectedEntity = null; // { kind: 'stamp'|'label', id }
    this.activeSpline = null;
    this.hoverPos = null;
    this.brushPreview = { radius: 48, visible: false };

    this.buildParchmentTexture();
  }

  get theme() {
    return MAP_THEMES[this.themeId] || MAP_THEMES.sovereign_atlas;
  }

  setTheme(themeId) {
    if (!MAP_THEMES[themeId]) return;
    this.themeId = themeId;
    clearStampCache();
    this.dirtyParchment = true;
    this.dirtyTerrain = true;
    this.render();
  }

  // ==========================================================================
  // Coordinate Transforms (Screen <-> Map)
  // ==========================================================================

  fitToViewport() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = Math.max(300, Math.floor(rect.width * window.devicePixelRatio));
    this.canvas.height = Math.max(300, Math.floor(rect.height * window.devicePixelRatio));
    const pad = 28 * window.devicePixelRatio;
    const scaleX = (this.canvas.width - pad * 2) / this.mapW;
    const scaleY = (this.canvas.height - pad * 2) / this.mapH;
    this.camera.zoom = Math.min(scaleX, scaleY);
    this.camera.x = (this.canvas.width - this.mapW * this.camera.zoom) * 0.5;
    this.camera.y = (this.canvas.height - this.mapH * this.camera.zoom) * 0.5;
    this.render();
  }

  screenToMap(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = rect.width ? this.canvas.width / rect.width : (window.devicePixelRatio || 1);
    const scaleY = rect.height ? this.canvas.height / rect.height : (window.devicePixelRatio || 1);
    const sx = (clientX - rect.left) * scaleX;
    const sy = (clientY - rect.top) * scaleY;
    return {
      x: (sx - this.camera.x) / this.camera.zoom,
      y: (sy - this.camera.y) / this.camera.zoom,
    };
  }

  // ==========================================================================
  // 1. Procedural Aged Vellum / Parchment Substrate
  // ==========================================================================

  buildParchmentTexture() {
    const ctx = this.parchmentCanvas.getContext("2d");
    const w = this.mapW;
    const h = this.mapH;
    const theme = this.theme;
    const [br, bg, bb] = theme.parchmentBase;

    // Generate low-res noise grain and upscale smoothly for authentic paper fibers + foxing
    const gw = 320;
    const gh = 200;
    const tmp = document.createElement("canvas");
    tmp.width = gw;
    tmp.height = gh;
    const tctx = tmp.getContext("2d");
    const img = tctx.createImageData(gw, gh);
    const data = img.data;
    const noise = new Noise2D((this.seed || 9187) + 331);
    const tintRng = new SeededRNG((this.seed || 9187) + 997);
    const warmShift = tintRng.range(-9, 11);
    const coolShift = tintRng.range(-7, 7);

    for (let y = 0; y < gh; y++) {
      for (let x = 0; x < gw; x++) {
        const n1 = noise.fbm(x * 0.045, y * 0.045, 4);
        const n2 = noise.noise(x * 0.35, y * 0.35);
        const stain = Math.max(0, noise.fbm(x * 0.02 + 12, y * 0.02 + 7, 3) - 0.56) * 2.4;
        const delta = (n1 - 0.5) * 28 + (n2 - 0.5) * 11 - stain * 38;
        const i = (y * gw + x) * 4;
        data[i]     = Math.max(0, Math.min(255, br + delta + warmShift));
        data[i + 1] = Math.max(0, Math.min(255, bg + delta * 0.92 + warmShift * 0.4));
        data[i + 2] = Math.max(0, Math.min(255, bb + delta * 0.78 + coolShift));
        data[i + 3] = 255;
      }
    }
    tctx.putImageData(img, 0, 0);

    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(tmp, 0, 0, w, h);

    // Subtle woven parchment fiber lines
    ctx.save();
    ctx.strokeStyle = theme.id === "obsidian_folio" ? "rgba(255,230,170,0.025)" : "rgba(60,40,20,0.032)";
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.restore();

    this.dirtyParchment = false;
  }

  // ==========================================================================
  // 2A. Blank Parchment Slate (Start From Scratch: Open Sea or Pure Land)
  // ==========================================================================

  createBlankSlate({ mode = "sea", title = "UNCHARTED REALM", subtitle = "Blank Cartographer's Folio" } = {}) {
    this.studioMode = "world";
    this.modeOverlayCtx.clearRect(0, 0, this.mapW, this.mapH);
    const fillVal = mode === "land" ? this.seaLevel + 0.14 : Math.max(0.05, this.seaLevel - 0.24);
    this.heightmap.fill(fillVal);
    this.biomeCtx.clearRect(0, 0, this.mapW, this.mapH);
    this.stamps = [];
    this.splines = [];
    this.labels = [];
    this.selectedEntity = null;
    this.mapTitle = title;
    this.mapSubtitle = subtitle;
    this.dirtyTerrain = true;
    this.pushHistory();
    this.render();
  }

  // ==========================================================================
  // 2B. Procedural World Generator (Heightfield + Auto-Populate)
  // ==========================================================================

  generateWorld({ seed = this.seed, archetype = this.archetype, culture = this.culture, seaLevel = this.seaLevel, autoPopulate = true, customGazetteer = null } = {}) {
    this.studioMode = "world";
    this.modeOverlayCtx.clearRect(0, 0, this.mapW, this.mapH);
    this.settings.showGrid = "none";
    this.seed = seed;
    this.archetype = archetype;
    this.culture = culture || this.culture || "mixed";
    this.seaLevel = seaLevel;
    this.dirtyParchment = true;

    const rng = new SeededRNG(seed + 19);
    const noise = new Noise2D(seed);
    const ridgeNoise = new Noise2D(seed + 1013);
    const gw = this.gridW;
    const gh = this.gridH;

    // Seed-driven tectonic variation (offsets, mirroring, frequency jitter)
    const flipX = rng.next() > 0.5;
    const ox = rng.range(0, 40);
    const oy = rng.range(0, 40);
    const freqScale = rng.range(0.85, 1.25);
    const spineShift = rng.range(-0.08, 0.08);
    const spineWave = rng.range(3.5, 6.8);

    for (let y = 0; y < gh; y++) {
      for (let x = 0; x < gw; x++) {
        const rawNx = x / gw;
        const nx = flipX ? 1 - rawNx : rawNx;
        const ny = y / gh;
        const dx = (nx - 0.5) * 2;
        const dy = (ny - 0.5) * 2;

        let base = noise.domainWarped((rawNx * 4.2 * freqScale) + ox, (ny * 2.8 * freqScale) + oy, 5);
        const ridge = ridgeNoise.ridged((rawNx * 5.0 * freqScale) + ox, (ny * 3.5 * freqScale) + oy, 4) * 0.25;

        let mask = 0;
        if (archetype === "crown_spine") {
          const spineDist = Math.abs(nx - (0.37 + spineShift) - Math.sin(ny * spineWave) * 0.07);
          const mainLand = Math.max(0, 1.0 - spineDist * 3.0) * (1.0 - Math.pow(Math.abs(dy), 3.3) * 0.55);
          const eastEdge = Math.max(0, (nx - 0.71) * 2.6) * (1.0 - Math.abs(dy) * 0.45);
          const islands = Math.max(0, 0.54 - Math.hypot(nx - 0.62, ny - (0.55 + spineShift)) * 2.7);
          mask = Math.max(mainLand, eastEdge * 0.85, islands);
        } else if (archetype === "western_sea") {
          const eastBias = Math.min(1, Math.max(0, (nx - 0.16) * 1.45));
          const northSouth = 1.0 - Math.pow(Math.abs(dy), 3.2) * 0.65;
          const gulf = Math.max(0, 0.46 - Math.hypot(nx - 0.58, ny - 0.80) * 2.3);
          mask = eastBias * northSouth - gulf * 0.75;
        } else if (archetype === "shattered_isles") {
          base = noise.domainWarped((rawNx * 6.5 * freqScale) + ox, (ny * 4.5 * freqScale) + oy, 5);
          mask = Math.max(0, 1.0 - Math.hypot(dx * 0.9, dy * 0.95) * 0.78);
        } else if (archetype === "sundered_continents") {
          // World of Wonder: Two massive north-south continents, frozen north crown, southern mist isle & central sea!
          const westCont = Math.max(0, 1.0 - Math.hypot((nx - 0.21) * 3.1, (ny - 0.50) * 1.42));
          const eastCont = Math.max(0, 1.0 - Math.hypot((nx - 0.79) * 3.1, (ny - 0.52) * 1.42));
          const northCrown = Math.max(0, 0.86 - Math.hypot((nx - 0.50) * 3.4, (ny - 0.16) * 4.4));
          const southIsle = Math.max(0, 0.80 - Math.hypot((nx - 0.50) * 4.0, (ny - 0.84) * 5.0));
          const centralHole = Math.max(0, 0.65 - Math.hypot((nx - 0.50) * 3.6, (ny - 0.50) * 3.6));
          mask = Math.max(westCont, eastCont, northCrown, southIsle) - centralHole * 0.45;
        } else if (archetype === "ring_sea") {
          const r = Math.hypot(dx * 0.95, dy * 1.05);
          mask = Math.max(0, 1.0 - Math.abs(r - 0.62) * 2.3);
        } else {
          const c1 = Math.max(0, 1.0 - Math.hypot((nx - 0.28) * 2.5, (ny - 0.48) * 2.0));
          const c2 = Math.max(0, 1.0 - Math.hypot((nx - 0.73) * 2.5, (ny - 0.52) * 2.0));
          mask = Math.max(c1, c2);
        }

        const edgeFade = Math.min(1, Math.min(rawNx, 1 - rawNx, ny, 1 - ny) * 11);
        const hVal = Math.max(0, Math.min(1, (base * 0.72 + ridge + mask * 0.58 - 0.28) * edgeFade));
        this.heightmap[y * gw + x] = hVal;
      }
    }

    // Clear biome washes and tint culturally-attuned natural biomes
    this.biomeCtx.clearRect(0, 0, this.mapW, this.mapH);
    this.paintNaturalBiomes(seed);

    if (autoPopulate) {
      this.autoPopulateFeatures(seed, customGazetteer);
    }

    this.dirtyTerrain = true;
    this.pushHistory();
    this.render();
  }

  paintNaturalBiomes(seed) {
    const rng = new SeededRNG(seed + 77);
    const ctx = this.biomeCtx;
    const gw = this.gridW;
    const gh = this.gridH;
    const sx = this.mapW / gw;
    const sy = this.mapH / gh;

    ctx.save();
    for (let i = 0; i < 200; i++) {
      const gx = rng.int(10, gw - 11);
      const gy = rng.int(10, gh - 11);
      const h = this.heightmap[gy * gw + gx];
      if (h < this.seaLevel + 0.03) continue;

      const mx = gx * sx;
      const my = gy * sy;
      const rad = rng.range(48, 145);
      let color = "rgba(128, 154, 92, 0.17)";

      if (this.culture === "nordic") {
        color = gy < gh * 0.58 ? "rgba(232, 242, 248, 0.28)" : "rgba(104, 128, 108, 0.20)";
      } else if (this.culture === "desert") {
        color = h > this.seaLevel + 0.20 ? "rgba(186, 134, 78, 0.26)" : "rgba(224, 192, 124, 0.28)";
      } else if (this.culture === "gothic") {
        color = h > this.seaLevel + 0.18 ? "rgba(76, 66, 68, 0.26)" : "rgba(82, 98, 76, 0.24)";
      } else if (this.culture === "roman") {
        color = h > this.seaLevel + 0.20 ? "rgba(184, 146, 94, 0.22)" : "rgba(148, 162, 96, 0.20)";
      } else if (this.culture === "elven") {
        color = "rgba(104, 156, 94, 0.22)";
      } else if (this.themeId === "world_of_wonder") {
        // Painterly high-saturation latitude biomes (snowy north, emerald heartlands, golden south, autumn highlands)
        if (gy < gh * 0.24) color = "rgba(226, 244, 255, 0.34)";
        else if (gy > gh * 0.74) color = "rgba(228, 184, 96, 0.32)";
        else if (h > this.seaLevel + 0.21) color = "rgba(184, 134, 72, 0.26)";
        else color = "rgba(88, 158, 72, 0.26)";
      } else {
        if (gy < gh * 0.24) color = "rgba(232, 240, 244, 0.25)";
        else if (gy > gh * 0.76) color = "rgba(216, 184, 118, 0.24)";
        else if (h > this.seaLevel + 0.22) color = "rgba(170, 136, 86, 0.21)";
      }

      const grad = ctx.createRadialGradient(mx, my, rad * 0.1, mx, my, rad);
      grad.addColorStop(0, color);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(mx, my, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  sampleHeight(mapX, mapY) {
    const gx = Math.max(0, Math.min(this.gridW - 1, Math.floor((mapX / this.mapW) * this.gridW)));
    const gy = Math.max(0, Math.min(this.gridH - 1, Math.floor((mapY / this.mapH) * this.gridH)));
    return this.heightmap[gy * this.gridW + gx];
  }

  autoPopulateFeatures(seed, customGazetteer = null) {
    const rng = new SeededRNG(seed + 555);
    const forge = new GazetteerForge(cryptoSeed(), this.culture);
    this.stamps = [];
    this.splines = [];
    this.labels = [];

    const mtnPool = this.culture === "desert"
      ? STAMP_CATALOG.filter((s) => s.category === "mountains" && (s.props.mesa || !s.props.snow))
      : STAMP_CATALOG.filter((s) => s.category === "mountains" && !s.props.volcano);
    const hillPool = this.culture === "desert"
      ? STAMP_CATALOG.filter((s) => s.category === "hills" && s.props.dune)
      : STAMP_CATALOG.filter((s) => s.category === "hills" && !s.props.dune);
    const pineStamps = STAMP_CATALOG.filter((s) => s.category === "forests" && s.props.style === "pine");
    const oakStamps = STAMP_CATALOG.filter((s) => s.category === "forests" && s.props.style === "oak" && !s.props.autumn);
    const palmStamps = STAMP_CATALOG.filter((s) => s.category === "forests" && s.props.style === "palm");
    const deadStamps = STAMP_CATALOG.filter((s) => s.category === "forests" && (s.props.style === "dead" || s.props.swamp));
    const capStamps = STAMP_CATALOG.filter((s) => s.category === "settlements" && s.props.kind === "capital");
    const castleStamps = STAMP_CATALOG.filter((s) => s.category === "settlements" && s.props.kind === "castle");
    const townStamps = STAMP_CATALOG.filter((s) => s.category === "settlements" && (s.props.kind === "town" || s.props.kind === "village"));
    const ruinStamps = STAMP_CATALOG.filter((s) => s.category === "ruins");
    const seaStamps = STAMP_CATALOG.filter((s) => s.category === "nautical");

    const placed = [];
    const tooClose = (x, y, minDist) => placed.some((p) => Math.hypot(p.x - x, p.y - y) < minDist);

    const addStamp = (stampDef, x, y, scale = 0.72, opacity = 1) => {
      const ent = {
        id: `st_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        stampId: stampDef.id,
        x,
        y,
        scale,
        rotation: 0,
        flipX: rng.next() > 0.5,
        opacity,
      };
      this.stamps.push(ent);
      placed.push({ x, y, cat: stampDef.category });
      return ent;
    };

    // 1. Place Climate-Coherent Mountain Ranges along high-elevation spines (never mixing red mesas & glaciers!)
    const nbAlpine = STAMP_BY_ID["nb_mountain_alpine"];
    const nbGlacier = STAMP_BY_ID["nb_mountain_glacier"];
    const nbCrag = STAMP_BY_ID["nb_mountain_crag"];
    const nbMisty = STAMP_BY_ID["nb_mountain_misty"];
    const nbMesa = STAMP_BY_ID["nb_mountain_mesa"];
    const nbForest = STAMP_BY_ID["nb_forest_pine"];
    const nbTaiga = STAMP_BY_ID["nb_forest_taiga"];
    const nbSwamp = STAMP_BY_ID["nb_forest_swamp"];
    const nbOasis = STAMP_BY_ID["nb_forest_oasis"];
    const nbHills = STAMP_BY_ID["nb_hills_rolling"];
    const nbBarrows = STAMP_BY_ID["nb_hills_barrows"];
    const nbDunes = STAMP_BY_ID["nb_hills_dunes"];
    const nbCitadel = STAMP_BY_ID["nb_citadel_capital"];
    const nbFortress = STAMP_BY_ID["nb_settlement_fortress"];
    const nbTown = STAMP_BY_ID["nb_settlement_town"];
    const nbLongship = STAMP_BY_ID["nb_longship"];
    const nbGalleon = STAMP_BY_ID["nb_nautical_galleon"];
    const nbCaravel = STAMP_BY_ID["nb_nautical_caravel"];
    const nbSerpent = STAMP_BY_ID["nb_nautical_serpent"];

    const peakStarts = [];
    for (let i = 0; i < 820; i++) {
      const x = rng.range(110, this.mapW - 110);
      const y = rng.range(110, this.mapH - 110);
      const h = this.sampleHeight(x, y);
      if (h > this.seaLevel + 0.20 && !tooClose(x, y, 42)) {
        const yNorm = y / this.mapH;
        let mDef = nbAlpine || rng.pick(mtnPool);
        if (this.culture === "desert" && nbMesa) mDef = nbMesa;
        else if ((this.culture === "nordic" || yNorm < 0.24) && nbGlacier) mDef = rng.next() < 0.55 ? nbGlacier : nbAlpine;
        else if (this.culture === "gothic" && nbCrag) mDef = rng.next() < 0.6 ? nbCrag : nbMisty;
        else if (nbMisty && nbCrag && yNorm > 0.65) mDef = rng.next() < 0.55 ? nbMisty : nbCrag;
        addStamp(mDef, x, y, rng.range(0.42, 0.56));
        if (peakStarts.length < 12) peakStarts.push({ x, y, h });
      }
    }

    // 2. Place Climate-Coherent Foothills / Dunes / Barrows along mid-high slopes
    for (let i = 0; i < 420; i++) {
      const x = rng.range(100, this.mapW - 100);
      const y = rng.range(100, this.mapH - 100);
      const h = this.sampleHeight(x, y);
      if (h > this.seaLevel + 0.14 && h <= this.seaLevel + 0.20 && !tooClose(x, y, 42)) {
        const hDef = this.culture === "desert" && nbDunes
          ? nbDunes
          : this.culture === "gothic" && nbBarrows
            ? nbBarrows
            : nbHills || rng.pick(hillPool);
        addStamp(hDef, x, y, rng.range(0.34, 0.46));
      }
    }

    // 3. Generate Hydrologically Sound, Smoothed Source-to-Sea Rivers!
    this.generateHydrologicalRivers(seed, peakStarts);

    // 4. Place Climate-Coherent Forests / Taiga / Oasis / Swamp in lowlands
    const forestSpots = [];
    for (let i = 0; i < 900; i++) {
      const x = rng.range(100, this.mapW - 100);
      const y = rng.range(100, this.mapH - 100);
      const h = this.sampleHeight(x, y);
      if (h > this.seaLevel + 0.04 && h < this.seaLevel + 0.15 && !tooClose(x, y, 36)) {
        const yNorm = y / this.mapH;
        const fDef = this.culture === "desert" && nbOasis
          ? nbOasis
          : this.culture === "gothic" && nbSwamp
            ? nbSwamp
            : (this.culture === "nordic" || yNorm < 0.34) && nbTaiga
              ? nbTaiga
              : nbForest || rng.pick(oakStamps);
        addStamp(fDef, x, y, rng.range(0.32, 0.44));
        if (forestSpots.length < 4) forestSpots.push({ x, y });
      }
    }

    // 5. Place Capitals, Castles, Towns & Ancient Ruins with UNIQUE Gazetteer Names!
    const cities = [];
    for (let i = 0; i < 450 && cities.length < 7; i++) {
      const x = rng.range(160, this.mapW - 160);
      const y = rng.range(160, this.mapH - 160);
      const h = this.sampleHeight(x, y);
      if (h > this.seaLevel + 0.03 && h < this.seaLevel + 0.17 && !cities.some((c) => Math.hypot(c.x - x, c.y - y) < 185)) {
        const usePaintedCap = cities.length < 2 && nbCitadel;
        const pool = cities.length < 2 ? capStamps : cities.length < 4 ? castleStamps : townStamps;
        const st = addStamp(usePaintedCap ? nbCitadel : rng.pick(pool), x, y, usePaintedCap ? 0.68 : cities.length < 2 ? 0.62 : 0.54);
        const name = (customGazetteer?.cities?.[cities.length]) || forge.settlementName({ yNorm: y / this.mapH });
        cities.push({ x, y, name, major: cities.length < 2 });
        this.labels.push({
          id: `lb_${st.id}`,
          text: name,
          x,
          y: y + 36,
          style: "city",
          size: cities.length < 2 ? 15 : 12,
          curve: 0,
          rotation: 0,
        });
      }
    }

    // Place 2–3 atmospheric ruins/landmarks
    for (let i = 0; i < 120 && placed.filter((p) => p.cat === "ruins").length < 2; i++) {
      const x = rng.range(150, this.mapW - 150);
      const y = rng.range(150, this.mapH - 150);
      const h = this.sampleHeight(x, y);
      if (h > this.seaLevel + 0.05 && !tooClose(x, y, 120)) {
        addStamp(rng.pick(ruinStamps), x, y, 0.68);
      }
    }

    // Connect nearby cities with dashed Imperial Roads
    for (let i = 0; i < cities.length - 1; i++) {
      const a = cities[i];
      const b = cities[i + 1];
      if (Math.hypot(a.x - b.x, a.y - b.y) < 420) {
        const mx = (a.x + b.x) * 0.5 + rng.range(-35, 35);
        const my = (a.y + b.y) * 0.5 + rng.range(-35, 35);
        if (this.sampleHeight(mx, my) > this.seaLevel) {
          this.splines.push({
            id: `rd_${i}`,
            type: "road",
            points: [{ x: a.x, y: a.y + 8 }, { x: mx, y: my }, { x: b.x, y: b.y + 8 }],
            width: 2.2,
          });
        }
      }
    }

    // 6. Place Delicate, Proportionate Nautical Ships, Sea Monsters & Central Maelstrom
    if (this.archetype === "sundered_continents") {
      const maelstrom = STAMP_BY_ID["nb_nautical_maelstrom"] || STAMP_CATALOG.find((s) => s.category === "nautical" && s.props.kind === "whirlpool");
      if (maelstrom) {
        addStamp(maelstrom, this.mapW * 0.50, this.mapH * 0.50, 0.82);
      }
    }
    const seaVariety = [nbLongship, nbGalleon, nbCaravel, nbSerpent].filter(Boolean);
    let seaPlaced = 0;
    for (let i = 0; i < 220 && seaPlaced < 4; i++) {
      const x = rng.range(140, this.mapW - 140);
      const y = rng.range(140, this.mapH - 140);
      if (this.sampleHeight(x, y) < this.seaLevel - 0.14 && !tooClose(x, y, 250)) {
        const sDef = seaVariety.length ? seaVariety[seaPlaced % seaVariety.length] : rng.pick(seaStamps);
        addStamp(sDef, x, y, rng.range(0.36, 0.45), 0.80);
        seaPlaced++;
      }
    }

    // 7. Dynamically Place Unique Ocean, Kingdom (ALWAYS on landmass centroid!), Mountain & Forest Labels!
    const computeLandCentroid = () => {
      let sx = 0, sy = 0, cnt = 0;
      for (let gy = 8; gy < this.gridH - 8; gy += 2) {
        for (let gx = 8; gx < this.gridW - 8; gx += 2) {
          if (this.heightmap[gy * this.gridW + gx] > this.seaLevel + 0.05) {
            sx += (gx / this.gridW) * this.mapW;
            sy += (gy / this.gridH) * this.mapH;
            cnt++;
          }
        }
      }
      if (cnt > 10) return { x: sx / cnt, y: sy / cnt };
      return { x: this.mapW * 0.50, y: this.mapH * 0.45 };
    };

    const findSpot = (isOcean) => {
      for (let t = 0; t < 200; t++) {
        const x = rng.range(240, this.mapW - 220);
        const y = rng.range(160, this.mapH - 160);
        const h = this.sampleHeight(x, y);
        const ok = isOcean ? h < this.seaLevel - 0.12 : h > this.seaLevel + 0.06;
        if (ok && !this.labels.some((l) => Math.hypot(l.x - x, l.y - y) < 160)) return { x, y };
      }
      return isOcean ? { x: this.mapW * 0.26, y: this.mapH * 0.54 } : computeLandCentroid();
    };

    const seaSpot = findSpot(true);
    this.labels.push({
      id: "lb_ocean_1",
      text: (customGazetteer?.sea) || forge.oceanLabel(seaSpot.y / this.mapH),
      x: seaSpot.x,
      y: seaSpot.y,
      style: "ocean",
      size: 24,
      curve: 0.15,
      rotation: rng.range(-0.08, 0.08),
    });

    const realmSpot = findSpot(false);
    this.labels.push({
      id: "lb_realm_1",
      text: (customGazetteer?.kingdom) || forge.kingdomLabel(realmSpot.y / this.mapH),
      x: realmSpot.x,
      y: realmSpot.y,
      style: "kingdom",
      size: 22,
      curve: 0.08,
      rotation: 0,
    });

    if (peakStarts.length) {
      const pk = peakStarts[0];
      this.labels.push({
        id: "lb_mtn_1",
        text: (customGazetteer?.mountains) || forge.mountainRangeLabel(pk.y / this.mapH),
        x: pk.x,
        y: Math.max(130, pk.y - 34),
        style: "region",
        size: 15,
        curve: 0.10,
        rotation: 0,
      });
    }

    if (forestSpots.length) {
      const fs = forestSpots[0];
      this.labels.push({
        id: "lb_for_1",
        text: (customGazetteer?.forest) || forge.forestLabel(fs.y / this.mapH),
        x: fs.x,
        y: fs.y + 34,
        style: "region",
        size: 14,
        curve: 0.06,
        rotation: 0,
      });
    }

    // Resolve any label-to-label bounding collisions so typography stays crisp (Compendium p. 25/28)
    this.resolveLabelCollisions();
  }

  // ==========================================================================
  // 2B. Procedural CITY BUILDER (Walls, Bastions, Streets, Docks & Diverse Painted Buildings)
  // ==========================================================================
  generateCity({ seed = cryptoSeed(), culture = "medieval", customCityBatch = null, autoPopulate = true } = {}) {
    this.studioMode = "city";
    this.seed = Number(seed) || cryptoSeed();
    this.culture = culture || "medieval";
    this.settings.showGrid = "none";
    const rng = new SeededRNG(this.seed);
    const forge = new GazetteerForge(cryptoSeed(), this.culture);
    const cityBatch = customCityBatch && customCityBatch.mode === "city" ? customCityBatch : forge.generateCityBatch(8);

    const gw = this.gridW, gh = this.gridH;
    for (let gy = 0; gy < gh; gy++) {
      for (let gx = 0; gx < gw; gx++) {
        const yn = gy / gh;
        const xn = gx / gw;
        const bay = yn > 0.78 + Math.sin(xn * 6.5 + this.seed) * 0.04 ? 0.28 : 0.62;
        this.heightmap[gy * gw + gx] = bay;
      }
    }
    this.seaLevel = 0.45;
    this.biomeCtx.clearRect(0, 0, this.mapW, this.mapH);
    this.stamps = [];
    this.splines = [];
    this.labels = [];

    const octx = this.modeOverlayCtx;
    octx.clearRect(0, 0, this.mapW, this.mapH);
    const cx = this.mapW * 0.5;
    const cy = this.mapH * 0.46;
    const wallR = 310;

    octx.save();
    octx.fillStyle = "rgba(130, 152, 96, 0.24)";
    octx.fillRect(0, 0, this.mapW, this.mapH * 0.78);

    const sides = 8;
    const wallPts = [];
    for (let i = 0; i < sides; i++) {
      const ang = (i / sides) * Math.PI * 2 + Math.PI / 8;
      const rad = wallR * (0.94 + rng.next() * 0.14);
      wallPts.push({ x: cx + Math.cos(ang) * rad * 1.24, y: cy + Math.sin(ang) * rad * 0.92 });
    }

    octx.fillStyle = "rgba(214, 198, 166, 0.88)";
    octx.beginPath();
    wallPts.forEach((p, i) => (i === 0 ? octx.moveTo(p.x, p.y) : octx.lineTo(p.x, p.y)));
    octx.closePath();
    octx.fill();

    octx.strokeStyle = "#B8A583";
    octx.lineWidth = 22;
    octx.lineCap = "round";
    for (let i = 0; i < sides; i += 2) {
      const p = wallPts[i];
      octx.beginPath();
      octx.moveTo(cx, cy);
      octx.lineTo(p.x + (p.x - cx) * 0.55, p.y + (p.y - cy) * 0.55);
      octx.stroke();
    }
    octx.strokeStyle = "#8C7A5B";
    octx.lineWidth = 2;
    for (let i = 0; i < sides; i += 2) {
      const p = wallPts[i];
      octx.beginPath();
      octx.moveTo(cx, cy);
      octx.lineTo(p.x + (p.x - cx) * 0.55, p.y + (p.y - cy) * 0.55);
      octx.stroke();
    }

    octx.fillStyle = "#D8C8A5";
    octx.strokeStyle = "#6E5D43";
    octx.lineWidth = 3;
    octx.beginPath();
    octx.arc(cx, cy, 86, 0, Math.PI * 2);
    octx.fill();
    octx.stroke();

    octx.shadowColor = "rgba(18, 12, 6, 0.45)";
    octx.shadowBlur = 14;
    octx.shadowOffsetX = 6;
    octx.shadowOffsetY = 8;
    octx.strokeStyle = "#4F463B";
    octx.lineWidth = 14;
    octx.beginPath();
    wallPts.forEach((p, i) => (i === 0 ? octx.moveTo(p.x, p.y) : octx.lineTo(p.x, p.y)));
    octx.closePath();
    octx.stroke();
    octx.shadowColor = "transparent";

    octx.strokeStyle = "#9C907D";
    octx.lineWidth = 8;
    octx.stroke();

    for (const p of wallPts) {
      octx.fillStyle = "#6B6052";
      octx.strokeStyle = "#261B12";
      octx.lineWidth = 2.4;
      octx.beginPath();
      octx.arc(p.x, p.y, 17, 0, Math.PI * 2);
      octx.fill();
      octx.stroke();
      octx.fillStyle = "#A89B86";
      octx.beginPath();
      octx.arc(p.x - 2, p.y - 2, 10, 0, Math.PI * 2);
      octx.fill();
    }

    octx.fillStyle = "#7D5B3B";
    octx.strokeStyle = "#2B1D12";
    octx.lineWidth = 1.6;
    for (let px = cx - 220; px <= cx + 220; px += 110) {
      octx.fillRect(px - 10, this.mapH * 0.76, 20, 92);
      octx.strokeRect(px - 10, this.mapH * 0.76, 20, 92);
    }
    octx.restore();

    const keepDef = STAMP_BY_ID["nb_city_keep"] || STAMP_CATALOG.find((s) => s.category === "topdown");
    const blockDef = STAMP_BY_ID["nb_city_block"] || STAMP_CATALOG.find((s) => s.category === "topdown");
    const manorDef = STAMP_BY_ID["nb_topdown_manor"] || blockDef;
    const cottageDef = STAMP_BY_ID["nb_topdown_cottage"] || blockDef;
    const towerDef = STAMP_BY_ID["nb_topdown_tower"] || blockDef;
    const pavilionDef = STAMP_BY_ID["nb_topdown_pavilion"] || blockDef;
    const forestDef = STAMP_BY_ID["nb_forest_pine"] || STAMP_CATALOG.find((s) => s.category === "forests");
    const shipDef = STAMP_BY_ID["nb_longship"] || STAMP_CATALOG.find((s) => s.category === "nautical");
    const caravelDef = STAMP_BY_ID["nb_nautical_caravel"] || shipDef;

    const venueSpots = [];
    if (autoPopulate) {
    if (keepDef) {
      this.stamps.push({ id: `ct_keep`, stampId: keepDef.id, x: cx, y: cy + 32, scale: 1.06, rotation: 0, flipX: false, opacity: 1 });
    }
    // Market pavilions around the central plaza edge
    if (pavilionDef) {
      this.stamps.push(
        { id: "ct_pav_1", stampId: pavilionDef.id, x: cx - 108, y: cy + 88, scale: 0.56, rotation: 0, flipX: false, opacity: 1 },
        { id: "ct_pav_2", stampId: pavilionDef.id, x: cx + 108, y: cy + 88, scale: 0.56, rotation: 0, flipX: true, opacity: 1 }
      );
    }
    // Painted bastion towers on the 4 main cardinal wall corners
    if (towerDef) {
      for (let i = 0; i < wallPts.length; i += 2) {
        const p = wallPts[i];
        this.stamps.push({ id: `ct_twr_${i}`, stampId: towerDef.id, x: p.x, y: p.y + 12, scale: 0.56, rotation: 0, flipX: false, opacity: 1 });
      }
    }

    // Diverse ring of Noble Manors, Guildhalls, Merchant Blocks, and Harbor/Tavern Cottages!
    const placedBlocks = [];
    for (let ring = 0; ring < 2; ring++) {
      const rDist = ring === 0 ? 178 : 268;
      const count = ring === 0 ? 8 : 13;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + ring * 0.25 + rng.range(-0.07, 0.07);
        const bx = cx + Math.cos(ang) * rDist * 1.18;
        const by = cy + Math.sin(ang) * rDist * 0.86;
        if (placedBlocks.some((b) => Math.hypot(b.x - bx, b.y - by) < 92)) continue;
        placedBlocks.push({ x: bx, y: by });

        // Pick varied architectural LEGO types by district ring & angle!
        let chosen = blockDef;
        if (ring === 0 && i % 2 === 0 && manorDef) chosen = manorDef;
        else if (ring === 1 && by > cy + 80 && cottageDef) chosen = cottageDef;
        else if (ring === 1 && i % 3 === 0 && cottageDef) chosen = cottageDef;

        if (chosen) {
          this.stamps.push({
            id: `ct_blk_${ring}_${i}`,
            stampId: chosen.id,
            x: bx,
            y: by + 26,
            scale: rng.range(0.56, 0.72),
            rotation: rng.pick([0, 90, -90, 180]),
            flipX: rng.next() > 0.5,
            opacity: 1,
          });
          if (venueSpots.length < 4 && (ring === 1 || i % 2 === 1)) {
            venueSpots.push({ x: bx, y: by });
          }
        }
      }
    }
    for (let i = 0; i < 14; i++) {
      const ang = rng.range(0, Math.PI * 2);
      const dist = rng.range(420, 620);
      const fx = cx + Math.cos(ang) * dist * 1.15;
      const fy = cy + Math.sin(ang) * dist * 0.72;
      if (fx > 90 && fx < this.mapW - 90 && fy > 110 && fy < this.mapH * 0.74 && forestDef) {
        this.stamps.push({ id: `ct_tr_${i}`, stampId: forestDef.id, x: fx, y: fy, scale: rng.range(0.52, 0.72), rotation: 0, flipX: rng.next() > 0.5, opacity: 1 });
      }
    }
    if (shipDef) {
      this.stamps.push({ id: "ct_ship_1", stampId: shipDef.id, x: cx - 155, y: this.mapH * 0.89, scale: 0.68, rotation: 0, flipX: false, opacity: 0.92 });
      this.stamps.push({ id: "ct_ship_2", stampId: caravelDef.id, x: cx + 185, y: this.mapH * 0.90, scale: 0.68, rotation: 0, flipX: true, opacity: 0.92 });
    }
    }

    this.mapTitle = cityBatch.title;
    this.mapSubtitle = cityBatch.subtitle;
    this.labels.push(
      { id: "ct_lb_1", text: cityBatch.citadel, x: cx, y: cy - 92, style: "kingdom", size: 17, curve: 0, rotation: 0 },
      { id: "ct_lb_2", text: cityBatch.ward, x: cx - 255, y: cy - 55, style: "region", size: 14, curve: 0, rotation: 0 },
      { id: "ct_lb_3", text: cityBatch.market, x: cx + 255, y: cy - 45, style: "region", size: 14, curve: 0, rotation: 0 },
      { id: "ct_lb_4", text: cityBatch.harbor, x: cx, y: this.mapH * 0.84, style: "ocean", size: 18, curve: 0.08, rotation: 0 }
    );
    // Place key Taverns, Guildhalls & Establishments from the City Name Forge!
    venueSpots.forEach((pt, idx) => {
      const vName = cityBatch.venues?.[idx];
      if (vName) {
        this.labels.push({
          id: `ct_vn_${idx}`,
          text: this.wrapMapLabel(vName, 16),
          x: pt.x,
          y: pt.y + 42,
          style: "city",
          size: 11.5,
          curve: 0,
          rotation: 0,
        });
      }
    });
    this.resolveLabelCollisions();

    this.dirtyTerrain = true;
    this.pushHistory();
    this.render();
  }

  // ==========================================================================
  // 2C. Procedural DUNGEON BUILDER (Stone Rooms, Corridors, Walls, Torches & Purpose Rooms)
  // ==========================================================================
  generateDungeon({ seed = cryptoSeed(), culture = "gothic", customDungeonBatch = null, autoPopulate = true } = {}) {
    this.studioMode = "dungeon";
    this.seed = Number(seed) || cryptoSeed();
    this.culture = culture || "gothic";
    this.settings.showGrid = "square";
    const rng = new SeededRNG(this.seed);
    const forge = new GazetteerForge(cryptoSeed(), this.culture);
    const dungBatch = customDungeonBatch && customDungeonBatch.mode === "dungeon" ? customDungeonBatch : forge.generateDungeonBatch(8);

    this.heightmap.fill(0.55);
    this.biomeCtx.clearRect(0, 0, this.mapW, this.mapH);
    this.stamps = [];
    this.splines = [];
    this.labels = [];

    const octx = this.modeOverlayCtx;
    octx.clearRect(0, 0, this.mapW, this.mapH);

    octx.save();
    octx.fillStyle = "#19181A";
    octx.fillRect(0, 0, this.mapW, this.mapH);
    octx.strokeStyle = "rgba(255, 240, 210, 0.05)";
    octx.lineWidth = 1;
    for (let i = -this.mapH; i < this.mapW; i += 24) {
      octx.beginPath();
      octx.moveTo(i, 0);
      octx.lineTo(i + this.mapH, this.mapH);
      octx.stroke();
    }

    const rooms = [];
    for (let tries = 0; tries < 90 && rooms.length < 8; tries++) {
      const rw = Math.floor(rng.range(4, 9)) * 32;
      const rh = Math.floor(rng.range(4, 7)) * 32;
      const rx = Math.floor(rng.range(4, (this.mapW - rw) / 32 - 4)) * 32;
      const ry = Math.floor(rng.range(5, (this.mapH - rh) / 32 - 4)) * 32;
      if (rooms.some((r) => rx < r.x + r.w + 48 && rx + rw + 48 > r.x && ry < r.y + r.h + 48 && ry + rh + 48 > r.y)) {
        continue;
      }
      rooms.push({ x: rx, y: ry, w: rw, h: rh, cx: rx + rw * 0.5, cy: ry + rh * 0.5 });
    }

    const drawFlagstoneRect = (x, y, w, h) => {
      octx.fillStyle = "#3E3934";
      octx.fillRect(x - 10, y - 10, w + 20, h + 20);
      octx.strokeStyle = "#0E0D0C";
      octx.lineWidth = 3;
      octx.strokeRect(x - 10, y - 10, w + 20, h + 20);
      octx.fillStyle = "#8D8475";
      octx.fillRect(x, y, w, h);
      octx.strokeStyle = "rgba(35, 28, 22, 0.34)";
      octx.lineWidth = 1;
      for (let tx = x; tx < x + w; tx += 32) {
        for (let ty = y; ty < y + h; ty += 32) {
          octx.strokeRect(tx, ty, Math.min(32, x + w - tx), Math.min(32, y + h - ty));
        }
      }
    };

    for (let i = 1; i < rooms.length; i++) {
      const a = rooms[i - 1];
      const b = rooms[i];
      const cw = 48;
      const x1 = Math.min(a.cx, b.cx);
      const x2 = Math.max(a.cx, b.cx);
      const y1 = Math.min(a.cy, b.cy);
      const y2 = Math.max(a.cy, b.cy);
      drawFlagstoneRect(x1 - cw * 0.5, a.cy - cw * 0.5, x2 - x1 + cw, cw);
      drawFlagstoneRect(b.cx - cw * 0.5, y1 - cw * 0.5, cw, y2 - y1 + cw);
    }

    for (const r of rooms) {
      drawFlagstoneRect(r.x, r.y, r.w, r.h);
      const glow = octx.createRadialGradient(r.cx, r.cy, 12, r.cx, r.cy, Math.max(r.w, r.h) * 0.65);
      glow.addColorStop(0, "rgba(255, 198, 108, 0.34)");
      glow.addColorStop(1, "rgba(0, 0, 0, 0.18)");
      octx.fillStyle = glow;
      octx.fillRect(r.x, r.y, r.w, r.h);
    }
    octx.restore();

    const altarDef = STAMP_BY_ID["nb_dungeon_altar"] || STAMP_CATALOG.find((s) => s.category === "dungeon");
    const circleDef = STAMP_BY_ID["nb_dungeon_circle"] || altarDef;
    const stairsDef = STAMP_BY_ID["nb_dungeon_stairs"] || STAMP_CATALOG.find((s) => s.category === "dungeon" && s.props.kind === "stairs");
    const pillarDef = STAMP_BY_ID["nb_dungeon_pillar"] || STAMP_CATALOG.find((s) => s.category === "dungeon" && s.props.kind === "pillar");

    const roomNames = dungBatch.rooms || ["ENTRY CRYPT", "GUARD BARRACKS", "SUNKEN CISTERN", "HALL OF PILLARS", "ALCHEMIST'S LABORATORY", "WARDEN'S STUDY", "ROYAL TREASURY VAULT", "ARCANE SANCTUM"];
    rooms.forEach((r, idx) => {
      if (autoPopulate) {
        if (idx === rooms.length - 1 && altarDef) {
          this.stamps.push({ id: "dg_altar", stampId: altarDef.id, x: r.cx, y: r.cy + 22, scale: 0.80, rotation: 0, flipX: false, opacity: 1 });
        } else if (idx === rooms.length - 2 && circleDef) {
          this.stamps.push({ id: "dg_circle", stampId: circleDef.id, x: r.cx, y: r.cy + 18, scale: 0.72, rotation: 0, flipX: false, opacity: 1 });
        } else if (idx === 0 && stairsDef) {
          this.stamps.push({ id: "dg_stairs", stampId: stairsDef.id, x: r.cx, y: r.cy + 14, scale: 0.74, rotation: 0, flipX: false, opacity: 1 });
        } else if (pillarDef && r.w >= 192) {
          this.stamps.push(
            { id: `dg_p1_${idx}`, stampId: pillarDef.id, x: r.x + 48, y: r.y + 52, scale: 0.58, rotation: 0, flipX: false, opacity: 1 },
            { id: `dg_p2_${idx}`, stampId: pillarDef.id, x: r.x + r.w - 48, y: r.y + 52, scale: 0.58, rotation: 0, flipX: false, opacity: 1 }
          );
        }
      }
      this.labels.push({
        id: `dg_lb_${idx}`,
        text: this.wrapMapLabel(roomNames[idx % roomNames.length], 16),
        x: r.cx,
        y: r.y + r.h + 22,
        style: "city",
        size: 13,
        curve: 0,
        rotation: 0,
      });
    });

    this.mapTitle = dungBatch.title;
    this.mapSubtitle = dungBatch.subtitle;
    this.resolveLabelCollisions();
    this.dirtyTerrain = true;
    this.pushHistory();
    this.render();
  }

  wrapMapLabel(text, maxChars = 16) {
    const clean = String(text || "").trim();
    if (clean.includes("\n") || clean.length <= maxChars) return clean;
    const words = clean.split(/\s+/);
    if (words.length < 2) return clean;
    const lines = [];
    let cur = words[0];
    for (let i = 1; i < words.length; i++) {
      if ((cur + " " + words[i]).length <= maxChars) {
        cur += " " + words[i];
      } else {
        lines.push(cur);
        cur = words[i];
      }
    }
    lines.push(cur);
    return lines.join("\n");
  }

  resolveLabelCollisions() {
    for (let pass = 0; pass < 6; pass++) {
      for (let i = 0; i < this.labels.length; i++) {
        for (let j = i + 1; j < this.labels.length; j++) {
          const a = this.labels[i];
          const b = this.labels[j];
          const aLines = (a.text || "").split(/\r?\n/);
          const bLines = (b.text || "").split(/\r?\n/);
          const aMax = Math.max(...aLines.map((s) => s.length), 4);
          const bMax = Math.max(...bLines.map((s) => s.length), 4);
          const wa = Math.max(70, aMax * (a.size || 14) * 0.62);
          const wb = Math.max(70, bMax * (b.size || 14) * 0.62);
          const ha = (a.size || 14) * 1.25 * aLines.length + 6;
          const hb = (b.size || 14) * 1.25 * bLines.length + 6;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const minX = (wa + wb) * 0.5 + 14;
          const minY = (ha + hb) * 0.5 + 10;
          if (Math.abs(dx) < minX && Math.abs(dy) < minY) {
            const pushY = (minY - Math.abs(dy)) * 0.55 + 4;
            const dir = dy >= 0 ? 1 : -1;
            a.y = Math.max(125, Math.min(this.mapH - 80, a.y - dir * pushY));
            b.y = Math.max(125, Math.min(this.mapH - 80, b.y + dir * pushY));
          }
        }
      }
    }
  }

  rerollAllNames(culture = this.culture) {
    this.culture = culture || "mixed";
    const forge = new GazetteerForge(cryptoSeed(), this.culture);
    this.mapTitle = forge.realmTitle();
    this.mapSubtitle = forge.subtitle();

    for (const lb of this.labels) {
      const yNorm = lb.y / this.mapH;
      if (lb.style === "ocean") lb.text = forge.oceanLabel(yNorm);
      else if (lb.style === "kingdom") lb.text = forge.kingdomLabel(yNorm);
      else if (lb.style === "region") lb.text = lb.id.includes("mtn") ? forge.mountainRangeLabel(yNorm) : forge.forestLabel(yNorm);
      else lb.text = forge.settlementName({ yNorm });
    }

    this.pushHistory();
    this.render();
  }

  // ==========================================================================
  // 2D. Hydrologically Sound Automated River Watershed Generator
  // ==========================================================================
  generateHydrologicalRivers(seed = cryptoSeed(), candidatePeaks = null) {
    const rng = new SeededRNG(seed + 733);
    // Keep non-river splines (roads, borders), replace rivers
    this.splines = this.splines.filter((s) => s.type !== "river");

    // Collect well-spaced high-elevation headwaters if not provided
    const sources = [];
    if (Array.isArray(candidatePeaks) && candidatePeaks.length) {
      for (const pk of candidatePeaks) {
        if (!sources.some((s) => Math.hypot(s.x - pk.x, s.y - pk.y) < 170)) sources.push(pk);
      }
    }
    for (let i = 0; i < 400 && sources.length < 7; i++) {
      const x = rng.range(130, this.mapW - 130);
      const y = rng.range(130, this.mapH - 130);
      const h = this.sampleHeight(x, y);
      if (h > this.seaLevel + 0.17 && !sources.some((s) => Math.hypot(s.x - x, s.y - y) < 175)) {
        sources.push({ x, y, h });
      }
    }

    // Find nearest ocean direction for pit-escape (guarantees rivers reach the sea!)
    const findSeaAngle = (x, y) => {
      let bestAng = 0;
      let bestDist = 1e9;
      for (let a = 0; a < 16; a++) {
        const ang = (a / 16) * Math.PI * 2;
        for (let r = 30; r <= 600; r += 30) {
          const tx = x + Math.cos(ang) * r;
          const ty = y + Math.sin(ang) * r;
          if (tx < 30 || tx > this.mapW - 30 || ty < 30 || ty > this.mapH - 30) break;
          if (this.sampleHeight(tx, ty) < this.seaLevel - 0.01) {
            if (r < bestDist) { bestDist = r; bestAng = ang; }
            break;
          }
        }
      }
      return bestAng;
    };

    // 2-pass Chaikin corner-cutting smoother for organic river meanders
    const smoothChaikin = (pts) => {
      let cur = pts;
      for (let pass = 0; pass < 2; pass++) {
        if (cur.length < 3) break;
        const next = [cur[0]];
        for (let i = 0; i < cur.length - 1; i++) {
          const a = cur[i], b = cur[i + 1];
          next.push({ x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25 });
          next.push({ x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75 });
        }
        next.push(cur[cur.length - 1]);
        cur = next;
      }
      return cur;
    };

    let riversMade = 0;
    for (const src of sources) {
      if (riversMade >= 5) break;
      const pts = [{ x: src.x, y: src.y }];
      let cx = src.x, cy = src.y;
      let prevAng = findSeaAngle(cx, cy);
      let reachedSea = false;

      for (let step = 0; step < 58; step++) {
        const curH = this.sampleHeight(cx, cy);
        const seaAng = findSeaAngle(cx, cy);
        let bestX = cx, bestY = cy, bestScore = 1e9, bestAng = prevAng;

        for (let a = 0; a < 12; a++) {
          const ang = (a / 12) * Math.PI * 2 + rng.range(-0.12, 0.12);
          const nx = cx + Math.cos(ang) * 20;
          const ny = cy + Math.sin(ang) * 20;
          if (nx < 48 || nx > this.mapW - 48 || ny < 48 || ny > this.mapH - 48) continue;
          // Prevent sharp U-turns
          const turn = Math.abs(Math.atan2(Math.sin(ang - prevAng), Math.cos(ang - prevAng)));
          if (turn > 1.75) continue;
          const nh = this.sampleHeight(nx, ny);
          const seaAlign = Math.abs(Math.atan2(Math.sin(ang - seaAng), Math.cos(ang - seaAng)));
          const score = nh + seaAlign * 0.025 + turn * 0.015;
          if (score < bestScore) {
            bestScore = score;
            bestX = nx;
            bestY = ny;
            bestAng = ang;
          }
        }

        if (bestX === cx && bestY === cy) break;
        cx = bestX;
        cy = bestY;
        prevAng = bestAng;
        pts.push({ x: cx, y: cy });
        if (this.sampleHeight(cx, cy) < this.seaLevel - 0.015) {
          reachedSea = true;
          break;
        }
      }

      if (reachedSea && pts.length >= 6) {
        this.splines.push({
          id: `rv_${Date.now()}_${riversMade}`,
          type: "river",
          points: smoothChaikin(pts),
          width: 5.2,
        });
        riversMade++;
      }
    }
  }

  // ==========================================================================
  // 3. High-Res Sub-Pixel Terrain & Crisp Dip-Pen Coastline Renderer (800x500)
  // ==========================================================================

  rebuildTerrainLayer() {
    const gw = this.gridW;
    const gh = this.gridH;
    const rw = 800; // 11.1x more pixels than 240x150 — razor-sharp hand-inked coastlines!
    const rh = 500;
    const theme = this.theme;
    const sea = this.seaLevel;

    const tmp = document.createElement("canvas");
    tmp.width = rw;
    tmp.height = rh;
    const tctx = tmp.getContext("2d");
    const img = tctx.createImageData(rw, rh);
    const data = img.data;

    // Bilinearly sample heightfield into high-res buffer + subtle coastal micro-detail
    const hiH = new Float32Array(rw * rh);
    const microNoise = new Noise2D((this.seed || 4207) + 331);
    const sxRatio = (gw - 1) / (rw - 1);
    const syRatio = (gh - 1) / (rh - 1);

    for (let y = 0; y < rh; y++) {
      const gy = y * syRatio;
      const y0 = Math.floor(gy);
      const y1 = Math.min(gh - 1, y0 + 1);
      const ty = gy - y0;
      const row0 = y0 * gw;
      const row1 = y1 * gw;
      for (let x = 0; x < rw; x++) {
        const gx = x * sxRatio;
        const x0 = Math.floor(gx);
        const x1 = Math.min(gw - 1, x0 + 1);
        const tx = gx - x0;
        const h00 = this.heightmap[row0 + x0];
        const h10 = this.heightmap[row0 + x1];
        const h01 = this.heightmap[row1 + x0];
        const h11 = this.heightmap[row1 + x1];
        const base = (h00 * (1 - tx) + h10 * tx) * (1 - ty) + (h01 * (1 - tx) + h11 * tx) * ty;
        // Organic micro-coastline crinkles near sea level (eliminates smooth plastic curves!)
        const nearCoast = Math.abs(base - sea) < 0.08 ? 1 : 0;
        const micro = nearCoast ? (microNoise.fbm(x * 0.035, y * 0.035, 2) - 0.5) * 0.026 : 0;
        hiH[y * rw + x] = base + micro;
      }
    }

    // High-res distance-to-land chamfer pass for crisp thin copperplate ripples
    const distToLand = new Float32Array(rw * rh);
    const INF = 999;
    for (let i = 0; i < rw * rh; i++) {
      distToLand[i] = hiH[i] >= sea ? 0 : INF;
    }
    for (let y = 1; y < rh - 1; y++) {
      const row = y * rw;
      for (let x = 1; x < rw - 1; x++) {
        const idx = row + x;
        if (distToLand[idx] === 0) continue;
        const m = Math.min(
          distToLand[idx - 1] + 1,
          distToLand[idx - rw] + 1,
          distToLand[idx - rw - 1] + 1.414,
          distToLand[idx - rw + 1] + 1.414
        );
        if (m < distToLand[idx]) distToLand[idx] = m;
      }
    }
    for (let y = rh - 2; y >= 1; y--) {
      const row = y * rw;
      for (let x = rw - 2; x >= 1; x--) {
        const idx = row + x;
        if (distToLand[idx] === 0) continue;
        const m = Math.min(
          distToLand[idx + 1] + 1,
          distToLand[idx + rw] + 1,
          distToLand[idx + rw + 1] + 1.414,
          distToLand[idx + rw - 1] + 1.414
        );
        if (m < distToLand[idx]) distToLand[idx] = m;
      }
    }

    const [sdR, sdG, sdB] = theme.seaDeep;
    const [smR, smG, smB] = theme.seaMid;
    const [ssR, ssG, ssB] = theme.seaShallow;
    const [lhR, lhG, lhB] = theme.landHigh;
    const [pbR, pbG, pbB] = theme.parchmentBase;

    const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
    const mottleNoise = new Noise2D((this.seed || 4207) + 911);

    for (let y = 0; y < rh; y++) {
      const row = y * rw;
      for (let x = 0; x < rw; x++) {
        const idx = row + x;
        const h = hiH[idx];
        const pi = idx * 4;

        if (h < sea) {
          const d = distToLand[idx];
          const shallowT = Math.max(0, 1 - d / 44);
          const midT = Math.max(0, 1 - d / 118);
          const wash = (mottleNoise.fbm(x * 0.007, y * 0.007, 3) - 0.5) * 24;
          let r = lerp(sdR, smR, midT) + wash * 0.65;
          let g = lerp(sdG, smG, midT) + wash * 0.90;
          let b = lerp(sdB, smB, midT) + wash * 1.05;
          r = lerp(r, ssR, shallowT * 0.85);
          g = lerp(g, ssG, shallowT * 0.85);
          b = lerp(b, ssB, shallowT * 0.85);

          // Crisp soft dark outer coast halo lifting landmass cleanly off the sea
          if (d < 9.5 && (theme.id === "world_of_wonder" || theme.id === "sovereign_atlas" || theme.id === "iron_crown")) {
            const haloT = (1 - d / 9.5) * (theme.id === "world_of_wonder" ? 0.34 : 0.22);
            r = lerp(r, 12, haloT);
            g = lerp(g, 14, haloT);
            b = lerp(b, 16, haloT);
          }

          // Delicate, razor-thin hand-inked coastal ripples at d ≈ 6.5, 14.0, 22.5
          if (this.settings.showRipples && this.settings.rippleIntensity > 0) {
            const rip =
              (Math.abs(d - 6.5) < 0.72 ? 0.52 : 0) +
              (Math.abs(d - 14.0) < 0.65 ? 0.34 : 0) +
              (Math.abs(d - 22.5) < 0.58 ? 0.18 : 0);
            if (rip > 0) {
              const strength = rip * this.settings.rippleIntensity;
              if (theme.id === "sovereign_atlas" || theme.id === "world_of_wonder") {
                r = lerp(r, 238, strength * 0.55);
                g = lerp(g, 245, strength * 0.55);
                b = lerp(b, 246, strength * 0.55);
              } else if (theme.id === "iron_crown") {
                r = lerp(r, 204, strength * 0.28);
                g = lerp(g, 184, strength * 0.28);
                b = lerp(b, 134, strength * 0.28);
              } else {
                r = lerp(r, 38, strength * 0.50);
                g = lerp(g, 26, strength * 0.50);
                b = lerp(b, 16, strength * 0.50);
              }
            }
          }

          data[pi] = Math.max(0, Math.min(255, r));
          data[pi + 1] = Math.max(0, Math.min(255, g));
          data[pi + 2] = Math.max(0, Math.min(255, b));
          data[pi + 3] = theme.id === "chronicler_vellum" ? 135 : theme.id === "iron_crown" ? 242 : 225;
        } else {
          const elev = Math.min(1, (h - sea) / (1 - sea));
          // Razor-sharp 1-pixel dip-pen coastline at 800x500 (~2px on 1600x1000!)
          const isCoast =
            (x > 0 && hiH[idx - 1] < sea) ||
            (x < rw - 1 && hiH[idx + 1] < sea) ||
            (y > 0 && hiH[idx - rw] < sea) ||
            (y < rh - 1 && hiH[idx + rw] < sea);

          if (isCoast) {
            data[pi] = theme.id === "obsidian_folio" ? 214 : 36;
            data[pi + 1] = theme.id === "obsidian_folio" ? 181 : 24;
            data[pi + 2] = theme.id === "obsidian_folio" ? 110 : 14;
            data[pi + 3] = 242;
          } else {
            const hx = (x < rw - 1 ? hiH[idx + 1] : h) - (x > 0 ? hiH[idx - 1] : h);
            const hy = (y < rh - 1 ? hiH[idx + rw] : h) - (y > 0 ? hiH[idx - rw] : h);
            const shade = (-hx - hy) * 320;
            const coastGlow = elev < 0.05 ? (1 - elev / 0.05) * 15 : 0;
            const r = lerp(pbR, lhR, elev * 0.85) + shade + coastGlow;
            const g = lerp(pbG, lhG, elev * 0.85) + shade * 0.9 + coastGlow * 0.85;
            const b = lerp(pbB, lhB, elev * 0.85) + shade * 0.8 + coastGlow * 0.55;
            data[pi] = Math.max(0, Math.min(255, r));
            data[pi + 1] = Math.max(0, Math.min(255, g));
            data[pi + 2] = Math.max(0, Math.min(255, b));
            data[pi + 3] = 178;
          }
        }
      }
    }

    tctx.putImageData(img, 0, 0);

    const ctx = this.terrainCanvas.getContext("2d");
    ctx.clearRect(0, 0, this.mapW, this.mapH);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(tmp, 0, 0, this.mapW, this.mapH);

    this.dirtyTerrain = false;
  }

  // ==========================================================================
  // 4. Interactive Brushes (Heightfield Sculpt + Biome Paint)
  // ==========================================================================

  sculptTerrain(mapX, mapY, radius, delta) {
    const gx0 = Math.floor(((mapX - radius) / this.mapW) * this.gridW);
    const gx1 = Math.ceil(((mapX + radius) / this.mapW) * this.gridW);
    const gy0 = Math.floor(((mapY - radius) / this.mapH) * this.gridH);
    const gy1 = Math.ceil(((mapY + radius) / this.mapH) * this.gridH);
    const rGrid = (radius / this.mapW) * this.gridW;

    for (let gy = Math.max(2, gy0); gy <= Math.min(this.gridH - 3, gy1); gy++) {
      for (let gx = Math.max(2, gx0); gx <= Math.min(this.gridW - 3, gx1); gx++) {
        const cx = (gx / this.gridW) * this.mapW;
        const cy = (gy / this.gridH) * this.mapH;
        const d = Math.hypot(cx - mapX, cy - mapY) / radius;
        if (d >= 1) continue;
        const falloff = (1 - d * d) * (1 - d * d);
        const idx = gy * this.gridW + gx;
        this.heightmap[idx] = Math.max(0, Math.min(1, this.heightmap[idx] + delta * falloff));
      }
    }
    this.dirtyTerrain = true;
  }

  paintBiome(mapX, mapY, radius, biomeKey) {
    const brush = BIOME_BRUSHES[biomeKey];
    if (!brush) return;
    const ctx = this.biomeCtx;
    ctx.save();
    if (brush.color === "erase") {
      ctx.globalCompositeOperation = "destination-out";
      const grad = ctx.createRadialGradient(mapX, mapY, radius * 0.1, mapX, mapY, radius);
      grad.addColorStop(0, "rgba(0,0,0,0.45)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
    } else {
      const grad = ctx.createRadialGradient(mapX, mapY, radius * 0.1, mapX, mapY, radius);
      grad.addColorStop(0, brush.color);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
    }
    ctx.beginPath();
    ctx.arc(mapX, mapY, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ==========================================================================
  // 5. Master Render Pipeline
  // ==========================================================================

  render() {
    if (this.dirtyParchment) this.buildParchmentTexture();
    if (this.dirtyTerrain) this.rebuildTerrainLayer();

    const ctx = this.ctx;
    const cw = this.canvas.width;
    const ch = this.canvas.height;

    // Dark desk backdrop around map
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#12100E";
    ctx.fillRect(0, 0, cw, ch);

    ctx.save();
    ctx.translate(this.camera.x, this.camera.y);
    ctx.scale(this.camera.zoom, this.camera.zoom);

    // Drop shadow beneath parchment sheet
    ctx.shadowColor = "rgba(0,0,0,0.65)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = "#1E1915";
    ctx.fillRect(0, 0, this.mapW, this.mapH);
    ctx.shadowColor = "transparent";

    // Layer 1: Aged Parchment Substrate
    ctx.drawImage(this.parchmentCanvas, 0, 0);

    // Layer 2: Heightfield Ocean + Bathymetry + Coastal Ripples + Ink Shoreline
    ctx.drawImage(this.terrainCanvas, 0, 0);

    // Layer 2B: City Builder / Dungeon Builder Architectural Substrate
    if (this.studioMode !== "world") {
      ctx.drawImage(this.modeOverlayCanvas, 0, 0);
    }

    // Layer 3: Watercolor Biome Washes (masked gently with multiply/normal)
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.drawImage(this.biomeCanvas, 0, 0);
    ctx.restore();

    // Layer 4: Rhumb Lines (classic Renaissance sea navigator lines)
    if (this.settings.showRhumbLines) {
      this.drawRhumbLines(ctx);
    }

    // Layer 5: Grid Overlay (Square / Hex / Lat-Lon Graticule)
    if (this.settings.showGrid !== "none") {
      this.drawGridOverlay(ctx);
    }

    // Layer 6: Splines (Tapered Rivers, Dashed Roads, Political Borders)
    if (this.settings.showSplines) {
      this.drawSplines(ctx);
    }

    // Layer 7: Y-Sorted Hand-Inked Stamps (2.5D Painter's Algorithm!)
    if (this.settings.showStamps) {
      this.drawStamps(ctx);
    }

    // Layer 7B: Unified Aged Parchment Multiply Overglaze + Subtle Folio Spine Crease (Compendium p. 29)
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = this.theme.id === "obsidian_folio" ? 0.08 : 0.22;
    ctx.drawImage(this.parchmentCanvas, 0, 0);
    ctx.restore();

    ctx.save();
    const foldGrad = ctx.createLinearGradient(this.mapW * 0.5 - 24, 0, this.mapW * 0.5 + 24, 0);
    foldGrad.addColorStop(0, "rgba(0,0,0,0)");
    foldGrad.addColorStop(0.48, "rgba(28,18,8,0.11)");
    foldGrad.addColorStop(0.52, "rgba(255,245,220,0.08)");
    foldGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = foldGrad;
    ctx.fillRect(this.mapW * 0.5 - 24, 28, 48, this.mapH - 56);
    ctx.restore();

    // Layer 8: Calligraphic Arched Labels
    if (this.settings.showLabels) {
      this.drawLabels(ctx);
    }

    // Layer 9: Aged Paper Vignette + Ornate Cartographic Border + Compass + Scalebar + Cartouche
    this.drawVignette(ctx);
    if (this.settings.showFrame) {
      this.drawOrnateFrame(ctx);
    }
    if (this.settings.showCompass) {
      this.drawCornerCompass(ctx, this.compass.x, this.compass.y, 58 * (this.compass.scale || 1));
    }
    if (this.settings.showScaleBar) {
      this.drawScaleBar(ctx, 76, this.mapH - 72);
    }

    // Brush preview ring
    if (this.brushPreview.visible && this.hoverPos) {
      ctx.save();
      ctx.strokeStyle = "rgba(235, 196, 108, 0.85)";
      ctx.lineWidth = 2 / this.camera.zoom;
      ctx.setLineDash([6 / this.camera.zoom, 4 / this.camera.zoom]);
      ctx.beginPath();
      ctx.arc(this.hoverPos.x, this.hoverPos.y, this.brushPreview.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  drawRhumbLines(ctx) {
    const cx = this.compass.x;
    const cy = this.compass.y;
    ctx.save();
    ctx.strokeStyle = (this.theme.id === "sovereign_atlas" || this.theme.id === "world_of_wonder") ? "rgba(230,242,246,0.14)" : "rgba(65,45,28,0.10)";
    ctx.lineWidth = 0.85;
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * 2000, cy + Math.sin(ang) * 2000);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawGridOverlay(ctx) {
    const mode = this.settings.showGrid;
    ctx.save();
    ctx.strokeStyle = this.theme.inkMuted;
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 0.9;
    const step = 64;

    if (mode === "square" || mode === "graticule") {
      const s = mode === "graticule" ? 160 : step;
      for (let x = s; x < this.mapW; x += s) {
        ctx.beginPath();
        ctx.moveTo(x, 36);
        ctx.lineTo(x, this.mapH - 36);
        ctx.stroke();
      }
      for (let y = s; y < this.mapH; y += s) {
        ctx.beginPath();
        ctx.moveTo(36, y);
        ctx.lineTo(this.mapW - 36, y);
        ctx.stroke();
      }
    } else if (mode === "hex") {
      const r = 38;
      const dx = r * 1.5;
      const dy = r * Math.sqrt(3);
      for (let col = 0; col * dx < this.mapW + r; col++) {
        for (let row = 0; row * dy < this.mapH + r; row++) {
          const cx = col * dx + 40;
          const cy = row * dy + (col % 2 ? dy * 0.5 : 0) + 40;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            const px = cx + r * Math.cos(a);
            const py = cy + r * Math.sin(a);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  drawSplines(ctx) {
    const all = this.activeSpline ? [...this.splines, this.activeSpline] : this.splines;
    const theme = this.theme;

    for (const sp of all) {
      if (!sp.points || sp.points.length < 2) continue;
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      if (sp.type === "river") {
        // Source-to-mouth tapered river with dark bank outline + inner water highlight!
        const n = sp.points.length;
        for (let i = 0; i < n - 1; i++) {
          const t = (i + 1) / (n - 1);
          const w = 1.4 + t * (sp.width || 5.5);
          const p0 = sp.points[i];
          const p1 = sp.points[i + 1];

          ctx.strokeStyle = theme.coastInk;
          ctx.lineWidth = w + 1.8;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();

          ctx.strokeStyle = theme.riverColor;
          ctx.lineWidth = w;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      } else {
        ctx.beginPath();
        ctx.moveTo(sp.points[0].x, sp.points[0].y);
        for (let i = 1; i < sp.points.length; i++) {
          const prev = sp.points[i - 1];
          const cur = sp.points[i];
          const mx = (prev.x + cur.x) * 0.5;
          const my = (prev.y + cur.y) * 0.5;
          ctx.quadraticCurveTo(prev.x, prev.y, mx, my);
        }
        const last = sp.points[sp.points.length - 1];
        ctx.lineTo(last.x, last.y);

        if (sp.type === "road") {
          ctx.strokeStyle = theme.roadColor;
          ctx.lineWidth = sp.width || 2.2;
          ctx.setLineDash([7, 5]);
        } else if (sp.type === "border") {
          ctx.strokeStyle = theme.borderColor;
          ctx.lineWidth = sp.width || 3.2;
          ctx.setLineDash([14, 6, 3, 6]);
          ctx.globalAlpha = 0.78;
        } else {
          ctx.strokeStyle = theme.inkMuted;
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 7]);
        }
        ctx.stroke();
      }

      // Highlight selected spline
      if (this.selectedEntity && this.selectedEntity.kind === "spline" && this.selectedEntity.id === sp.id) {
        ctx.strokeStyle = "#F5C451";
        ctx.lineWidth = (sp.width || 3) + 4;
        ctx.globalAlpha = 0.45;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(sp.points[0].x, sp.points[0].y);
        for (let i = 1; i < sp.points.length; i++) ctx.lineTo(sp.points[i].x, sp.points[i].y);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawStamps(ctx) {
    const theme = this.theme;
    // Y-coordinate back-to-front depth sorting!
    const sorted = [...this.stamps].sort((a, b) => a.y - b.y);
    for (const st of sorted) {
      const sprite = getStampSprite(st.stampId, theme);
      const def = STAMP_BY_ID[st.stampId];
      if (!sprite || !def) continue;

      const gs = this.globalObjectScale || 1.0;
      const dw = def.baseWidth * st.scale * gs;
      const dh = def.baseHeight * st.scale * gs;

      ctx.save();
      ctx.globalAlpha = st.opacity ?? 1;
      ctx.translate(st.x, st.y);
      if (st.rotation) ctx.rotate((st.rotation * Math.PI) / 180);
      if (st.flipX) ctx.scale(-1, 1);
      ctx.drawImage(sprite, -dw * 0.5, -dh * 0.72, dw, dh);

      // Selection ring + brass corner resize handle!
      if (this.selectedEntity && this.selectedEntity.kind === "stamp" && this.selectedEntity.id === st.id) {
        ctx.strokeStyle = "#F5C451";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.strokeRect(-dw * 0.5, -dh * 0.72, dw, dh);
        ctx.setLineDash([]);
        // Bottom-right drag-to-resize handle
        const hx = dw * 0.5;
        const hy = dh * 0.28;
        ctx.fillStyle = "#F5C451";
        ctx.strokeStyle = "#18130c";
        ctx.lineWidth = 1.6;
        ctx.fillRect(hx - 6, hy - 6, 12, 12);
        ctx.strokeRect(hx - 6, hy - 6, 12, 12);
      }
      ctx.restore();
    }
  }

  drawLabels(ctx) {
    const theme = this.theme;
    for (const lb of this.labels) {
      ctx.save();
      ctx.translate(lb.x, lb.y);
      if (lb.rotation) ctx.rotate(lb.rotation);

      const isOcean = lb.style === "ocean";
      const isKingdom = lb.style === "kingdom";
      const fontFamily = isOcean || isKingdom
        ? "'Cinzel Decorative', 'Cinzel', Georgia, serif"
        : "'Cinzel', 'IM Fell English', Georgia, serif";
      const weight = isKingdom || lb.style === "city" ? "700" : "600";
      const italic = isOcean ? "italic " : "";
      ctx.font = `${italic}${weight} ${lb.size}px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const fill = isOcean ? theme.oceanLabelColor : isKingdom ? theme.accent : theme.ink;
      const halo = isOcean ? theme.oceanLabelHalo : theme.labelHalo;

      const text = lb.text || "";
      const lines = text.split(/\r?\n/);
      const lineH = lb.size * 1.18;
      const startY = -((lines.length - 1) * lineH) * 0.5;
      const curve = lb.curve || 0;

      if (Math.abs(curve) > 0.01 && text.length > 2) {
        // Arched calligraphic text along concentric circular arcs (supports multi-line!)
        const baseRadius = 120 / curve;
        lines.forEach((lineText, li) => {
          if (!lineText) return;
          const yOff = startY + li * lineH;
          const radius = baseRadius - yOff;
          const charWidths = [...lineText].map((ch) => ctx.measureText(ch).width + (isOcean ? 4 : 2));
          const totalW = charWidths.reduce((a, b) => a + b, 0);
          const totalAngle = totalW / radius;
          let curAngle = -totalAngle * 0.5;

          for (let i = 0; i < lineText.length; i++) {
            const cw = charWidths[i];
            const a = curAngle + (cw * 0.5) / radius;
            ctx.save();
            ctx.translate(0, baseRadius);
            ctx.rotate(a);
            ctx.translate(0, -radius);
            ctx.lineWidth = 4;
            ctx.strokeStyle = halo;
            ctx.strokeText(lineText[i], 0, 0);
            ctx.fillStyle = fill;
            ctx.fillText(lineText[i], 0, 0);
            ctx.restore();
            curAngle += cw / radius;
          }
        });
      } else {
        ctx.lineWidth = 4;
        ctx.strokeStyle = halo;
        ctx.fillStyle = fill;
        lines.forEach((lineText, li) => {
          const ly = startY + li * lineH;
          ctx.strokeText(lineText, 0, ly);
          ctx.fillText(lineText, 0, ly);
        });
      }

      if (this.selectedEntity && this.selectedEntity.kind === "label" && this.selectedEntity.id === lb.id) {
        const w = ctx.measureText(text).width + 20;
        ctx.strokeStyle = "#F5C451";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 3]);
        ctx.strokeRect(-w * 0.5, -lb.size * 0.7, w, lb.size * 1.4);
      }
      ctx.restore();
    }
  }

  drawVignette(ctx) {
    if (this.settings.vignetteStrength <= 0) return;
    ctx.save();
    const grad = ctx.createRadialGradient(
      this.mapW * 0.5, this.mapH * 0.5, this.mapW * 0.32,
      this.mapW * 0.5, this.mapH * 0.5, this.mapW * 0.68
    );
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(1, this.theme.vignette);
    ctx.globalAlpha = this.settings.vignetteStrength;
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.mapW, this.mapH);
    ctx.restore();
  }

  drawOrnateFrame(ctx) {
    const t = this.theme;
    const w = this.mapW;
    const h = this.mapH;
    const m1 = 18;
    const m2 = 28;

    ctx.save();
    // Outer & inner cartographic rules
    ctx.strokeStyle = t.ink;
    ctx.lineWidth = 3;
    ctx.strokeRect(m1, m1, w - m1 * 2, h - m1 * 2);
    ctx.lineWidth = 1.2;
    ctx.strokeRect(m2, m2, w - m2 * 2, h - m2 * 2);

    // Alternating antique degree-bar ticks between rules
    ctx.fillStyle = t.ink;
    const tickStep = 48;
    for (let x = m2; x < w - m2; x += tickStep * 2) {
      const seg = Math.min(tickStep, w - m2 - x);
      ctx.fillRect(x, m1, seg, m2 - m1);
      ctx.fillRect(x, h - m2, seg, m2 - m1);
    }
    for (let y = m2; y < h - m2; y += tickStep * 2) {
      const seg = Math.min(tickStep, h - m2 - y);
      ctx.fillRect(m1, y, m2 - m1, seg);
      ctx.fillRect(w - m2, y, m2 - m1, seg);
    }

    // Corner heraldic medallions (Compendium p. 26-29)
    const corners = [[m1 + 5, m1 + 5], [w - m1 - 5, m1 + 5], [m1 + 5, h - m1 - 5], [w - m1 - 5, h - m1 - 5]];
    for (const [cx0, cy0] of corners) {
      ctx.fillStyle = t.accent;
      ctx.beginPath();
      ctx.arc(cx0, cy0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = t.ink;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Ornate Map Title Cartouche (Top-Left)
    if (this.mapTitle) {
      const cx = 236;
      const cy = 86;
      const cw = 360;
      const ch = 74;
      ctx.fillStyle = t.id === "obsidian_folio" ? "rgba(24,20,17,0.92)" : "rgba(245,235,212,0.92)";
      ctx.strokeStyle = t.ink;
      ctx.lineWidth = 2;
      ctx.fillRect(cx - cw * 0.5, cy - ch * 0.5, cw, ch);
      ctx.strokeRect(cx - cw * 0.5, cy - ch * 0.5, cw, ch);
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - cw * 0.5 + 5, cy - ch * 0.5 + 5, cw - 10, ch - 10);

      ctx.fillStyle = t.ink;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "700 20px 'Cinzel Decorative', 'Cinzel', Georgia, serif";
      ctx.fillText(this.mapTitle, cx, cy - 8, cw - 24);
      ctx.font = "italic 12px 'IM Fell English', Georgia, serif";
      ctx.fillStyle = t.accent;
      ctx.fillText(this.mapSubtitle, cx, cy + 16, cw - 24);

      if (this.selectedEntity && this.selectedEntity.kind === "cartouche") {
        ctx.strokeStyle = "#F5C451";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(cx - cw * 0.5 - 4, cy - ch * 0.5 - 4, cw + 8, ch + 8);
      }
    }
    ctx.restore();
  }

  drawCornerCompass(ctx, cx, cy, r) {
    const t = this.theme;
    const painted = getPaintedSpriteImage("nb_compass_rose");
    ctx.save();
    ctx.translate(cx, cy);
    if (this.compass.rotation) ctx.rotate((this.compass.rotation * Math.PI) / 180);

    if (painted) {
      const size = r * 2.45;
      ctx.drawImage(painted, -size * 0.5, -size * 0.5, size, size);
    } else {
      ctx.strokeStyle = t.ink;
      ctx.fillStyle = t.id === "obsidian_folio" ? "rgba(24,20,17,0.75)" : "rgba(245,236,214,0.72)";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.stroke();

      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
        const len = i % 2 === 0 ? r : r * 0.66;
        const side = r * 0.16;
        ctx.fillStyle = i % 2 === 0 ? t.ink : t.accent;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a - 0.35) * side, Math.sin(a - 0.35) * side);
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = t.id === "obsidian_folio" ? "#473C2D" : "#F6EEDB";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a + 0.35) * side, Math.sin(a + 0.35) * side);
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.fillStyle = t.ink;
      ctx.font = "700 13px 'Cinzel', Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("N", 0, -r - 8);
    }

    if (this.selectedEntity && this.selectedEntity.kind === "compass") {
      ctx.strokeStyle = "#F5C451";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.28, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawScaleBar(ctx, x, y) {
    const t = this.theme;
    ctx.save();
    ctx.fillStyle = t.id === "obsidian_folio" ? "rgba(24,20,17,0.85)" : "rgba(245,236,214,0.85)";
    ctx.strokeStyle = t.ink;
    ctx.lineWidth = 1.2;
    ctx.fillRect(x - 14, y - 22, 232, 44);
    ctx.strokeRect(x - 14, y - 22, 232, 44);

    const segW = 45;
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 === 0 ? t.ink : "#F5ECD7";
      ctx.fillRect(x + i * segW, y, segW, 7);
      ctx.strokeRect(x + i * segW, y, segW, 7);
    }
    ctx.fillStyle = t.ink;
    ctx.font = "700 10px 'Cinzel', Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("0", x, y - 7);
    ctx.fillText("100", x + segW * 2, y - 7);
    ctx.fillText("200 LEAGUES", x + segW * 4 - 4, y - 7);
    ctx.restore();
  }

  // ==========================================================================
  // 6. History (Undo/Redo), Hit-Testing & Exports
  // ==========================================================================

  pushHistory() {
    const snap = {
      heightmap: new Float32Array(this.heightmap),
      biomeImageData: this.biomeCtx.getImageData(0, 0, this.mapW, this.mapH),
      stamps: JSON.parse(JSON.stringify(this.stamps)),
      splines: JSON.parse(JSON.stringify(this.splines)),
      labels: JSON.parse(JSON.stringify(this.labels)),
      seaLevel: this.seaLevel,
      mapTitle: this.mapTitle,
      mapSubtitle: this.mapSubtitle,
      themeId: this.themeId,
      compass: { ...this.compass },
      studioMode: this.studioMode,
    };
    this.history = this.history.slice(0, this.historyIndex + 1);
    this.history.push(snap);
    if (this.history.length > 30) this.history.shift();
    this.historyIndex = this.history.length - 1;
  }

  canUndo() {
    return this.historyIndex > 0;
  }

  canRedo() {
    return this.historyIndex >= 0 && this.historyIndex < this.history.length - 1;
  }

  undo() {
    if (!this.canUndo()) return false;
    this.historyIndex--;
    this.restoreSnapshot(this.history[this.historyIndex]);
    return true;
  }

  redo() {
    if (!this.canRedo()) return false;
    this.historyIndex++;
    this.restoreSnapshot(this.history[this.historyIndex]);
    return true;
  }

  restoreSnapshot(snap) {
    this.heightmap = new Float32Array(snap.heightmap);
    if (snap.biomeImageData) {
      this.biomeCtx.putImageData(snap.biomeImageData, 0, 0);
    } else {
      this.biomeCtx.clearRect(0, 0, this.mapW, this.mapH);
    }
    this.stamps = JSON.parse(JSON.stringify(snap.stamps));
    this.splines = JSON.parse(JSON.stringify(snap.splines));
    this.labels = JSON.parse(JSON.stringify(snap.labels));
    this.seaLevel = snap.seaLevel;
    if (typeof snap.mapTitle === "string") this.mapTitle = snap.mapTitle;
    if (typeof snap.mapSubtitle === "string") this.mapSubtitle = snap.mapSubtitle;
    if (snap.compass) this.compass = { ...snap.compass };
    if (snap.studioMode) this.studioMode = snap.studioMode;
    if (snap.themeId && snap.themeId !== this.themeId) {
      this.themeId = snap.themeId;
      clearStampCache();
      this.dirtyParchment = true;
    }
    this.selectedEntity = null;
    this.dirtyTerrain = true;
    this.render();
  }

  hitTestResizeHandle(mapX, mapY) {
    if (!this.selectedEntity || this.selectedEntity.kind !== "stamp") return null;
    const st = this.stamps.find((s) => s.id === this.selectedEntity.id);
    if (!st) return null;
    const def = STAMP_BY_ID[st.stampId];
    if (!def) return null;
    const dw = def.baseWidth * st.scale;
    const dh = def.baseHeight * st.scale;
    const hx = st.x + dw * 0.5;
    const hy = st.y + dh * 0.28;
    if (Math.hypot(mapX - hx, mapY - hy) <= 18 / Math.max(0.3, this.camera.zoom)) {
      return st;
    }
    return null;
  }

  hitTest(mapX, mapY) {
    // 0. Check movable Compass Rose
    if (this.settings.showCompass) {
      const cr = 68 * (this.compass.scale || 1);
      if (Math.hypot(mapX - this.compass.x, mapY - this.compass.y) <= cr) {
        return { kind: "compass", id: "compass", entity: this.compass };
      }
    }
    // 1. Check top-left title cartouche
    if (this.settings.showFrame && this.mapTitle) {
      if (mapX >= 56 && mapX <= 416 && mapY >= 49 && mapY <= 123) {
        return { kind: "cartouche", id: "cartouche", entity: { x: 236, y: 86 } };
      }
    }
    // 2. Check labels (topmost first, supports multi-line labels!)
    for (let i = this.labels.length - 1; i >= 0; i--) {
      const lb = this.labels[i];
      const lines = (lb.text || "").split(/\r?\n/);
      const maxLen = Math.max(...lines.map((s) => s.length), 3);
      const halfW = maxLen * lb.size * 0.38 + 22;
      const halfH = (lines.length * lb.size * 1.18) * 0.55 + 10;
      if (Math.abs(mapX - lb.x) < halfW && Math.abs(mapY - lb.y) < halfH) {
        return { kind: "label", id: lb.id, entity: lb };
      }
    }
    // 3. Check stamps (topmost first)
    const sorted = [...this.stamps].sort((a, b) => b.y - a.y);
    for (const st of sorted) {
      const def = STAMP_BY_ID[st.stampId];
      if (!def) continue;
      const rx = def.baseWidth * st.scale * 0.44;
      const ry = def.baseHeight * st.scale * 0.46;
      if (Math.abs(mapX - st.x) < rx && Math.abs(mapY - (st.y - ry * 0.4)) < ry) {
        return { kind: "stamp", id: st.id, entity: st };
      }
    }
    // 4. Check splines (rivers, roads, borders)
    for (let i = this.splines.length - 1; i >= 0; i--) {
      const sp = this.splines[i];
      for (let j = 0; j < sp.points.length - 1; j++) {
        const a = sp.points[j];
        const b = sp.points[j + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const lenSq = dx * dx + dy * dy || 1;
        const t = Math.max(0, Math.min(1, ((mapX - a.x) * dx + (mapY - a.y) * dy) / lenSq));
        const px = a.x + t * dx;
        const py = a.y + t * dy;
        if (Math.hypot(mapX - px, mapY - py) < 12) {
          return { kind: "spline", id: sp.id, entity: sp };
        }
      }
    }
    return null;
  }

  mapToScreen(mapX, mapY) {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    return {
      x: rect.left + (mapX * this.camera.zoom + this.camera.x) / dpr,
      y: rect.top + (mapY * this.camera.zoom + this.camera.y) / dpr,
    };
  }

  exportPNGCanvas(scale = 2) {
    const out = document.createElement("canvas");
    out.width = this.mapW * scale;
    out.height = this.mapH * scale;
    const octx = out.getContext("2d");

    // Temporarily render directly to export canvas
    const prevCanvas = this.canvas;
    const prevCtx = this.ctx;
    const prevCam = { ...this.camera };
    const prevSel = this.selectedEntity;
    const prevBrush = this.brushPreview.visible;

    this.canvas = out;
    this.ctx = octx;
    this.camera = { x: 0, y: 0, zoom: scale };
    this.selectedEntity = null;
    this.brushPreview.visible = false;
    this.render();

    this.canvas = prevCanvas;
    this.ctx = prevCtx;
    this.camera = prevCam;
    this.selectedEntity = prevSel;
    this.brushPreview.visible = prevBrush;
    this.render();

    return out;
  }

  exportPNG(scale = 2) {
    return this.exportPNGCanvas(scale).toDataURL("image/png");
  }

  exportPNGBlob(scale = 2) {
    const out = this.exportPNGCanvas(scale);
    return new Promise((resolve, reject) => {
      out.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to encode PNG blob"));
      }, "image/png");
    });
  }

  toProjectJSON() {
    return JSON.stringify({
      version: 1,
      app: "Aethelgard Cartography Studio",
      themeId: this.themeId,
      seed: this.seed,
      archetype: this.archetype,
      seaLevel: this.seaLevel,
      mapTitle: this.mapTitle,
      mapSubtitle: this.mapSubtitle,
      settings: this.settings,
      heightmap: Array.from(this.heightmap),
      biomeDataUrl: this.biomeCanvas.toDataURL("image/png"),
      stamps: this.stamps,
      splines: this.splines,
      labels: this.labels,
    });
  }

  loadProjectJSON(jsonStr) {
    const data = JSON.parse(jsonStr);
    this.themeId = data.themeId || "sovereign_atlas";
    this.seed = data.seed || 4207;
    this.archetype = data.archetype || "crown_spine";
    this.seaLevel = data.seaLevel ?? 0.46;
    this.mapTitle = data.mapTitle || "UNTITLED REALM";
    this.mapSubtitle = data.mapSubtitle || "";
    if (data.settings) Object.assign(this.settings, data.settings);
    if (Array.isArray(data.heightmap) && data.heightmap.length === this.gridW * this.gridH) {
      this.heightmap = Float32Array.from(data.heightmap);
    }
    this.stamps = data.stamps || [];
    this.splines = data.splines || [];
    this.labels = data.labels || [];
    clearStampCache();
    this.dirtyParchment = true;
    this.dirtyTerrain = true;

    if (data.biomeDataUrl) {
      const img = new Image();
      img.onload = () => {
        this.biomeCtx.clearRect(0, 0, this.mapW, this.mapH);
        this.biomeCtx.drawImage(img, 0, 0);
        this.render();
      };
      img.src = data.biomeDataUrl;
    } else {
      this.biomeCtx.clearRect(0, 0, this.mapW, this.mapH);
      this.render();
    }
    this.pushHistory();
  }
}
