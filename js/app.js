/* ============================================================================
   Aethelgard Cartography Studio — Main Application Controller
   Visio-Style Tool Rail + Inline Text Editor + Live Inspector + LCARS Wizard
   ============================================================================ */
try { performance.mark("aethelgard:module_start"); } catch {}

import { CartographyEngine, BIOME_BRUSHES, MAP_THEMES } from "./engine.js";
import { APP_VERSION, APP_VERSION_LABEL, APP_RELEASE_NAME } from "./version.js";
import { STAMP_CATEGORIES, STAMP_CATALOG, STAMP_BY_ID, getStampSprite, onPaintedSpritesReady } from "./stamps.js";
import { AICartographerClient, AI_PARAM_PRESETS, applyBlueprintToEngine } from "./ai_hook.js";
import { GazetteerForge, NAMING_CULTURES, cryptoSeed } from "./namegen.js";
import { AtelierAudio } from "./audio.js";
import {
  exportHighResPNG,
  exportUniversalVTT,
  exportHeightmapPNG,
  exportWavefrontOBJ,
  exportBlenderScript,
  exportUnityTerrainScript,
  build3DVisualizationPrompt,
} from "./exporters.js";
import { Terrain3DViewer } from "./terrain3d.js";
import { validateMap, autoRepairMap } from "./validator.js";

const canvas = document.getElementById("mapCanvas");
const engine = new CartographyEngine(canvas);
const aiClient = new AICartographerClient();
const atelierAudio = new AtelierAudio();

const uiState = {
  tool: "stamp",
  activeCategory: "all",
  recentStamps: [],
  activeStampId: STAMP_CATALOG[0].id,
  stampScale: 0.78,
  scatterSpacing: 46,
  randomVariant: false,
  brushRadius: 96,
  brushStrength: 0.14,
  terrainSculptMode: "poly", // "poly" (Canvas-of-Kings click-dots area) | "brush" (freehand refine)
  terrainPolyRoughness: 0.55,
  activeBiome: "grassland",
  labelStyle: "kingdom",
  labelCurve: 0.12,
  isPointerDown: false,
  isPanning: false,
  spaceHeld: false,
  lastPan: { x: 0, y: 0 },
  lastScatterPos: null,
  draggingSelected: false,
  draggingSplineHandle: null, // { spline, index }
  draggingSplineBody: null,   // { spline, lastPos }
  resizingStamp: null,
  resizeStartDist: 1,
  resizeStartScale: 1,
  dragOffset: { x: 0, y: 0 },
  inlineEditTarget: null, // { mode: 'new'|'edit', labelId?, x, y }
  wizStep: 1,
  wizOrigin: "procedural",
  wizGazetteer: null,
  tutorialActive: false,
  tutorialStep: 1,
};

const el = (id) => document.getElementById(id);

const TOOL_LABELS = {
  select: "Select / Edit",
  stamp: "Stamp / Scatter",
  label: "Text / Label",
  land_raise: "Raise Land",
  land_lower: "Lower Sea",
  biome_paint: "Biome Wash",
  river: "Tapered River",
  road: "Imperial Road",
  border: "Realm Border",
  plot: "Plot Brush (Click Corners)",
  wallpath: "Wall & Path Brush",
  eraser: "Eraser",
};

const TOOL_HOTKEYS = {
  v: "select",
  s: "stamp",
  t: "label",
  l: "land_raise",
  o: "land_lower",
  b: "biome_paint",
  r: "river",
  p: "road",
  k: "border",
  g: "plot",
  w: "wallpath",
  e: "eraser",
};

// ============================================================================
// Panel Tabs & Tool Rail
// ============================================================================

function switchLeftTab(target) {
  document.querySelectorAll("[data-left-tab]").forEach((b) => {
    const isAct = b.dataset.leftTab === target;
    b.classList.toggle("active", isAct);
    b.setAttribute("aria-selected", String(isAct));
    b.tabIndex = isAct ? 0 : -1;
  });
  ["stamps", "terrain", "worldgen"].forEach((t) => {
    el(`left-${t}`).classList.toggle("hidden", t !== target);
  });
}

function switchRightTab(target) {
  document.querySelectorAll("[data-right-tab]").forEach((b) => {
    const isAct = b.dataset.rightTab === target;
    b.classList.toggle("active", isAct);
    b.setAttribute("aria-selected", String(isAct));
    b.tabIndex = isAct ? 0 : -1;
  });
  ["inspector", "ai", "layers"].forEach((t) => {
    el(`right-${t}`).classList.toggle("hidden", t !== target);
  });
}

function initTabs() {
  const bindTablist = (selector, switchFn, keyProp) => {
    const tabs = [...document.querySelectorAll(selector)];
    tabs.forEach((btn) => {
      btn.addEventListener("click", () => switchFn(btn.dataset[keyProp]));
      btn.addEventListener("keydown", (e) => {
        const i = tabs.indexOf(btn);
        let next = i;
        if (e.key === "ArrowRight") next = (i + 1) % tabs.length;
        else if (e.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = tabs.length - 1;
        else return;
        e.preventDefault();
        switchFn(tabs[next].dataset[keyProp]);
        tabs[next].focus();
      });
    });
  };
  bindTablist("[data-left-tab]", switchLeftTab, "leftTab");
  bindTablist("[data-right-tab]", switchRightTab, "rightTab");
}

function setTool(toolName) {
  uiState.tool = toolName;
  document.querySelectorAll("[data-tool]").forEach((b) => {
    b.classList.toggle("active", b.dataset.tool === toolName);
  });
  el("hudTool").textContent = TOOL_LABELS[toolName] || toolName;
  const isTerrainTool = toolName === "land_raise" || toolName === "land_lower";
  engine.brushPreview.visible = (["biome_paint", "eraser"].includes(toolName)) || (isTerrainTool && uiState.terrainSculptMode === "brush");
  engine.brushPreview.radius = uiState.brushRadius;
  if (!isTerrainTool && engine.activeTerrainPoly) {
    engine.activeTerrainPoly = null;
  }
  if (typeof syncTerrainModeUi === "function") syncTerrainModeUi();

  if (["land_raise", "land_lower", "biome_paint", "river", "road", "border", "plot", "wallpath", "label", "eraser"].includes(toolName)) {
    switchLeftTab("terrain");
  } else if (toolName === "stamp") {
    switchLeftTab("stamps");
  }
  const isStamp = toolName === "stamp";
  el("stampBrushCard")?.classList.toggle("hidden", !isStamp);
  el("stencilToolHint")?.classList.toggle("hidden", isStamp);
  if (toolName !== "plot" && engine.activePlot) {
    engine.activePlot = null;
  }

  // 1-to-1 Contextual Tool Drawer: show ONLY cards belonging to the active tool!
  document.querySelectorAll("#left-terrain [data-tools]").forEach((node) => {
    const allowed = (node.dataset.tools || "").split(",").map((s) => s.trim());
    node.classList.toggle("hidden", !allowed.includes(toolName));
  });
  if (el("brushCardHeading")) {
    el("brushCardHeading").textContent = toolName === "land_raise"
      ? "Raise Land Brush"
      : toolName === "land_lower"
        ? "Lower Sea Brush"
        : toolName === "eraser"
          ? "Eraser Brush Size"
          : "Biome Wash Brush Size";
  }
  if (el("splineToolHeading")) {
    el("splineToolHeading").textContent = toolName === "river"
      ? "Tapered River Tool"
      : toolName === "road"
        ? "Imperial Road Tool"
        : "Political Border Tool";
  }

  canvas.style.cursor = toolName === "select" ? "default" : toolName === "label" ? "text" : "crosshair";
  engine.render();
}

// ============================================================================
// Stencil Library Browser & Biome Swatches
// ============================================================================

function updateBrushSummary() {
  const sumEl = el("brushSummary");
  if (!sumEl) return;
  const bits = [`${uiState.stampScale.toFixed(2)}×`, `${uiState.scatterSpacing} px`];
  if (uiState.sprinklePainter) bits.push("Sprinkle");
  if (uiState.stampMirror) bits.push("Mirror");
  sumEl.textContent = bits.join(" · ");
}

// P0-2 & P0-3: Incremental sprite thumbnail maps + IntersectionObserver lazy renderer (zero redraw storm!)
const stampTileCanvasMap = new Map();
const catRibbonCanvasMap = new Map();
let stampTileObserver = null;

function paintTileCanvas(stampId, canvas, tileEl = null) {
  const sprite = getStampSprite(stampId, engine.theme);
  if (sprite) {
    const cctx = canvas.getContext("2d");
    cctx.clearRect(0, 0, canvas.width, canvas.height);
    cctx.drawImage(sprite, 0, 0, canvas.width, canvas.height);
    if (tileEl) tileEl.classList.remove("is-loading");
    return true;
  }
  return false;
}

function renderVisualCategoryRibbon() {
  const ribbon = el("visualCatRibbon");
  if (!ribbon) return;
  ribbon.innerHTML = "";
  catRibbonCanvasMap.clear();
  const makeBtn = (id, label, sampleStampId, fallbackGlyph) => {
    const isAct = uiState.activeCategory === id;
    const b = document.createElement("button");
    b.type = "button";
    b.className = `cok-cat-btn${isAct ? " active" : ""}`;
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", String(isAct));
    b.title = label;
    if (sampleStampId) {
      const c = document.createElement("canvas");
      c.width = 48;
      c.height = 40;
      c.setAttribute("aria-hidden", "true");
      paintTileCanvas(sampleStampId, c, null);
      const stDef = STAMP_BY_ID[sampleStampId];
      const pKey = stDef?.props?.paintedKey || sampleStampId;
      catRibbonCanvasMap.set(pKey, { canvas: c, stampId: sampleStampId });
      b.appendChild(c);
    } else {
      const g = document.createElement("div");
      g.className = "cok-cat-glyph";
      g.setAttribute("aria-hidden", "true");
      g.textContent = fallbackGlyph;
      b.appendChild(g);
    }
    const spn = document.createElement("span");
    spn.textContent = label;
    b.appendChild(spn);
    b.onclick = () => setActiveCategory(id);
    ribbon.appendChild(b);
  };

  makeBtn("all", "All", null, "✦");
  makeBtn("recent", "Recent", null, "⏱");
  for (const cat of STAMP_CATEGORIES) {
    const sample = STAMP_CATALOG.find((s) => s.category === cat.id);
    const shortName = (cat.name.split(" ")[0] || cat.id).replace(/[^a-zA-Z0-9-]/g, "");
    makeBtn(cat.id, shortName, sample?.id || null, cat.icon || "◆");
  }
}

function setActiveCategory(id) {
  uiState.activeCategory = id;
  const sel = el("catSelect");
  if (sel && sel.value !== id) sel.value = id;
  renderVisualCategoryRibbon();
  renderStampGrid();
}

function syncCokQuickStrip() {
  if (el("cokScaleVal")) el("cokScaleVal").textContent = `${uiState.stampScale.toFixed(2)}×`;
  if (el("cokMirrorBtn")) el("cokMirrorBtn").classList.toggle("active", Boolean(uiState.stampMirror));
  if (el("cokAlignBtn")) el("cokAlignBtn").classList.toggle("active", Boolean(uiState.alignToEdge));
  if (el("cokSprinkleBtn")) el("cokSprinkleBtn").classList.toggle("active", Boolean(uiState.sprinklePainter));
  if (el("cokGuardBtn")) el("cokGuardBtn").classList.toggle("active", Boolean(uiState.collisionGuard));
}

function initStampBrowser() {
  const sel = el("catSelect");
  if (sel) {
    sel.innerHTML = "";
    const add = (value, text) => sel.add(new Option(text, value));
    add("recent", "Recent");
    add("all", `All (${STAMP_CATALOG.length})`);
    for (const cat of STAMP_CATEGORIES) {
      const n = STAMP_CATALOG.filter((s) => s.category === cat.id).length;
      add(cat.id, `${cat.icon} ${cat.name.split(" ")[0]} (${n})`);
    }
    sel.value = uiState.activeCategory;
    sel.addEventListener("change", () => setActiveCategory(sel.value));
  }

  const searchEl = el("stampSearch");
  if (searchEl) {
    searchEl.placeholder = `Search ${STAMP_CATALOG.length} stencils…`;
    searchEl.addEventListener("input", renderStampGrid);
  }

  // F3: Roving tabindex arrow-key navigation across stencil tiles
  const grid = el("stampGrid");
  if (grid && !grid.dataset.kbBound) {
    grid.dataset.kbBound = "1";
    grid.addEventListener("keydown", (e) => {
      const tiles = [...grid.querySelectorAll(".stamp-tile")];
      const i = tiles.indexOf(document.activeElement);
      if (i < 0) return;
      const cols = getComputedStyle(grid).gridTemplateColumns.split(" ").length || 1;
      const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
      let next = i + (step ?? 0);
      if (e.key === "Home") next = 0;
      else if (e.key === "End") next = tiles.length - 1;
      else if (step === undefined) return;
      e.preventDefault();
      next = Math.max(0, Math.min(tiles.length - 1, next));
      tiles[i].tabIndex = -1;
      tiles[next].tabIndex = 0;
      tiles[next].focus();
    });
  }

  updateBrushSummary();
  renderVisualCategoryRibbon();
  syncCokQuickStrip();
  renderStampGrid();

  // Wire Canvas-of-Kings Quick Visual Stamp Strip (1-click Scale/Mirror/Align/Sprinkle/Guard)
  if (el("cokScaleDown") && !el("cokScaleDown").dataset.bound) {
    el("cokScaleDown").dataset.bound = "1";
    const stepScale = (delta) => {
      uiState.stampScale = Math.max(0.30, Math.min(1.80, Number((uiState.stampScale + delta).toFixed(2))));
      if (el("stampScale")) el("stampScale").value = String(uiState.stampScale);
      if (el("valStampScale")) el("valStampScale").textContent = `${uiState.stampScale.toFixed(2)}×`;
      updateBrushSummary();
      syncCokQuickStrip();
    };
    el("cokScaleDown").onclick = () => stepScale(-0.08);
    if (el("cokScaleUp")) el("cokScaleUp").onclick = () => stepScale(0.08);
    if (el("cokMirrorBtn")) el("cokMirrorBtn").onclick = () => {
      uiState.stampMirror = !uiState.stampMirror;
      if (el("chkStampMirror")) el("chkStampMirror").checked = uiState.stampMirror;
      updateBrushSummary(); syncCokQuickStrip();
    };
    if (el("cokAlignBtn")) el("cokAlignBtn").onclick = () => {
      uiState.alignToEdge = !uiState.alignToEdge;
      if (el("chkAlignToEdge")) el("chkAlignToEdge").checked = uiState.alignToEdge;
      updateBrushSummary(); syncCokQuickStrip();
    };
    if (el("cokSprinkleBtn")) el("cokSprinkleBtn").onclick = () => {
      uiState.sprinklePainter = !uiState.sprinklePainter;
      if (el("chkSprinklePainter")) el("chkSprinklePainter").checked = uiState.sprinklePainter;
      updateBrushSummary(); syncCokQuickStrip();
    };
    if (el("cokGuardBtn")) el("cokGuardBtn").onclick = () => {
      uiState.collisionGuard = !uiState.collisionGuard;
      if (el("chkCollisionGuard")) el("chkCollisionGuard").checked = uiState.collisionGuard;
      updateBrushSummary(); syncCokQuickStrip();
    };
  }
}

function renderStampGrid() {
  const grid = el("stampGrid");
  const q = (el("stampSearch")?.value || "").trim().toLowerCase();
  let list = STAMP_CATALOG.filter((s) => {
    if (uiState.activeCategory === "recent") return uiState.recentStamps.includes(s.id);
    if (uiState.activeCategory !== "all" && s.category !== uiState.activeCategory) return false;
    if (q && !s.tags.includes(q) && !s.name.toLowerCase().includes(q)) return false;
    return true;
  });
  if (uiState.activeCategory === "recent") {
    list = list.sort((a, b) => uiState.recentStamps.indexOf(a.id) - uiState.recentStamps.indexOf(b.id));
  }

  el("stampCountBadge").textContent = `${list.length} of ${STAMP_CATALOG.length}`;
  grid.innerHTML = "";
  stampTileCanvasMap.clear();
  if (stampTileObserver) {
    stampTileObserver.disconnect();
    stampTileObserver = null;
  }

  if (uiState.activeCategory === "recent" && list.length === 0) {
    const empty = document.createElement("p");
    empty.className = "helper-copy";
    empty.style.gridColumn = "1 / -1";
    empty.textContent = "Stencils you use appear here.";
    grid.appendChild(empty);
    return;
  }

  // P0-3: Lazy-render thumbnails via IntersectionObserver so only visible rows (+200px buffer) fetch sprites!
  if (typeof IntersectionObserver !== "undefined") {
    stampTileObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const tileEl = entry.target;
        const sid = tileEl.dataset.stampId;
        const c = tileEl.querySelector("canvas");
        if (sid && c) {
          paintTileCanvas(sid, c, tileEl);
          const def = STAMP_BY_ID[sid];
          const pKey = def?.props?.paintedKey || sid;
          stampTileCanvasMap.set(pKey, { tile: tileEl, canvas: c, stampId: sid });
        }
        stampTileObserver?.unobserve(tileEl);
      }
    }, { root: grid, rootMargin: "200px 0px" });
  }

  const sliced = list.slice(0, 500);
  const hasActiveInList = sliced.some((s) => s.id === uiState.activeStampId);
  const frag = document.createDocumentFragment();
  sliced.forEach((st, i) => {
    const isAct = st.id === uiState.activeStampId;
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = `stamp-tile is-loading${isAct ? " active" : ""}`;
    tile.dataset.stampId = st.id;
    tile.title = st.name;
    tile.setAttribute("aria-pressed", String(isAct));
    tile.tabIndex = (isAct || (!hasActiveInList && i === 0)) ? 0 : -1;

    const thumb = document.createElement("canvas");
    thumb.width = 96;
    thumb.height = 78;
    thumb.setAttribute("aria-hidden", "true");

    // Immediately paint first 12 tiles (above the fold) so initial view is instant; lazy-observe the rest
    if (i < 12 || !stampTileObserver) {
      paintTileCanvas(st.id, thumb, tile);
      const pKey = st.props?.paintedKey || st.id;
      stampTileCanvasMap.set(pKey, { tile, canvas: thumb, stampId: st.id });
    } else {
      stampTileObserver.observe(tile);
    }

    const lbl = document.createElement("span");
    lbl.textContent = st.name.split(": ")[1] || st.name;

    tile.appendChild(thumb);
    tile.appendChild(lbl);
    tile.onclick = () => {
      uiState.activeStampId = st.id;
      uiState.recentStamps = [st.id, ...uiState.recentStamps.filter((id) => id !== st.id)].slice(0, 12);
      setTool("stamp");
      grid.querySelectorAll(".stamp-tile").forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-pressed", "false");
        t.tabIndex = -1;
      });
      tile.classList.add("active");
      tile.setAttribute("aria-pressed", "true");
      tile.tabIndex = 0;
    };
    frag.appendChild(tile);
  });
  grid.appendChild(frag);
}

function initBiomeSwatches() {
  const grid = el("biomeGrid");
  grid.innerHTML = "";
  for (const [key, b] of Object.entries(BIOME_BRUSHES)) {
    const btn = document.createElement("button");
    btn.className = `biome-btn ${key === uiState.activeBiome ? "active" : ""}`;
    const sw = document.createElement("span");
    sw.className = "swatch";
    sw.style.background = b.color === "erase"
      ? "repeating-linear-gradient(45deg,#444,#444 4px,#222 4px,#222 8px)"
      : b.color;
    btn.appendChild(sw);
    btn.appendChild(document.createTextNode(b.name));
    btn.onclick = () => {
      uiState.activeBiome = key;
      setTool("biome_paint");
      document.querySelectorAll(".biome-btn").forEach((x) => x.classList.remove("active"));
      btn.classList.add("active");
    };
    grid.appendChild(btn);
  }
}

// ============================================================================
// Floating Inline Canvas Text Editor (Double-Click Any Label or Use Text Tool)
// ============================================================================

function openInlineTextEditor({ mode, label = null, mapX, mapY }) {
  const box = el("inlineTextEditor");
  const inp = el("inlineTextInput");
  const scr = engine.mapToScreen(mapX, mapY);

  uiState.inlineEditTarget = { mode, labelId: label?.id || null, mapX, mapY };
  inp.value = label ? label.text : "";

  const clampedX = Math.max(80, Math.min(window.innerWidth - 320, scr.x - 110));
  const clampedY = Math.max(60, Math.min(window.innerHeight - 70, scr.y - 24));
  box.style.left = `${clampedX}px`;
  box.style.top = `${clampedY}px`;
  box.classList.remove("hidden");

  setTimeout(() => {
    inp.focus();
    inp.select();
  }, 10);
}

function commitInlineTextEditor() {
  const target = uiState.inlineEditTarget;
  if (!target) return;
  const val = (el("inlineTextInput").value || "").trim().toUpperCase();
  closeInlineTextEditor();

  if (!val) return;
  if (target.mode === "edit" && target.labelId) {
    const lb = engine.labels.find((l) => l.id === target.labelId);
    if (lb) {
      lb.text = val;
      engine.selectedEntity = { kind: "label", id: lb.id };
      engine.pushHistory();
      refreshInspector();
      engine.render();
    }
  } else {
    const style = uiState.labelStyle;
    const newLb = {
      id: `lb_${Date.now()}`,
      text: val,
      x: target.mapX,
      y: target.mapY,
      style,
      size: style === "kingdom" ? 22 : style === "ocean" ? 24 : style === "region" ? 16 : 13,
      curve: style === "city" ? 0 : uiState.labelCurve,
      rotation: 0,
    };
    engine.labels.push(newLb);
    engine.selectedEntity = { kind: "label", id: newLb.id };
    engine.pushHistory();
    refreshInspector();
    engine.render();
  }
}

function closeInlineTextEditor() {
  uiState.inlineEditTarget = null;
  el("inlineTextEditor").classList.add("hidden");
}

// ============================================================================
// Live Object & Text Inspector (Edit Anything Selected)
// ============================================================================

function updateStampQuickBar() {
  const bar = el("stampQuickBar");
  const hint = el("hotkeyHint");
  const isStampSel = engine.selectedEntity?.kind === "stamp";
  if (hint) hint.hidden = !isStampSel;
  if (!bar) return;
  const sel = engine.selectedEntity;
  if (!sel || sel.kind !== "stamp") {
    bar.classList.add("hidden");
    return;
  }
  const st = engine.stamps.find((s) => s.id === sel.id);
  const def = st ? STAMP_BY_ID[st.stampId] : null;
  if (!st || !def) {
    bar.classList.add("hidden");
    return;
  }
  const scr = engine.mapToScreen(st.x, st.y - def.baseHeight * st.scale * 0.78);
  const clampedX = Math.max(100, Math.min(window.innerWidth - 360, scr.x - 155));
  const clampedY = Math.max(58, Math.min(window.innerHeight - 96, scr.y - 46));
  bar.style.left = `${clampedX}px`;
  bar.style.top = `${clampedY}px`;
  if (el("qbScaleVal")) el("qbScaleVal").textContent = `${Number(st.scale || 0.75).toFixed(2)}×`;
  bar.classList.remove("hidden");
}

function populateStampSwapDropdown() {
  const sel = el("edStampSwap");
  if (!sel || sel.options.length > 0) return;
  const painted = STAMP_CATALOG.filter((s) => s.category === "painted");
  const ogPainted = document.createElement("optgroup");
  ogPainted.label = "🎨 Painted LEGO Objects (45)";
  for (const s of painted) {
    const opt = document.createElement("option");
    opt.value = s.id;
    opt.textContent = s.name.split(": ")[1] || s.name;
    ogPainted.appendChild(opt);
  }
  sel.appendChild(ogPainted);

  for (const cat of STAMP_CATEGORIES) {
    if (cat.id === "painted") continue;
    const og = document.createElement("optgroup");
    og.label = `${cat.icon} ${cat.name}`;
    const items = STAMP_CATALOG.filter((s) => s.category === cat.id).slice(0, 16);
    for (const s of items) {
      const opt = document.createElement("option");
      opt.value = s.id;
      opt.textContent = s.name;
      og.appendChild(opt);
    }
    sel.appendChild(og);
  }
}

function refreshInspector() {
  const sel = engine.selectedEntity;
  ["inspEmpty", "inspLabel", "inspStamp", "inspSpline", "inspCartouche", "inspCompass", "inspDungeonFeat"].forEach((id) => {
    if (el(id)) el(id).classList.add("hidden");
  });
  updateStampQuickBar();

  if (!sel) {
    el("inspEmpty").classList.remove("hidden");
    return;
  }

  switchRightTab("inspector");

  if (sel.kind === "compass") {
    el("inspCompass").classList.remove("hidden");
    el("edCompassScale").value = String(engine.compass.scale || 1);
    el("valEdCompassScale").textContent = `${Number(engine.compass.scale || 1).toFixed(2)}×`;
    el("edCompassRot").value = String(engine.compass.rotation || 0);
    el("valEdCompassRot").textContent = `${Math.round(engine.compass.rotation || 0)}°`;
  } else if (sel.kind === "label") {
    const lb = engine.labels.find((l) => l.id === sel.id);
    if (!lb) return el("inspEmpty").classList.remove("hidden");
    el("inspLabel").classList.remove("hidden");
    el("edLabelText").value = lb.text || "";
    el("edLabelStyle").value = lb.style || "region";
    el("edLabelSize").value = String(lb.size || 16);
    el("valEdLabelSize").textContent = `${lb.size || 16} px`;
    el("edLabelCurve").value = String(lb.curve || 0);
    el("valEdLabelCurve").textContent = (lb.curve || 0).toFixed(2);
    const deg = Math.round(((lb.rotation || 0) * 180) / Math.PI);
    el("edLabelRot").value = String(deg);
    el("valEdLabelRot").textContent = `${deg}°`;
    if (el("edLabelDmOnly")) el("edLabelDmOnly").checked = Boolean(lb.dmOnly);
  } else if (sel.kind === "stamp") {
    const st = engine.stamps.find((s) => s.id === sel.id);
    if (!st) return el("inspEmpty").classList.remove("hidden");
    const def = STAMP_BY_ID[st.stampId];
    el("inspStamp").classList.remove("hidden");
    populateStampSwapDropdown();
    if (el("edStampSwap")) {
      if (![...el("edStampSwap").options].some((o) => o.value === st.stampId)) {
        const extra = document.createElement("option");
        extra.value = st.stampId;
        extra.textContent = def ? def.name : st.stampId;
        el("edStampSwap").appendChild(extra);
      }
      el("edStampSwap").value = st.stampId;
    }
    if (el("edStampGroup")) {
      const gSel = el("edStampGroup");
      gSel.innerHTML = "";
      const curGid = engine.getStampGroupId(st);
      for (const g of engine.groups) {
        const opt = document.createElement("option");
        opt.value = g.id;
        opt.textContent = g.name;
        gSel.appendChild(opt);
      }
      gSel.value = curGid;
    }
    el("edStampTitle").textContent = def ? (def.name.split(": ")[1] || def.name) : "Edit Stamp";
    const srEl = el("edStampSiteReason");
    if (srEl) {
      if (st.siteReason) {
        srEl.textContent = `📍 Siting Rationale: ${st.siteReason}`;
        srEl.classList.remove("hidden");
      } else {
        srEl.classList.add("hidden");
      }
    }
    el("edStampScale").value = String(st.scale || 0.8);
    el("valEdStampScale").textContent = `${Number(st.scale || 0.8).toFixed(2)}×`;
    updateStampQuickBar();
    el("valEdStampScale").textContent = `${(st.scale || 0.8).toFixed(2)}×`;
    el("edStampRot").value = String(st.rotation || 0);
    el("valEdStampRot").textContent = `${st.rotation || 0}°`;
    el("edStampOp").value = String(st.opacity ?? 1);
    el("valEdStampOp").textContent = `${Math.round((st.opacity ?? 1) * 100)}%`;
    if (el("edStampTint")) {
      el("edStampTint").value = String(st.tintHue || 0);
      if (el("valEdStampTint")) el("valEdStampTint").textContent = `${st.tintHue || 0}°`;
    }
    if (el("edStampWeather")) {
      el("edStampWeather").value = String(st.weathering || 0);
      if (el("valEdStampWeather")) el("valEdStampWeather").textContent = `${Math.round((st.weathering || 0) * 100)}%`;
    }
    if (el("edStampDmNote")) el("edStampDmNote").value = st.dmNote || def?.defaultNote || "";
    if (el("edStampDmOnly")) el("edStampDmOnly").checked = Boolean(st.dmOnly || def?.dmOnly);
  } else if (sel.kind === "spline") {
    const sp = engine.splines.find((s) => s.id === sel.id);
    if (!sp) return el("inspEmpty").classList.remove("hidden");
    el("inspSpline").classList.remove("hidden");
    el("edSplineType").value = sp.type || "river";
    el("edSplineW").value = String(sp.width || 4);
    el("valEdSplineW").textContent = `${(sp.width || 4).toFixed(1)} px`;
  } else if (sel.kind === "cartouche") {
    el("inspCartouche").classList.remove("hidden");
    el("edCartTitle").value = engine.mapTitle || "";
    el("edCartSub").value = engine.mapSubtitle || "";
  } else if (sel.kind === "dungeon_feature") {
    const f = (engine.dungeonFeatures || []).find((d) => d.id === sel.id);
    if (!f) return el("inspEmpty").classList.remove("hidden");
    el("inspDungeonFeat").classList.remove("hidden");
    const INFO = {
      trap: { title: "Concealed Trap [T]", desc: "DM-only hazard marker (orange diamond with 'T'). Hidden automatically when you switch to Player View. Drag on the map to reposition, change its type below, or delete it." },
      secret_door: { title: "Secret Door [S]", desc: "DM-only hidden passage marker (crimson circle with 'S'). Hidden automatically in Player View. Drag to reposition or delete it." },
      door: { title: "Wooden Door", desc: "Standard dungeon chamber doorway. Drag on the map to reposition or swap to Locked Door / Portcullis." },
      locked_door: { title: "Locked Vault Door", desc: "Reinforced locked door with keyhole dot. Drag to reposition or edit below." },
      portcullis: { title: "Iron Portcullis", desc: "Barred iron grate gate across a corridor. Drag to reposition or edit below." },
      stairs_up: { title: "Entrance / Exit Stairs", desc: "Architectural dungeon entry/exit stairwell. Drag to reposition or delete below." },
    };
    const meta = INFO[f.kind] || { title: "Dungeon Symbol", desc: "Editable dungeon marker." };
    if (el("edDgnFeatTitle")) el("edDgnFeatTitle").textContent = meta.title;
    if (el("edDgnFeatDesc")) el("edDgnFeatDesc").textContent = meta.desc;
    if (el("edDgnFeatKind")) el("edDgnFeatKind").value = f.kind || "door";
    if (el("edDgnFeatNote")) el("edDgnFeatNote").value = f.note || "";
    if (el("edDgnFeatDmOnly")) el("edDgnFeatDmOnly").checked = Boolean(f.dmOnly);
  }
}

function initInspectorBindings() {
  // Label live edits
  el("edLabelText").oninput = (e) => {
    const lb = engine.labels.find((l) => l.id === engine.selectedEntity?.id);
    if (lb) { lb.text = e.target.value.toUpperCase(); engine.render(); }
  };
  el("edLabelStyle").onchange = (e) => {
    const lb = engine.labels.find((l) => l.id === engine.selectedEntity?.id);
    if (lb) { lb.style = e.target.value; engine.pushHistory(); engine.render(); }
  };
  el("edLabelSize").oninput = (e) => {
    const lb = engine.labels.find((l) => l.id === engine.selectedEntity?.id);
    if (lb) {
      lb.size = parseInt(e.target.value, 10);
      el("valEdLabelSize").textContent = `${lb.size} px`;
      engine.render();
    }
  };
  el("edLabelCurve").oninput = (e) => {
    const lb = engine.labels.find((l) => l.id === engine.selectedEntity?.id);
    if (lb) {
      lb.curve = parseFloat(e.target.value);
      el("valEdLabelCurve").textContent = lb.curve.toFixed(2);
      engine.render();
    }
  };
  el("edLabelRot").oninput = (e) => {
    const lb = engine.labels.find((l) => l.id === engine.selectedEntity?.id);
    if (lb) {
      const deg = parseInt(e.target.value, 10);
      lb.rotation = (deg * Math.PI) / 180;
      el("valEdLabelRot").textContent = `${deg}°`;
      engine.render();
    }
  };
  if (el("edLabelDmOnly")) {
    el("edLabelDmOnly").onchange = (e) => {
      const lb = engine.labels.find((l) => l.id === engine.selectedEntity?.id);
      if (lb) { lb.dmOnly = e.target.checked; engine.pushHistory(); engine.render(); }
    };
  }
  el("btnDelLabel").onclick = deleteSelected;

  // Stamp live edits
  const getSelStamp = () => engine.stamps.find((s) => s.id === engine.selectedEntity?.id);
  const applyStampScale = (newScale, pushHist = false) => {
    const st = getSelStamp();
    if (!st) return;
    st.scale = Math.max(0.15, Math.min(2.40, newScale));
    el("edStampScale").value = String(st.scale);
    el("valEdStampScale").textContent = `${st.scale.toFixed(2)}×`;
    updateStampQuickBar();
    if (pushHist) { engine.pushHistory(); updateHud(); }
    engine.render();
  };

  el("edStampScale").oninput = (e) => applyStampScale(parseFloat(e.target.value), false);

  if (el("edStampSwap")) {
    el("edStampSwap").onchange = (e) => {
      const st = getSelStamp();
      if (!st) return;
      st.stampId = e.target.value;
      const def = STAMP_BY_ID[st.stampId];
      if (def) el("edStampTitle").textContent = def.name.split(": ")[1] || def.name;
      engine.pushHistory();
      atelierAudio.playSfx("stamp", 120);
      updateStampQuickBar();
      engine.render();
    };
  }
  if (el("edStampGroup")) {
    el("edStampGroup").onchange = (e) => {
      const st = getSelStamp();
      if (!st) return;
      st.groupId = e.target.value;
      engine.pushHistory();
      engine.render();
      if (typeof window.__renderGroupList === "function") window.__renderGroupList();
      atelierAudio.playSfx("click", 120);
    };
  }

  document.querySelectorAll("[data-stamp-size]").forEach((btn) => {
    btn.addEventListener("click", () => applyStampScale(parseFloat(btn.dataset.stampSize), true));
  });
  document.querySelectorAll("[data-rot-step]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const st = getSelStamp();
      if (!st) return;
      const step = parseInt(btn.dataset.rotStep, 10);
      if (step === 0) {
        st.rotation = 0;
      } else {
        let next = ((st.rotation || 0) + step) % 360;
        if (next > 180) next -= 360;
        if (next < -180) next += 360;
        st.rotation = next;
      }
      engine.pushHistory();
      engine.render();
      refreshInspector();
      atelierAudio.playSfx("click", 90);
    });
  });

  if (el("qbSmaller")) el("qbSmaller").onclick = () => { const st = getSelStamp(); if (st) applyStampScale(st.scale * 0.84, true); };
  if (el("qbLarger")) el("qbLarger").onclick = () => { const st = getSelStamp(); if (st) applyStampScale(st.scale * 1.18, true); };
  if (el("qbRotate")) el("qbRotate").onclick = () => {
    const st = getSelStamp();
    if (!st) return;
    st.rotation = ((st.rotation || 0) + 45 + 180) % 360 - 180;
    el("edStampRot").value = String(st.rotation);
    el("valEdStampRot").textContent = `${st.rotation}°`;
    engine.pushHistory();
    engine.render();
  };
  if (el("qbFlip")) el("qbFlip").onclick = () => el("btnFlipStamp").click();
  if (el("qbDup")) el("qbDup").onclick = () => el("btnDupStamp").click();
  if (el("qbDelete")) el("qbDelete").onclick = () => deleteSelected();
  if (el("qbSwap")) el("qbSwap").onclick = () => {
    switchRightTab("inspector");
    el("edStampSwap")?.focus();
  };
  el("edStampRot").oninput = (e) => {
    const st = engine.stamps.find((s) => s.id === engine.selectedEntity?.id);
    if (st) {
      st.rotation = parseInt(e.target.value, 10);
      el("valEdStampRot").textContent = `${st.rotation}°`;
      engine.render();
    }
  };
  el("edStampOp").oninput = (e) => {
    const st = engine.stamps.find((s) => s.id === engine.selectedEntity?.id);
    if (st) {
      st.opacity = parseFloat(e.target.value);
      el("valEdStampOp").textContent = `${Math.round(st.opacity * 100)}%`;
      engine.render();
    }
  };
  if (el("edStampDmNote")) {
    el("edStampDmNote").oninput = (e) => {
      const st = engine.stamps.find((s) => s.id === engine.selectedEntity?.id);
      if (st) st.dmNote = e.target.value;
    };
  }
  if (el("edStampDmOnly")) {
    el("edStampDmOnly").onchange = (e) => {
      const st = engine.stamps.find((s) => s.id === engine.selectedEntity?.id);
      if (st) { st.dmOnly = e.target.checked; engine.pushHistory(); engine.render(); }
    };
  }
  if (el("edStampTint")) {
    el("edStampTint").oninput = (e) => {
      const st = engine.stamps.find((s) => s.id === engine.selectedEntity?.id);
      if (st) {
        st.tintHue = parseInt(e.target.value, 10) || 0;
        if (el("valEdStampTint")) el("valEdStampTint").textContent = `${st.tintHue}°`;
        engine.render();
      }
    };
  }
  if (el("edStampWeather")) {
    el("edStampWeather").oninput = (e) => {
      const st = engine.stamps.find((s) => s.id === engine.selectedEntity?.id);
      if (st) {
        st.weathering = parseFloat(e.target.value) || 0;
        if (el("valEdStampWeather")) el("valEdStampWeather").textContent = `${Math.round(st.weathering * 100)}%`;
        engine.render();
      }
    };
  }
  if (el("btnAlignStampEdge")) {
    el("btnAlignStampEdge").onclick = () => {
      const st = engine.stamps.find((s) => s.id === engine.selectedEntity?.id);
      if (st && engine.alignStampToNearestEdge(st)) {
        refreshInspector();
        atelierAudio.playSfx("click", 140);
      }
    };
  }
  el("btnFlipStamp").onclick = () => {
    const st = engine.stamps.find((s) => s.id === engine.selectedEntity?.id);
    if (st) { st.flipX = !st.flipX; engine.pushHistory(); engine.render(); }
  };
  el("btnDupStamp").onclick = () => {
    const st = engine.stamps.find((s) => s.id === engine.selectedEntity?.id);
    if (st) {
      const copy = { ...st, id: `st_${Date.now()}`, x: st.x + 28, y: st.y + 18 };
      engine.stamps.push(copy);
      engine.selectedEntity = { kind: "stamp", id: copy.id };
      engine.pushHistory();
      updateHud();
      refreshInspector();
      engine.render();
    }
  };
  el("btnDelStamp").onclick = deleteSelected;

  // Spline live edits
  el("edSplineType").onchange = (e) => {
    const sp = engine.splines.find((s) => s.id === engine.selectedEntity?.id);
    if (sp) { sp.type = e.target.value; engine.pushHistory(); engine.render(); }
  };
  el("edSplineW").oninput = (e) => {
    const sp = engine.splines.find((s) => s.id === engine.selectedEntity?.id);
    if (sp) {
      sp.width = parseFloat(e.target.value);
      el("valEdSplineW").textContent = `${sp.width.toFixed(1)} px`;
      engine.render();
    }
  };
  el("btnDelSpline").onclick = deleteSelected;

  const getSelSpline = () => engine.splines.find((s) => s.id === engine.selectedEntity?.id);
  if (el("btnSplineExtEnd")) {
    el("btnSplineExtEnd").onclick = () => {
      const sp = getSelSpline();
      if (!sp || sp.points.length < 2) return;
      const a = sp.points[sp.points.length - 2];
      const b = sp.points[sp.points.length - 1];
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      sp.points.push({ x: Math.max(30, Math.min(engine.mapW - 30, b.x + Math.cos(ang) * 28)), y: Math.max(30, Math.min(engine.mapH - 30, b.y + Math.sin(ang) * 28)) });
      engine.pushHistory();
      engine.render();
    };
  }
  if (el("btnSplineTrimEnd")) {
    el("btnSplineTrimEnd").onclick = () => {
      const sp = getSelSpline();
      if (!sp || sp.points.length <= 3) return;
      sp.points.splice(Math.max(2, sp.points.length - 2));
      engine.pushHistory();
      engine.render();
    };
  }
  if (el("btnSplineExtStart")) {
    el("btnSplineExtStart").onclick = () => {
      const sp = getSelSpline();
      if (!sp || sp.points.length < 2) return;
      const a = sp.points[0];
      const b = sp.points[1];
      const ang = Math.atan2(a.y - b.y, a.x - b.x);
      sp.points.unshift({ x: Math.max(30, Math.min(engine.mapW - 30, a.x + Math.cos(ang) * 28)), y: Math.max(30, Math.min(engine.mapH - 30, a.y + Math.sin(ang) * 28)) });
      engine.pushHistory();
      engine.render();
    };
  }
  if (el("btnSplineTrimStart")) {
    el("btnSplineTrimStart").onclick = () => {
      const sp = getSelSpline();
      if (!sp || sp.points.length <= 3) return;
      sp.points.splice(0, Math.min(2, sp.points.length - 2));
      engine.pushHistory();
      engine.render();
    };
  }
  if (el("btnSplineSmooth")) {
    el("btnSplineSmooth").onclick = () => {
      const sp = getSelSpline();
      if (!sp || sp.points.length < 3) return;
      const next = [sp.points[0]];
      for (let i = 0; i < sp.points.length - 1; i++) {
        const a = sp.points[i], b = sp.points[i + 1];
        next.push({ x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25 });
        next.push({ x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75 });
      }
      next.push(sp.points[sp.points.length - 1]);
      if (next.length <= 160) sp.points = next;
      engine.pushHistory();
      engine.render();
    };
  }

  // Cartouche live edits
  el("edCartTitle").oninput = (e) => {
    engine.mapTitle = e.target.value;
    el("inpMapTitle").value = e.target.value;
    engine.render();
  };
  el("edCartSub").oninput = (e) => {
    engine.mapSubtitle = e.target.value;
    el("inpMapSubtitle").value = e.target.value;
    engine.render();
  };

  // Editable Dungeon Architectural Symbol bindings ([T] Trap, [S] Secret Door, Doors, etc.)
  const getSelDgnFeat = () => (engine.dungeonFeatures || []).find((f) => f.id === engine.selectedEntity?.id);
  if (el("edDgnFeatKind")) {
    el("edDgnFeatKind").onchange = (e) => {
      const f = getSelDgnFeat();
      if (!f) return;
      f.kind = e.target.value;
      f.dmOnly = (f.kind === "trap" || f.kind === "secret_door");
      engine.pushHistory();
      refreshInspector();
      engine.render();
    };
  }
  if (el("edDgnFeatNote")) {
    el("edDgnFeatNote").oninput = (e) => {
      const f = getSelDgnFeat();
      if (f) f.note = e.target.value;
    };
  }
  if (el("edDgnFeatDmOnly")) {
    el("edDgnFeatDmOnly").onchange = (e) => {
      const f = getSelDgnFeat();
      if (f) { f.dmOnly = e.target.checked; engine.pushHistory(); engine.render(); }
    };
  }
  if (el("btnDelDgnFeat")) {
    el("btnDelDgnFeat").onclick = deleteSelected;
  }

  if (el("edCompassScale")) {
    el("edCompassScale").oninput = (e) => {
      engine.compass.scale = parseFloat(e.target.value);
      el("valEdCompassScale").textContent = `${engine.compass.scale.toFixed(2)}×`;
      engine.render();
    };
  }
  if (el("edCompassRot")) {
    el("edCompassRot").oninput = (e) => {
      engine.compass.rotation = parseInt(e.target.value, 10);
      el("valEdCompassRot").textContent = `${engine.compass.rotation}°`;
      engine.render();
    };
  }
  if (el("btnResetCompass")) {
    el("btnResetCompass").onclick = () => {
      engine.compass = { x: engine.mapW - 124, y: engine.mapH - 124, scale: 1.0, rotation: 0 };
      engine.pushHistory();
      refreshInspector();
      engine.render();
    };
  }

  // Commit undo snapshots on slider release / text blur inside Live Inspector
  ["edLabelText", "edLabelSize", "edLabelCurve", "edLabelRot", "edStampScale", "edStampRot", "edStampOp", "edSplineW", "edCartTitle", "edCartSub"].forEach((id) => {
    const ctrl = el(id);
    if (ctrl) ctrl.addEventListener("change", () => { engine.pushHistory(); updateHud(); });
  });

  // Inline editor buttons & keys
  el("inlineTextOk").onclick = commitInlineTextEditor;
  el("inlineTextCancel").onclick = closeInlineTextEditor;
  el("inlineTextInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); commitInlineTextEditor(); }
    else if (e.key === "Escape") { e.preventDefault(); closeInlineTextEditor(); }
  });
}

// ============================================================================
// Canvas Pointer, Double-Click & Keyboard Interaction
// ============================================================================

function placeStampAt(x, y) {
  const baseStampId = uiState.activeStampId;
  const curDef = STAMP_BY_ID[baseStampId];
  const collisionGuard = uiState.collisionGuard !== false;
  const isFixture = curDef && (curDef.dmOnly || curDef.lightSource || /gate|turret|lighthouse|door|stairs|bridge|pier|ship|galleon|longship/i.test(`${baseStampId} ${curDef.name}`));

  // Smart Symbol Mode: Sprinkle Painter (CC4-style mixed cluster spray within radius!)
  if (uiState.sprinklePainter && curDef) {
    const rad = uiState.sprinkleRadius || 75;
    const pool = STAMP_CATALOG.filter((s) => s.category === curDef.category && !s.dmOnly);
    const pickPool = pool.length ? pool : [curDef];
    const count = 4 + Math.floor(Math.random() * 3);
    for (let k = 0; k < count; k++) {
      const a = Math.random() * Math.PI * 2;
      const dist = Math.sqrt(Math.random()) * rad;
      const px = Math.max(36, Math.min(engine.mapW - 36, x + Math.cos(a) * dist));
      const py = Math.max(36, Math.min(engine.mapH - 36, y + Math.sin(a) * dist));
      if (collisionGuard && !isFixture && engine.hasSplineOrGateCollision(px, py, { wallPad: 32, roadPad: 22, gatePad: 46, stampPad: 28 })) continue;
      const picked = pickPool[Math.floor(Math.random() * pickPool.length)];
      const rot = uiState.alignToEdge ? (engine.getNearestEdgeAngle(px, py) ?? 0) : Math.round((Math.random() - 0.5) * 24);
      engine.stamps.push({
        id: `st_${Date.now()}_${k}_${Math.random().toString(36).slice(2, 6)}`,
        stampId: picked.id,
        x: px,
        y: py,
        scale: uiState.stampScale * (0.78 + Math.random() * 0.36),
        rotation: rot,
        flipX: uiState.stampMirror ? !!(Math.random() > 0.3) : Math.random() > 0.5,
        opacity: 1,
        ...(engine.addNewToActiveGroup && engine.activeGroupId ? { groupId: engine.activeGroupId } : {}),
      });
    }
    atelierAudio.playSfx("stamp", 130);
    updateHud();
    if (typeof window.__renderGroupList === "function") window.__renderGroupList();
    return;
  }

  // Collision Guard: prevent placing buildings/props directly on top of walls, roads, or gates!
  if (collisionGuard && !isFixture && engine.hasSplineOrGateCollision(x, y, { wallPad: 30, roadPad: 22, gatePad: 44 })) {
    atelierAudio.playSfx("click", 80);
    engine.flashBlocked(x, y);
    showHudToast("Blocked by a wall, road or gate. Turn Collision Guard off to place here.");
    return;
  }

  let stampId = baseStampId;
  let flipX = Boolean(uiState.stampMirror);
  let scale = uiState.stampScale;
  let rotation = 0;

  if (uiState.alignToEdge) {
    const edgeAng = engine.getNearestEdgeAngle(x, y);
    if (edgeAng !== null) rotation = edgeAng;
  }

  if (uiState.randomVariant) {
    const cur = STAMP_BY_ID[stampId];
    if (cur) {
      const curBaseLabel = cur.name.split(": ")[1] || cur.name;
      const curKind = cur.props?.kind || cur.props?.style || "";
      // Only randomize among exact same-icon variants (never swap a Longship for a Whirlpool!)
      const siblings = STAMP_CATALOG.filter((s) => {
        if (s.category !== cur.category) return false;
        const baseLabel = s.name.split(": ")[1] || s.name;
        if (baseLabel === curBaseLabel) return true;
        return curKind && (s.props?.kind || s.props?.style) === curKind && baseLabel.replace(/\s*\(Heavy\)$/, "") === curBaseLabel.replace(/\s*\(Heavy\)$/, "");
      });
      if (siblings.length > 1) stampId = siblings[Math.floor(Math.random() * siblings.length)].id;
    }
    flipX = Math.random() > 0.5;
    scale = uiState.stampScale * (0.90 + Math.random() * 0.20);
  }

  engine.stamps.push({
    id: `st_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    stampId,
    x,
    y,
    scale,
    rotation,
    flipX,
    opacity: 1,
    ...(STAMP_BY_ID[stampId]?.dmOnly ? { dmOnly: true, dmNote: STAMP_BY_ID[stampId]?.defaultNote || "" } : {}),
    ...(engine.addNewToActiveGroup && engine.activeGroupId ? { groupId: engine.activeGroupId } : {}),
  });
  atelierAudio.playSfx("stamp", 130);
  if (STAMP_BY_ID[stampId]?.lightSource && engine.settings.animateLights !== false && typeof window.__ensureAnimLoop === "function") {
    window.__ensureAnimLoop();
  }
  updateHud();
  if (typeof window.__renderGroupList === "function") window.__renderGroupList();
}

function updateHud() {
  const dpr = window.devicePixelRatio || 1;
  if (el("hudZoom")) el("hudZoom").textContent = `${Math.round((engine.camera.zoom / dpr) * 100)}%`;
  if (el("hudStamps")) el("hudStamps").textContent = String(engine.stamps.length);
  const uBtn = el("btnUndo");
  const rBtn = el("btnRedo");
  if (uBtn) {
    uBtn.disabled = !engine.canUndo();
    uBtn.style.opacity = engine.canUndo() ? "1" : "0.45";
    uBtn.title = engine.canUndo() ? `Undo (Ctrl+Z) — ${engine.historyIndex} step(s)` : "Nothing to undo";
  }
  if (rBtn) {
    rBtn.disabled = !engine.canRedo();
    rBtn.style.opacity = engine.canRedo() ? "1" : "0.45";
    rBtn.title = engine.canRedo() ? `Redo (Ctrl+Y) — ${engine.history.length - 1 - engine.historyIndex} step(s)` : "Nothing to redo";
  }
}

canvas.addEventListener("dblclick", (e) => {
  if ((uiState.tool === "land_raise" || uiState.tool === "land_lower") && uiState.terrainSculptMode === "poly" && engine.activeTerrainPoly && engine.activeTerrainPoly.points.length >= 3) {
    finishActiveTerrainPoly();
    return;
  }
  if (uiState.tool === "plot" && engine.activePlot && engine.activePlot.points.length >= 3) {
    finishActivePlot();
    return;
  }
  const pos = engine.screenToMap(e.clientX, e.clientY);
  const hit = engine.hitTest(pos.x, pos.y);
  if (hit && hit.kind === "label") {
    engine.selectedEntity = { kind: "label", id: hit.id };
    refreshInspector();
    openInlineTextEditor({ mode: "edit", label: hit.entity, mapX: hit.entity.x, mapY: hit.entity.y });
    engine.render();
  } else if (hit && hit.kind === "cartouche") {
    engine.selectedEntity = { kind: "cartouche", id: "cartouche" };
    refreshInspector();
    el("edCartTitle").focus();
    el("edCartTitle").select();
    engine.render();
  }
});

canvas.addEventListener("contextmenu", (e) => {
  if ((uiState.tool === "land_raise" || uiState.tool === "land_lower") && engine.activeTerrainPoly) {
    e.preventDefault();
    if (engine.activeTerrainPoly.points.length >= 3) finishActiveTerrainPoly();
    else { engine.activeTerrainPoly = null; updateTerrainPolyStatus(); engine.render(); }
    return;
  }
  if (uiState.tool === "plot" && engine.activePlot) {
    e.preventDefault();
    if (engine.activePlot.points.length >= 3) finishActivePlot();
    else { engine.activePlot = null; engine.render(); }
  }
});

function updateTerrainPolyStatus() {
  const st = el("terrainPolyStatus");
  if (!st) return;
  const isLower = uiState.tool === "land_lower";
  const verb = isLower ? "carve sea" : "fill land";
  const pts = engine.activeTerrainPoly?.points || [];
  if (pts.length === 0) {
    st.innerHTML = `Click <strong>3+ dots</strong> on the map to outline your area, then click <strong>Dot 1</strong>, double-click, or press <strong>Enter</strong> to ${verb}!`;
  } else if (pts.length < 3) {
    st.innerHTML = `<strong>${pts.length} dot${pts.length === 1 ? "" : "s"} placed</strong> — click ${3 - pts.length} more dot${3 - pts.length === 1 ? "" : "s"} to form an area (Backspace undoes last dot).`;
  } else {
    st.innerHTML = `<strong>${pts.length} dots placed</strong> — click <strong>Dot 1</strong>, double-click, press <strong>Enter</strong>, or click Fill below to ${verb}!`;
  }
}

function syncTerrainModeUi() {
  const isPoly = uiState.terrainSculptMode === "poly";
  const isLower = uiState.tool === "land_lower";
  el("btnTerrainModePoly")?.classList.toggle("active", isPoly);
  el("btnTerrainModeBrush")?.classList.toggle("active", !isPoly);
  el("terrainPolyControls")?.classList.toggle("hidden", !isPoly);
  if (el("btnTerrainPolyFill")) {
    el("btnTerrainPolyFill").textContent = isLower ? "🌊 Carve Sea Area" : "✦ Fill Land Area";
  }
  if (el("terrainModeHeading")) {
    el("terrainModeHeading").textContent = isLower ? "Carve Sea & Bays" : "Raise Land & Continents";
  }
  if (uiState.tool === "land_raise" || uiState.tool === "land_lower") {
    engine.brushPreview.visible = !isPoly;
  }
  updateTerrainPolyStatus();
}

function finishActiveTerrainPoly() {
  const poly = engine.activeTerrainPoly;
  if (!poly || poly.points.length < 3) {
    engine.activeTerrainPoly = null;
    updateTerrainPolyStatus();
    engine.render();
    return;
  }
  const pts = poly.points.slice();
  const mode = poly.mode || (uiState.tool === "land_lower" ? "lower" : "raise");
  engine.activeTerrainPoly = null;
  engine.sculptTerrainPolygon(pts, mode, uiState.terrainPolyRoughness);
  updateTerrainPolyStatus();
  updateHud();
  atelierAudio.playSfx("parchment", 180);
  if (typeof showHudToast === "function") {
    showHudToast(mode === "lower"
      ? "Sea carved! Click more dots or switch to Freehand Brush to refine coastlines."
      : "Landmass raised! Click more dots or switch to Freehand Brush to refine coastlines.");
  }
}

function finishActivePlot() {
  const pl = engine.activePlot;
  if (!pl || pl.points.length < 3) { engine.activePlot = null; engine.render(); return; }
  engine.activePlot = null;
  engine.plots.push(pl);
  const count = engine.populatePlot(pl, false);
  engine.pushHistory();
  updateHud();
  if (el("plotStatusMsg")) {
    el("plotStatusMsg").textContent = `Plot filled (${count} objects)! Press Tab / Re-Roll to randomize, or Detach All to edit individually.`;
  }
  if (typeof window.__renderGroupList === "function") window.__renderGroupList();
  atelierAudio.playSfx("chime", 180);
  engine.render();
}

canvas.addEventListener("pointerdown", (e) => {
  if (uiState.inlineEditTarget) commitInlineTextEditor();

  canvas.setPointerCapture(e.pointerId);
  if (e.button === 1 || uiState.spaceHeld) {
    uiState.isPanning = true;
    uiState.lastPan = { x: e.clientX, y: e.clientY };
    return;
  }
  if (e.button !== 0) return;

  const pos = engine.screenToMap(e.clientX, e.clientY);
  uiState.isPointerDown = true;

  if (uiState.tool === "stamp") {
    placeStampAt(pos.x, pos.y);
    uiState.lastScatterPos = pos;
    engine.render();
  } else if (uiState.tool === "land_raise" || uiState.tool === "land_lower") {
    const mode = uiState.tool === "land_lower" ? "lower" : "raise";
    if (uiState.terrainSculptMode === "poly") {
      if (!engine.activeTerrainPoly || engine.activeTerrainPoly.mode !== mode) {
        engine.activeTerrainPoly = { mode, points: [pos] };
      } else {
        const first = engine.activeTerrainPoly.points[0];
        if (engine.activeTerrainPoly.points.length >= 3 && Math.hypot(pos.x - first.x, pos.y - first.y) < 22 / Math.max(0.3, engine.camera.zoom)) {
          finishActiveTerrainPoly();
          uiState.isPointerDown = false;
          return;
        }
        engine.activeTerrainPoly.points.push(pos);
      }
      updateTerrainPolyStatus();
      uiState.isPointerDown = false;
      engine.render();
    } else {
      engine.sculptTerrain(pos.x, pos.y, uiState.brushRadius, mode === "lower" ? -uiState.brushStrength : uiState.brushStrength);
      engine.render();
    }
  } else if (uiState.tool === "biome_paint") {
    engine.paintBiome(pos.x, pos.y, uiState.brushRadius, uiState.activeBiome);
    engine.render();
  } else if (["river", "road", "border", "wallpath"].includes(uiState.tool)) {
    const isWall = uiState.tool === "wallpath";
    const spType = isWall ? (el("wallPathTypeSelect")?.value || "wall_stone") : uiState.tool;
    const spWidth = spType === "wall_stone" ? 11 : spType === "avenue_buildings" ? 11 : spType === "wall_palisade" ? 8 : spType === "fence_hedge" ? 6 : uiState.tool === "river" ? 5.5 : uiState.tool === "border" ? 3.2 : 2.2;
    engine.activeSpline = {
      id: `sp_${Date.now()}`,
      type: spType,
      points: [pos],
      width: spWidth,
      closed: isWall ? Boolean(el("chkWallClosed")?.checked) : false,
    };
    engine.render();
  } else if (uiState.tool === "plot") {
    if (!engine.activePlot) {
      engine.activePlot = {
        id: `plot_${Date.now()}`,
        kind: el("plotKindSelect")?.value || "forest",
        points: [pos],
        seed: Math.floor(Math.random() * 899999 + 100000),
        density: parseFloat(el("rngPlotDensity")?.value || "1.0"),
        stampIds: [],
      };
    } else {
      const first = engine.activePlot.points[0];
      if (engine.activePlot.points.length >= 3 && Math.hypot(pos.x - first.x, pos.y - first.y) < 22 / Math.max(0.3, engine.camera.zoom)) {
        finishActivePlot();
      } else {
        engine.activePlot.points.push(pos);
      }
    }
    if (engine.activePlot && el("plotStatusMsg")) {
      const n = engine.activePlot.points.length;
      el("plotStatusMsg").textContent = n < 3
        ? `${n} corner${n === 1 ? "" : "s"} placed — click ${3 - n} more corner${3 - n === 1 ? "" : "s"} to form a region.`
        : `${n} corners placed — Double-Click, Right-Click, or press Enter to fill!`;
    }
    uiState.isPointerDown = false;
    engine.render();
  } else if (uiState.tool === "label") {
    const hit = engine.hitTest(pos.x, pos.y);
    if (hit && hit.kind === "label") {
      engine.selectedEntity = { kind: "label", id: hit.id };
      refreshInspector();
      openInlineTextEditor({ mode: "edit", label: hit.entity, mapX: hit.entity.x, mapY: hit.entity.y });
    } else {
      openInlineTextEditor({ mode: "new", mapX: pos.x, mapY: pos.y });
    }
    uiState.isPointerDown = false;
  } else if (uiState.tool === "eraser") {
    eraseStampsNear(pos.x, pos.y, uiState.brushRadius);
    engine.render();
  } else if (uiState.tool === "select") {
    const splineHandle = engine.hitTestSplineHandle(pos.x, pos.y);
    if (splineHandle) {
      uiState.draggingSplineHandle = splineHandle;
      return;
    }
    const resizeTarget = engine.hitTestResizeHandle(pos.x, pos.y);
    if (resizeTarget) {
      uiState.resizingStamp = resizeTarget;
      uiState.resizeStartDist = Math.max(12, Math.hypot(pos.x - resizeTarget.x, pos.y - resizeTarget.y));
      uiState.resizeStartScale = resizeTarget.scale || 0.75;
      return;
    }
    const hit = engine.hitTest(pos.x, pos.y);
    engine.selectedEntity = hit ? { kind: hit.kind, id: hit.id } : null;
    // Overlapping Entity Picker (CC3+ Image 11 — clean modern pill list when 2+ items stack!)
    const allHits = engine.hitTestAll(pos.x, pos.y);
    const ovCard = el("overlapPickerCard");
    const ovList = el("overlapPickerList");
    if (ovCard && ovList) {
      if (allHits.length >= 2) {
        ovCard.classList.remove("hidden");
        ovList.innerHTML = "";
        allHits.slice(0, 6).forEach((h) => {
          const b = document.createElement("button");
          b.className = "preset-pill" + (engine.selectedEntity?.id === h.id ? " active" : "");
          b.textContent = h.label;
          b.onclick = () => {
            engine.selectedEntity = { kind: h.kind, id: h.id };
            refreshInspector();
            engine.render();
          };
          ovList.appendChild(b);
        });
      } else {
        ovCard.classList.add("hidden");
      }
    }
    if (hit && (hit.kind === "stamp" || hit.kind === "label" || hit.kind === "compass" || hit.kind === "dungeon_feature")) {
      uiState.draggingSelected = true;
      uiState.dragOffset = { x: pos.x - hit.entity.x, y: pos.y - hit.entity.y };
    } else if (hit && hit.kind === "spline") {
      uiState.draggingSplineBody = { spline: hit.entity, lastPos: { x: pos.x, y: pos.y } };
    }
    refreshInspector();
    engine.render();
  }
});

canvas.addEventListener("pointermove", (e) => {
  const pos = engine.screenToMap(e.clientX, e.clientY);
  engine.hoverPos = pos;

  if (engine.laserActive) {
    engine.pushLaserPoint(pos.x, pos.y);
    if (typeof window.__ensureAnimLoop === "function") window.__ensureAnimLoop();
  }

  if (uiState.isPanning) {
    engine.userCamera = true;
    const dpr = window.devicePixelRatio || 1;
    engine.camera.x += (e.clientX - uiState.lastPan.x) * dpr;
    engine.camera.y += (e.clientY - uiState.lastPan.y) * dpr;
    uiState.lastPan = { x: e.clientX, y: e.clientY };
    engine.render();
    return;
  }

  if (!uiState.isPointerDown) {
    if (engine.brushPreview.visible || engine.activePlot || engine.activeTerrainPoly) engine.render();
    return;
  }

  if (uiState.tool === "stamp" && uiState.lastScatterPos) {
    const dist = Math.hypot(pos.x - uiState.lastScatterPos.x, pos.y - uiState.lastScatterPos.y);
    if (dist >= uiState.scatterSpacing) {
      placeStampAt(pos.x, pos.y);
      uiState.lastScatterPos = pos;
      engine.render();
    }
  } else if (uiState.tool === "land_raise" && uiState.terrainSculptMode === "brush") {
    engine.sculptTerrain(pos.x, pos.y, uiState.brushRadius, uiState.brushStrength * 0.65);
    engine.render();
  } else if (uiState.tool === "land_lower" && uiState.terrainSculptMode === "brush") {
    engine.sculptTerrain(pos.x, pos.y, uiState.brushRadius, -uiState.brushStrength * 0.65);
    engine.render();
  } else if (uiState.tool === "biome_paint") {
    engine.paintBiome(pos.x, pos.y, uiState.brushRadius, uiState.activeBiome);
    engine.render();
  } else if (engine.activeSpline) {
    const pts = engine.activeSpline.points;
    const last = pts[pts.length - 1];
    if (Math.hypot(pos.x - last.x, pos.y - last.y) > 12) {
      pts.push(pos);
      engine.render();
    }
  } else if (uiState.tool === "eraser") {
    eraseStampsNear(pos.x, pos.y, uiState.brushRadius);
    engine.render();
  } else if (uiState.draggingSplineHandle) {
    const { spline, index } = uiState.draggingSplineHandle;
    const pt = spline.points[index];
    if (pt) {
      const dx = pos.x - pt.x;
      const dy = pos.y - pt.y;
      // Smooth Gaussian-like influence on neighboring points so river curves stay organic!
      const radius = Math.min(4, Math.max(1, Math.floor(spline.points.length / 8)));
      for (let i = Math.max(0, index - radius); i <= Math.min(spline.points.length - 1, index + radius); i++) {
        const w = Math.cos(((i - index) / (radius + 1)) * (Math.PI * 0.5));
        spline.points[i].x += dx * w;
        spline.points[i].y += dy * w;
      }
      engine.render();
    }
  } else if (uiState.draggingSplineBody) {
    const { spline, lastPos } = uiState.draggingSplineBody;
    const dx = pos.x - lastPos.x;
    const dy = pos.y - lastPos.y;
    for (const p of spline.points) { p.x += dx; p.y += dy; }
    uiState.draggingSplineBody.lastPos = { x: pos.x, y: pos.y };
    engine.render();
  } else if (uiState.resizingStamp) {
    const st = uiState.resizingStamp;
    const dist = Math.max(10, Math.hypot(pos.x - st.x, pos.y - st.y));
    st.scale = Math.max(0.15, Math.min(2.40, uiState.resizeStartScale * (dist / uiState.resizeStartDist)));
    if (el("edStampScale")) el("edStampScale").value = String(st.scale);
    if (el("valEdStampScale")) el("valEdStampScale").textContent = `${st.scale.toFixed(2)}×`;
    updateStampQuickBar();
    engine.render();
  } else if (uiState.draggingSelected && engine.selectedEntity) {
    if (engine.selectedEntity.kind === "compass") {
      engine.compass.x = Math.max(40, Math.min(engine.mapW - 40, pos.x - uiState.dragOffset.x));
      engine.compass.y = Math.max(40, Math.min(engine.mapH - 40, pos.y - uiState.dragOffset.y));
      engine.render();
    } else if (engine.selectedEntity.kind === "dungeon_feature") {
      const f = (engine.dungeonFeatures || []).find((d) => d.id === engine.selectedEntity.id);
      if (f) {
        f.x = Math.max(30, Math.min(engine.mapW - 30, pos.x - uiState.dragOffset.x));
        f.y = Math.max(30, Math.min(engine.mapH - 30, pos.y - uiState.dragOffset.y));
        engine.render();
      }
    } else {
      const list = engine.selectedEntity.kind === "stamp" ? engine.stamps : engine.labels;
      const ent = list.find((i) => i.id === engine.selectedEntity.id);
      if (ent) {
        ent.x = pos.x - uiState.dragOffset.x;
        ent.y = pos.y - uiState.dragOffset.y;
        updateStampQuickBar();
        engine.render();
      }
    }
  }
});

canvas.addEventListener("pointerup", (e) => {
  if (uiState.isPanning) { uiState.isPanning = false; return; }
  if (engine.activeSpline) {
    const sp = engine.activeSpline;
    if (sp.points.length >= 2) {
      engine.splines.push(sp);
      const shouldLine = sp.type === "avenue_buildings"
        || (uiState.tool === "wallpath" && el("chkWallAutoBuild")?.checked)
        || (e.shiftKey && ["road", "avenue_buildings", "wall_stone"].includes(sp.type));
      if (shouldLine) {
        engine.populateBuildingsAlongSpline(sp);
        if (typeof window.__renderGroupList === "function") window.__renderGroupList();
      }
    }
    engine.activeSpline = null;
    engine.pushHistory();
    updateHud();
    engine.render();
  } else if (uiState.isPointerDown) {
    engine.pushHistory();
    updateHud();
  }
  uiState.isPointerDown = false;
  uiState.draggingSelected = false;
  uiState.draggingSplineHandle = null;
  uiState.draggingSplineBody = null;
  uiState.resizingStamp = null;
  uiState.lastScatterPos = null;
  updateStampQuickBar();
});

function zoomBy(factor, cx = null, cy = null) {
  engine.userCamera = true;
  const mx = cx !== null ? cx : canvas.width * 0.5;
  const my = cy !== null ? cy : canvas.height * 0.5;
  const newZoom = Math.max(0.25, Math.min(4.0, engine.camera.zoom * factor));
  engine.camera.x = mx - ((mx - engine.camera.x) / engine.camera.zoom) * newZoom;
  engine.camera.y = my - ((my - engine.camera.y) / engine.camera.zoom) * newZoom;
  engine.camera.zoom = newZoom;
  updateHud();
  engine.render();
}

canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const mx = (e.clientX - rect.left) * dpr;
  const my = (e.clientY - rect.top) * dpr;
  const factor = e.deltaY < 0 ? 1.12 : 0.89;
  zoomBy(factor, mx, my);
}, { passive: false });

function eraseStampsNear(x, y, radius) {
  engine.stamps = engine.stamps.filter((s) => Math.hypot(s.x - x, s.y - y) > radius);
  engine.labels = engine.labels.filter((l) => Math.hypot(l.x - x, l.y - y) > radius);
  if (engine.studioMode === "dungeon" && engine.dungeonFeatures?.length) {
    engine.dungeonFeatures = engine.dungeonFeatures.filter((f) => Math.hypot(f.x - x, f.y - y) > radius);
  }
  if (el("chkEraseBiomes")?.checked !== false) {
    engine.paintBiome(x, y, radius, "erase");
  }
  updateHud();
}

function deleteSelected() {
  if (!engine.selectedEntity) return;
  const { kind, id } = engine.selectedEntity;
  if (kind === "stamp") engine.stamps = engine.stamps.filter((s) => s.id !== id);
  else if (kind === "label") engine.labels = engine.labels.filter((l) => l.id !== id);
  else if (kind === "spline") engine.splines = engine.splines.filter((s) => s.id !== id);
  else if (kind === "dungeon_feature") engine.dungeonFeatures = (engine.dungeonFeatures || []).filter((f) => f.id !== id);
  engine.selectedEntity = null;
  engine.pushHistory();
  updateHud();
  refreshInspector();
  engine.render();
}

window.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT") return;
  if (!el("startupModal").classList.contains("hidden")) return;

  if (e.code === "Space") {
    uiState.spaceHeld = true;
    canvas.style.cursor = "grab";
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
    e.preventDefault();
    if (engine.undo()) syncUiFromEngine();
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
    e.preventDefault();
    if (engine.redo()) syncUiFromEngine();
  } else if (e.key === "Delete" || e.key === "Backspace") {
    deleteSelected();
  } else if (e.key === "Tab" && engine.plots.length > 0) {
    e.preventDefault();
    engine.rerollPlot();
    updateHud();
    if (typeof window.__renderGroupList === "function") window.__renderGroupList();
    atelierAudio.playSfx("chime", 160);
  } else if (e.key === "Enter" && engine.activeTerrainPoly && engine.activeTerrainPoly.points.length >= 3) {
    e.preventDefault();
    finishActiveTerrainPoly();
  } else if (e.key === "Backspace" && engine.activeTerrainPoly && engine.activeTerrainPoly.points.length > 0) {
    e.preventDefault();
    engine.activeTerrainPoly.points.pop();
    if (engine.activeTerrainPoly.points.length === 0) engine.activeTerrainPoly = null;
    updateTerrainPolyStatus();
    engine.render();
  } else if (e.key === "Escape" && engine.activeTerrainPoly) {
    engine.activeTerrainPoly = null;
    updateTerrainPolyStatus();
    engine.render();
  } else if (e.key === "Enter" && engine.activePlot && engine.activePlot.points.length >= 3) {
    e.preventDefault();
    finishActivePlot();
  } else if (e.key === "Escape" && (document.body.classList.contains("left-open") || document.body.classList.contains("right-open"))) {
    const wasLeft = document.body.classList.contains("left-open");
    document.body.classList.remove("left-open", "right-open");
    if (typeof window.__syncDockButtons === "function") window.__syncDockButtons();
    (wasLeft ? el("btnDockLeft") : el("btnDockRight"))?.focus();
  } else if (e.key === "Escape" && engine.activePlot) {
    engine.activePlot = null;
    engine.render();
  } else if (e.shiftKey && !e.ctrlKey && !e.metaKey && e.code === "Digit1") {
    e.preventDefault();
    engine.fitToViewport();
    updateHud();
  } else if (!e.ctrlKey && !e.metaKey && (e.key === "=" || e.key === "+")) {
    zoomBy(1.12);
  } else if (!e.ctrlKey && !e.metaKey && e.key === "-") {
    zoomBy(0.89);
  } else if (e.key === "[" && engine.selectedEntity?.kind === "stamp") {
    el("qbSmaller")?.click();
  } else if (e.key === "]" && engine.selectedEntity?.kind === "stamp") {
    el("qbLarger")?.click();
  } else if (!e.ctrlKey && !e.metaKey && (e.key.toLowerCase() === "q" || e.key.toLowerCase() === "e") && engine.selectedEntity?.kind === "stamp") {
    const st = engine.stamps.find((s) => s.id === engine.selectedEntity.id);
    if (st) {
      const stepDeg = e.shiftKey ? 45 : 5;
      const dir = e.key.toLowerCase() === "q" ? -1 : 1;
      let next = ((st.rotation || 0) + dir * stepDeg) % 360;
      if (next > 180) next -= 360;
      if (next < -180) next += 360;
      st.rotation = next;
      engine.pushHistory();
      engine.render();
      refreshInspector();
    }
  } else if (!e.ctrlKey && !e.metaKey && (e.key.toLowerCase() === "r" || e.key.toLowerCase() === "f") && engine.selectedEntity?.kind === "stamp") {
    const st = engine.stamps.find((s) => s.id === engine.selectedEntity.id);
    if (st) {
      const delta = e.key.toLowerCase() === "r" ? 0.08 : -0.08;
      st.scale = Math.max(0.15, Math.min(2.40, Number(((st.scale || 0.8) + delta).toFixed(2))));
      engine.pushHistory();
      engine.render();
      refreshInspector();
    }
  } else if (!e.ctrlKey && !e.metaKey && e.key.toLowerCase() === "m") {
    if (engine.selectedEntity?.kind === "stamp") {
      const st = engine.stamps.find((s) => s.id === engine.selectedEntity.id);
      if (st) {
        st.flipX = !st.flipX;
        engine.pushHistory();
        engine.render();
        refreshInspector();
      }
    } else if (el("chkStampMirror")) {
      uiState.stampMirror = !uiState.stampMirror;
      el("chkStampMirror").checked = uiState.stampMirror;
    }
  } else if (!e.ctrlKey && !e.metaKey && e.key.toLowerCase() === "c" && engine.selectedEntity?.kind === "stamp") {
    const st = engine.stamps.find((s) => s.id === engine.selectedEntity.id);
    if (st) {
      const clone = { ...st, id: `st_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, x: st.x + 22, y: st.y + 18 };
      engine.stamps.push(clone);
      engine.selectedEntity = { kind: "stamp", id: clone.id };
      engine.pushHistory();
      engine.render();
      refreshInspector();
      updateHud();
      if (typeof window.__renderGroupList === "function") window.__renderGroupList();
      atelierAudio.playSfx("stamp", 120);
    }
  } else if (!e.ctrlKey && !e.metaKey && TOOL_HOTKEYS[e.key.toLowerCase()]) {
    setTool(TOOL_HOTKEYS[e.key.toLowerCase()]);
  }
});

window.addEventListener("keyup", (e) => {
  if (e.code === "Space") {
    uiState.spaceHeld = false;
    canvas.style.cursor = uiState.tool === "select" ? "default" : "crosshair";
  }
});

// ============================================================================
// Illuminated Fantasy-LCARS Stepped Startup Console
// ============================================================================

const ORIGIN_NAMES = {
  blank_sea: "Blank Open Sea",
  blank_land: "Blank Parchment Land",
  procedural: "Procedural / AI World Atlas",
  city: "City Builder (Walled Town)",
  dungeon: "Dungeon Builder (5ft Battlemap)",
  sample: "Sample Showcase Atlas",
};

function rollWizGazetteer(updateTitleInputs = true) {
  const culture = el("wizCulture")?.value || "mixed";
  const forge = new GazetteerForge(cryptoSeed(), culture);
  const mode = uiState.wizOrigin === "city" ? "city" : uiState.wizOrigin === "dungeon" ? "dungeon" : "world";
  const batch = mode === "city"
    ? forge.generateCityBatch(8)
    : mode === "dungeon"
      ? forge.generateDungeonBatch(8)
      : forge.generatePreviewBatch(7);
  uiState.wizGazetteer = batch;
  if (updateTitleInputs) {
    el("wizTitle").value = batch.title;
    el("wizSub").value = batch.subtitle;
  }
  renderWizNameForge();
}

function renderWizNameForge() {
  const batch = uiState.wizGazetteer;
  if (!batch) return;
  const geoBox = el("wizGeoChips");
  const cityBox = el("wizCityChips");
  if (!geoBox || !cityBox) return;

  const mode = batch.mode || "world";
  const step4Head = document.querySelector("#wizStep4 h3");
  const step4ListLbl = document.querySelector("#wizStep4 .name-forge-deck label");

  let geoDefs;
  let itemList;
  let itemRerollFn;

  if (mode === "city") {
    if (step4Head) step4Head.textContent = "STEP 04 • CITY NAME FORGE (WARDS, TAVERNS & GUILDS)";
    if (step4ListLbl) step4ListLbl.textContent = "City Taverns, Inns, Guildhalls & Buildings (Click any chip to reroll)";
    geoDefs = [
      ["citadel", "Citadel", (f) => f.cityWardName(0)],
      ["ward", "Ward", (f) => f.cityWardName(1)],
      ["market", "Market", (f) => f.cityWardName(2)],
      ["harbor", "Harbor", (f) => f.cityWardName(3)],
    ];
    itemList = batch.venues || [];
    itemRerollFn = (f, idx) => f.cityEstablishmentName(idx);
  } else if (mode === "dungeon") {
    if (step4Head) step4Head.textContent = "STEP 04 • DUNGEON NAME FORGE (WINGS & CHAMBERS)";
    if (step4ListLbl) step4ListLbl.textContent = "Purpose-Built Dungeon Chambers & Rooms (Click any chip to reroll)";
    geoDefs = [
      ["entry", "Entry", (f) => f.dungeonWingName(0)],
      ["wing", "Wing", (f) => f.dungeonWingName(1)],
      ["depths", "Depths", (f) => f.dungeonWingName(2)],
      ["sanctum", "Sanctum", (f) => f.dungeonWingName(3)],
    ];
    itemList = batch.rooms || [];
    itemRerollFn = (f, idx) => f.dungeonRoomName(idx);
  } else {
    if (step4Head) step4Head.textContent = "STEP 04 • WORLD NAME FORGE & AI BRIEF";
    if (step4ListLbl) step4ListLbl.textContent = "Generated Settlements (Click any chip to reroll)";
    geoDefs = [
      ["sea", "Sea", (f) => f.oceanLabel(0.45)],
      ["kingdom", "Realm", (f) => f.kingdomLabel(0.30)],
      ["mountains", "Peaks", (f) => f.mountainRangeLabel(0.40)],
      ["forest", "Wood", (f) => f.forestLabel(0.60)],
    ];
    itemList = batch.cities || [];
    itemRerollFn = (f, idx) => f.settlementName({ yNorm: (idx + 1) / 8 });
  }

  geoBox.innerHTML = "";
  for (const [key, label, fn] of geoDefs) {
    const btn = document.createElement("button");
    btn.className = "nf-chip";
    btn.title = `Click to reroll ${label}`;
    btn.innerHTML = `<span><small>${label}:</small> ${batch[key]}</span><span>🎲</span>`;
    btn.onclick = () => {
      const f = new GazetteerForge(cryptoSeed(), el("wizCulture").value);
      batch[key] = fn(f);
      renderWizNameForge();
    };
    geoBox.appendChild(btn);
  }

  cityBox.innerHTML = "";
  itemList.forEach((name, idx) => {
    const btn = document.createElement("button");
    btn.className = "nf-chip";
    btn.title = "Click to reroll this entry";
    btn.innerHTML = `<span>${name}</span><span>🎲</span>`;
    btn.onclick = () => {
      const f = new GazetteerForge(cryptoSeed(), el("wizCulture").value);
      itemList[idx] = itemRerollFn(f, idx);
      renderWizNameForge();
    };
    cityBox.appendChild(btn);
  });
}

function updateAiMonitor({
  status = "IDLE",
  step = 0,
  totalSteps = 5,
  stage = "Local engine ready.",
  tokens = 0,
  tokPerSec = 0,
  elapsedSec = 0,
  model = aiClient.model || "Seeded Engine",
} = {}) {
  const pill = el("aiMonState");
  const txt = el("aiMonStateText");
  const stp = el("aiMonStep");
  const stg = el("aiMonStage");
  const prog = el("aiMonProgress");
  if (!pill) return;

  const low = String(status).toLowerCase();
  el("aiMonitorBar")?.classList.toggle("is-idle", low === "idle");
  pill.className = `ai-mon-pill ${low}`;
  const stateLabels = {
    idle: "AI READY",
    running: "AI RUNNING",
    streaming: "AI STREAMING",
    complete: "AI COMPLETE",
    fallback: "LOCAL ENGINE",
  };
  txt.textContent = stateLabels[low] || status;
  stp.textContent = `PROCESS ${step} OF ${totalSteps}`;
  stg.textContent = stage;

  const pct = totalSteps > 0 ? Math.max(0, Math.min(100, Math.round((step / totalSteps) * 100))) : 0;
  const finalPct = low === "complete" ? 100 : pct;
  prog.style.width = `${finalPct}%`;
  prog.parentElement?.setAttribute("aria-valuenow", String(finalPct));

  el("aiMonTps").textContent = `${Number(tokPerSec || 0).toFixed(1)} tok/s`;
  el("aiMonTokens").textContent = String(tokens || 0);
  el("aiMonElapsed").textContent = `${Number(elapsedSec || 0).toFixed(1)}s`;
  el("aiMonModel").textContent = model || "Seeded Engine";
}

function syncAiParamInputs() {
  const p = aiClient.params;
  const setVal = (id, val) => { if (el(id)) el(id).value = String(val); };
  setVal("wizChaosLevel", p.chaosLevel);
  setVal("aiChaosSide", p.chaosLevel);
  setVal("wizTemp", p.temperature);
  setVal("aiTempSide", p.temperature);
  setVal("wizTopP", p.top_p);
  setVal("wizRepeatPen", p.repeat_penalty);
  setVal("wizPresPen", p.presence_penalty);

  if (el("valWizChaos")) el("valWizChaos").textContent = `${Math.round(p.chaosLevel * 100)}%`;
  if (el("valAiChaosSide")) el("valAiChaosSide").textContent = `${Math.round(p.chaosLevel * 100)}%`;
  if (el("valWizTemp")) el("valWizTemp").textContent = Number(p.temperature).toFixed(2);
  if (el("valAiTempSide")) el("valAiTempSide").textContent = Number(p.temperature).toFixed(2);
  if (el("valWizTopP")) el("valWizTopP").textContent = Number(p.top_p).toFixed(2);
  if (el("valWizRepeatPen")) el("valWizRepeatPen").textContent = Number(p.repeat_penalty).toFixed(2);
  if (el("valWizPresPen")) el("valWizPresPen").textContent = Number(p.presence_penalty).toFixed(2);
}

async function runAiGenerationWithMonitor(promptText) {
  const t0 = performance.now();
  let lastTokens = 0;
  let lastTps = 0;
  atelierAudio.playSfx("chime", 300);
  atelierAudio.playVoice("ai_start");

  const res = await aiClient.generateBlueprint(promptText, (ev) => {
    lastTokens = ev.tokens ?? lastTokens;
    lastTps = ev.tokPerSec ?? lastTps;
    updateAiMonitor(ev);
  });

  applyBlueprintToEngine(engine, res.blueprint, (stepNum, stageMsg) => {
    updateAiMonitor({
      status: res.source === "lm_studio" ? "RUNNING" : "FALLBACK",
      step: stepNum,
      totalSteps: 5,
      stage: stageMsg,
      tokens: res.metrics?.tokens ?? lastTokens,
      tokPerSec: res.metrics?.tokPerSec ?? lastTps,
      elapsedSec: (performance.now() - t0) / 1000,
      model: res.source === "lm_studio" ? (aiClient.model || "LM Studio") : "Seeded Engine",
    });
  });

  const totalSec = (performance.now() - t0) / 1000;
  updateAiMonitor({
    status: res.source === "lm_studio" ? "COMPLETE" : "FALLBACK",
    step: 5,
    totalSteps: 5,
    stage: `Charted "${res.blueprint?.mapTitle || "Realm"}" (seed #${res.metrics?.chaosSeed || "-"}) — ready to edit.`,
    tokens: res.metrics?.tokens ?? lastTokens,
    tokPerSec: res.metrics?.tokPerSec ?? lastTps,
    elapsedSec: totalSec,
    model: res.source === "lm_studio" ? (aiClient.model || "LM Studio") : "Seeded Engine",
  });

  showBlueprintCard(res.source, res.blueprint);
  renderTxLog();
  atelierAudio.playSfx("parchment", 300);
  atelierAudio.playVoice("realm_ready");
  return res;
}

const WIZ_CHARLIE_TIPS = {
  1: {
    voice: "wiz_01",
    title: "Professor Charlie • Step 01: AI Core & Chaos",
    text: "Test your local LM Studio server here, select your preferred model, and slide Chaos Injection higher so the same model never repeats past realm names!",
  },
  2: {
    voice: "wiz_02",
    title: "Professor Charlie • Step 02: Canvas Origin",
    text: "Choose how to begin: sculpt from a blank sea or parchment sheet, generate a vast World Atlas, build a walled medieval City, or carve a 5ft Dungeon battlemap!",
  },
  3: {
    voice: "wiz_03",
    title: "Professor Charlie • Step 03: Context-Aware Style & Layout",
    text: "This step adapts automatically to your chosen mode — World maps show Cartographic Style Models & Sea Level, while City and Dungeon modes show architectural plans and delve atmospheres!",
  },
  4: {
    voice: "wiz_04",
    title: "Professor Charlie • Step 04: Royal Name Forge & AI Brief",
    text: "Roll fresh Elven, Dwarven, Roman, or Medieval place names, click any name chip to reroll it individually, or type a custom brief for your local AI!",
  },
  5: {
    voice: "wiz_05",
    title: "Professor Charlie • Step 05: Engage Aethelgard Studio",
    text: "Review your folio settings below and click Engage Folio Engine. Every stamp, label, river, and the painted Compass Rose remain 100% editable!",
  },
};

function showWizCharlieTip(step = uiState.wizStep) {
  const tip = WIZ_CHARLIE_TIPS[step] || WIZ_CHARLIE_TIPS[1];
  if (el("wizCharlieTitle")) el("wizCharlieTitle").textContent = tip.title;
  if (el("wizCharlieText")) el("wizCharlieText").textContent = tip.text;
  if (el("wizCharlieBanner")) el("wizCharlieBanner").classList.remove("hidden");
  atelierAudio.playVoice(tip.voice);
}

function syncWizStep3Context() {
  const origin = uiState.wizOrigin;
  const isCity = origin === "city";
  const isVillage = origin === "village";
  const isDungeon = origin === "dungeon";
  const isInterior = origin === "interior";
  const isCamp = origin === "camp";
  const isWorld = !isCity && !isVillage && !isDungeon && !isInterior && !isCamp;

  if (el("wizStep3World")) el("wizStep3World").classList.toggle("hidden", !isWorld);
  if (el("wizStep3City")) el("wizStep3City").classList.toggle("hidden", !isCity);
  if (el("wizStep3Village")) el("wizStep3Village").classList.toggle("hidden", !isVillage);
  if (el("wizStep3Dungeon")) el("wizStep3Dungeon").classList.toggle("hidden", !isDungeon);
  if (el("wizStep3Interior")) el("wizStep3Interior").classList.toggle("hidden", !isInterior);
  if (el("wizStep3Camp")) el("wizStep3Camp").classList.toggle("hidden", !isCamp);

  const railBtn3 = document.querySelector('.lcars-step-btn[data-step="3"] span:first-child');
  if (isCity) {
    if (el("wizStep3Heading")) el("wizStep3Heading").textContent = "STEP 03 • CITY ARCHITECTURE & PLAN (25 ARCHETYPES)";
    if (el("wizStep3Desc")) el("wizStep3Desc").textContent = "Choose from 24 illuminated palettes and 25 historical & fantasy city layouts (harbors, canals, star-fortresses, ziggurats, fjords & more).";
    if (railBtn3) railBtn3.textContent = "03 • STYLE & CITY";
  } else if (isVillage) {
    if (el("wizStep3Heading")) el("wizStep3Heading").textContent = "STEP 03 • VILLAGE & HAMLET PLAN (20 ARCHETYPES)";
    if (el("wizStep3Desc")) el("wizStep3Desc").textContent = "Choose from 24 palettes and 20 rural settlement layouts (creek fords, fishing coves, marsh stilts, vineyards, fjords & palisades).";
    if (railBtn3) railBtn3.textContent = "03 • STYLE & VILLAGE";
  } else if (isDungeon) {
    if (el("wizStep3Heading")) el("wizStep3Heading").textContent = "STEP 03 • DUNGEON & PLANAR REALMS (36 PLANS)";
    if (el("wizStep3Desc")) el("wizStep3Desc").textContent = "Choose from 36 Dungeon, Nine Infernal Circles, Ethereal/Astral/Fey/Shadow Planes & Deep Cavern layouts, plus Mega-Dungeon room counts (5–36).";
    if (railBtn3) railBtn3.textContent = "03 • PLANAR & DUNGEON";
  } else if (isInterior) {
    if (el("wizStep3Heading")) el("wizStep3Heading").textContent = "STEP 03 • ARCHITECTURAL INTERIOR (20 BLUEPRINTS)";
    if (el("wizStep3Desc")) el("wizStep3Desc").textContent = "Choose from 20 detailed 5ft interior floorplans (taverns, noble manors, arcane academies, 3-deck galleons, Roman thermae & more).";
    if (railBtn3) railBtn3.textContent = "03 • INTERIOR PLAN";
  } else if (isCamp) {
    if (el("wizStep3Heading")) el("wizStep3Heading").textContent = "STEP 03 • WILDERNESS CAMP BATTLEMAP (20 PLANS)";
    if (el("wizStep3Desc")) el("wizStep3Desc").textContent = "Choose from 20 tactical 5ft wilderness encounter battlemaps (clearings, ambush roads, siege camps, oases, fey rings & ash outcrops).";
    if (railBtn3) railBtn3.textContent = "03 • CAMP BATTLEMAP";
  } else {
    if (el("wizStep3Heading")) el("wizStep3Heading").textContent = "STEP 03 • WORLD CARTOGRAPHIC STYLE & TOPOGRAPHY (20 LAYOUTS)";
    if (el("wizStep3Desc")) el("wizStep3Desc").innerHTML = "Select from 24 illuminated rendering palettes and 20 tectonic landmass archetypes.";
    if (railBtn3) railBtn3.textContent = "03 • STYLE & WORLD";
  }
}

// v3.8.0: Single-Source-of-Truth Sync — clone all 24 palettes & all 141 archetypes from Studio Worldgen into Startup Wizard!
(function syncWizardArchetypeDropdowns() {
  const cloneOptions = (srcId, dstId, defaultVal = null) => {
    const src = el(srcId), dst = el(dstId);
    if (!src || !dst) return;
    dst.innerHTML = src.innerHTML;
    if (defaultVal !== null && Array.from(dst.options).some((o) => o.value === defaultVal)) {
      dst.value = defaultVal;
    }
  };
  cloneOptions("themeSelect", "wizTheme", "sovereign_atlas");
  cloneOptions("themeSelect", "wizCityStyle", "sovereign_atlas");
  cloneOptions("themeSelect", "wizVillageStyle", "sovereign_atlas");
  cloneOptions("wgArchetype", "wizArch", "crown_spine");
  cloneOptions("cityPlanSelect", "wizCityLayout", "random");
  cloneOptions("villagePlanSelect", "wizVillageLayout", "random");
  cloneOptions("dungeonPlanSelect", "wizDungeonLayout", "random");
  cloneOptions("dungeonWallStyleSelect", "wizDungeonStyle", "auto");
  cloneOptions("interiorPlanSelect", "wizInteriorLayout", "random");
  cloneOptions("campPlanSelect", "wizCampLayout", "random");
  if (el("wizDungeonRooms")) {
    el("wizDungeonRooms").oninput = (e) => { if (el("valWizDungeonRooms")) el("valWizDungeonRooms").textContent = e.target.value; };
  }
  if (el("wizDungeonPublic")) {
    el("wizDungeonPublic").oninput = (e) => { if (el("valWizDungeonPublic")) el("valWizDungeonPublic").textContent = e.target.value; };
  }
})();

function setWizStep(step) {
  uiState.wizStep = Math.max(1, Math.min(5, step));
  el("lcarsStepBadge").textContent = `STEP 0${uiState.wizStep} / 05`;
  document.querySelectorAll(".lcars-step-btn").forEach((b) => {
    b.classList.toggle("active", Number(b.dataset.step) === uiState.wizStep);
  });
  for (let i = 1; i <= 5; i++) {
    const pane = el(`wizStep${i}`);
    if (pane) pane.classList.toggle("hidden", i !== uiState.wizStep);
  }
  el("btnWizBack").disabled = uiState.wizStep === 1;
  el("btnWizNext").classList.toggle("hidden", uiState.wizStep === 5);

  if (uiState.wizStep === 3) syncWizStep3Context();

  // If Professor Charlie's guidance banner is open, keep it synced to the current step!
  if (el("wizCharlieBanner") && !el("wizCharlieBanner").classList.contains("hidden")) {
    showWizCharlieTip(uiState.wizStep);
  }

  const expectedMode = uiState.wizOrigin === "city" ? "city" : uiState.wizOrigin === "dungeon" ? "dungeon" : "world";
  if (uiState.wizStep === 4 && (!uiState.wizGazetteer || uiState.wizGazetteer.mode !== expectedMode)) {
    rollWizGazetteer(true);
  }

  if (uiState.wizStep === 5) {
    const activeThemeKey = uiState.wizOrigin === "city"
      ? (el("wizCityStyle")?.value || "sovereign_atlas")
      : uiState.wizOrigin === "dungeon"
        ? (el("wizDungeonStyle")?.value || "obsidian_folio")
        : el("wizTheme").value;
    const themeObj = MAP_THEMES[activeThemeKey];
    const culObj = NAMING_CULTURES.find((c) => c.id === el("wizCulture").value);
    const chaosPct = Math.round((aiClient.params.chaosLevel ?? 0.65) * 100);
    el("wizSummary").innerHTML = `
      <div><span>Active AI Model</span><strong>${aiClient.model || "Local Seeded Engine"}</strong></div>
      <div><span>Chaos &amp; Sampling</span><strong>${chaosPct}% Chaos • T=${Number(aiClient.params.temperature).toFixed(2)} • Top-P=${Number(aiClient.params.top_p).toFixed(2)}</strong></div>
      <div><span>Canvas Origin</span><strong>${ORIGIN_NAMES[uiState.wizOrigin]}</strong></div>
      <div><span>Style Model</span><strong>${themeObj ? themeObj.name : activeThemeKey}</strong></div>
      <div><span>Naming Culture</span><strong>${culObj ? culObj.name : el("wizCulture").value}</strong></div>
      <div><span>Folio Title</span><strong>${(el("wizTitle").value || "UNCHARTED REALM").toUpperCase()}</strong></div>
    `;
  }
}

function initStartupWizard() {
  document.querySelectorAll(".lcars-step-btn").forEach((b) => {
    b.addEventListener("click", () => setWizStep(Number(b.dataset.step)));
  });

  document.querySelectorAll(".origin-card").forEach((card) => {
    card.addEventListener("click", () => {
      uiState.wizOrigin = card.dataset.origin;
      document.querySelectorAll(".origin-card").forEach((c) => c.classList.toggle("selected", c === card));
      syncWizStep3Context();
      if (uiState.wizOrigin === "sample") {
        el("wizTitle").value = "THE REALMS OF VALDREN";
        el("wizSub").value = "Charted by the Royal Cartographers' Guild";
      } else if (uiState.wizOrigin === "procedural") {
        el("wizTitle").value = "THE REALMS OF AETHELGARD";
      } else {
        el("wizTitle").value = "UNCHARTED REALM";
        el("wizSub").value = "Blank Cartographer's Folio";
      }
    });
  });

  el("wizCulture").onchange = () => {
    rollWizGazetteer(uiState.wizOrigin === "procedural" || uiState.wizOrigin === "sample");
  };
  el("btnWizRollAll").onclick = () => {
    rollWizGazetteer(true);
    atelierAudio.playSfx("chime", 200);
    atelierAudio.playVoice("names");
  };
  el("btnWizRollTitle").onclick = () => {
    const f = new GazetteerForge(cryptoSeed(), el("wizCulture").value);
    el("wizTitle").value = f.realmTitle();
    el("wizSub").value = f.subtitle();
  };

  el("wizSea").oninput = (e) => {
    el("valWizSea").textContent = parseFloat(e.target.value).toFixed(2);
  };

  // Step 1: AI Core, Model Selection & Chaos Parameter bindings
  el("wizLmPreset").onchange = (e) => {
    el("wizLmEndpoint").value = e.target.value;
    el("lmBaseUrl").value = e.target.value;
    el("lmEndpointPreset").value = e.target.value;
    aiClient.baseUrl = e.target.value;
  };
  el("btnWizTestLm").onclick = async () => {
    const url = el("wizLmEndpoint").value.trim();
    el("lmBaseUrl").value = url;
    el("wizLmStatus").textContent = "Testing...";
    el("aiStatusPill").textContent = "Testing...";
    updateAiMonitor({ status: "RUNNING", step: 1, totalSteps: 2, stage: `Probing LM Studio at ${url}...`, model: "Probing..." });
    const res = await aiClient.testConnection(url);
    const best = AICartographerClient.pickBestModel(res.models);
    populateLmModelsUI(res.ok, res.models, best);
    renderTxLog();
    updateAiMonitor({
      status: res.ok ? "COMPLETE" : "FALLBACK",
      step: 2,
      totalSteps: 2,
      stage: res.ok ? `Connected (${res.models.length} models). Active: ${aiClient.model}` : "LM Studio offline — Local Seeded Engine active.",
      model: aiClient.model || "Seeded Engine",
    });
  };
  el("wizLmModel").onchange = (e) => {
    aiClient.model = e.target.value;
    if (el("lmModelSelect")) el("lmModelSelect").value = e.target.value;
    updateAiMonitor({ status: "IDLE", step: 0, totalSteps: 5, stage: `Model selected: ${aiClient.model || "Seeded Engine"}`, model: aiClient.model || "Seeded Engine" });
  };

  document.querySelectorAll("[data-param-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.paramPreset;
      aiClient.applyPreset(key);
      document.querySelectorAll("[data-param-preset]").forEach((b) => b.classList.toggle("active", b === btn));
      syncAiParamInputs();
    });
  });

  const bindParam = (id, key) => {
    if (!el(id)) return;
    el(id).oninput = (e) => {
      aiClient.params[key] = parseFloat(e.target.value);
      syncAiParamInputs();
    };
  };
  bindParam("wizChaosLevel", "chaosLevel");
  bindParam("wizTemp", "temperature");
  bindParam("wizTopP", "top_p");
  bindParam("wizRepeatPen", "repeat_penalty");
  bindParam("wizPresPen", "presence_penalty");
  syncAiParamInputs();

  el("btnWizBack").onclick = () => setWizStep(uiState.wizStep - 1);
  el("btnWizNext").onclick = () => setWizStep(uiState.wizStep + 1);
  el("btnCloseStartup").onclick = () => el("startupModal").classList.add("hidden");

  el("btnQuickBlankRail").onclick = () => {
    engine.setTheme(el("wizTheme").value);
    engine.createBlankSlate({ mode: "sea", title: "UNCHARTED REALM", subtitle: "Blank Cartographer's Folio" });
    syncUiFromEngine();
    engine.fitToViewport();
    updateHud();
    setTool("land_raise");
    el("startupModal").classList.add("hidden");
    atelierAudio.playSfx("parchment", 250);
    atelierAudio.playVoice("blank_slate");
  };

  el("btnWizEngage").onclick = async () => {
    const btn = el("btnWizEngage");
    btn.disabled = true;
    btn.textContent = "⏳ Engaging Engine...";
    try {
      const themeId = el("wizTheme").value;
      const arch = el("wizArch").value;
      const culture = el("wizCulture").value;
      const sea = parseFloat(el("wizSea").value);
      const rawTitle = (el("wizTitle").value || "").trim();
      const rawSub = (el("wizSub").value || "").trim();
      const prompt = (el("wizPrompt").value || "").trim();

      engine.setTheme(themeId);
      engine.culture = culture;

      if (uiState.wizOrigin === "blank_sea") {
        engine.createBlankSlate({ mode: "sea", title: (rawTitle || "UNCHARTED REALM").toUpperCase(), subtitle: rawSub });
        setTool("land_raise");
      } else if (uiState.wizOrigin === "blank_land") {
        engine.createBlankSlate({ mode: "land", title: (rawTitle || "UNCHARTED REALM").toUpperCase(), subtitle: rawSub });
        setTool("stamp");
      } else if (uiState.wizOrigin === "city") {
        const cTheme = el("wizCityStyle")?.value || "sovereign_atlas";
        const cPlan = el("wizCityLayout")?.value || "random";
        engine.setTheme(cTheme);
        if (el("cityPlanSelect")) el("cityPlanSelect").value = cPlan;
        const cBatch = uiState.wizGazetteer?.mode === "city" ? { ...uiState.wizGazetteer, title: rawTitle || uiState.wizGazetteer.title, subtitle: rawSub || uiState.wizGazetteer.subtitle } : null;
        engine.generateCity({ seed: cryptoSeed(), culture, customCityBatch: cBatch, plan: cPlan });
        setActiveCategory("topdown");
        setTool("select");
      } else if (uiState.wizOrigin === "village") {
        const vTheme = el("wizVillageStyle")?.value || "sovereign_atlas";
        const vPlan = el("wizVillageLayout")?.value || "random";
        engine.setTheme(vTheme);
        if (el("villagePlanSelect")) el("villagePlanSelect").value = vPlan;
        engine.generateVillage({ seed: cryptoSeed(), culture, plan: vPlan });
        setActiveCategory("rural");
        setTool("select");
      } else if (uiState.wizOrigin === "dungeon") {
        const dStyle = el("wizDungeonStyle")?.value || "auto";
        const dPlan = el("wizDungeonLayout")?.value || "random";
        const dRooms = parseInt(el("wizDungeonRooms")?.value || "12", 10);
        const dPublic = parseInt(el("wizDungeonPublic")?.value || "2", 10);
        if (el("dungeonPlanSelect")) el("dungeonPlanSelect").value = dPlan;
        if (el("dungeonWallStyleSelect")) el("dungeonWallStyleSelect").value = dStyle;
        if (el("rngDungeonRooms")) { el("rngDungeonRooms").value = String(dRooms); if (el("valDungeonRooms")) el("valDungeonRooms").textContent = String(dRooms); }
        if (el("rngDungeonPublic")) { el("rngDungeonPublic").value = String(dPublic); if (el("valDungeonPublic")) el("valDungeonPublic").textContent = String(dPublic); }
        const dBatch = uiState.wizGazetteer?.mode === "dungeon" ? { ...uiState.wizGazetteer, title: rawTitle || uiState.wizGazetteer.title, subtitle: rawSub || uiState.wizGazetteer.subtitle } : null;
        engine.generateDungeon({ seed: cryptoSeed(), culture, customDungeonBatch: dBatch, wallStyle: dStyle, plan: dPlan, roomCount: dRooms, publicSpaces: dPublic });
        setActiveCategory("dungeon");
        setTool("select");
      } else if (uiState.wizOrigin === "interior") {
        const iPlan = el("wizInteriorLayout")?.value || "random";
        if (el("interiorPlanSelect")) el("interiorPlanSelect").value = iPlan;
        engine.generateInterior({ seed: cryptoSeed(), culture, plan: iPlan });
        setActiveCategory("tavern");
        setTool("select");
      } else if (uiState.wizOrigin === "camp") {
        const cmpPlan = el("wizCampLayout")?.value || "random";
        if (el("campPlanSelect")) el("campPlanSelect").value = cmpPlan;
        engine.generateWildernessCamp({ seed: cryptoSeed(), culture, plan: cmpPlan });
        setActiveCategory("forests");
        setTool("select");
      } else if (uiState.wizOrigin === "sample") {
        const gaz = uiState.wizGazetteer || new GazetteerForge(cryptoSeed(), culture).generatePreviewBatch(7);
        engine.mapTitle = rawTitle && rawTitle !== "UNCHARTED REALM" ? rawTitle.toUpperCase() : gaz.title;
        engine.mapSubtitle = rawSub || gaz.subtitle;
        engine.generateWorld({ seed: 4207, archetype: "crown_spine", culture, seaLevel: 0.46, autoPopulate: true, customGazetteer: gaz });
        setTool("select");
      } else if (prompt) {
        await runAiGenerationWithMonitor(prompt);
        setTool("select");
      } else {
        const seed = cryptoSeed();
        const gaz = uiState.wizGazetteer || new GazetteerForge(cryptoSeed(), culture).generatePreviewBatch(7);
        engine.mapTitle = rawTitle && rawTitle !== "UNCHARTED REALM" && rawTitle !== "THE REALMS OF AETHELGARD" ? rawTitle.toUpperCase() : gaz.title;
        engine.mapSubtitle = rawSub || gaz.subtitle;
        engine.generateWorld({ seed, archetype: arch, culture, seaLevel: sea, autoPopulate: true, customGazetteer: gaz });
        setTool("select");
      }
      syncUiFromEngine();
      engine.fitToViewport();
      updateHud();
      el("startupModal").classList.add("hidden");
    } finally {
      btn.disabled = false;
      btn.textContent = "✦ Engage Folio Engine";
    }
  };

  setWizStep(1);
}

// ============================================================================
// Wire Topbar, Worldgen, Layers & AI Controls
// ============================================================================

function initControls() {
  document.querySelectorAll("[data-tool]").forEach((b) => {
    b.addEventListener("click", () => setTool(b.dataset.tool));
  });

  el("btnNewRealm").onclick = () => {
    el("wizTheme").value = engine.themeId;
    uiState.wizGazetteer = null;
    setWizStep(1);
    el("startupModal").classList.remove("hidden");
  };

  // Protected Clear & Start Over (respects Protected Save Guard vs Instant Mode; Undoable with Ctrl+Z!)
  el("btnQuickClear").onclick = () => {
    const doClear = () => {
      engine.createBlankSlate({
        mode: "sea",
        title: "UNCHARTED REALM",
        subtitle: "Blank Cartographer's Folio",
      });
      syncUiFromEngine();
      engine.fitToViewport();
      updateHud();
      setTool("land_raise");
    };
    if (typeof window.__guardMapSwitch === "function") {
      window.__guardMapSwitch("a Blank Slate", doClear);
    } else {
      doClear();
    }
  };

  el("themeSelect").addEventListener("change", (e) => {
    engine.setTheme(e.target.value);
    renderStampGrid();
  });

  el("btnUndo").onclick = () => { if (engine.undo()) syncUiFromEngine(); };
  el("btnRedo").onclick = () => { if (engine.redo()) syncUiFromEngine(); };
  if (el("btnHudFit")) el("btnHudFit").onclick = () => { engine.fitToViewport(); updateHud(); };
  if (el("btnZoomIn")) el("btnZoomIn").onclick = () => zoomBy(1.12);
  if (el("btnZoomOut")) el("btnZoomOut").onclick = () => zoomBy(0.89);

  // F4 & F12: Collapsible side panels (desktop) & overlay drawers (<1100px) with localStorage persistence
  const DOCK_LEFT_KEY = "aethelgard_dock_left";
  const DOCK_RIGHT_KEY = "aethelgard_dock_right";
  try {
    if (window.innerWidth > 1100) {
      if (localStorage.getItem(DOCK_LEFT_KEY) === "collapsed") document.body.classList.add("left-collapsed");
      if (localStorage.getItem(DOCK_RIGHT_KEY) === "collapsed") document.body.classList.add("right-collapsed");
    }
  } catch { /* ignore storage errors */ }

  const syncDockButtons = () => {
    const isNarrow = window.innerWidth <= 1100;
    const leftShown = isNarrow ? document.body.classList.contains("left-open") : !document.body.classList.contains("left-collapsed");
    const rightShown = isNarrow ? document.body.classList.contains("right-open") : !document.body.classList.contains("right-collapsed");
    if (el("btnDockLeft")) {
      el("btnDockLeft").setAttribute("aria-expanded", String(leftShown));
      el("btnDockLeft").setAttribute("aria-label", leftShown ? "Hide stencil panel" : "Show stencil panel");
      el("btnDockLeft").textContent = leftShown ? "«" : "»";
    }
    if (el("btnDockRight")) {
      el("btnDockRight").setAttribute("aria-expanded", String(rightShown));
      el("btnDockRight").setAttribute("aria-label", rightShown ? "Hide inspector panel" : "Show inspector panel");
      el("btnDockRight").textContent = rightShown ? "»" : "«";
    }
  };
  window.__syncDockButtons = syncDockButtons;
  if (el("btnDockLeft")) {
    el("btnDockLeft").onclick = () => {
      if (window.innerWidth <= 1100) {
        document.body.classList.toggle("left-open");
        document.body.classList.remove("right-open");
      } else {
        const collapsed = document.body.classList.toggle("left-collapsed");
        try { localStorage.setItem(DOCK_LEFT_KEY, collapsed ? "collapsed" : "open"); } catch {}
        requestAnimationFrame(() => { engine.fitToViewport(); updateHud(); });
      }
      syncDockButtons();
    };
  }
  if (el("btnDockRight")) {
    el("btnDockRight").onclick = () => {
      if (window.innerWidth <= 1100) {
        document.body.classList.toggle("right-open");
        document.body.classList.remove("left-open");
      } else {
        const collapsed = document.body.classList.toggle("right-collapsed");
        try { localStorage.setItem(DOCK_RIGHT_KEY, collapsed ? "collapsed" : "open"); } catch {}
        requestAnimationFrame(() => { engine.fitToViewport(); updateHud(); });
      }
      syncDockButtons();
    };
  }
  if (el("drawerScrim")) {
    el("drawerScrim").onclick = () => {
      document.body.classList.remove("left-open", "right-open");
      syncDockButtons();
    };
  }
  syncDockButtons();

  // v3.15.0: Responsive Header Overflow ("More") Popover (<= 1500px)
  const btnHeaderMore = el("btnHeaderMore");
  const headerMorePopover = el("headerMorePopover");
  if (btnHeaderMore && headerMorePopover) {
    const closeMorePopover = () => {
      headerMorePopover.classList.add("hidden");
      btnHeaderMore.setAttribute("aria-expanded", "false");
    };
    btnHeaderMore.onclick = (e) => {
      e.stopPropagation();
      const willOpen = headerMorePopover.classList.contains("hidden");
      headerMorePopover.classList.toggle("hidden", !willOpen);
      btnHeaderMore.setAttribute("aria-expanded", String(willOpen));
    };
    headerMorePopover.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-proxy-click]");
      if (!btn) return;
      const targetId = btn.dataset.proxyClick;
      closeMorePopover();
      if (targetId && el(targetId)) el(targetId).click();
    });
    document.addEventListener("click", (e) => {
      if (headerMorePopover.classList.contains("hidden")) return;
      if (!headerMorePopover.contains(e.target) && e.target !== btnHeaderMore) closeMorePopover();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !headerMorePopover.classList.contains("hidden")) {
        closeMorePopover();
        btnHeaderMore.focus();
      }
    });
  }

  el("stampScale").oninput = (e) => {
    uiState.stampScale = parseFloat(e.target.value);
    el("valStampScale").textContent = `${uiState.stampScale.toFixed(2)}×`;
    updateBrushSummary();
  };
  el("scatterSpacing").oninput = (e) => {
    uiState.scatterSpacing = parseInt(e.target.value, 10);
    el("valScatter").textContent = `${uiState.scatterSpacing} px`;
    updateBrushSummary();
  };
  el("chkRandomVariant").onchange = (e) => { uiState.randomVariant = e.target.checked; };
  if (el("chkAlignToEdge")) el("chkAlignToEdge").onchange = (e) => { uiState.alignToEdge = e.target.checked; };
  if (el("chkStampMirror")) el("chkStampMirror").onchange = (e) => { uiState.stampMirror = e.target.checked; updateBrushSummary(); };
  if (el("chkCollisionGuard")) el("chkCollisionGuard").onchange = (e) => { uiState.collisionGuard = e.target.checked; };
  if (el("chkSprinklePainter")) el("chkSprinklePainter").onchange = (e) => { uiState.sprinklePainter = e.target.checked; updateBrushSummary(); };
  if (el("rngSprinkleRadius")) {
    el("rngSprinkleRadius").oninput = (e) => {
      uiState.sprinkleRadius = parseInt(e.target.value, 10);
      if (el("valSprinkleRadius")) el("valSprinkleRadius").textContent = `${uiState.sprinkleRadius} px`;
    };
  }
  // v3.2.0 Tapered & Color-Graded River Tool Controls
  if (el("rngRiverStartW")) {
    el("rngRiverStartW").oninput = (e) => {
      engine.settings.riverStartWidth = parseFloat(e.target.value);
      if (el("valRiverStartW")) el("valRiverStartW").textContent = `${engine.settings.riverStartWidth.toFixed(1)} px`;
      engine.render();
    };
  }
  if (el("rngRiverToolEndW")) {
    el("rngRiverToolEndW").oninput = (e) => {
      engine.settings.riverEndWidth = parseFloat(e.target.value);
      if (el("valRiverToolEndW")) el("valRiverToolEndW").textContent = `${engine.settings.riverEndWidth.toFixed(1)} px`;
      engine.render();
    };
  }
  if (el("inpRiverStartCol")) {
    el("inpRiverStartCol").oninput = (e) => { engine.settings.riverStartColor = e.target.value; engine.render(); };
  }
  if (el("inpRiverEndCol")) {
    el("inpRiverEndCol").oninput = (e) => { engine.settings.riverEndColor = e.target.value; engine.render(); };
  }
  if (el("btnResetRiverCols")) {
    el("btnResetRiverCols").onclick = () => {
      engine.settings.riverStartColor = "";
      engine.settings.riverEndColor = "";
      engine.render();
    };
  }

  el("brushRadius").oninput = (e) => {
    uiState.brushRadius = parseInt(e.target.value, 10);
    engine.brushPreview.radius = uiState.brushRadius;
    el("valBrushRadius").textContent = `${uiState.brushRadius} px`;
  };

  // v3.16.0: Canvas-of-Kings Polygon Area Land/Sea Sculptor + Quick-Start Landmasses
  if (el("btnTerrainModePoly")) {
    el("btnTerrainModePoly").onclick = () => {
      uiState.terrainSculptMode = "poly";
      syncTerrainModeUi();
      engine.render();
    };
  }
  if (el("btnTerrainModeBrush")) {
    el("btnTerrainModeBrush").onclick = () => {
      uiState.terrainSculptMode = "brush";
      engine.activeTerrainPoly = null;
      syncTerrainModeUi();
      engine.render();
    };
  }
  if (el("terrainPolyRoughness")) {
    el("terrainPolyRoughness").oninput = (e) => {
      const pct = parseInt(e.target.value, 10);
      uiState.terrainPolyRoughness = pct / 100;
      if (el("valTerrainRoughness")) el("valTerrainRoughness").textContent = `${pct}%`;
    };
  }
  if (el("btnTerrainPolyFill")) {
    el("btnTerrainPolyFill").onclick = () => finishActiveTerrainPoly();
  }
  if (el("btnTerrainPolyCancel")) {
    el("btnTerrainPolyCancel").onclick = () => {
      engine.activeTerrainPoly = null;
      updateTerrainPolyStatus();
      engine.render();
    };
  }
  document.querySelectorAll("[data-terrain-preset]").forEach((btn) => {
    btn.onclick = () => {
      const preset = btn.dataset.terrainPreset;
      engine.activeTerrainPoly = null;
      engine.applyTerrainPreset(preset);
      updateTerrainPolyStatus();
      updateHud();
      atelierAudio.playSfx("parchment", 200);
      const names = {
        center_continent: "Large Continent created — refine edges with Polygon or Freehand Brush!",
        twin_continents: "Twin Continents created — refine coastlines or add islands!",
        full_land: "Full Parchment land filled — switch to Sea- (O) to carve bays & coasts!",
        open_sea: "Reset to Open Sea — click 3+ dots to raise your first continent!",
      };
      if (typeof showHudToast === "function") showHudToast(names[preset] || "Landmass updated!");
    };
  });
  syncTerrainModeUi();
  el("brushStrength").oninput = (e) => {
    uiState.brushStrength = parseFloat(e.target.value);
    el("valBrushStrength").textContent = uiState.brushStrength.toFixed(2);
  };
  el("labelStyleSelect").onchange = (e) => { uiState.labelStyle = e.target.value; };
  el("labelCurve").oninput = (e) => {
    uiState.labelCurve = parseFloat(e.target.value);
    el("valLabelCurve").textContent = uiState.labelCurve.toFixed(2);
  };

  // Studio Mode Builder buttons (World / City / Village / Dungeon)
  const syncModeButtons = () => {
    if (el("btnModeWorld")) el("btnModeWorld").classList.toggle("active", engine.studioMode === "world");
    if (el("btnModeCity")) el("btnModeCity").classList.toggle("active", engine.studioMode === "city");
    if (el("btnModeVillage")) el("btnModeVillage").classList.toggle("active", engine.studioMode === "village");
    if (el("btnModeDungeon")) el("btnModeDungeon").classList.toggle("active", engine.studioMode === "dungeon");
    if (el("btnModeInterior")) el("btnModeInterior").classList.toggle("active", engine.studioMode === "interior");
    if (el("btnModeCamp")) el("btnModeCamp").classList.toggle("active", engine.studioMode === "camp");
  };
  if (el("btnModeWorld")) {
    el("btnModeWorld").onclick = () => {
      const run = () => {
        el("btnGenerateWorld").click();
        syncModeButtons();
        atelierAudio.playSfx("parchment", 250);
      };
      if (typeof window.__guardMapSwitch === "function") window.__guardMapSwitch("a World Atlas", run);
      else run();
    };
  }
  if (el("btnModeCity")) {
    el("btnModeCity").onclick = () => {
      const run = () => {
        const plan = el("cityPlanSelect")?.value || "random";
        engine.generateCity({ seed: cryptoSeed(), culture: el("wgCulture").value, autoPopulate: el("wgAutoPop")?.checked ?? true, plan });
        syncUiFromEngine();
        engine.fitToViewport();
        updateHud();
        syncModeButtons();
        atelierAudio.playSfx("parchment", 250);
        atelierAudio.playVoice("realm_ready");
      };
      if (typeof window.__guardMapSwitch === "function") window.__guardMapSwitch("a City Map", run);
      else run();
    };
  }
  if (el("cityPlanSelect")) {
    el("cityPlanSelect").onchange = () => {
      if (engine.studioMode === "city") el("btnModeCity")?.click();
    };
  }
  if (el("btnModeVillage")) {
    el("btnModeVillage").onclick = () => {
      const run = () => {
        const vPlan = el("villagePlanSelect")?.value || "random";
        engine.generateVillage({ seed: cryptoSeed(), culture: el("wgCulture").value, autoPopulate: el("wgAutoPop")?.checked ?? true, plan: vPlan });
        syncUiFromEngine();
        engine.fitToViewport();
        updateHud();
        syncModeButtons();
        atelierAudio.playSfx("parchment", 250);
        atelierAudio.playVoice("realm_ready");
      };
      if (typeof window.__guardMapSwitch === "function") window.__guardMapSwitch("a Village Map", run);
      else run();
    };
  }
  if (el("villagePlanSelect")) {
    el("villagePlanSelect").onchange = () => {
      if (engine.studioMode === "village") el("btnModeVillage")?.click();
    };
  }
  if (el("btnModeDungeon")) {
    el("btnModeDungeon").onclick = () => {
      const run = () => {
        const wStyle = el("dungeonWallStyleSelect")?.value || "auto";
        const dPlan = el("dungeonPlanSelect")?.value || "random";
        const roomCount = parseInt(el("rngDungeonRooms")?.value || "12", 10);
        const publicSpaces = parseInt(el("rngDungeonPublic")?.value || "2", 10);
        engine.generateDungeon({
          seed: cryptoSeed(),
          culture: el("wgCulture").value,
          autoPopulate: el("wgAutoPop")?.checked ?? true,
          wallStyle: wStyle,
          plan: dPlan,
          roomCount,
          publicSpaces,
        });
        syncUiFromEngine();
        engine.fitToViewport();
        updateHud();
        syncModeButtons();
        atelierAudio.playSfx("parchment", 250);
        atelierAudio.playVoice("realm_ready");
      };
      if (typeof window.__guardMapSwitch === "function") window.__guardMapSwitch("a Dungeon / Planar Map", run);
      else run();
    };
  }
  if (el("btnModeInterior")) {
    el("btnModeInterior").onclick = () => {
      const run = () => {
        const iPlan = el("interiorPlanSelect")?.value || "random";
        engine.generateInterior({ seed: cryptoSeed(), culture: el("wgCulture").value, plan: iPlan });
        syncUiFromEngine();
        engine.fitToViewport();
        updateHud();
        syncModeButtons();
        atelierAudio.playSfx("parchment", 250);
      };
      if (typeof window.__guardMapSwitch === "function") window.__guardMapSwitch("an Interior Floorplan", run);
      else run();
    };
  }
  if (el("interiorPlanSelect")) {
    el("interiorPlanSelect").onchange = () => {
      if (engine.studioMode === "interior") el("btnModeInterior")?.click();
    };
  }
  if (el("btnModeCamp")) {
    el("btnModeCamp").onclick = () => {
      const run = () => {
        const cPlan = el("campPlanSelect")?.value || "random";
        engine.generateWildernessCamp({ seed: cryptoSeed(), culture: el("wgCulture").value, plan: cPlan });
        syncUiFromEngine();
        engine.fitToViewport();
        updateHud();
        syncModeButtons();
        atelierAudio.playSfx("parchment", 250);
      };
      if (typeof window.__guardMapSwitch === "function") window.__guardMapSwitch("a Wilderness Camp", run);
      else run();
    };
  }
  if (el("campPlanSelect")) {
    el("campPlanSelect").onchange = () => {
      if (engine.studioMode === "camp") el("btnModeCamp")?.click();
    };
  }
  if (el("rngRiverDensity")) {
    el("rngRiverDensity").oninput = (e) => {
      if (el("valRiverDensity")) el("valRiverDensity").textContent = e.target.value;
    };
  }
  if (el("rngRiverEndW")) {
    el("rngRiverEndW").oninput = (e) => {
      if (el("valRiverEndW")) el("valRiverEndW").textContent = parseFloat(e.target.value).toFixed(1);
    };
  }
  if (el("dungeonPlanSelect")) {
    el("dungeonPlanSelect").onchange = () => {
      if (engine.studioMode === "dungeon") el("btnModeDungeon")?.click();
    };
  }
  if (el("dungeonWallStyleSelect")) {
    el("dungeonWallStyleSelect").onchange = (e) => {
      if (e.target.value === "auto") {
        if (engine.studioMode === "dungeon") el("btnModeDungeon")?.click();
        return;
      }
      engine.setDungeonWallStyle(e.target.value);
      refreshAuditPanel();
    };
  }
  if (el("rngDungeonRooms")) {
    el("rngDungeonRooms").oninput = (e) => {
      if (el("valDungeonRooms")) el("valDungeonRooms").textContent = e.target.value;
    };
    el("rngDungeonRooms").onchange = () => {
      if (engine.studioMode === "dungeon") el("btnModeDungeon")?.click();
    };
  }
  if (el("rngDungeonPublic")) {
    el("rngDungeonPublic").oninput = (e) => {
      if (el("valDungeonPublic")) el("valDungeonPublic").textContent = e.target.value;
    };
    el("rngDungeonPublic").onchange = () => {
      if (engine.studioMode === "dungeon") el("btnModeDungeon")?.click();
    };
  }

  // Worldgen
  el("btnRandomSeed").onclick = () => {
    el("wgSeed").value = String(Math.floor(Math.random() * 89999) + 10000);
  };
  el("wgSeaLevel").oninput = (e) => {
    engine.seaLevel = parseFloat(e.target.value);
    el("valSeaLevel").textContent = engine.seaLevel.toFixed(2);
    engine.dirtyTerrain = true;
    engine.render();
  };
  el("btnGenerateWorld").onclick = () => {
    let seed = parseInt(el("wgSeed").value, 10) || 4207;
    if (el("wgFreshSeed").checked) {
      seed = cryptoSeed();
      el("wgSeed").value = String(seed);
    }
    const culture = el("wgCulture").value;
    const forge = new GazetteerForge(cryptoSeed(), culture);
    const gaz = forge.generatePreviewBatch(7);
    engine.mapTitle = gaz.title;
    engine.mapSubtitle = gaz.subtitle;
    engine.generateWorld({
      seed,
      archetype: el("wgArchetype").value,
      culture,
      seaLevel: parseFloat(el("wgSeaLevel").value),
      autoPopulate: el("wgAutoPop").checked,
      customGazetteer: gaz,
    });
    syncUiFromEngine();
    engine.fitToViewport();
    updateHud();
  };
  if (el("btnGenRivers")) {
    el("btnGenRivers").onclick = () => {
      const density = parseInt(el("rngRiverDensity")?.value || "4", 10);
      const endWidth = parseFloat(el("rngRiverEndW")?.value || "6.0");
      engine.generateDendriticRivers({ density, startWidth: Math.max(1.2, endWidth * 0.28), endWidth });
      atelierAudio.playSfx("chime", 200);
    };
  }
  if (el("rngObjectDensity")) {
    el("rngObjectDensity").oninput = (e) => {
      const v = parseFloat(e.target.value);
      engine.settings.objectDensity = v;
      const tier = v <= 0.42 ? "Sparse" : v >= 0.82 ? "Dense" : "Balanced";
      if (el("valObjectDensity")) el("valObjectDensity").textContent = `${Math.round(v * 100)}% (${tier})`;
    };
  }
  if (el("btnAutoDeclutter")) {
    el("btnAutoDeclutter").onclick = () => {
      const res = engine.autoDeclutter();
      updateHud();
      if (typeof window.__renderGroupList === "function") window.__renderGroupList();
      atelierAudio.playSfx("chime", 150);
      const b = el("btnAutoDeclutter");
      const orig = b.textContent;
      b.textContent = `✓ Decluttered (−${res.removedStamps} stamps, −${res.removedLabels} labels)`;
      setTimeout(() => { b.textContent = orig; }, 2200);
    };
  }
  el("btnRerollNames").onclick = () => {
    engine.rerollAllNames(el("wgCulture").value);
    syncUiFromEngine();
  };
  el("btnClearStamps").onclick = () => {
    engine.stamps = [];
    engine.splines = [];
    engine.labels = [];
    engine.selectedEntity = null;
    engine.pushHistory();
    updateHud();
    refreshInspector();
    engine.render();
  };

  el("inpMapTitle").oninput = (e) => { engine.mapTitle = e.target.value; engine.render(); };
  el("inpMapSubtitle").oninput = (e) => { engine.mapSubtitle = e.target.value; engine.render(); };

  // Layers & Atmosphere
  const bindToggle = (id, key) => {
    el(id).onchange = (e) => {
      engine.settings[key] = e.target.checked;
      if (key === "showRipples") engine.dirtyTerrain = true;
      engine.render();
    };
  };
  const syncObjectsToggleUi = () => {
    if (el("lyrStamps")) el("lyrStamps").checked = engine.settings.showStamps;
    const hudBtn = el("btnHudToggleObjects");
    if (hudBtn) {
      hudBtn.classList.toggle("active", engine.settings.showStamps);
      const sp = hudBtn.querySelector("span");
      if (sp) sp.textContent = engine.settings.showStamps ? "Objects: ON" : "Objects: OFF";
      else hudBtn.textContent = engine.settings.showStamps ? "Objects: ON" : "Objects: OFF";
    }
  };
  el("lyrStamps").onchange = (e) => {
    engine.settings.showStamps = e.target.checked;
    syncObjectsToggleUi();
    engine.render();
  };
  if (el("btnHudToggleObjects")) {
    el("btnHudToggleObjects").onclick = () => {
      engine.settings.showStamps = !engine.settings.showStamps;
      syncObjectsToggleUi();
      engine.render();
    };
  }
  bindToggle("lyrSplines", "showSplines");
  bindToggle("lyrLabels", "showLabels");
  bindToggle("lyrRipples", "showRipples");
  bindToggle("lyrRhumb", "showRhumbLines");
  bindToggle("lyrFrame", "showFrame");
  bindToggle("lyrCompass", "showCompass");
  bindToggle("lyrScale", "showScaleBar");
  bindToggle("lyrLegend", "showLegend");

  // DM vs. Player Handout View Mode toggle (Blueprint DGN-07)
  const syncViewModeUi = () => {
    const btn = el("btnHudViewMode");
    if (!btn) return;
    const isPlayer = engine.viewMode === "player";
    btn.classList.toggle("active", !isPlayer);
    const sp = btn.querySelector("span");
    if (sp) sp.textContent = isPlayer ? "View: PLAYER" : "View: DM";
    else btn.textContent = isPlayer ? "View: PLAYER" : "View: DM";
    if (el("expViewMode")) el("expViewMode").value = engine.viewMode;
  };
  if (el("btnHudViewMode")) {
    el("btnHudViewMode").onclick = () => {
      engine.setViewMode(engine.viewMode === "dm" ? "player" : "dm");
      syncViewModeUi();
      refreshAuditPanel();
    };
  }

  // Cartographic Quality Audit Scorecard & 1-Click Auto-Repair (Blueprint Part VII.7)
  const refreshAuditPanel = () => {
    const list = el("auditList");
    const badge = el("auditScoreBadge");
    if (!list || !badge) return;
    const report = validateMap(engine);
    badge.textContent = `${report.score}% (${report.passedCount}/${report.totalCount})`;
    badge.style.color = report.hardFails === 0 ? "#7ee29a" : "#f5a962";
    list.innerHTML = report.checks.map((c) => `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:4px 7px;border-radius:6px;background:rgba(255,255,255,0.03);border:1px solid ${c.passed ? "rgba(110,200,130,0.22)" : "rgba(235,110,90,0.34)"};">
        <span style="color:${c.passed ? "#9ee8b2" : "#ff9d8c"};font-weight:600;">${c.passed ? "✓" : "⚠"} ${c.id} · ${c.name}</span>
        <span style="color:var(--muted);font-size:10.5px;text-align:right;">${c.detail}</span>
      </div>
    `).join("");
  };
  window.__refreshAuditPanel = refreshAuditPanel;
  if (el("btnRunAudit")) el("btnRunAudit").onclick = () => refreshAuditPanel();
  if (el("btnAutoRepair")) {
    el("btnAutoRepair").onclick = () => {
      autoRepairMap(engine);
      syncUiFromEngine();
      refreshAuditPanel();
      atelierAudio.playSfx("chime", 220);
    };
  }
  syncViewModeUi();
  refreshAuditPanel();

  el("gridSelect").onchange = (e) => { engine.settings.showGrid = e.target.value; engine.render(); };
  let lastGridLabelStyle = "alpha_num";
  const syncGridCodesUi = () => {
    const isOn = engine.settings.gridLabels && engine.settings.gridLabels !== "none";
    if (isOn) lastGridLabelStyle = engine.settings.gridLabels;
    const btn = el("btnHudGridCodes");
    if (btn) {
      btn.classList.toggle("active", Boolean(isOn));
      const sp = btn.querySelector("span");
      if (sp) sp.textContent = isOn ? "Grid Codes: ON" : "Grid Codes: OFF";
      else btn.textContent = isOn ? "Grid Codes: ON" : "Grid Codes: OFF";
    }
    if (el("gridLabelSelect")) el("gridLabelSelect").value = engine.settings.gridLabels || "none";
    if (el("chkGridRulers")) el("chkGridRulers").checked = Boolean(engine.settings.gridAxisRulers);
  };
  window.__syncGridCodesUi = syncGridCodesUi;
  if (el("btnHudGridCodes")) {
    el("btnHudGridCodes").onclick = () => {
      const isCurrentlyOn = engine.settings.gridLabels && engine.settings.gridLabels !== "none";
      if (isCurrentlyOn) {
        engine.settings.gridLabels = "none";
        engine.settings.gridAxisRulers = false;
      } else {
        engine.settings.gridLabels = lastGridLabelStyle || "alpha_num";
        engine.settings.gridAxisRulers = true;
        if (engine.settings.showGrid === "none") {
          engine.settings.showGrid = engine.studioMode === "dungeon" ? "square" : "hex";
          if (el("gridSelect")) el("gridSelect").value = engine.settings.showGrid;
        }
      }
      syncGridCodesUi();
      engine.render();
    };
  }
  if (el("gridLabelSelect")) {
    el("gridLabelSelect").onchange = (e) => {
      engine.settings.gridLabels = e.target.value;
      if (e.target.value === "none") engine.settings.gridAxisRulers = false;
      syncGridCodesUi();
      engine.render();
    };
  }
  syncGridCodesUi();
  if (el("gridColorSelect")) el("gridColorSelect").onchange = (e) => {
    engine.settings.gridColor = e.target.value;
    if (el("inpGridColorCustom")) el("inpGridColorCustom").value = e.target.value;
    engine.render();
  };
  if (el("inpGridColorCustom")) el("inpGridColorCustom").oninput = (e) => {
    engine.settings.gridColor = e.target.value;
    engine.render();
  };
  if (el("rngGridThick")) {
    el("rngGridThick").oninput = (e) => {
      engine.settings.gridThickness = parseFloat(e.target.value);
      if (el("valGridThick")) el("valGridThick").textContent = `${engine.settings.gridThickness.toFixed(1)} px`;
      engine.render();
    };
  }
  if (el("rngGridRot")) {
    el("rngGridRot").oninput = (e) => {
      engine.settings.gridRotation = parseInt(e.target.value, 10);
      if (el("valGridRot")) el("valGridRot").textContent = `${engine.settings.gridRotation}°`;
      engine.render();
    };
  }
  if (el("chkGridRulers")) el("chkGridRulers").onchange = (e) => { engine.settings.gridAxisRulers = e.target.checked; engine.render(); };
  if (el("rngGridSize")) {
    el("rngGridSize").oninput = (e) => {
      engine.settings.gridSize = parseInt(e.target.value, 10);
      if (el("valGridSize")) el("valGridSize").textContent = `${engine.settings.gridSize} px`;
      engine.render();
    };
  }
  if (el("rngGridOp")) {
    el("rngGridOp").oninput = (e) => {
      engine.settings.gridOpacity = parseFloat(e.target.value);
      if (el("valGridOp")) el("valGridOp").textContent = `${Math.round(engine.settings.gridOpacity * 100)}%`;
      engine.render();
    };
  }
  // v3.1.0 Dynamic Time-of-Day Lighting & Solar Clock
  const formatClockHour = (h) => {
    const norm = ((Number(h) % 24) + 24) % 24;
    const hh = Math.floor(norm);
    const mm = Math.round((norm - hh) * 60) % 60;
    return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
  };
  const syncLightingSliders = () => {
    if (el("rngTimeHour")) el("rngTimeHour").value = String(engine.settings.timeHour ?? 12);
    if (el("valTimeHour")) el("valTimeHour").textContent = formatClockHour(engine.settings.timeHour ?? 12);
    if (el("rngShadowAngle")) el("rngShadowAngle").value = String(engine.settings.shadowAngle ?? 135);
    if (el("valShadowAngle")) el("valShadowAngle").textContent = `${engine.settings.shadowAngle ?? 135}°`;
    if (el("rngShadowLen")) el("rngShadowLen").value = String(engine.settings.shadowLength ?? 9);
    if (el("valShadowLen")) el("valShadowLen").textContent = `${engine.settings.shadowLength ?? 9} px`;
    if (el("rngShadowOp")) el("rngShadowOp").value = String(engine.settings.shadowOpacity ?? 0.36);
    if (el("valShadowOp")) el("valShadowOp").textContent = `${Math.round((engine.settings.shadowOpacity ?? 0.36) * 100)}%`;
  };
  if (el("timeOfDaySelect")) {
    el("timeOfDaySelect").onchange = (e) => {
      engine.setTimeOfDay(e.target.value);
      syncLightingSliders();
      if (engine.settings.animateLights !== false && engine.hasActiveLightStamps() && typeof window.__ensureAnimLoop === "function") {
        window.__ensureAnimLoop();
      }
      atelierAudio.playSfx("click", 120);
    };
  }
  if (el("rngTimeHour")) {
    el("rngTimeHour").oninput = (e) => {
      engine.setTimeHour(parseFloat(e.target.value));
      syncLightingSliders();
    };
  }
  if (el("chkAnimateLights")) {
    el("chkAnimateLights").onchange = (e) => {
      engine.settings.animateLights = e.target.checked;
      if (engine.settings.animateLights && engine.hasActiveLightStamps() && typeof window.__ensureAnimLoop === "function") {
        window.__ensureAnimLoop();
      } else {
        engine.render();
      }
    };
  }
  if (el("chkWallOccludedLighting")) {
    el("chkWallOccludedLighting").onchange = (e) => {
      engine.settings.wallOccludedLighting = e.target.checked;
      engine.render();
    };
  }
  if (el("rngDungeonDarkness")) {
    el("rngDungeonDarkness").oninput = (e) => {
      engine.settings.dungeonDarkness = parseFloat(e.target.value);
      if (el("valDungeonDarkness")) el("valDungeonDarkness").textContent = `${Math.round(engine.settings.dungeonDarkness * 100)}%`;
      engine.render();
    };
  }

  if (el("rngShadowAngle")) {
    el("rngShadowAngle").oninput = (e) => {
      engine.settings.shadowAngle = parseInt(e.target.value, 10);
      if (el("valShadowAngle")) el("valShadowAngle").textContent = `${engine.settings.shadowAngle}°`;
      engine.render();
    };
  }
  if (el("rngShadowLen")) {
    el("rngShadowLen").oninput = (e) => {
      engine.settings.shadowLength = parseInt(e.target.value, 10);
      if (el("valShadowLen")) el("valShadowLen").textContent = `${engine.settings.shadowLength} px`;
      engine.render();
    };
  }
  if (el("rngShadowOp")) {
    el("rngShadowOp").oninput = (e) => {
      engine.settings.shadowOpacity = parseFloat(e.target.value);
      if (el("valShadowOp")) el("valShadowOp").textContent = `${Math.round(engine.settings.shadowOpacity * 100)}%`;
      engine.render();
    };
  }
  if (el("rngGlobalScale")) {
    el("rngGlobalScale").oninput = (e) => {
      engine.globalObjectScale = parseFloat(e.target.value);
      if (el("valGlobalScale")) el("valGlobalScale").textContent = `${Math.round(engine.globalObjectScale * 100)}%`;
      updateStampQuickBar();
      engine.render();
    };
  }
  el("rngVignette").oninput = (e) => {
    engine.settings.vignetteStrength = parseFloat(e.target.value);
    el("valVignette").textContent = `${Math.round(engine.settings.vignetteStrength * 100)}%`;
    engine.render();
  };
  el("rngRipple").oninput = (e) => {
    engine.settings.rippleIntensity = parseFloat(e.target.value);
    el("valRipple").textContent = `${Math.round(engine.settings.rippleIntensity * 100)}%`;
    engine.dirtyTerrain = true;
    engine.render();
  };

  // v2.8.0 Royal Workshop: Lightweight Animation Loop (only runs when Weather or Laser is active!)
  let animRafId = null;
  const ensureAnimLoop = () => {
    if (animRafId) return;
    const step = () => {
      const keepGoing = engine.tickAnimation();
      engine.render();
      if (keepGoing) {
        animRafId = requestAnimationFrame(step);
      } else {
        animRafId = null;
      }
    };
    animRafId = requestAnimationFrame(step);
  };
  window.__ensureAnimLoop = ensureAnimLoop;

  // 1. Plot Brush, Universal Biome Clear & Spline Switch controls
  const clearAllBiomes = () => {
    engine.biomeCtx.clearRect(0, 0, engine.mapW, engine.mapH);
    engine.pushHistory();
    updateHud();
    engine.render();
    atelierAudio.playSfx("click", 120);
  };
  if (el("btnClearAllBiomes")) el("btnClearAllBiomes").onclick = clearAllBiomes;
  if (el("btnEraserClearBiomes")) el("btnEraserClearBiomes").onclick = clearAllBiomes;
  if (el("btnSwitchSelectFromSpline")) el("btnSwitchSelectFromSpline").onclick = () => setTool("select");

  if (el("rngPlotDensity")) {
    el("rngPlotDensity").oninput = (e) => {
      if (el("valPlotDensity")) el("valPlotDensity").textContent = `${Math.round(parseFloat(e.target.value) * 100)}%`;
    };
  }
  if (el("btnPlotQuickPlace")) {
    el("btnPlotQuickPlace").onclick = () => {
      const cx = engine.mapW * 0.5 + (Math.random() - 0.5) * 260;
      const cy = engine.mapH * 0.5 + (Math.random() - 0.5) * 180;
      const rx = 140, ry = 105;
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        pts.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
      }
      const pl = {
        id: `plot_${Date.now()}`,
        kind: el("plotKindSelect")?.value || "forest",
        points: pts,
        seed: Math.floor(Math.random() * 899999 + 100000),
        density: parseFloat(el("rngPlotDensity")?.value || "1.0"),
        stampIds: [],
      };
      engine.plots.push(pl);
      const count = engine.populatePlot(pl, false);
      engine.pushHistory();
      updateHud();
      renderGroupList();
      if (el("plotStatusMsg")) {
        el("plotStatusMsg").textContent = `Quick-placed plot (${count} objects)! Click Re-Roll (Tab) or Detach All.`;
      }
      atelierAudio.playSfx("chime", 180);
      engine.render();
    };
  }
  if (el("btnPlotReroll")) {
    el("btnPlotReroll").onclick = () => {
      if (!engine.plots.length) {
        if (el("plotStatusMsg")) el("plotStatusMsg").textContent = "No plot placed yet — click Quick-Place above or trace 3+ corners on the map first!";
        return;
      }
      const n = engine.rerollPlot();
      updateHud();
      renderGroupList();
      if (el("plotStatusMsg")) el("plotStatusMsg").textContent = `Re-rolled plot (${n} objects)! Press Ctrl+Z to undo.`;
      atelierAudio.playSfx("chime", 160);
    };
  }
  if (el("btnPlotDetach")) {
    el("btnPlotDetach").onclick = () => {
      if (!engine.plots.length) {
        if (el("plotStatusMsg")) el("plotStatusMsg").textContent = "No active plot to detach — place a plot first!";
        return;
      }
      if (engine.detachPlot()) {
        updateHud();
        renderGroupList();
        if (el("plotStatusMsg")) el("plotStatusMsg").textContent = "Detached! Every object in that plot is now freely editable with Select (V).";
        atelierAudio.playSfx("click", 120);
      }
    };
  }

  // 2. Object Groups / Layer Folders
  const renderGroupList = () => {
    const box = el("groupList");
    if (!box) return;
    box.innerHTML = "";
    for (const g of engine.groups) {
      const count = engine.stamps.filter((s) => engine.getStampGroupId(s) === g.id).length;
      const isAct = engine.activeGroupId === g.id;
      const row = document.createElement("div");
      row.style.cssText = `display:flex;align-items:center;gap:5px;padding:5px 7px;border-radius:7px;background:${isAct ? "rgba(214,181,110,0.16)" : "rgba(255,255,255,0.03)"};border:1px solid ${isAct ? "rgba(214,181,110,0.55)" : "rgba(255,255,255,0.08)"};cursor:pointer;`;
      row.onclick = () => { engine.activeGroupId = isAct ? null : g.id; renderGroupList(); };

      const eyeBtn = document.createElement("button");
      eyeBtn.className = "btn btn-sm";
      eyeBtn.style.cssText = "padding:2px 6px;font-size:11px;";
      eyeBtn.textContent = g.visible ? "👁" : "🚫";
      eyeBtn.title = g.visible ? "Hide Group" : "Show Group";
      eyeBtn.onclick = (ev) => { ev.stopPropagation(); engine.toggleGroupVisible(g.id); renderGroupList(); };

      const lockBtn = document.createElement("button");
      lockBtn.className = "btn btn-sm";
      lockBtn.style.cssText = "padding:2px 6px;font-size:11px;";
      lockBtn.textContent = g.locked ? "🔒" : "🔓";
      lockBtn.title = g.locked ? "Unlock Group" : "Lock Group (Prevent Editing)";
      lockBtn.onclick = (ev) => { ev.stopPropagation(); engine.toggleGroupLocked(g.id); renderGroupList(); };

      const nameEl = document.createElement("span");
      nameEl.style.cssText = "flex:1;font-size:11.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;";
      nameEl.textContent = `${g.name} (${count})`;

      const selBtn = document.createElement("button");
      selBtn.className = "btn btn-sm";
      selBtn.style.cssText = "padding:2px 5px;font-size:10px;";
      selBtn.textContent = "🎯";
      selBtn.title = "Select first object in this group";
      selBtn.onclick = (ev) => {
        ev.stopPropagation();
        const hit = engine.stamps.find((s) => engine.getStampGroupId(s) === g.id);
        if (hit) {
          engine.selectedEntity = { kind: "stamp", id: hit.id };
          setTool("select");
          refreshInspector();
          engine.render();
        }
      };

      row.append(eyeBtn, lockBtn, nameEl, selBtn);
      if (!["buildings", "nature", "walls", "props"].includes(g.id)) {
        const delBtn = document.createElement("button");
        delBtn.className = "btn btn-sm";
        delBtn.style.cssText = "padding:2px 5px;font-size:10px;";
        delBtn.textContent = "✕";
        delBtn.title = "Delete Custom Group";
        delBtn.onclick = (ev) => { ev.stopPropagation(); engine.deleteGroup(g.id); renderGroupList(); };
        row.appendChild(delBtn);
      }
      box.appendChild(row);
    }
  };
  window.__renderGroupList = renderGroupList;
  renderGroupList();

  if (el("btnAddGroup")) {
    el("btnAddGroup").onclick = () => {
      const inp = el("inpNewGroup");
      const raw = (inp?.value || "").trim();
      const customCount = engine.groups.filter((g) => !["buildings", "nature", "walls", "props"].includes(g.id)).length;
      const name = raw || `Custom Group ${customCount + 1}`;
      if (engine.addGroup(name)) {
        if (inp) inp.value = "";
        renderGroupList();
        atelierAudio.playSfx("click", 120);
      }
    };
  }
  if (el("chkAddNewToGroup")) {
    el("chkAddNewToGroup").onchange = (e) => { engine.addNewToActiveGroup = e.target.checked; };
  }

  // 3. Live Weather & Atmosphere FX
  if (el("weatherTypeSelect")) {
    el("weatherTypeSelect").onchange = (e) => {
      engine.settings.weatherType = e.target.value;
      engine.weatherParticles = [];
      if (engine.settings.weatherType !== "none") ensureAnimLoop();
      else engine.render();
    };
  }
  if (el("rngWeatherInt")) {
    el("rngWeatherInt").oninput = (e) => {
      engine.settings.weatherIntensity = parseFloat(e.target.value);
      if (el("valWeatherInt")) el("valWeatherInt").textContent = `${Math.round(engine.settings.weatherIntensity * 100)}%`;
    };
  }
  if (el("rngWeatherWind")) {
    el("rngWeatherWind").oninput = (e) => {
      engine.settings.weatherWind = parseFloat(e.target.value);
      const pct = Math.round(engine.settings.weatherWind * 100);
      if (el("valWeatherWind")) el("valWeatherWind").textContent = `${pct >= 0 ? "+" : ""}${pct}%`;
    };
  }
  if (el("inpSunTint")) {
    el("inpSunTint").oninput = (e) => { engine.settings.sunlightTint = e.target.value; engine.render(); };
  }
  if (el("inpShadowTint")) {
    el("inpShadowTint").oninput = (e) => { engine.settings.shadowTint = e.target.value; engine.render(); };
  }
  if (el("inpWaterTint")) {
    el("inpWaterTint").oninput = (e) => { engine.settings.waterTint = e.target.value; engine.render(); };
  }
  if (el("rngEnvBright")) {
    el("rngEnvBright").oninput = (e) => {
      engine.settings.envBrightness = parseFloat(e.target.value);
      if (el("valEnvBright")) el("valEnvBright").textContent = `${Math.round(engine.settings.envBrightness * 100)}%`;
      engine.render();
    };
  }
  if (el("rngEnvContrast")) {
    el("rngEnvContrast").oninput = (e) => {
      engine.settings.envContrast = parseFloat(e.target.value);
      if (el("valEnvContrast")) el("valEnvContrast").textContent = `${Math.round(engine.settings.envContrast * 100)}%`;
      engine.render();
    };
  }
  if (el("rngEnvSat")) {
    el("rngEnvSat").oninput = (e) => {
      engine.settings.envSaturation = parseFloat(e.target.value);
      if (el("valEnvSat")) el("valEnvSat").textContent = `${Math.round(engine.settings.envSaturation * 100)}%`;
      engine.render();
    };
  }
  const ENV_PRESETS = {
    neutral: { sun: "", shadow: "", water: "", b: 1.0, c: 1.0, s: 1.0, shOp: 0.36, tod: "noon" },
    cobalt_parchment: { sun: "#f4e8c4", shadow: "#2c4f9e", water: "#2b6e9e", b: 1.06, c: 1.06, s: 0.92, shOp: 0.56, tod: "morning" },
    crimson_dusk: { sun: "#ff8c52", shadow: "#4c224e", water: "#2d3b66", b: 0.96, c: 1.12, s: 1.18, shOp: 0.50, tod: "sunset" },
    frost_blue: { sun: "#d6ecff", shadow: "#3a5c8a", water: "#4f8db8", b: 1.08, c: 1.05, s: 0.72, shOp: 0.44, tod: "morning" },
    midnight_lantern: { sun: "#22345a", shadow: "#0c1428", water: "#152642", b: 0.92, c: 1.14, s: 0.88, shOp: 0.55, tod: "midnight" },
  };
  document.querySelectorAll("[data-env-preset]").forEach((btn) => {
    btn.onclick = () => {
      const p = ENV_PRESETS[btn.dataset.envPreset];
      if (!p) return;
      engine.settings.sunlightTint = p.sun;
      engine.settings.shadowTint = p.shadow;
      engine.settings.waterTint = p.water;
      engine.settings.envBrightness = p.b;
      engine.settings.envContrast = p.c;
      engine.settings.envSaturation = p.s;
      engine.settings.shadowOpacity = p.shOp;
      engine.setTimeOfDay(p.tod);
      if (el("timeOfDaySelect")) el("timeOfDaySelect").value = p.tod;
      if (el("rngEnvBright")) { el("rngEnvBright").value = String(p.b); if (el("valEnvBright")) el("valEnvBright").textContent = `${Math.round(p.b * 100)}%`; }
      if (el("rngEnvContrast")) { el("rngEnvContrast").value = String(p.c); if (el("valEnvContrast")) el("valEnvContrast").textContent = `${Math.round(p.c * 100)}%`; }
      if (el("rngEnvSat")) { el("rngEnvSat").value = String(p.s); if (el("valEnvSat")) el("valEnvSat").textContent = `${Math.round(p.s * 100)}%`; }
      if (p.shadow && el("inpShadowTint")) el("inpShadowTint").value = p.shadow;
      if (p.sun && el("inpSunTint")) el("inpSunTint").value = p.sun;
      if (p.water && el("inpWaterTint")) el("inpWaterTint").value = p.water;
      syncLightingSliders();
      engine.render();
      atelierAudio.playSfx("click", 120);
    };
  });
  if (el("btnResetTints")) {
    el("btnResetTints").onclick = () => {
      engine.settings.sunlightTint = "";
      engine.settings.shadowTint = "";
      engine.settings.waterTint = "";
      engine.settings.envBrightness = 1.0;
      engine.settings.envContrast = 1.0;
      engine.settings.envSaturation = 1.0;
      if (el("rngEnvBright")) { el("rngEnvBright").value = "1.00"; if (el("valEnvBright")) el("valEnvBright").textContent = "100%"; }
      if (el("rngEnvContrast")) { el("rngEnvContrast").value = "1.00"; if (el("valEnvContrast")) el("valEnvContrast").textContent = "100%"; }
      if (el("rngEnvSat")) { el("rngEnvSat").value = "1.00"; if (el("valEnvSat")) el("valEnvSat").textContent = "100%"; }
      engine.render();
    };
  }

  // 4. Tabletop / Spectator Laser Pointer
  if (el("btnHudLaser")) {
    el("btnHudLaser").onclick = () => {
      engine.laserActive = !engine.laserActive;
      const b = el("btnHudLaser");
      b.classList.toggle("active", engine.laserActive);
      const sp = b.querySelector("span");
      if (sp) sp.textContent = engine.laserActive ? "Laser: ON" : "Laser: OFF";
      else b.textContent = engine.laserActive ? "Laser: ON" : "Laser: OFF";
      if (engine.laserActive) ensureAnimLoop();
      else { engine.laserTrail = []; engine.render(); }
    };
  }

  // 5. Print & Digital VTT Export Crop Box
  if (el("cropPresetSelect")) {
    el("cropPresetSelect").onchange = (e) => {
      engine.settings.cropPreset = e.target.value;
      engine.render();
    };
  }
  if (el("btnExportCroppedPng")) {
    el("btnExportCroppedPng").onclick = () => {
      const url = engine.exportPNG(2);
      const a = document.createElement("a");
      const slug = (engine.mapTitle || "aethelgard_map").toLowerCase().replace(/[^a-z0-9]+/g, "_");
      const suf = engine.settings.cropPreset !== "none" ? `_${engine.settings.cropPreset}` : "";
      a.download = `${slug}${suf}.png`;
      a.href = url;
      a.click();
      atelierAudio.playSfx("chime", 180);
    };
  }

  // Exports, Copy to Clipboard & Save/Load
  el("btnCopyPng").onclick = async () => {
    const btn = el("btnCopyPng");
    const orig = btn.textContent;
    btn.disabled = true;
    btn.textContent = "⏳ Copying...";
    try {
      if (!navigator.clipboard || typeof ClipboardItem === "undefined") {
        throw new Error("Clipboard image API unavailable in this browser context");
      }
      const blob = await engine.exportPNGBlob(2);
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      btn.textContent = "✓ Copied!";
      btn.style.borderColor = "var(--ok)";
      btn.style.color = "var(--ok)";
    } catch (err) {
      console.error("Copy image failed:", err);
      btn.textContent = "⚠ Copy Failed";
      btn.style.borderColor = "var(--danger)";
    } finally {
      setTimeout(() => {
        btn.textContent = orig;
        btn.style.borderColor = "";
        btn.style.color = "";
        btn.disabled = false;
      }, 1800);
    }
  };

  // Open Gaming, VTT & 3D Export Studio Modal
  const openExportStudio = () => {
    if (el("chkExportObjects")) el("chkExportObjects").checked = engine.settings.showStamps;
    if (el("expViewMode")) el("expViewMode").value = engine.viewMode || "dm";
    if (el("exp3dPrompt")) el("exp3dPrompt").value = build3DVisualizationPrompt(engine);
    el("exportModal")?.classList.remove("hidden");
  };
  el("btnExportPng").onclick = openExportStudio;
  if (el("btnCloseExport")) el("btnCloseExport").onclick = () => el("exportModal")?.classList.add("hidden");

  if (el("expBtnPng")) el("expBtnPng").onclick = () => {
    exportHighResPNG(engine, {
      includeObjects: el("chkExportObjects")?.checked ?? true,
      scale: 2,
      viewMode: el("expViewMode")?.value || engine.viewMode,
    });
    atelierAudio.playSfx("chime", 250);
    atelierAudio.playVoice("export");
  };
  if (el("expBtnUvtt")) el("expBtnUvtt").onclick = () => {
    exportUniversalVTT(engine, {
      includeObjects: el("chkExportObjects")?.checked ?? true,
      viewMode: el("expViewMode")?.value || engine.viewMode,
    });
    atelierAudio.playSfx("chime", 250);
    atelierAudio.playVoice("export");
  };
  if (el("expBtnHeightmap")) el("expBtnHeightmap").onclick = () => {
    exportHeightmapPNG(engine);
    atelierAudio.playSfx("chime", 250);
  };
  if (el("expBtnBlender")) el("expBtnBlender").onclick = () => {
    exportBlenderScript(engine);
    atelierAudio.playSfx("chime", 250);
  };
  if (el("expBtnObj")) el("expBtnObj").onclick = () => {
    exportWavefrontOBJ(engine);
    atelierAudio.playSfx("chime", 250);
  };
  if (el("expBtnJson")) el("expBtnJson").onclick = () => el("btnSaveJson").click();
  if (el("btnCopy3dPrompt")) {
    el("btnCopy3dPrompt").onclick = async () => {
      const btn = el("btnCopy3dPrompt");
      try {
        await navigator.clipboard.writeText(el("exp3dPrompt").value);
        btn.textContent = "✓ Copied!";
        setTimeout(() => { btn.textContent = "📋 Copy 3D Prompt"; }, 1600);
      } catch {
        el("exp3dPrompt").select();
        document.execCommand("copy");
      }
    };
  }
  el("btnSaveJson").onclick = () => {
    const blob = new Blob([engine.toProjectJSON()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${(engine.mapTitle || "fantasy_map").toLowerCase().replace(/[^a-z0-9]+/g, "_")}.fmap.json`;
    a.click();
  };
  el("btnLoadJson").onclick = () => el("fileLoadJson").click();
  el("fileLoadJson").onchange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      engine.loadProjectJSON(String(reader.result));
      syncUiFromEngine();
      engine.fitToViewport();
      updateHud();
    };
    reader.readAsText(file);
  };

  // AI Hook (Right Panel synced with Step 01 AI Core)
  el("lmEndpointPreset").onchange = (e) => {
    el("lmBaseUrl").value = e.target.value;
    if (el("wizLmEndpoint")) el("wizLmEndpoint").value = e.target.value;
    if (el("wizLmPreset")) el("wizLmPreset").value = e.target.value;
    aiClient.baseUrl = e.target.value;
  };
  el("btnTestLm").onclick = async () => {
    el("aiStatusPill").textContent = "Testing...";
    const res = await aiClient.testConnection(el("lmBaseUrl").value);
    populateLmModelsUI(res.ok, res.models, AICartographerClient.pickBestModel(res.models));
    renderTxLog();
  };
  el("lmModelSelect").onchange = (e) => {
    aiClient.model = e.target.value;
    if (el("wizLmModel")) el("wizLmModel").value = e.target.value;
    updateAiMonitor({ status: "IDLE", step: 0, totalSteps: 5, stage: `Model selected: ${aiClient.model || "Seeded Engine"}`, model: aiClient.model || "Seeded Engine" });
  };
  if (el("aiChaosSide")) {
    el("aiChaosSide").oninput = (e) => {
      aiClient.params.chaosLevel = parseFloat(e.target.value);
      syncAiParamInputs();
    };
  }
  if (el("aiTempSide")) {
    el("aiTempSide").oninput = (e) => {
      aiClient.params.temperature = parseFloat(e.target.value);
      syncAiParamInputs();
    };
  }

  document.querySelectorAll("[data-ai-preset]").forEach((chip) => {
    chip.addEventListener("click", () => {
      el("aiPromptInput").value = chip.dataset.aiPreset;
    });
  });

  el("btnAiGenerate").onclick = async () => {
    const btn = el("btnAiGenerate");
    btn.disabled = true;
    btn.textContent = "⏳ Charting Realm...";
    try {
      await runAiGenerationWithMonitor(el("aiPromptInput").value);
      syncUiFromEngine();
    } finally {
      btn.disabled = false;
      btn.textContent = "✨ Craft Map via AI Cartographer";
    }
  };

  el("btnClearLog").onclick = () => {
    aiClient.transactions = [];
    renderTxLog();
  };

  // Professor Charlie & Atelier Audio Controls (Top Bar + Startup Modal + Layers Panel all synced!)
  const syncAudioUi = () => {
    if (el("chkAudioVoice")) el("chkAudioVoice").checked = atelierAudio.voiceEnabled;
    if (el("btnTopVoice")) el("btnTopVoice").classList.toggle("active", atelierAudio.voiceEnabled);
    if (el("chkAudioMusic")) el("chkAudioMusic").checked = atelierAudio.musicEnabled;
    if (el("btnTopMusic")) el("btnTopMusic").classList.toggle("active", atelierAudio.musicEnabled);
    if (el("btnWizMusic")) el("btnWizMusic").classList.toggle("active", atelierAudio.musicEnabled);
    if (el("btnTopTutorial")) el("btnTopTutorial").classList.toggle("active", uiState.tutorialActive);
  };

  atelierAudio.onSpeakingChange = (speaking) => {
    if (el("charliePortraitWrap")) el("charliePortraitWrap").classList.toggle("speaking", speaking);
  };

  if (el("chkAudioVoice")) el("chkAudioVoice").onchange = (e) => { atelierAudio.setVoiceEnabled(e.target.checked); syncAudioUi(); };
  if (el("btnTopVoice")) el("btnTopVoice").onclick = () => { atelierAudio.setVoiceEnabled(!atelierAudio.voiceEnabled); syncAudioUi(); };
  if (el("chkAudioSfx")) el("chkAudioSfx").onchange = (e) => { atelierAudio.sfxEnabled = e.target.checked; };
  if (el("chkAudioMusic")) el("chkAudioMusic").onchange = (e) => { atelierAudio.setMusicEnabled(e.target.checked); syncAudioUi(); };
  if (el("btnTopMusic")) el("btnTopMusic").onclick = () => { atelierAudio.setMusicEnabled(!atelierAudio.musicEnabled); syncAudioUi(); };
  if (el("btnWizMusic")) el("btnWizMusic").onclick = () => { atelierAudio.setMusicEnabled(!atelierAudio.musicEnabled); syncAudioUi(); };
  if (el("rngAudioVol")) {
    el("rngAudioVol").oninput = (e) => {
      const v = parseFloat(e.target.value);
      atelierAudio.setMasterVolume(v);
      if (el("valAudioVol")) el("valAudioVol").textContent = `${Math.round(v * 100)}%`;
    };
  }
  if (el("btnCharlieGreet")) el("btnCharlieGreet").onclick = () => atelierAudio.playVoice("welcome");
  if (el("btnWizCharlie")) el("btnWizCharlie").onclick = () => showWizCharlieTip(uiState.wizStep);
  if (el("btnWizCharlieClose")) el("btnWizCharlieClose").onclick = () => {
    el("wizCharlieBanner")?.classList.add("hidden");
    atelierAudio.stopVoice();
  };

  // 10-Step Professor Charlie Interactive Wizard Tutorial
  const TUTORIAL_STEPS = [
    {
      step: 1,
      voice: "tut_01",
      title: "1. Welcome & Top Command Bar",
      desc: "Welcome to Aethelgard! Use the top bar anytime to toggle my Voice, cozy Study Music, or this Wizard Tutorial on or off.",
      targetId: "btnTopTutorial",
      action: () => {},
    },
    {
      step: 2,
      voice: "tut_02",
      title: "2. Choose Your Style Model",
      desc: `Pick from ${document.querySelectorAll("#themeSelect option").length} illuminated styles up top — try World of Wonder for painted twin continents, or Iron Crown for dramatic dark seas and pale gold!`,
      targetId: "themeSelect",
      action: () => { engine.setTheme("world_of_wonder"); syncUiFromEngine(); },
    },
    {
      step: 3,
      voice: "tut_03",
      title: "3. Sculpt Continents & Seas",
      desc: "Use Land+ (L) and Sea- (O) on the left rail to sculpt coastlines, archipelagos, and inland seas directly onto the parchment.",
      targetSelector: '[data-tool="land_raise"]',
      action: () => setTool("land_raise"),
    },
    {
      step: 4,
      voice: "tut_04",
      title: "4. Paint Watercolor Biomes",
      desc: "Switch to the Biome tool (B) and wash your realm with emerald plains, snowy tundra, golden deserts, or shadowed marshes.",
      targetSelector: '[data-tool="biome_paint"]',
      action: () => { setTool("biome_paint"); document.querySelector('[data-left-tab="terrain"]')?.click(); },
    },
    {
      step: 5,
      voice: "tut_05",
      title: "5. Stamp Mountains, Cities & Ships",
      desc: `Browse ${STAMP_CATALOG.length} hand-inked stencils on the left — mountains, citadels, forests, and Northern Longships — and click or drag to stamp them.`,
      targetSelector: '[data-tool="stamp"]',
      action: () => { setTool("stamp"); document.querySelector('[data-left-tab="stamps"]')?.click(); },
    },
    {
      step: 6,
      voice: "tut_06",
      title: "6. Trace Rivers, Roads & Borders",
      desc: "Grab River (R), Road (P), or Border (K) to draw tapered rivers from mountain peaks down to the sea and link your cities.",
      targetSelector: '[data-tool="river"]',
      action: () => setTool("river"),
    },
    {
      step: 7,
      voice: "tut_07",
      title: "7. Edit Calligraphic Text Live",
      desc: "Double-click any inscription on the map — or pick Text (T) — to rewrite realm names and arch your calligraphy live!",
      targetSelector: '[data-tool="label"]',
      action: () => setTool("label"),
    },
    {
      step: 8,
      voice: "tut_08",
      title: "8. Live Inspector & Full Undo",
      desc: "Use Select (V) to click any stamp, label, or river and tweak it in the Inspector on the right. Press Ctrl+Z anytime to undo.",
      targetSelector: '[data-tool="select"]',
      action: () => { setTool("select"); document.querySelector('[data-right-tab="inspector"]')?.click(); },
    },
    {
      step: 9,
      voice: "tut_09",
      title: "9. Local AI Cartographer & Chaos",
      desc: "Open the AI Hook tab or New Folio console to summon entire worlds from LM Studio with Chaos Injection and live tok/s telemetry!",
      targetSelector: '[data-right-tab="ai"]',
      action: () => document.querySelector('[data-right-tab="ai"]')?.click(),
    },
    {
      step: 10,
      voice: "tut_10",
      title: "10. Copy, Save & Export Print",
      desc: "Click Copy on the top bar to paste a crisp PNG to your clipboard, or Export for a 3200x2000 high-resolution atlas print!",
      targetId: "btnExportPng",
      action: () => {},
    },
  ];

  let lastHighlightEl = null;
  const clearTutHighlight = () => {
    if (lastHighlightEl) {
      lastHighlightEl.classList.remove("tut-highlight-pulse");
      lastHighlightEl = null;
    }
  };

  const renderTutorialStep = (stepNum, speak = true) => {
    const idx = Math.max(1, Math.min(10, stepNum));
    uiState.tutorialStep = idx;
    const item = TUTORIAL_STEPS[idx - 1];

    el("tutStepCounter").textContent = `STEP ${idx} OF 10`;
    el("tutTitle").textContent = item.title;
    el("tutDesc").textContent = item.desc;
    el("btnTutPrev").disabled = idx === 1;
    el("btnTutNext").textContent = idx === 10 ? "Finish ✓" : "Next ▸";

    const dotsBox = el("tutStepDots");
    dotsBox.innerHTML = "";
    for (let i = 1; i <= 10; i++) {
      const b = document.createElement("button");
      b.className = `tut-dot ${i === idx ? "active" : ""}`;
      b.textContent = String(i);
      b.title = `Jump to Step ${i}`;
      b.onclick = () => renderTutorialStep(i, true);
      dotsBox.appendChild(b);
    }

    clearTutHighlight();
    const target = item.targetId ? el(item.targetId) : item.targetSelector ? document.querySelector(item.targetSelector) : null;
    if (target) {
      target.classList.add("tut-highlight-pulse");
      lastHighlightEl = target;
    }

    if (speak) atelierAudio.playVoice(item.voice);
  };

  const setTutorialActive = (active, startStep = uiState.tutorialStep) => {
    uiState.tutorialActive = Boolean(active);
    el("charlieTutorialCard").classList.toggle("hidden", !uiState.tutorialActive);
    syncAudioUi();
    if (uiState.tutorialActive) {
      el("startupModal").classList.add("hidden");
      renderTutorialStep(startStep, true);
    } else {
      clearTutHighlight();
      atelierAudio.stopVoice();
    }
  };

  if (el("btnTopTutorial")) el("btnTopTutorial").onclick = () => setTutorialActive(!uiState.tutorialActive, uiState.tutorialActive ? uiState.tutorialStep : 1);
  if (el("btnTutClose")) el("btnTutClose").onclick = () => setTutorialActive(false);
  if (el("btnTutPrev")) el("btnTutPrev").onclick = () => renderTutorialStep(uiState.tutorialStep - 1, true);
  if (el("btnTutNext")) el("btnTutNext").onclick = () => {
    if (uiState.tutorialStep >= 10) setTutorialActive(false);
    else renderTutorialStep(uiState.tutorialStep + 1, true);
  };
  if (el("btnTutReplay")) el("btnTutReplay").onclick = () => {
    const item = TUTORIAL_STEPS[uiState.tutorialStep - 1];
    if (item) atelierAudio.playVoice(item.voice);
  };
  if (el("btnTutAction")) el("btnTutAction").onclick = () => {
    const item = TUTORIAL_STEPS[uiState.tutorialStep - 1];
    if (item?.action) item.action();
    atelierAudio.playSfx("chime", 200);
  };

  // Context-aware cues when pressing left rail tools while Tutorial Mode is ON
  const TOOL_TO_TUT_STEP = {
    land_raise: 3, land_lower: 3,
    biome_paint: 4,
    stamp: 5,
    river: 6, road: 6, border: 6,
    label: 7,
    select: 8,
  };
  document.querySelectorAll("[data-tool]").forEach((b) => {
    b.addEventListener("click", () => {
      atelierAudio.playSfx("chime", 180);
      const step = TOOL_TO_TUT_STEP[b.dataset.tool];
      if (uiState.tutorialActive && step && step !== uiState.tutorialStep) {
        renderTutorialStep(step, true);
      }
    });
  });

  syncAudioUi();
}

function populateLmModelsUI(ok, models = [], selectedModel = "") {
  const selects = [el("lmModelSelect"), el("wizLmModel")].filter(Boolean);
  for (const sel of selects) sel.innerHTML = "";

  if (ok && models.length) {
    el("aiStatusPill").textContent = "🟢 Connected";
    el("aiStatusPill").style.color = "var(--ok)";
    if (el("wizLmStatus")) {
      el("wizLmStatus").textContent = `🟢 ${models.length} Model(s)`;
      el("wizLmStatus").classList.add("ok");
    }
    if (el("lcarsAiBadge")) el("lcarsAiBadge").textContent = `AI: LIVE (${models.length})`;

    const chosen = selectedModel && models.includes(selectedModel) ? selectedModel : models[0];
    for (const sel of selects) {
      for (const m of models) {
        const opt = document.createElement("option");
        opt.value = m;
        opt.textContent = m === chosen ? `★ ${m} (Recommended)` : m;
        sel.appendChild(opt);
      }
      sel.value = chosen;
    }
    aiClient.model = chosen;
    if (el("wizLmDetail")) {
      el("wizLmDetail").textContent = `Connected to ${aiClient.baseUrl}. Auto-selected "${chosen}" — you may switch to any loaded model above.`;
    }
    updateAiMonitor({
      status: "IDLE",
      step: 0,
      totalSteps: 5,
      stage: `LM Studio connected (${models.length} models). Ready to chart.`,
      model: chosen,
    });
  } else {
    el("aiStatusPill").textContent = "🟡 Local Engine";
    el("aiStatusPill").style.color = "var(--brass)";
    if (el("wizLmStatus")) {
      el("wizLmStatus").textContent = "🟡 Offline (Local Engine)";
      el("wizLmStatus").classList.remove("ok");
    }
    if (el("lcarsAiBadge")) el("lcarsAiBadge").textContent = "AI: LOCAL ENGINE";
    for (const sel of selects) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "(LM Studio offline — Local Seeded Engine active)";
      sel.appendChild(opt);
    }
    aiClient.model = "";
    updateAiMonitor({
      status: "IDLE",
      step: 0,
      totalSteps: 5,
      stage: "LM Studio offline — Local Seeded Gazetteer Engine ready.",
      model: "Seeded Engine",
    });
  }
}

function renderTxLog() {
  const box = el("aiTxLog");
  if (!aiClient.transactions.length) {
    box.innerHTML = `<div class="tx-item" style="color:var(--muted);">Log cleared.</div>`;
    return;
  }
  box.innerHTML = aiClient.transactions
    .map((tx) => {
      const cls = tx.status === "OK" ? "tx-ok" : tx.status === "FALLBACK" ? "tx-fallback" : "tx-err";
      return `<div class="tx-item"><strong class="${cls}">[${tx.timestamp} ${tx.status}]</strong> ${tx.action} (${tx.durationSec}s)<br/><span style="color:var(--muted);">${tx.detail}</span></div>`;
    })
    .join("");
}

function showBlueprintCard(source, bp) {
  const box = el("aiLoreBox");
  const modeTag = source === "lm_studio" ? "🟢 LM Studio Live" : "🟡 Local Rule Engine (LM Studio Offline)";
  const cities = (bp.settlements || []).map((s) => s.name).filter(Boolean).slice(0, 4).join(", ");
  box.innerHTML = `
    <div style="font-style:normal;font-weight:700;color:var(--brass);margin-bottom:4px;">${modeTag}</div>
    <div style="font-style:normal;font-size:11px;margin-bottom:4px;">
      <strong>Era:</strong> ${(bp.culture || "mixed").toUpperCase()} •
      <strong>Style:</strong> ${bp.theme || "sovereign_atlas"} •
      <strong>Sea:</strong> ${bp.oceanLabel || "-"}
    </div>
    ${cities ? `<div style="font-style:normal;font-size:11px;margin-bottom:4px;"><strong>Cities:</strong> ${cities}</div>` : ""}
    <div>${bp.lore || ""}</div>
  `;
  box.classList.remove("hidden");
}

function syncUiFromEngine() {
  el("themeSelect").value = engine.themeId;
  el("inpMapTitle").value = engine.mapTitle;
  el("inpMapSubtitle").value = engine.mapSubtitle;
  el("wgArchetype").value = engine.archetype;
  if (el("wgCulture")) el("wgCulture").value = engine.culture || "mixed";
  if (el("wizCulture")) el("wizCulture").value = engine.culture || "mixed";
  el("wgSeed").value = String(engine.seed);
  el("wgSeaLevel").value = String(engine.seaLevel);
  el("valSeaLevel").textContent = engine.seaLevel.toFixed(2);
  if (el("dungeonWallStyleSelect") && el("dungeonWallStyleSelect").value !== "auto") el("dungeonWallStyleSelect").value = engine.dungeonWallStyle || "dark_vtt";
  if (el("lyrLegend")) el("lyrLegend").checked = Boolean(engine.settings.showLegend);
  if (el("lyrRhumb")) el("lyrRhumb").checked = Boolean(engine.settings.showRhumbLines);
  if (el("gridSelect")) el("gridSelect").value = engine.settings.showGrid || "none";
  if (typeof window.__syncGridCodesUi === "function") window.__syncGridCodesUi();
  applyStudioModeContext(engine.studioMode);
  renderStampGrid();
  updateHud();
  refreshInspector();
  window.__refreshAuditPanel?.();
  if (typeof window.__renderGroupList === "function") window.__renderGroupList();
  if (typeof window.__syncActiveFolioTab === "function") window.__syncActiveFolioTab();
}

function applyStudioModeContext(mode) {
  const m = mode || "world";
  // Context-sensitive tool rail & Worldgen panels: hide irrelevant overland tools in Dungeon mode!
  document.querySelectorAll("[data-modes]").forEach((node) => {
    const allowed = (node.dataset.modes || "").split(",").map((s) => s.trim());
    node.classList.toggle("hidden", !allowed.includes(m));
  });
  const activeBtn = document.querySelector(`.tool-rail [data-tool="${uiState.tool}"]`);
  if (activeBtn && activeBtn.classList.contains("hidden")) {
    setTool("select");
  }
  if (el("btnModeWorld")) el("btnModeWorld").classList.toggle("active", m === "world");
  if (el("btnModeCity")) el("btnModeCity").classList.toggle("active", m === "city");
  if (el("btnModeVillage")) el("btnModeVillage").classList.toggle("active", m === "village");
  if (el("btnModeDungeon")) el("btnModeDungeon").classList.toggle("active", m === "dungeon");
  if (el("btnModeInterior")) el("btnModeInterior").classList.toggle("active", m === "interior");
  if (el("btnModeCamp")) el("btnModeCamp").classList.toggle("active", m === "camp");
  if (el("wgCardHeading")) {
    el("wgCardHeading").textContent = m === "dungeon"
      ? "Dungeon Generator Settings"
      : m === "interior"
        ? "Interior Floorplan Settings"
        : m === "camp"
          ? "Wilderness Camp Settings"
          : m === "city"
            ? "City Generator Settings"
            : m === "village"
              ? "Village Generator Settings"
              : "Procedural World Generator";
  }
  // Auto-focus matching stencil category when entering Dungeon mode
  if (m === "dungeon" && uiState.activeCategory !== "dungeon" && uiState.activeCategory !== "caverns") {
    setActiveCategory("dungeon");
  }
}

// ============================================================================
// Boot Studio on Clean Blank Slate with Illuminated LCARS Startup Console
// ============================================================================

initTabs();
initStampBrowser();
initBiomeSwatches();
initInspectorBindings();
initStartupWizard();
initControls();
setTool(uiState.tool);

// F11: aria-pressed sync across all 12 rail buttons and 7 toggle buttons
{
  const pressed = [
    ...["btnTopVoice", "btnTopMusic", "btnTopTutorial", "btnHudToggleObjects", "btnHudViewMode", "btnHudGridCodes", "btnHudLaser"].map(el).filter(Boolean),
    ...document.querySelectorAll(".rail-btn"),
  ];
  const syncPressed = (b) => b.setAttribute("aria-pressed", String(b.classList.contains("active")));
  const mo = new MutationObserver((recs) => recs.forEach((r) => syncPressed(r.target)));
  pressed.forEach((b) => { syncPressed(b); mo.observe(b, { attributes: true, attributeFilter: ["class"] }); });
}

// Stamp single-source version across UI badges and document title
document.title = `Aethelgard Cartography Studio ${APP_VERSION_LABEL} — Fantasy Mapmaker`;
if (el("appVersionBadge")) {
  el("appVersionBadge").textContent = APP_VERSION_LABEL;
  el("appVersionBadge").title = `Aethelgard Cartography Studio ${APP_VERSION_LABEL} (${APP_RELEASE_NAME})`;
}
if (el("lcarsVersionFooter")) {
  el("lcarsVersionFooter").textContent = `${APP_VERSION_LABEL} • LOCAL-FIRST • ${STAMP_CATALOG.length} UNIQUE PAINTED OBJECTS`;
}

// P0-2: Incremental sprite-ready handler — updates ONLY arriving thumbnails + renders map once per frame!
onPaintedSpritesReady((keys) => {
  const arrived = Array.isArray(keys) ? keys : [keys];
  for (const k of arrived) {
    const entry = stampTileCanvasMap.get(k);
    if (entry) paintTileCanvas(entry.stampId, entry.canvas, entry.tile);
    const rib = catRibbonCanvasMap.get(k);
    if (rib) paintTileCanvas(rib.stampId, rib.canvas, null);
  }
  engine.render();
});

const viewportEl = el("mapCanvas").parentElement;
let resizeRaf = 0;
new ResizeObserver(() => {
  cancelAnimationFrame(resizeRaf);
  resizeRaf = requestAnimationFrame(() => {
    if (typeof window.__syncDockButtons === "function") window.__syncDockButtons();
    if (!engine.userCamera) { engine.fitToViewport(); updateHud(); return; }
    const dpr = window.devicePixelRatio || 1;
    const r = viewportEl.getBoundingClientRect();
    canvas.width = Math.max(300, Math.floor(r.width * dpr));
    canvas.height = Math.max(300, Math.floor(r.height * dpr));
    engine.render();
  });
}).observe(viewportEl);

// U7: Polite HUD toast for Collision Guard & feedback
let _hudToastTimer = null;
function showHudToast(msg) {
  const t = el("hudToast");
  if (!t) return;
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(_hudToastTimer);
  _hudToastTimer = setTimeout(() => t.classList.add("hidden"), 2600);
}

// U8: Visual 24-Palette Swatch Picker Popover (synced with #themeSelect)
(function initPalettePopover() {
  const btn = el("btnPalettePopover");
  const pop = el("palettePopover");
  const sel = el("themeSelect");
  if (!btn || !pop || !sel) return;

  const rgbCss = (arr, fb) => (Array.isArray(arr) ? `rgb(${arr[0]},${arr[1]},${arr[2]})` : (fb || "#333"));
  const renderSwatches = () => {
    pop.innerHTML = "";
    const curId = sel.value || engine.themeId;
    Array.from(sel.options).forEach((opt) => {
      const t = MAP_THEMES[opt.value];
      if (!t) return;
      const card = document.createElement("button");
      card.type = "button";
      card.className = "palette-card";
      card.setAttribute("role", "radio");
      card.setAttribute("aria-checked", opt.value === curId ? "true" : "false");
      card.innerHTML = `
        <div class="chips">
          <i style="background:${rgbCss(t.seaDeep, "#204060")}"></i>
          <i style="background:${rgbCss(t.seaShallow, "#6090b0")}"></i>
          <i style="background:${rgbCss(t.parchmentBase, "#e8dcc4")}"></i>
          <i style="background:${t.accent || t.ink || "#c89d42"}"></i>
        </div>
        <span>${opt.textContent}</span>
      `;
      card.onclick = () => {
        sel.value = opt.value;
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        closePop();
      };
      pop.appendChild(card);
    });
  };
  const closePop = () => {
    pop.classList.add("hidden");
    btn.setAttribute("aria-expanded", "false");
  };
  btn.onclick = (e) => {
    e.stopPropagation();
    const opening = pop.classList.contains("hidden");
    if (opening) {
      if (pop.parentElement !== document.body) document.body.appendChild(pop);
      renderSwatches();
      const r = btn.getBoundingClientRect();
      pop.style.top = `${Math.round(r.bottom + 8)}px`;
      pop.style.right = `${Math.max(12, Math.round(window.innerWidth - r.right))}px`;
      pop.classList.remove("hidden");
      btn.setAttribute("aria-expanded", "true");
    } else {
      closePop();
    }
  };
  document.addEventListener("click", (e) => {
    if (!pop.classList.contains("hidden") && !pop.contains(e.target) && e.target !== btn && !btn.contains(e.target)) {
      closePop();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !pop.classList.contains("hidden")) closePop();
  });
})();

// v3.9.0: 3D Topographical Terrain Extruder Controller (Outdoor Maps -> NWN2 / Blender / Unity)
(function initTerrain3DModal() {
  const openBtn = el("btnTop3dTerrain");
  const modal = el("terrain3dModal");
  const closeBtn = el("btnCloseTerrain3d");
  const t3dCanvas = el("terrain3dCanvas");
  if (!openBtn || !modal || !t3dCanvas) return;

  let viewer = null;
  const updateStats = () => {
    if (!viewer || !el("t3dStats")) return;
    const s = viewer.lastStats;
    el("t3dStats").textContent = `3D Objects: ${(s.props3d || 0).toLocaleString()} · Verts: ${s.verts.toLocaleString()} · Tris: ${s.tris.toLocaleString()} · Peak: ${s.peakFt.toLocaleString()} ft · ${engine.studioMode.toUpperCase()}`;
  };

  openBtn.onclick = () => {
    if (engine.studioMode === "dungeon" || engine.studioMode === "interior") {
      showHudToast("3D Terrain Extrusion is for outdoor maps (World, City, Village, Camp). Switch to an outdoor map first!");
      atelierAudio.playSfx("click", 90);
      return;
    }
    modal.classList.remove("hidden");
    if (!viewer) viewer = new Terrain3DViewer(t3dCanvas, engine);
    if (el("t3dSubtitle")) {
      el("t3dSubtitle").textContent = `Extruding "${engine.mapTitle}" (${engine.studioMode.toUpperCase()}) — drag to orbit, scroll to zoom.`;
    }
    requestAnimationFrame(() => {
      viewer.rebuildFromEngine();
      updateStats();
    });
    atelierAudio.playSfx("chime", 220);
  };

  if (closeBtn) closeBtn.onclick = () => modal.classList.add("hidden");
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.add("hidden"); });

  if (el("t3dShadeMode")) {
    el("t3dShadeMode").onchange = (e) => {
      if (!viewer) return;
      viewer.shadeMode = parseInt(e.target.value, 10) || 0;
      viewer.render();
    };
  }
  if (el("t3dElevScale")) {
    el("t3dElevScale").oninput = (e) => {
      const v = parseFloat(e.target.value);
      if (el("valT3dElev")) el("valT3dElev").textContent = `${v.toFixed(2)}×`;
      if (!viewer) return;
      viewer.elevationScale = v;
      viewer.rebuildFromEngine();
      updateStats();
    };
  }
  if (el("t3dMist")) {
    el("t3dMist").oninput = (e) => {
      const v = parseFloat(e.target.value);
      if (el("valT3dMist")) el("valT3dMist").textContent = `${Math.round(v * 100)}%`;
      if (!viewer) return;
      viewer.mistAmount = v;
      viewer.render();
    };
  }
  if (el("t3dSun")) {
    el("t3dSun").oninput = (e) => {
      const v = parseInt(e.target.value, 10);
      if (el("valT3dSun")) el("valT3dSun").textContent = `${v}°`;
      if (!viewer) return;
      viewer.sunAngle = v;
      viewer.render();
    };
  }
  if (el("t3dMeshRes")) {
    el("t3dMeshRes").onchange = (e) => {
      const [c, r] = String(e.target.value).split("x").map(Number);
      if (!viewer || !c || !r) return;
      viewer.cols = c;
      viewer.rows = r;
      viewer.rebuildFromEngine();
      updateStats();
    };
  }
  if (el("t3dShowWater")) {
    el("t3dShowWater").onchange = (e) => {
      if (!viewer) return;
      viewer.showWater = e.target.checked;
      viewer.render();
    };
  }
  document.querySelectorAll("[data-t3d-cam]").forEach((b) => {
    b.onclick = () => viewer?.setCameraPreset(b.dataset.t3dCam);
  });
  if (el("t3dExpObj")) el("t3dExpObj").onclick = () => { exportWavefrontOBJ(engine); atelierAudio.playSfx("chime", 240); };
  if (el("t3dExpHeightmap")) el("t3dExpHeightmap").onclick = () => { exportHeightmapPNG(engine); atelierAudio.playSfx("chime", 240); };
  if (el("t3dExpBlender")) el("t3dExpBlender").onclick = () => { exportBlenderScript(engine); atelierAudio.playSfx("chime", 240); };
  if (el("t3dExpUnity")) el("t3dExpUnity").onclick = () => { exportUnityTerrainScript(engine, { elevationScale: viewer?.elevationScale || 1.35 }); atelierAudio.playSfx("chime", 240); };
})();

// v3.10.0: Multi-Map Folio Tab Manager & Protected Save Guard (Protected vs Instant Mode)
(function initFolioTabsAndGuard() {
  const tabListEl = el("folioTabList");
  const addTabBtn = el("btnNewFolioTab");
  const guardBarBtn = el("btnBarGuardMode");
  const guardStudioBtn = el("btnStudioGuardMode");
  const guardModal = el("switchGuardModal");
  if (!tabListEl || !guardModal) return;

  const MODE_ICONS = {
    world: "🌍",
    city: "🏰",
    village: "🏡",
    dungeon: "🗝",
    interior: "🏛",
    camp: "⛺",
  };

  let guardMode = "protected";
  try {
    const saved = localStorage.getItem("aethelgard_switch_guard");
    if (saved === "instant" || saved === "protected") guardMode = saved;
  } catch { /* ignore */ }

  let tabs = [{ id: "tab_1", title: engine.mapTitle || "UNCHARTED REALM", mode: engine.studioMode || "world", json: null }];
  let activeTabId = "tab_1";
  let pendingAction = null;

  const syncGuardPills = () => {
    const isProt = guardMode === "protected";
    [guardBarBtn, guardStudioBtn].forEach((b) => {
      if (!b) return;
      b.classList.toggle("protected", isProt);
      b.classList.toggle("instant", !isProt);
      b.textContent = isProt
        ? (b === guardStudioBtn ? "🛡 Protected Save" : "🛡 Protected")
        : (b === guardStudioBtn ? "⚡ Instant Mode" : "⚡ Instant");
    });
  };
  const setGuardMode = (m) => {
    guardMode = m === "instant" ? "instant" : "protected";
    try { localStorage.setItem("aethelgard_switch_guard", guardMode); } catch { /* ignore */ }
    syncGuardPills();
    showHudToast(guardMode === "protected" ? "Protected Save ON — prompts before replacing a map." : "Instant Mode ON — switching Studio modes replaces immediately.");
  };
  [guardBarBtn, guardStudioBtn].forEach((b) => {
    if (b) b.onclick = () => setGuardMode(guardMode === "protected" ? "instant" : "protected");
  });

  const snapshotActiveTab = () => {
    const cur = tabs.find((t) => t.id === activeTabId);
    if (!cur) return;
    cur.title = engine.mapTitle || "UNTITLED FOLIO";
    cur.mode = engine.studioMode || "world";
    try { cur.json = engine.toProjectJSON(); } catch { /* ignore */ }
  };

  const renderTabs = () => {
    tabListEl.innerHTML = "";
    tabs.forEach((t) => {
      const btn = document.createElement("div");
      btn.className = `folio-tab${t.id === activeTabId ? " active" : ""}`;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", t.id === activeTabId ? "true" : "false");
      btn.tabIndex = t.id === activeTabId ? 0 : -1;
      const icon = MODE_ICONS[t.mode] || "🗺";
      btn.innerHTML = `<span class="folio-tab-title">${icon} ${t.title}</span>${tabs.length > 1 ? `<button class="folio-tab-close" type="button" title="Close tab" aria-label="Close ${t.title}">×</button>` : ""}`;
      btn.onclick = (e) => {
        if (e.target.closest(".folio-tab-close")) return;
        switchToTab(t.id);
      };
      const closeX = btn.querySelector(".folio-tab-close");
      if (closeX) {
        closeX.onclick = (e) => {
          e.stopPropagation();
          closeTab(t.id);
        };
      }
      tabListEl.appendChild(btn);
    });
  };

  const switchToTab = (id) => {
    if (id === activeTabId) return;
    snapshotActiveTab();
    const target = tabs.find((t) => t.id === id);
    if (!target) return;
    activeTabId = id;
    if (target.json) {
      engine.loadProjectJSON(target.json);
      syncUiFromEngine();
      engine.fitToViewport();
      updateHud();
    }
    renderTabs();
  };

  const createNewTabAndSwitch = (initialTitle = "NEW FOLIO") => {
    snapshotActiveTab();
    const newId = `tab_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    tabs.push({ id: newId, title: initialTitle, mode: "world", json: null });
    activeTabId = newId;
    renderTabs();
    return newId;
  };

  const closeTab = (id) => {
    if (tabs.length <= 1) return;
    const idx = tabs.findIndex((t) => t.id === id);
    if (idx < 0) return;
    const wasActive = id === activeTabId;
    tabs.splice(idx, 1);
    if (wasActive) {
      const nextTab = tabs[Math.max(0, idx - 1)];
      activeTabId = nextTab.id;
      if (nextTab.json) {
        engine.loadProjectJSON(nextTab.json);
        syncUiFromEngine();
        engine.fitToViewport();
        updateHud();
      }
    }
    renderTabs();
  };

  if (addTabBtn) {
    addTabBtn.onclick = () => {
      createNewTabAndSwitch("UNCHARTED REALM");
      engine.createBlankSlate({ mode: "sea", title: "UNCHARTED REALM", subtitle: "Blank Cartographer's Folio" });
      syncUiFromEngine();
      engine.fitToViewport();
      updateHud();
      renderTabs();
      showHudToast("Opened a fresh map tab — your previous map is safely preserved.");
    };
  }

  const hasMeaningfulWork = () =>
    (engine.stamps && engine.stamps.length > 0) ||
    (engine.splines && engine.splines.length > 0) ||
    (engine.labels && engine.labels.length > 1) ||
    engine.studioMode === "dungeon" ||
    engine.studioMode === "interior";

  const closeGuardModal = () => {
    guardModal.classList.add("hidden");
    pendingAction = null;
    if (el("chkGuardInstant")) el("chkGuardInstant").checked = false;
  };

  const applyInstantCheckboxIfChecked = () => {
    if (el("chkGuardInstant")?.checked) setGuardMode("instant");
  };

  window.__guardMapSwitch = (targetLabel, actionFn) => {
    if (guardMode === "instant" || !hasMeaningfulWork()) {
      actionFn();
      snapshotActiveTab();
      renderTabs();
      return;
    }
    pendingAction = actionFn;
    if (el("guardModalDesc")) {
      el("guardModalDesc").textContent = `You are about to build ${targetLabel}. Your current map "${engine.mapTitle || "Untitled Folio"}" has unsaved work.`;
    }
    guardModal.classList.remove("hidden");
  };

  window.__syncActiveFolioTab = () => {
    const cur = tabs.find((t) => t.id === activeTabId);
    if (cur) {
      cur.title = engine.mapTitle || "UNTITLED FOLIO";
      cur.mode = engine.studioMode || "world";
      renderTabs();
    }
  };

  if (el("btnGuardNewTab")) {
    el("btnGuardNewTab").onclick = () => {
      const fn = pendingAction;
      applyInstantCheckboxIfChecked();
      closeGuardModal();
      createNewTabAndSwitch("NEW FOLIO");
      if (fn) fn();
      snapshotActiveTab();
      renderTabs();
    };
  }
  if (el("btnGuardSaveReplace")) {
    el("btnGuardSaveReplace").onclick = () => {
      const fn = pendingAction;
      applyInstantCheckboxIfChecked();
      closeGuardModal();
      el("btnSaveJson")?.click();
      if (fn) fn();
      snapshotActiveTab();
      renderTabs();
    };
  }
  if (el("btnGuardReplace")) {
    el("btnGuardReplace").onclick = () => {
      const fn = pendingAction;
      applyInstantCheckboxIfChecked();
      closeGuardModal();
      if (fn) fn();
      snapshotActiveTab();
      renderTabs();
    };
  }
  if (el("btnGuardCancel")) el("btnGuardCancel").onclick = closeGuardModal;
  if (el("btnGuardCloseX")) el("btnGuardCloseX").onclick = closeGuardModal;
  guardModal.addEventListener("click", (e) => { if (e.target === guardModal) closeGuardModal(); });

  syncGuardPills();
  renderTabs();
})();

// v3.12.1: Draggable Category Ribbon Vertical Resizer + Left Panel Horizontal Width Resizer
(function initLeftStudioResizers() {
  // 1. Vertical split handle between Visual Category Ribbon & Object Vault Grid
  const vHandle = el("cokCatResizer");
  const ribbon = el("visualCatRibbon");
  if (vHandle && ribbon) {
    let dragging = false, startY = 0, startH = 168;
    try {
      const savedH = parseInt(localStorage.getItem("aethelgard_cat_ribbon_h") || "", 10);
      if (savedH >= 68 && savedH <= 360) ribbon.style.height = `${savedH}px`;
    } catch { /* ignore */ }
    vHandle.addEventListener("pointerdown", (e) => {
      dragging = true;
      startY = e.clientY;
      startH = ribbon.getBoundingClientRect().height;
      vHandle.classList.add("dragging");
      vHandle.setPointerCapture?.(e.pointerId);
      e.preventDefault();
    });
    vHandle.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const nh = Math.max(68, Math.min(360, Math.round(startH + (e.clientY - startY))));
      ribbon.style.height = `${nh}px`;
    });
    const endV = () => {
      if (!dragging) return;
      dragging = false;
      vHandle.classList.remove("dragging");
      try { localStorage.setItem("aethelgard_cat_ribbon_h", String(Math.round(ribbon.getBoundingClientRect().height))); } catch { /* ignore */ }
    };
    vHandle.addEventListener("pointerup", endV);
    vHandle.addEventListener("pointercancel", endV);
    vHandle.addEventListener("dblclick", () => {
      const cur = ribbon.getBoundingClientRect().height;
      const next = cur > 240 ? 132 : 310;
      ribbon.style.height = `${next}px`;
      try { localStorage.setItem("aethelgard_cat_ribbon_h", String(next)); } catch { /* ignore */ }
    });
  }

  // 2. Horizontal width handle on the right edge of .panel-left (drag from 280px to 540px!)
  const hHandle = el("leftPanelResizer");
  const ws = document.querySelector(".workspace");
  const panelL = el("panelLeft");
  if (hHandle && ws && panelL) {
    let dragging = false, startX = 0, startW = 326;
    const applyLeftW = (w) => {
      const clamped = Math.max(270, Math.min(540, Math.round(w)));
      ws.style.setProperty("--left-w", `${clamped}px`);
      const cols = clamped >= 440 ? 4 : 3;
      const grid = el("stampGrid");
      if (grid) grid.style.setProperty("grid-template-columns", `repeat(${cols}, minmax(0, 1fr))`, "important");
      if (ribbon) ribbon.style.gridTemplateColumns = `repeat(${clamped >= 410 ? 5 : 4}, minmax(0, 1fr))`;
    };
    hHandle.addEventListener("pointerdown", (e) => {
      dragging = true;
      startX = e.clientX;
      startW = panelL.getBoundingClientRect().width;
      hHandle.classList.add("dragging");
      hHandle.setPointerCapture?.(e.pointerId);
      e.preventDefault();
    });
    hHandle.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      applyLeftW(startW + (e.clientX - startX));
    });
    const endH = () => {
      if (!dragging) return;
      dragging = false;
      hHandle.classList.remove("dragging");
    };
    hHandle.addEventListener("pointerup", endH);
    hHandle.addEventListener("pointercancel", endH);
  }

  // v3.14.0: Wire Visual Painted Texture Cards for Wall & Architectural Path Style
  const wallCards = document.querySelectorAll("#wallPathVisualCards .cok-tex-card");
  const wallSel = el("wallPathTypeSelect");
  if (wallCards.length && wallSel) {
    wallCards.forEach((card) => {
      card.onclick = () => {
        const val = card.dataset.wallType;
        if (!val) return;
        wallSel.value = val;
        wallSel.dispatchEvent(new Event("change", { bubbles: true }));
        wallCards.forEach((c) => {
          const isAct = c === card;
          c.classList.toggle("active", isAct);
          c.setAttribute("aria-checked", String(isAct));
        });
      };
    });
  }
})();

engine.createBlankSlate({
  mode: "sea",
  title: "UNCHARTED REALM",
  subtitle: "Blank Cartographer's Folio",
});
syncUiFromEngine();
engine.fitToViewport();
try {
  performance.mark("aethelgard:wizard_shown");
  requestAnimationFrame(() => { try { performance.mark("aethelgard:first_paint"); } catch {} });
} catch {}

// P0-7 & P0-9: Quiet, non-blocking parallel AI probe (NEVER shows "AI RUNNING / PROCESS 1 OF 2" on launch!)
(async () => {
  if (el("aiStatusPill")) el("aiStatusPill").textContent = "AI connecting…";
  updateAiMonitor({ status: "IDLE", step: 0, totalSteps: 0, stage: "AI connecting… (Local engine ready)", model: "Local engine" });
  const res = await aiClient.autoConnectBest();
  if (res.ok) {
    el("lmBaseUrl").value = res.endpoint;
    if (el("lmEndpointPreset")) el("lmEndpointPreset").value = res.endpoint;
    if (el("wizLmEndpoint")) el("wizLmEndpoint").value = res.endpoint;
    if (el("wizLmPreset")) el("wizLmPreset").value = res.endpoint;
  }
  populateLmModelsUI(res.ok, res.models, res.model);
  renderTxLog();
  try {
    performance.mark("aethelgard:probe_done");
    const mWiz = performance.measure("startup:wizard", "aethelgard:module_start", "aethelgard:wizard_shown");
    const mProbe = performance.measure("startup:probe", "aethelgard:module_start", "aethelgard:probe_done");
    console.info(`[Aethelgard Startup] wizard=${Math.round(mWiz.duration)}ms · probe=${Math.round(mProbe.duration)}ms`);
  } catch {}
})();
