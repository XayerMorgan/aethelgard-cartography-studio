/* ============================================================================
   Aethelgard Cartography Studio — Multi-Layer Cartographic Rendering Engine
   Parchment Substrate + Heightfield + Coastal Ripples + Biomes + Splines +
   Y-Sorted Hand-Inked Stamps + Calligraphic Curved Labels + Ornate Frame
   ============================================================================ */

import { Noise2D, SeededRNG } from "./noise.js";
import { STAMP_CATALOG, STAMP_BY_ID, getStampSprite, getPaintedSpriteImage, clearStampCache } from "./stamps.js";
import { GazetteerForge, cryptoSeed } from "./namegen.js";
import { APP_VERSION } from "./version.js";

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
    this.studioMode = "world"; // "world" | "city" | "village" | "dungeon"
    this.viewMode = "dm"; // "dm" | "player" (Blueprint DGN-07)
    this.dungeonWallStyle = "dark_vtt"; // "dark_vtt" | "dyson_crosshatch" | "solid_poche"
    this.dungeonFeatures = []; // doors, secret doors, traps, stairs
    this.dungeonMeta = null;
    this.moistureMap = new Float32Array(this.gridW * this.gridH);
    this.tempMap = new Float32Array(this.gridW * this.gridH);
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
      showLegend: false,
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

  // Blueprint Part II.2: Wind-Belt + Orographic Rain-Shadow Climate Model
  computeClimateModel() {
    const gw = this.gridW;
    const gh = this.gridH;
    this.tempMap = new Float32Array(gw * gh);
    this.moistureMap = new Float32Array(gw * gh);

    for (let gy = 0; gy < gh; gy++) {
      const yNorm = gy / Math.max(1, gh - 1);
      // Mid-latitude westerlies (W->E) in top/bottom 30-60%, equatorial trades (E->W) near center
      const lat = Math.abs(yNorm - 0.55) * 2.0; // 0 = warm south-mid, 1 = polar north
      const blowEast = yNorm < 0.62;
      let cloud = 1.0;

      for (let step = 0; step < gw; step++) {
        const gx = blowEast ? step : gw - 1 - step;
        const idx = gy * gw + gx;
        const h = this.heightmap[idx];
        const elev = Math.max(0, h - this.seaLevel);

        // Temperature: latitude gradient + altitude lapse rate
        const temp = Math.max(0, Math.min(1, 0.92 - lat * 0.72 - elev * 1.35));
        this.tempMap[idx] = temp;

        if (h <= this.seaLevel) {
          cloud = Math.min(1.0, cloud + 0.14);
          this.moistureMap[idx] = 1.0;
        } else {
          const prevGx = blowEast ? Math.max(0, gx - 1) : Math.min(gw - 1, gx + 1);
          const prevH = this.heightmap[gy * gw + prevGx];
          const rise = Math.max(0, h - prevH);
          // Orographic uplift dumps rain on windward slope, drying leeward rain-shadow!
          const rain = Math.min(cloud, 0.012 + rise * 4.2 + elev * 0.03);
          const localM = Math.max(0.05, Math.min(1.0, cloud * 0.75 + rise * 3.5));
          this.moistureMap[idx] = localM;
          cloud = Math.max(0.08, cloud - rain * 0.92);
        }
      }
    }

    // Subtle watercolor Whittaker climate wash on biomeCanvas (keeps parchment texture crisp)
    const bctx = this.biomeCtx;
    bctx.save();
    for (let gy = 4; gy < gh - 4; gy += 6) {
      for (let gx = 4; gx < gw - 4; gx += 6) {
        const idx = gy * gw + gx;
        const h = this.heightmap[idx];
        if (h <= this.seaLevel + 0.015) continue;
        const t = this.tempMap[idx];
        const m = this.moistureMap[idx];
        let col = null;
        if (t < 0.30) col = "rgba(226, 238, 246, 0.14)"; // Tundra / snow
        else if (m > 0.62) col = "rgba(96, 134, 72, 0.12)"; // Lush windward green
        else if (m < 0.32 && t > 0.55) col = "rgba(212, 176, 108, 0.14)"; // Rain-shadow steppe/desert
        if (col) {
          const mx = (gx / gw) * this.mapW;
          const my = (gy / gh) * this.mapH;
          const rad = 52;
          const g = bctx.createRadialGradient(mx, my, 4, mx, my, rad);
          g.addColorStop(0, col);
          g.addColorStop(1, "rgba(0,0,0,0)");
          bctx.fillStyle = g;
          bctx.beginPath();
          bctx.arc(mx, my, rad, 0, Math.PI * 2);
          bctx.fill();
        }
      }
    }
    bctx.restore();
  }

  sampleClimate(mapX, mapY) {
    const gx = Math.max(0, Math.min(this.gridW - 1, Math.floor((mapX / this.mapW) * this.gridW)));
    const gy = Math.max(0, Math.min(this.gridH - 1, Math.floor((mapY / this.mapH) * this.gridH)));
    const idx = gy * this.gridW + gx;
    return {
      temp: this.tempMap ? this.tempMap[idx] : 0.5,
      moisture: this.moistureMap ? this.moistureMap[idx] : 0.5,
    };
  }

  // Blueprint Part III.1: Tobler's Hiking Function Least-Cost A* Road Router
  routeToblerRoad(a, b, reuseSet = new Set()) {
    const cols = 80;
    const rows = 50;
    const cellW = this.mapW / cols;
    const cellH = this.mapH / rows;
    const toCell = (p) => ({
      c: Math.max(1, Math.min(cols - 2, Math.floor(p.x / cellW))),
      r: Math.max(1, Math.min(rows - 2, Math.floor(p.y / cellH))),
    });
    const start = toCell(a);
    const goal = toCell(b);
    const key = (c, r) => r * cols + c;

    const gScore = new Float32Array(cols * rows).fill(1e9);
    const cameFrom = new Int32Array(cols * rows).fill(-1);
    const closed = new Uint8Array(cols * rows);
    const startK = key(start.c, start.r);
    const goalK = key(goal.c, goal.r);
    gScore[startK] = 0;

    // Lightweight open list (fast on 80x50 grid)
    const open = [{ k: startK, c: start.c, r: start.r, f: Math.hypot(goal.c - start.c, goal.r - start.r) }];
    const dirs = [
      [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
      [1, 1, 1.414], [-1, 1, 1.414], [1, -1, 1.414], [-1, -1, 1.414],
    ];

    let found = false;
    let iters = 0;
    while (open.length && iters++ < 1800) {
      let bestIdx = 0;
      for (let i = 1; i < open.length; i++) {
        if (open[i].f < open[bestIdx].f) bestIdx = i;
      }
      const cur = open.splice(bestIdx, 1)[0];
      if (cur.k === goalK) { found = true; break; }
      if (closed[cur.k]) continue;
      closed[cur.k] = 1;

      const hCur = this.sampleHeight((cur.c + 0.5) * cellW, (cur.r + 0.5) * cellH);
      for (const [dc, dr, dist] of dirs) {
        const nc = cur.c + dc;
        const nr = cur.r + dr;
        if (nc < 1 || nc >= cols - 1 || nr < 1 || nr >= rows - 1) continue;
        const nk = key(nc, nr);
        if (closed[nk]) continue;

        const hNext = this.sampleHeight((nc + 0.5) * cellW, (nr + 0.5) * cellH);
        let stepCost;
        if (hNext <= this.seaLevel) {
          stepCost = 28.0 * dist; // Strongly avoid ocean crossing
        } else {
          const slope = Math.abs(hNext - hCur) * 8.0;
          // Tobler's hiking speed W = 6 * exp(-3.5 * |slope + 0.05|)
          const speed = Math.max(0.25, 6.0 * Math.exp(-3.5 * Math.abs(slope + 0.05)));
          const elevPenalty = hNext > this.seaLevel + 0.24 ? 2.4 : 1.0;
          stepCost = (dist * (6.0 / speed)) * elevPenalty;
          // Road-reuse discount so branches merge into Imperial trunk highways!
          if (reuseSet.has(nk)) stepCost *= 0.42;
        }

        const tentative = gScore[cur.k] + stepCost;
        if (tentative < gScore[nk]) {
          cameFrom[nk] = cur.k;
          gScore[nk] = tentative;
          const hEst = Math.hypot(goal.c - nc, goal.r - nr);
          open.push({ k: nk, c: nc, r: nr, f: tentative + hEst });
        }
      }
    }

    if (!found || gScore[goalK] > 42) return null; // Too much ocean between them

    const rawPts = [];
    let k = goalK;
    while (k !== -1) {
      reuseSet.add(k);
      const r = Math.floor(k / cols);
      const c = k % cols;
      rawPts.push({ x: (c + 0.5) * cellW, y: (r + 0.5) * cellH });
      k = cameFrom[k];
    }
    rawPts.reverse();
    rawPts[0] = { x: a.x, y: a.y + 8 };
    rawPts[rawPts.length - 1] = { x: b.x, y: b.y + 8 };

    // Subsample & 1-pass Chaikin smooth for graceful cartographic curves
    const sub = rawPts.filter((_, i) => i === 0 || i === rawPts.length - 1 || i % 2 === 0);
    if (sub.length < 3) return sub;
    const smooth = [sub[0]];
    for (let i = 0; i < sub.length - 1; i++) {
      smooth.push({ x: sub[i].x * 0.72 + sub[i + 1].x * 0.28, y: sub[i].y * 0.72 + sub[i + 1].y * 0.28 });
      smooth.push({ x: sub[i].x * 0.28 + sub[i + 1].x * 0.72, y: sub[i].y * 0.28 + sub[i + 1].y * 0.72 });
    }
    smooth.push(sub[sub.length - 1]);
    return smooth;
  }

  autoPopulateFeatures(seed, customGazetteer = null) {
    const rng = new SeededRNG(seed + 555);
    const forge = new GazetteerForge(cryptoSeed(), this.culture);
    this.stamps = [];
    this.splines = [];
    this.labels = [];
    this.dungeonFeatures = [];
    this.dungeonMeta = null;

    // Compute Wind-Belt + Orographic Rain-Shadow Climate Model first!
    this.computeClimateModel();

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

    // 4. Place Wind-Shadow & Whittaker Climate-Coherent Forests / Taiga / Oasis / Swamp
    const forestSpots = [];
    for (let i = 0; i < 920; i++) {
      const x = rng.range(100, this.mapW - 100);
      const y = rng.range(100, this.mapH - 100);
      const h = this.sampleHeight(x, y);
      if (h > this.seaLevel + 0.04 && h < this.seaLevel + 0.15 && !tooClose(x, y, 36)) {
        const { temp, moisture } = this.sampleClimate(x, y);
        // Rain-shadow dry leeward plains stay open grassland/steppe instead of dense forest!
        if (moisture < 0.28 && this.culture !== "desert" && rng.next() < 0.72) continue;
        const fDef = this.culture === "desert" && nbOasis
          ? nbOasis
          : this.culture === "gothic" && nbSwamp
            ? nbSwamp
            : (this.culture === "nordic" || temp < 0.36) && nbTaiga
              ? nbTaiga
              : (moisture > 0.78 && h < this.seaLevel + 0.075 && nbSwamp)
                ? nbSwamp
                : nbForest || rng.pick(oakStamps);
        addStamp(fDef, x, y, rng.range(0.32, 0.44));
        if (forestSpots.length < 4) forestSpots.push({ x, y });
      }
    }

    // 5. Place Capitals, Castles, Towns & Ancient Ruins with Plausible Site Reasons & UNIQUE Gazetteer Names!
    const rivers = this.splines.filter((s) => s.type === "river");
    const classifySiteReason = (x, y, h) => {
      const nearRiver = rivers.some((rv) => rv.points.some((p) => Math.hypot(p.x - x, p.y - y) < 88));
      let nearCoast = false;
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        if (this.sampleHeight(x + Math.cos(ang) * 58, y + Math.sin(ang) * 58) <= this.seaLevel) {
          nearCoast = true;
          break;
        }
      }
      if (nearRiver && nearCoast) return "River Estuary & Sheltered Natural Harbor";
      if (nearRiver) return "River Ford & Inland Trade Crossing";
      if (nearCoast) return "Protected Coastal Bay & Sea Trade Port";
      if (h > this.seaLevel + 0.12) return "Defensible Highland Citadel & Pass Watch";
      return "Fertile Windward Valley & Crossroads";
    };

    const cities = [];
    for (let i = 0; i < 520 && cities.length < 7; i++) {
      const x = rng.range(160, this.mapW - 160);
      const y = rng.range(160, this.mapH - 160);
      const h = this.sampleHeight(x, y);
      if (h > this.seaLevel + 0.03 && h < this.seaLevel + 0.17 && !cities.some((c) => Math.hypot(c.x - x, c.y - y) < 185)) {
        const reason = classifySiteReason(x, y, h);
        // Prefer water/coast sites for the first 4 major settlements
        if (cities.length < 4 && !reason.includes("River") && !reason.includes("Coastal") && i < 360) continue;
        const usePaintedCap = cities.length < 2 && nbCitadel;
        const pool = cities.length < 2 ? capStamps : cities.length < 4 ? castleStamps : townStamps;
        const st = addStamp(usePaintedCap ? nbCitadel : rng.pick(pool), x, y, usePaintedCap ? 0.68 : cities.length < 2 ? 0.62 : 0.54);
        st.siteReason = reason;
        const name = (customGazetteer?.cities?.[cities.length]) || forge.settlementName({ yNorm: y / this.mapH });
        cities.push({ x, y, name, major: cities.length < 2, siteReason: reason });
        this.labels.push({
          id: `lb_${st.id}`,
          text: name,
          x: x + 6,
          y: y + 36,
          style: "city",
          size: cities.length < 2 ? 15 : 12,
          curve: 0,
          rotation: 0,
        });
      }
    }

    // Place 2-3 atmospheric ruins/landmarks
    for (let i = 0; i < 120 && placed.filter((p) => p.cat === "ruins").length < 2; i++) {
      const x = rng.range(150, this.mapW - 150);
      const y = rng.range(150, this.mapH - 150);
      const h = this.sampleHeight(x, y);
      if (h > this.seaLevel + 0.05 && !tooClose(x, y, 120)) {
        addStamp(rng.pick(ruinStamps), x, y, 0.68);
      }
    }

    // Connect nearby cities via Tobler's Hiking Function Least-Cost A* Imperial Roads (with Trunk Reuse!)
    const roadReuseSet = new Set();
    for (let i = 0; i < cities.length - 1; i++) {
      const a = cities[i];
      // Connect to nearest unlinked neighbor within 520px
      let bestB = null;
      let bestD = 520;
      for (let j = i + 1; j < cities.length; j++) {
        const d = Math.hypot(a.x - cities[j].x, a.y - cities[j].y);
        if (d < bestD) { bestD = d; bestB = cities[j]; }
      }
      if (bestB) {
        const pts = this.routeToblerRoad(a, bestB, roadReuseSet);
        if (pts && pts.length >= 2) {
          this.splines.push({
            id: `rd_${i}`,
            type: "road",
            points: pts,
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
  // 2C. Jaquays-Style ("Xandered") DUNGEON BUILDER (Blueprint Part IV & VII.5)
  // Guaranteed >=2 Loops, >=2 Entrances, 3 Wall Styles (Dark VTT / Dyson Crosshatch / Solid Poche),
  // Standard Architectural Doors + DM-Only Secret Doors [S] & Traps [T]!
  // ==========================================================================
  generateDungeon({ seed = cryptoSeed(), culture = "gothic", customDungeonBatch = null, autoPopulate = true, wallStyle = null } = {}) {
    this.studioMode = "dungeon";
    this.seed = Number(seed) || cryptoSeed();
    this.culture = culture || "gothic";
    if (wallStyle) this.dungeonWallStyle = wallStyle;
    const style = this.dungeonWallStyle || "dark_vtt";
    this.settings.showGrid = style === "dyson_crosshatch" ? "none" : "square";

    const rng = new SeededRNG(this.seed);
    const forge = new GazetteerForge(cryptoSeed(), this.culture);
    const dungBatch = customDungeonBatch && customDungeonBatch.mode === "dungeon" ? customDungeonBatch : forge.generateDungeonBatch(8);

    this.heightmap.fill(0.55);
    this.biomeCtx.clearRect(0, 0, this.mapW, this.mapH);
    this.stamps = [];
    this.splines = [];
    this.labels = [];
    this.dungeonFeatures = [];

    // 1. Place 8 function-sized chambers snapped to 32px (5ft) grid (varied proportions, never identical boxes)
    const sizeProfiles = [
      [5, 4], [7, 5], [5, 5], [8, 5],
      [4, 4], [6, 4], [5, 6], [7, 6],
    ];
    const rooms = [];
    for (let tries = 0; tries < 220 && rooms.length < 8; tries++) {
      const prof = sizeProfiles[rooms.length % sizeProfiles.length];
      const rw = (prof[0] + Math.floor(rng.range(-1, 2))) * 32;
      const rh = (prof[1] + Math.floor(rng.range(-1, 2))) * 32;
      const rx = Math.floor(rng.range(4, (this.mapW - rw) / 32 - 4)) * 32;
      const ry = Math.floor(rng.range(5, (this.mapH - rh) / 32 - 4)) * 32;
      if (rooms.some((r) => rx < r.x + r.w + 52 && rx + rw + 52 > r.x && ry < r.y + r.h + 52 && ry + rh + 52 > r.y)) {
        continue;
      }
      rooms.push({ id: rooms.length, x: rx, y: ry, w: rw, h: rh, cx: rx + rw * 0.5, cy: ry + rh * 0.5 });
    }

    // 2. Build Minimum Spanning Tree (connected spine) + >=2 Loop Shortcuts (Xandered cyclomatic E - V + 1 >= 2!)
    const edges = [];
    const edgeSet = new Set();
    const addEdge = (u, v, isSecret = false) => {
      const k = u < v ? `${u}-${v}` : `${v}-${u}`;
      if (u === v || edgeSet.has(k)) return false;
      edgeSet.add(k);
      edges.push({ u, v, isSecret });
      return true;
    };

    if (rooms.length > 1) {
      const inTree = new Set([0]);
      while (inTree.size < rooms.length) {
        let bestU = -1, bestV = -1, bestD = 1e9;
        for (const u of inTree) {
          for (let v = 0; v < rooms.length; v++) {
            if (inTree.has(v)) continue;
            const d = Math.hypot(rooms[u].cx - rooms[v].cx, rooms[u].cy - rooms[v].cy);
            if (d < bestD) { bestD = d; bestU = u; bestV = v; }
          }
        }
        if (bestU !== -1) {
          addEdge(bestU, bestV, false);
          inTree.add(bestV);
        } else break;
      }

      // Add 2-3 loop shortcuts between spatially close rooms not yet directly linked!
      const candidates = [];
      for (let i = 0; i < rooms.length; i++) {
        for (let j = i + 1; j < rooms.length; j++) {
          const k = `${i}-${j}`;
          if (!edgeSet.has(k)) {
            candidates.push({ u: i, v: j, d: Math.hypot(rooms[i].cx - rooms[j].cx, rooms[i].cy - rooms[j].cy) });
          }
        }
      }
      candidates.sort((a, b) => a.d - b.d);
      let loopsAdded = 0;
      for (const cand of candidates) {
        if (loopsAdded >= 3) break;
        // Mark the 2nd loop as a DM-Only Secret Shortcut!
        addEdge(cand.u, cand.v, loopsAdded === 1);
        loopsAdded++;
      }
    }

    // Verify BFS reachability from Room 0
    const adj = Array.from({ length: rooms.length }, () => []);
    for (const e of edges) { adj[e.u].push(e.v); adj[e.v].push(e.u); }
    const visited = new Set([0]);
    const q = [0];
    while (q.length) {
      const u = q.shift();
      for (const v of adj[u]) {
        if (!visited.has(v)) { visited.add(v); q.push(v); }
      }
    }

    // 3. Generate Standard Architectural & DM-Only Dungeon Features
    // Dual Entrances (DGN-02: Main Entry in Room 0 + Secondary Side/Sewer Entry in furthest peripheral room)
    let secondEntryIdx = Math.min(rooms.length - 1, 2);
    if (rooms.length > 2) {
      let maxD = -1;
      for (let i = 1; i < rooms.length - 1; i++) {
        const d = Math.hypot(rooms[i].cx - rooms[0].cx, rooms[i].cy - rooms[0].cy);
        if (d > maxD) { maxD = d; secondEntryIdx = i; }
      }
    }
    if (rooms[0]) {
      this.dungeonFeatures.push({ id: "df_ent_1", kind: "stairs_up", x: rooms[0].x + 34, y: rooms[0].y + 34, horizontal: true, dmOnly: false, note: "Main Entrance" });
    }
    if (rooms[secondEntryIdx]) {
      this.dungeonFeatures.push({ id: "df_ent_2", kind: "stairs_up", x: rooms[secondEntryIdx].x + rooms[secondEntryIdx].w - 34, y: rooms[secondEntryIdx].y + 34, horizontal: true, dmOnly: false, note: "Side / Sewer Entry" });
    }

    // Doors, Portcullises, Secret Doors [S], and Traps [T] along corridors
    edges.forEach((e, idx) => {
      const a = rooms[e.u];
      const b = rooms[e.v];
      const midX = (a.cx + b.cx) * 0.5;
      const midY = a.cy;
      if (e.isSecret) {
        this.dungeonFeatures.push({
          id: `df_sec_${idx}`,
          kind: "secret_door",
          x: midX,
          y: midY,
          horizontal: true,
          dmOnly: true,
          note: "Secret Pivot Wall (DC 15 Investigation)",
        });
      } else {
        const kind = idx % 4 === 1 ? "locked_door" : idx % 4 === 2 ? "portcullis" : "door";
        this.dungeonFeatures.push({
          id: `df_dr_${idx}`,
          kind,
          x: midX,
          y: midY,
          horizontal: true,
          dmOnly: false,
          note: kind === "locked_door" ? "Iron-Bound Door (DC 14)" : kind === "portcullis" ? "Heavy Portcullis" : "Timber Door",
        });
        // Add a DM-only Trap on 2 key passages
        if (idx === 2 || idx === 4) {
          this.dungeonFeatures.push({
            id: `df_trp_${idx}`,
            kind: "trap",
            x: b.cx,
            y: (a.cy + b.cy) * 0.5,
            horizontal: false,
            dmOnly: true,
            note: idx === 2 ? "Pressure-Plate Dart Trap" : "Concealed Pit Trap (20ft)",
          });
        }
      }
    });

    this.dungeonMeta = {
      rooms,
      edges,
      entrances: rooms.length > 1 ? 2 : 1,
      reachable: visited.size,
      wallStyle: style,
    };

    // 4. Render Dungeon Architecture in the chosen Blueprint Wall Style (Dark VTT / Dyson Crosshatch / Solid Poche)
    this.renderDungeonArchitecture();

    // 5. Furnish Dungeon Chambers with Varied, Context-Matched Nano-Banana Dungeon Props!
    const roomNames = dungBatch.rooms || ["ENTRY CRYPT", "GUARD BARRACKS", "SUNKEN CISTERN", "HALL OF PILLARS", "ALCHEMIST'S LABORATORY", "WARDEN'S STUDY", "ROYAL TREASURY VAULT", "ARCANE SANCTUM"];
    const pickProp = (ids) => {
      for (const id of ids) if (STAMP_BY_ID[id]) return STAMP_BY_ID[id];
      return STAMP_CATALOG.find((s) => s.category === "dungeon");
    };
    const roomPropPool = [
      ["dgn_brazier_iron", "dgn_sarcophagus_king", "dgn_table_feast"],
      ["dgn_weapon_rack", "dgn_armor_stand", "dgn_bunk_bed"],
      ["dgn_fountain_stone", "dgn_well_dungeon", "dgn_mushroom_glow"],
      ["dgn_alchemy_table", "dgn_cauldron_bubbling", "dgn_bookshelf_arcane"],
      ["dgn_desk_wizard", "dgn_orrery_brass", "dgn_magic_mirror"],
      ["dgn_chest_gold", "dgn_hoard_coins", "dgn_vault_safe"],
      ["dgn_throne_iron", "dgn_altar_blood", "dgn_portal_arcane"],
    ];

    rooms.forEach((r, idx) => {
      if (autoPopulate) {
        if (idx === 0) {
          const stDef = pickProp(["dgn_stairs_spiral", "nb_dungeon_stairs"]);
          const brDef = pickProp(["dgn_brazier_iron", "dgn_candelabra_gold"]);
          if (stDef) this.stamps.push({ id: "dg_stairs_0", stampId: stDef.id, x: r.cx, y: r.cy + 14, scale: 0.62, rotation: 0, flipX: false, opacity: 1 });
          if (brDef && r.w >= 160) this.stamps.push({ id: "dg_br_0", stampId: brDef.id, x: r.x + 36, y: r.y + 42, scale: 0.42, rotation: 0, flipX: false, opacity: 1 });
        } else if (idx === secondEntryIdx) {
          const ladDef = pickProp(["dgn_ladder_wood", "dgn_trapdoor_iron", "nb_dungeon_stairs"]);
          if (ladDef) this.stamps.push({ id: `dg_stairs_${idx}`, stampId: ladDef.id, x: r.cx, y: r.cy + 14, scale: 0.58, rotation: 0, flipX: false, opacity: 1 });
        } else if (idx === rooms.length - 1) {
          const bossDef = pickProp(["dgn_portal_arcane", "dgn_throne_iron", "nb_dungeon_altar"]);
          const brazDef = pickProp(["dgn_brazier_green", "dgn_brazier_iron"]);
          if (bossDef) this.stamps.push({ id: "dg_altar", stampId: bossDef.id, x: r.cx, y: r.cy + 16, scale: 0.72, rotation: 0, flipX: false, opacity: 1 });
          if (brazDef && r.w >= 160) {
            this.stamps.push(
              { id: "dg_boss_b1", stampId: brazDef.id, x: r.x + 36, y: r.y + 44, scale: 0.40, rotation: 0, flipX: false, opacity: 1 },
              { id: "dg_boss_b2", stampId: brazDef.id, x: r.x + r.w - 36, y: r.y + 44, scale: 0.40, rotation: 0, flipX: true, opacity: 1 }
            );
          }
        } else {
          const set = roomPropPool[idx % roomPropPool.length];
          const mainDef = pickProp([set[0]]);
          const sideDef = pickProp([set[1]]);
          if (mainDef) this.stamps.push({ id: `dg_prop_m_${idx}`, stampId: mainDef.id, x: r.cx, y: r.cy + 14, scale: 0.60, rotation: 0, flipX: false, opacity: 1 });
          if (sideDef && r.w >= 160) this.stamps.push({ id: `dg_prop_s_${idx}`, stampId: sideDef.id, x: r.x + r.w - 42, y: r.y + 44, scale: 0.48, rotation: 0, flipX: false, opacity: 1 });
        }
      }
      this.labels.push({
        id: `dg_lb_${idx}`,
        text: this.wrapMapLabel(`${idx + 1}. ${roomNames[idx % roomNames.length]}`, 17),
        playerText: `${idx + 1}`,
        x: r.cx,
        y: r.y + r.h + 22,
        style: "city",
        size: 12.5,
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

  renderDungeonArchitecture() {
    if (!this.dungeonMeta || !this.dungeonMeta.rooms) return;
    const { rooms, edges } = this.dungeonMeta;
    const style = this.dungeonWallStyle || "dark_vtt";
    const octx = this.modeOverlayCtx;
    octx.clearRect(0, 0, this.mapW, this.mapH);
    octx.save();

    // Background rock mass per style (Blueprint p. 24 & WCAG 2.2 AA Palettes p. 30-31)
    if (style === "dyson_crosshatch") {
      octx.fillStyle = "#F7F6F2";
      octx.fillRect(0, 0, this.mapW, this.mapH);
    } else if (style === "solid_poche") {
      octx.fillStyle = "#111111";
      octx.fillRect(0, 0, this.mapW, this.mapH);
    } else {
      // Dark VTT Edge + Shadow
      octx.fillStyle = "#14171C";
      octx.fillRect(0, 0, this.mapW, this.mapH);
      octx.strokeStyle = "rgba(216, 207, 188, 0.045)";
      octx.lineWidth = 1;
      for (let i = -this.mapH; i < this.mapW; i += 24) {
        octx.beginPath();
        octx.moveTo(i, 0);
        octx.lineTo(i + this.mapH, this.mapH);
        octx.stroke();
      }
    }

    // Build unified corridor + room rect list
    const rects = [];
    const cw = 48;
    for (const e of edges) {
      // In Player Handout mode, secret passages are NOT carved into the visible map!
      if (e.isSecret && this.viewMode === "player") continue;
      const a = rooms[e.u];
      const b = rooms[e.v];
      const x1 = Math.min(a.cx, b.cx);
      const x2 = Math.max(a.cx, b.cx);
      const y1 = Math.min(a.cy, b.cy);
      const y2 = Math.max(a.cy, b.cy);
      rects.push({ x: x1 - cw * 0.5, y: a.cy - cw * 0.5, w: x2 - x1 + cw, h: cw, isSecret: e.isSecret });
      rects.push({ x: b.cx - cw * 0.5, y: y1 - cw * 0.5, w: cw, h: y2 - y1 + cw, isSecret: e.isSecret });
    }
    for (const r of rooms) rects.push({ x: r.x, y: r.y, w: r.w, h: r.h, isRoom: true });

    // Pass 1: Dyson Crosshatch Outer Rock Band OR Dark VTT Wall Rim
    if (style === "dyson_crosshatch") {
      const rng = new SeededRNG(this.seed + 911);
      octx.strokeStyle = "#3A3A3A";
      octx.lineWidth = 1.1;
      for (const rc of rects) {
        const pad = 28;
        const x0 = rc.x - pad, y0 = rc.y - pad, w0 = rc.w + pad * 2, h0 = rc.h + pad * 2;
        // Draw alternating 3-stroke hand-inked crosshatch clusters around the outer rock band!
        for (let gx = x0; gx < x0 + w0; gx += 16) {
          for (let gy = y0; gy < y0 + h0; gy += 16) {
            if (gx > rc.x - 4 && gx < rc.x + rc.w + 4 && gy > rc.y - 4 && gy < rc.y + rc.h + 4) continue;
            const horiz = ((Math.floor(gx / 16) + Math.floor(gy / 16)) % 2) === 0;
            const j = rng.range(-2, 2);
            for (let s = 0; s < 3; s++) {
              octx.beginPath();
              if (horiz) {
                octx.moveTo(gx + j, gy + s * 4.5 + 2);
                octx.lineTo(gx + 13 + j, gy + s * 4.5 + 2 + rng.range(-1, 1));
              } else {
                octx.moveTo(gx + s * 4.5 + 2, gy + j);
                octx.lineTo(gx + s * 4.5 + 2 + rng.range(-1, 1), gy + 13 + j);
              }
              octx.stroke();
            }
          }
        }
      }
      // Heavy black architectural walls
      octx.fillStyle = "#111111";
      for (const rc of rects) octx.fillRect(rc.x - 6, rc.y - 6, rc.w + 12, rc.h + 12);
    } else if (style === "solid_poche") {
      octx.fillStyle = "#000000";
      for (const rc of rects) octx.fillRect(rc.x - 8, rc.y - 8, rc.w + 16, rc.h + 16);
    } else {
      // Dark VTT crisp wall edge
      octx.fillStyle = "#0E1013";
      for (const rc of rects) octx.fillRect(rc.x - 10, rc.y - 10, rc.w + 20, rc.h + 20);
      octx.strokeStyle = "#D8CFBC";
      octx.lineWidth = 2.2;
      for (const rc of rects) octx.strokeRect(rc.x - 4, rc.y - 4, rc.w + 8, rc.h + 8);
    }

    // Pass 2: Clean Interior Floors + 5ft Grid
    for (const rc of rects) {
      if (style === "dyson_crosshatch") {
        octx.fillStyle = rc.isSecret ? "#EFECE2" : "#FFFFFF";
        octx.fillRect(rc.x, rc.y, rc.w, rc.h);
        octx.strokeStyle = "rgba(78, 120, 152, 0.42)"; // Classic Dyson Blue 5ft Grid (#4E7898)
        octx.lineWidth = 0.9;
      } else if (style === "solid_poche") {
        octx.fillStyle = rc.isSecret ? "#DFD2B8" : "#F3E9D2";
        octx.fillRect(rc.x, rc.y, rc.w, rc.h);
        octx.strokeStyle = "rgba(43, 33, 24, 0.24)";
        octx.lineWidth = 0.9;
      } else {
        octx.fillStyle = rc.isSecret ? "#4B443E" : "#3A404B";
        octx.fillRect(rc.x, rc.y, rc.w, rc.h);
        octx.strokeStyle = "rgba(216, 207, 188, 0.18)";
        octx.lineWidth = 0.9;
      }
      for (let tx = rc.x; tx < rc.x + rc.w; tx += 32) {
        for (let ty = rc.y; ty < rc.y + rc.h; ty += 32) {
          octx.strokeRect(tx, ty, Math.min(32, rc.x + rc.w - tx), Math.min(32, rc.y + rc.h - ty));
        }
      }
      if (rc.isSecret) {
        octx.save();
        octx.strokeStyle = "#C94A38";
        octx.lineWidth = 1.6;
        octx.setLineDash([5, 4]);
        octx.strokeRect(rc.x + 2, rc.y + 2, rc.w - 4, rc.h - 4);
        octx.restore();
      }
    }

    // Pass 3: Warm Torchlight Radial Glow for Dark VTT
    if (style === "dark_vtt") {
      for (const r of rooms) {
        const glow = octx.createRadialGradient(r.cx, r.cy, 12, r.cx, r.cy, Math.max(r.w, r.h) * 0.68);
        glow.addColorStop(0, "rgba(255, 198, 108, 0.28)");
        glow.addColorStop(1, "rgba(0, 0, 0, 0.16)");
        octx.fillStyle = glow;
        octx.fillRect(r.x, r.y, r.w, r.h);
      }
    }
    octx.restore();
  }

  // ==========================================================================
  // 2D-ALT. Procedural TOWN / VILLAGE BUILDER (Blueprint Part VII.4)
  // Single Anchor (River Ford + Crossroads Green), Sparse Lots, Orchards & Breathing Room!
  // ==========================================================================
  generateVillage({ seed = cryptoSeed(), culture = "mixed", autoPopulate = true } = {}) {
    this.studioMode = "village";
    this.seed = Number(seed) || cryptoSeed();
    this.culture = culture || "mixed";
    this.dungeonFeatures = [];
    this.dungeonMeta = null;
    this.settings.showGrid = "none";

    const rng = new SeededRNG(this.seed);
    const forge = new GazetteerForge(cryptoSeed(), this.culture);
    const villageName = forge.settlementName({ yNorm: 0.5 });

    this.heightmap.fill(0.58);
    this.biomeCtx.clearRect(0, 0, this.mapW, this.mapH);
    this.stamps = [];
    this.splines = [];
    this.labels = [];

    const octx = this.modeOverlayCtx;
    octx.clearRect(0, 0, this.mapW, this.mapH);
    octx.save();

    // Soft pastoral meadow backdrop
    octx.fillStyle = this.theme.id === "obsidian_folio" ? "#262B22" : "#CBD4A6";
    octx.fillRect(0, 0, this.mapW, this.mapH);

    // Subtle cultivated fields & pastures around the village perimeter
    const fieldColors = this.theme.id === "obsidian_folio"
      ? ["rgba(110,124,78,0.22)", "rgba(138,118,74,0.22)"]
      : ["rgba(162,178,108,0.45)", "rgba(208,188,128,0.42)", "rgba(138,162,98,0.38)"];
    for (let i = 0; i < 9; i++) {
      const fx = rng.range(120, this.mapW - 340);
      const fy = rng.range(120, this.mapH - 260);
      const fw = rng.range(160, 260);
      const fh = rng.range(110, 170);
      octx.save();
      octx.translate(fx + fw * 0.5, fy + fh * 0.5);
      octx.rotate(rng.range(-0.22, 0.22));
      octx.fillStyle = rng.pick(fieldColors);
      octx.fillRect(-fw * 0.5, -fh * 0.5, fw, fh);
      // Plough furrow lines
      octx.strokeStyle = "rgba(72, 62, 38, 0.14)";
      octx.lineWidth = 1;
      for (let ly = -fh * 0.45; ly < fh * 0.45; ly += 10) {
        octx.beginPath();
        octx.moveTo(-fw * 0.46, ly);
        octx.lineTo(fw * 0.46, ly);
        octx.stroke();
      }
      octx.strokeStyle = "rgba(68, 56, 36, 0.32)";
      octx.lineWidth = 1.4;
      octx.strokeRect(-fw * 0.5, -fh * 0.5, fw, fh);
      octx.restore();
    }

    // Winding village creek flowing N-S through the eastern edge
    const creekPts = [];
    const creekX = this.mapW * 0.64;
    for (let y = 20; y <= this.mapH - 20; y += 70) {
      creekPts.push({ x: creekX + Math.sin(y * 0.008 + this.seed) * 65, y });
    }
    this.splines.push({ id: "vil_creek", type: "river", points: creekPts, width: 8.5 });

    // Village Crossroads Green & Dirt Lanes converging on the ford/bridge
    const gx = this.mapW * 0.46;
    const gy = this.mapH * 0.50;
    octx.fillStyle = "rgba(182, 162, 122, 0.72)";
    octx.beginPath();
    octx.ellipse(gx, gy, 74, 52, 0, 0, Math.PI * 2);
    octx.fill();
    octx.strokeStyle = "rgba(86, 68, 44, 0.42)";
    octx.lineWidth = 2;
    octx.stroke();

    // Dirt roads radiating out from the crossroads green (including across the creek bridge)
    const lanes = [
      [{ x: 60, y: gy + rng.range(-80, 80) }, { x: gx - 160, y: gy - 15 }, { x: gx, y: gy }],
      [{ x: gx, y: gy }, { x: creekX, y: gy + 12 }, { x: this.mapW - 60, y: gy + rng.range(-60, 60) }],
      [{ x: gx + rng.range(-60, 60), y: 60 }, { x: gx - 18, y: gy - 140 }, { x: gx, y: gy }],
      [{ x: gx, y: gy }, { x: gx + 24, y: gy + 180 }, { x: gx + rng.range(-80, 80), y: this.mapH - 60 }],
    ];
    lanes.forEach((pts, i) => {
      this.splines.push({ id: `vil_rd_${i}`, type: "road", points: pts, width: 3.4 });
    });

    // Timber bridge across the creek
    octx.fillStyle = "#8C633E";
    octx.strokeStyle = "#2A1E12";
    octx.lineWidth = 2;
    octx.fillRect(creekX - 28, gy - 6, 56, 32);
    octx.strokeRect(creekX - 28, gy - 6, 56, 32);
    octx.restore();

    // Sparse, breathing-room village buildings (Inn, Smithy, Mill, Chapel, Cottages, Woodland)
    const cottageDef = STAMP_BY_ID["nb_topdown_cottage"] || STAMP_BY_ID["nb_city_block"];
    const manorDef = STAMP_BY_ID["nb_topdown_manor"] || cottageDef;
    const pavilionDef = STAMP_BY_ID["nb_topdown_pavilion"] || cottageDef;
    const forestDef = STAMP_BY_ID["nb_forest_pine"] || STAMP_CATALOG.find((s) => s.category === "forests");

    const landmarks = [
      { name: "THE GOLDEN SHEAF INN", def: manorDef, x: gx - 120, y: gy - 78, scale: 0.66 },
      { name: "VILLAGE SMITHY", def: pavilionDef, x: gx + 108, y: gy - 82, scale: 0.56 },
      { name: "OLD CREEK MILL", def: cottageDef, x: creekX - 74, y: gy + 112, scale: 0.62 },
      { name: "CHAPEL OF DAWN", def: manorDef, x: gx - 135, y: gy + 125, scale: 0.60 },
    ];

    if (autoPopulate) {
      landmarks.forEach((lm, idx) => {
        if (lm.def) {
          this.stamps.push({ id: `vil_lm_${idx}`, stampId: lm.def.id, x: lm.x, y: lm.y, scale: lm.scale, rotation: 0, flipX: idx % 2 === 1, opacity: 1 });
        }
      });

      // 8-10 scattered farmstead cottages with generous yards
      const placed = landmarks.map((l) => ({ x: l.x, y: l.y }));
      for (let i = 0; i < 60 && placed.length < 13; i++) {
        const ang = rng.range(0, Math.PI * 2);
        const dist = rng.range(165, 340);
        const cx = gx + Math.cos(ang) * dist * 1.25;
        const cy = gy + Math.sin(ang) * dist * 0.85;
        if (cx < 130 || cx > this.mapW - 130 || cy < 130 || cy > this.mapH - 130) continue;
        if (Math.abs(cx - creekX) < 70) continue;
        if (placed.some((p) => Math.hypot(p.x - cx, p.y - cy) < 105)) continue;
        placed.push({ x: cx, y: cy });
        if (cottageDef) {
          this.stamps.push({
            id: `vil_cot_${i}`,
            stampId: cottageDef.id,
            x: cx,
            y: cy,
            scale: rng.range(0.46, 0.58),
            rotation: rng.pick([0, 90, -90, 180]),
            flipX: rng.next() > 0.5,
            opacity: 1,
          });
        }
      }

      // Perimeter woodland groves & orchard trees
      for (let i = 0; i < 22; i++) {
        const ang = rng.range(0, Math.PI * 2);
        const dist = rng.range(380, 660);
        const tx = gx + Math.cos(ang) * dist * 1.15;
        const ty = gy + Math.sin(ang) * dist * 0.72;
        if (tx > 80 && tx < this.mapW - 80 && ty > 100 && ty < this.mapH - 90 && forestDef) {
          this.stamps.push({ id: `vil_tr_${i}`, stampId: forestDef.id, x: tx, y: ty, scale: rng.range(0.42, 0.60), rotation: 0, flipX: rng.next() > 0.5, opacity: 1 });
        }
      }
    }

    this.mapTitle = `VILLAGE OF ${villageName.toUpperCase()}`;
    this.mapSubtitle = "Crossroads Hamlet & Creek Ford Folio";
    this.labels.push({ id: "vil_lb_green", text: "VILLAGE GREEN", x: gx, y: gy, style: "region", size: 13, curve: 0, rotation: 0 });
    landmarks.forEach((lm, idx) => {
      this.labels.push({ id: `vil_lb_${idx}`, text: this.wrapMapLabel(lm.name, 16), x: lm.x, y: lm.y + 42, style: "city", size: 11.5, curve: 0, rotation: 0 });
    });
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
        const smoothed = smoothChaikin(pts);
        this.splines.push({
          id: `rv_${Date.now()}_${riversMade}`,
          type: "river",
          points: smoothed,
          width: 4.8,
        });

        // Spawn 1-2 delicate tributary creeks joining the main trunk for dendritic watershed realism!
        if (smoothed.length >= 10) {
          const joinIdx = Math.floor(smoothed.length * rng.range(0.28, 0.56));
          const joinPt = smoothed[joinIdx];
          const trunkAng = Math.atan2(
            smoothed[Math.min(smoothed.length - 1, joinIdx + 2)].y - smoothed[Math.max(0, joinIdx - 2)].y,
            smoothed[Math.min(smoothed.length - 1, joinIdx + 2)].x - smoothed[Math.max(0, joinIdx - 2)].x
          );
          const side = rng.next() > 0.5 ? 1 : -1;
          const tribAng = trunkAng - side * rng.range(0.75, 1.25) + Math.PI;
          const tribPts = [joinPt];
          let tx = joinPt.x, ty = joinPt.y;
          for (let ts = 0; ts < 5; ts++) {
            const ang = tribAng + rng.range(-0.28, 0.28);
            const nx = tx + Math.cos(ang) * 18;
            const ny = ty + Math.sin(ang) * 18;
            if (nx < 55 || nx > this.mapW - 55 || ny < 55 || ny > this.mapH - 55) break;
            if (this.sampleHeight(nx, ny) < this.seaLevel + 0.03) break;
            tx = nx; ty = ny;
            tribPts.unshift({ x: tx, y: ty });
          }
          if (tribPts.length >= 3) {
            this.splines.push({
              id: `rv_trib_${Date.now()}_${riversMade}`,
              type: "river",
              points: smoothChaikin(tribPts),
              width: 2.1,
            });
          }
        }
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

    // Layer 7A: Standard Dungeon Architectural Doors + DM-Only Secret Doors [S] & Traps [T]
    if (this.studioMode === "dungeon" && this.dungeonFeatures?.length) {
      this.drawDungeonFeatures(ctx);
    }

    // Layer 7B: Unified Aged Parchment Multiply Overglaze (seamless, zero center fold!)
    // (Skip overglaze on Dyson Ink Crosshatch so floors stay crisp #FFFFFF)
    if (!(this.studioMode === "dungeon" && this.dungeonWallStyle === "dyson_crosshatch")) {
      ctx.save();
      ctx.globalCompositeOperation = "multiply";
      ctx.globalAlpha = this.theme.id === "obsidian_folio" ? 0.08 : 0.22;
      ctx.drawImage(this.parchmentCanvas, 0, 0);
      ctx.restore();
    }

    // Layer 8: Calligraphic Arched Labels
    if (this.settings.showLabels) {
      this.drawLabels(ctx);
    }

    // Layer 9: Aged Paper Vignette + Ornate Cartographic Border + Compass + Scalebar + Dynamic Legend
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
    if (this.settings.showLegend) {
      this.drawMapLegend(ctx, 62, this.mapH - 116);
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
        // Painterly 4-pass cartographic river: floodplain depression -> delicate sepia bank ->
        // ocean-harmonized exponentially tapered water -> sunlit watercolor center shimmer!
        const n = sp.points.length;
        const maxW = sp.width || 4.8;
        const [smR, smG, smB] = theme.seaMid;
        const [ssR, ssG, ssB] = theme.seaShallow;
        const waterCol = `rgb(${Math.round((smR * 0.55 + ssR * 0.45))}, ${Math.round((smG * 0.55 + ssG * 0.45))}, ${Math.round((smB * 0.55 + ssB * 0.45))})`;

        const widthAt = (t) => {
          const base = 0.65 + Math.pow(t, 1.45) * maxW;
          const estuary = t > 0.86 ? ((t - 0.86) / 0.14) * maxW * 0.42 : 0;
          return base + estuary;
        };

        // Pass 1: Soft floodplain valley shadow grounding the river into parchment
        ctx.strokeStyle = theme.id === "obsidian_folio" ? "rgba(0,0,0,0.30)" : "rgba(48,36,22,0.16)";
        for (let i = 0; i < n - 1; i++) {
          const t = (i + 0.5) / (n - 1);
          ctx.lineWidth = widthAt(t) + 3.8;
          ctx.beginPath();
          ctx.moveTo(sp.points[i].x, sp.points[i].y);
          ctx.lineTo(sp.points[i + 1].x, sp.points[i + 1].y);
          ctx.stroke();
        }

        // Pass 2: Delicate sepia riverbank contour (never a thick black snake border!)
        ctx.strokeStyle = theme.id === "obsidian_folio" ? "rgba(214,181,110,0.35)" : "rgba(38,28,18,0.40)";
        for (let i = 0; i < n - 1; i++) {
          const t = (i + 0.5) / (n - 1);
          ctx.lineWidth = widthAt(t) + 0.9;
          ctx.beginPath();
          ctx.moveTo(sp.points[i].x, sp.points[i].y);
          ctx.lineTo(sp.points[i + 1].x, sp.points[i + 1].y);
          ctx.stroke();
        }

        // Pass 3: Ocean-harmonized tapered river water
        ctx.strokeStyle = waterCol;
        for (let i = 0; i < n - 1; i++) {
          const t = (i + 0.5) / (n - 1);
          ctx.lineWidth = widthAt(t);
          ctx.beginPath();
          ctx.moveTo(sp.points[i].x, sp.points[i].y);
          ctx.lineTo(sp.points[i + 1].x, sp.points[i + 1].y);
          ctx.stroke();
        }

        // Pass 4: Delicate sunlit watercolor center shimmer along wider lower reaches
        ctx.strokeStyle = theme.id === "obsidian_folio" ? "rgba(180,215,235,0.22)" : "rgba(235,248,252,0.36)";
        for (let i = Math.floor(n * 0.25); i < n - 1; i++) {
          const t = (i + 0.5) / (n - 1);
          ctx.lineWidth = Math.max(0.5, widthAt(t) * 0.28);
          ctx.beginPath();
          ctx.moveTo(sp.points[i].x, sp.points[i].y);
          ctx.lineTo(sp.points[i + 1].x, sp.points[i + 1].y);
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

      // Highlight selected spline + draw draggable brass control-point handles!
      if (this.selectedEntity && this.selectedEntity.kind === "spline" && this.selectedEntity.id === sp.id) {
        ctx.strokeStyle = "#F5C451";
        ctx.lineWidth = (sp.width || 3) + 4;
        ctx.globalAlpha = 0.40;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(sp.points[0].x, sp.points[0].y);
        for (let i = 1; i < sp.points.length; i++) ctx.lineTo(sp.points[i].x, sp.points[i].y);
        ctx.stroke();

        ctx.globalAlpha = 1;
        const handles = this.getSplineHandles(sp);
        for (const h of handles) {
          ctx.fillStyle = h.idx === 0 ? "#5ec27a" : h.idx === sp.points.length - 1 ? "#49a6b8" : "#F5C451";
          ctx.strokeStyle = "#18130c";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(h.pt.x, h.pt.y, h.idx === 0 || h.idx === sp.points.length - 1 ? 6.5 : 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  getSplineHandles(sp) {
    if (!sp || !sp.points || sp.points.length < 2) return [];
    const n = sp.points.length;
    const step = Math.max(1, Math.floor((n - 1) / 6));
    const indices = new Set([0, n - 1]);
    for (let i = step; i < n - 1; i += step) indices.add(i);
    return [...indices].sort((a, b) => a - b).map((idx) => ({ idx, pt: sp.points[idx] }));
  }

  hitTestSplineHandle(mapX, mapY) {
    if (!this.selectedEntity || this.selectedEntity.kind !== "spline") return null;
    const sp = this.splines.find((s) => s.id === this.selectedEntity.id);
    if (!sp) return null;
    const rad = 14 / Math.max(0.3, this.camera.zoom);
    for (const h of this.getSplineHandles(sp)) {
      if (Math.hypot(mapX - h.pt.x, mapY - h.pt.y) <= rad) {
        return { spline: sp, index: h.idx };
      }
    }
    return null;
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

  setViewMode(mode) {
    this.viewMode = mode === "player" ? "player" : "dm";
    if (this.studioMode === "dungeon") this.renderDungeonArchitecture();
    this.render();
  }

  setDungeonWallStyle(style) {
    if (!["dark_vtt", "dyson_crosshatch", "solid_poche"].includes(style)) return;
    this.dungeonWallStyle = style;
    if (this.studioMode === "dungeon") {
      this.settings.showGrid = style === "dyson_crosshatch" ? "none" : "square";
      this.renderDungeonArchitecture();
      this.render();
    }
  }

  drawDungeonFeatures(ctx) {
    const isPlayer = this.viewMode === "player";
    const isLight = this.dungeonWallStyle === "dyson_crosshatch" || this.dungeonWallStyle === "solid_poche";
    ctx.save();
    for (const f of this.dungeonFeatures) {
      if (isPlayer && f.dmOnly) continue; // Blueprint DGN-07: Player view strips secrets & traps!
      ctx.save();
      ctx.translate(f.x, f.y);
      if (f.kind === "door" || f.kind === "locked_door") {
        ctx.fillStyle = f.kind === "locked_door" ? "#B8863B" : "#C9A26B";
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 2;
        ctx.fillRect(-10, -5, 20, 10);
        ctx.strokeRect(-10, -5, 20, 10);
        if (f.kind === "locked_door") {
          ctx.fillStyle = "#111111";
          ctx.beginPath();
          ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (f.kind === "portcullis") {
        ctx.strokeStyle = isLight ? "#111111" : "#D8CFBC";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-12, 0); ctx.lineTo(12, 0);
        ctx.stroke();
        for (let bx = -10; bx <= 10; bx += 5) {
          ctx.fillStyle = isLight ? "#111111" : "#D8CFBC";
          ctx.beginPath(); ctx.arc(bx, 0, 2.2, 0, Math.PI * 2); ctx.fill();
        }
      } else if (f.kind === "secret_door") {
        // DM-Only Secret Door [S] badge
        ctx.fillStyle = "#C94A38";
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "700 11px 'Cinzel', sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("S", 0, 0.5);
      } else if (f.kind === "trap") {
        // DM-Only Trap [T] diamond badge
        ctx.fillStyle = "#D47A2A";
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -11); ctx.lineTo(11, 0); ctx.lineTo(0, 11); ctx.lineTo(-11, 0);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#111111";
        ctx.font = "700 10px 'Cinzel', sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("T", 0, 0.5);
      } else if (f.kind === "stairs_up") {
        ctx.strokeStyle = isLight ? "#111111" : "#E5D8BF";
        ctx.lineWidth = 1.8;
        for (let i = -8; i <= 8; i += 4) {
          ctx.beginPath(); ctx.moveTo(i, -9); ctx.lineTo(i, 9); ctx.stroke();
        }
        ctx.strokeRect(-11, -10, 22, 20);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  drawLabels(ctx) {
    const theme = this.theme;
    const isPlayer = this.viewMode === "player";
    for (const lb of this.labels) {
      if (isPlayer && lb.dmOnly) continue;
      ctx.save();
      ctx.translate(lb.x, lb.y);
      // Imhof Typography Rule: clamp label rotation to [-90deg, +90deg] so text is never upside down
      if (lb.rotation) {
        const clamped = Math.max(-Math.PI * 0.48, Math.min(Math.PI * 0.48, lb.rotation));
        ctx.rotate(clamped);
      }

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

      const isDyson = this.studioMode === "dungeon" && this.dungeonWallStyle === "dyson_crosshatch";
      const fill = isDyson ? "#111111" : isOcean ? theme.oceanLabelColor : isKingdom ? theme.accent : theme.ink;
      const halo = isDyson ? "rgba(255,255,255,0.92)" : isOcean ? theme.oceanLabelHalo : theme.labelHalo;

      // Blueprint DGN-07: Player Handout shows clean room numbers instead of DM room names!
      const text = (isPlayer && lb.playerText) ? lb.playerText : (lb.text || "");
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
    if (this.studioMode === "dungeon") {
      ctx.fillText("0", x, y - 7);
      ctx.fillText("15", x + segW * 2, y - 7);
      ctx.fillText("30 FT (5FT/SQ)", x + segW * 4 - 12, y - 7);
    } else if (this.studioMode === "city" || this.studioMode === "village") {
      ctx.fillText("0", x, y - 7);
      ctx.fillText("100", x + segW * 2, y - 7);
      ctx.fillText("200 YARDS", x + segW * 4 - 6, y - 7);
    } else {
      ctx.fillText("0", x, y - 7);
      ctx.fillText("100", x + segW * 2, y - 7);
      ctx.fillText("200 LEAGUES", x + segW * 4 - 4, y - 7);
    }
    ctx.restore();
  }

  // Blueprint MRG-03: Dynamic Map Legend listing ONLY symbols actually used on the current map!
  drawMapLegend(ctx, x, bottomY) {
    const t = this.theme;
    const items = [];
    const seen = new Set();

    // Collect distinct stamp categories actually present on the canvas
    for (const st of this.stamps) {
      const def = STAMP_BY_ID[st.stampId];
      if (!def || seen.has(def.category)) continue;
      seen.add(def.category);
      const labelMap = {
        mountains: "Mountain Peaks",
        hills: "Highlands & Hills",
        forests: "Woodlands & Timber",
        settlements: "Cities & Keeps",
        cities: "Cities & Keeps",
        castles: "Fortresses",
        topdown: "District Buildings",
        ruins: "Ancient Ruins",
        nautical: "Sea Vessels & Hazards",
        dungeon: "Dungeon Fixtures",
      };
      items.push({ kind: "dot", color: t.accent, text: labelMap[def.category] || def.category });
      if (items.length >= 5) break;
    }

    if (this.splines.some((s) => s.type === "river")) items.push({ kind: "river", color: t.riverColor, text: "River & Tributaries" });
    if (this.splines.some((s) => s.type === "road")) items.push({ kind: "road", color: t.roadColor, text: "Imperial Road / Lane" });
    if (this.studioMode === "dungeon") {
      items.push({ kind: "door", color: "#C9A26B", text: "Door / Portcullis" });
      if (this.viewMode === "dm") {
        items.push({ kind: "secret", color: "#C94A38", text: "[S] Secret  [T] Trap (DM)" });
      }
    }
    if (!items.length) return;

    const rowH = 20;
    const boxW = 232;
    const boxH = 32 + items.length * rowH;
    const topY = bottomY - boxH;

    ctx.save();
    ctx.fillStyle = t.id === "obsidian_folio" ? "rgba(24,20,17,0.90)" : "rgba(245,236,214,0.92)";
    ctx.strokeStyle = t.ink;
    ctx.lineWidth = 1.5;
    ctx.fillRect(x, topY, boxW, boxH);
    ctx.strokeRect(x, topY, boxW, boxH);
    ctx.lineWidth = 0.8;
    ctx.strokeRect(x + 4, topY + 4, boxW - 8, boxH - 8);

    ctx.fillStyle = t.ink;
    ctx.font = "700 11px 'Cinzel', Georgia, serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(this.viewMode === "player" ? "MAP KEY (PLAYER)" : "CARTOGRAPHIC KEY", x + 12, topY + 17);

    items.forEach((it, idx) => {
      const ry = topY + 34 + idx * rowH;
      if (it.kind === "river") {
        ctx.strokeStyle = it.color; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x + 12, ry); ctx.lineTo(x + 30, ry); ctx.stroke();
      } else if (it.kind === "road") {
        ctx.strokeStyle = it.color; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.moveTo(x + 12, ry); ctx.lineTo(x + 30, ry); ctx.stroke();
        ctx.setLineDash([]);
      } else if (it.kind === "secret") {
        ctx.fillStyle = it.color; ctx.beginPath(); ctx.arc(x + 21, ry, 5, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = it.color; ctx.fillRect(x + 15, ry - 4, 12, 8);
      }
      ctx.fillStyle = t.ink;
      ctx.font = "600 10.5px 'Cinzel', Georgia, serif";
      ctx.fillText(it.text, x + 38, ry);
    });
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
      appVersion: APP_VERSION,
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
