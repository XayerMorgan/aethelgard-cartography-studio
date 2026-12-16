/* ============================================================================
   Aethelgard Cartography Studio — High-Craft Hand-Inked & Painted Stamp Library
   Original Stylistic Models: Sovereign Atlas, Chronicler's Vellum & Draftsman Ink
   ============================================================================ */

import { SeededRNG } from "./noise.js";
import { DUNGEON_100_ASSETS } from "./dungeon_assets.js";
import { MEGA_EXPANSION_ASSETS } from "./mega_expansion_assets.js";

export const STAMP_CATEGORIES = [
  { id: "mountains",   name: "Mountains & Peaks",     icon: "⛰" },
  { id: "hills",       name: "Hills & Deserts",       icon: "〰" },
  { id: "forests",     name: "Forests & Flora",       icon: "🌲" },
  { id: "settlements", name: "Cities & Castles",      icon: "🏰" },
  { id: "ruins",       name: "Ruins & Megaliths",     icon: "🏛" },
  { id: "nautical",    name: "Nautical & Sea",        icon: "⛵" },
  { id: "topdown",     name: "Top-Down City",         icon: "🏘" },
  { id: "rural",       name: "Rural & Farms",         icon: "🌾" },
  { id: "military",    name: "Military & Siege",      icon: "⛺" },
  { id: "magic",       name: "Magic & Shrines",       icon: "✨" },
  { id: "arctic",      name: "Arctic & Volcanic",     icon: "❄" },
  { id: "dungeon",     name: "Dungeon & Interior",    icon: "⚔" },
  { id: "tavern",      name: "Tavern & Shops",        icon: "🍺" },
  { id: "caverns",     name: "Caverns & Underdark",   icon: "🕳" },
  { id: "ornaments",   name: "Ornaments & Heraldry",  icon: "🧭" },
  { id: "factions",    name: "Monsters & Factions",   icon: "🐉" },
  { id: "lighting",    name: "Lights & Fires",        icon: "🔥" },
  { id: "dm_markers",  name: "DM Markers (DM-Only)",  icon: "🛡" },
];

export const PAINTED_SPRITE_ASSETS = {
  // Mountains & Peaks
  nb_mountain_alpine:      { label: "Alpine Peaks Cluster",   src: "./assets/sprites/nb_mountain_alpine.png",      w: 168, h: 96,  tags: "painted mountain alpine snow peak lego" },
  nb_mountain_glacier:     { label: "Glacier Spire Ridge",    src: "./assets/sprites/nb_mountain_glacier.png",     w: 152, h: 136, tags: "painted mountain glacier frost ice snow peak lego" },
  nb_mountain_crag:        { label: "Jagged Iron Crag",       src: "./assets/sprites/nb_mountain_crag.png",        w: 148, h: 118, tags: "painted mountain iron crag basalt fang lego" },
  nb_mountain_misty:       { label: "Misty Spine Range",      src: "./assets/sprites/nb_mountain_misty.png",       w: 180, h: 72,  tags: "painted mountain range misty spine lego" },
  nb_mountain_volcano:     { label: "Ashen Volcano",          src: "./assets/sprites/nb_mountain_volcano.png",     w: 146, h: 136, tags: "painted mountain volcano lava caldera fire lego" },
  nb_mountain_mesa:        { label: "Red Canyon Mesa",        src: "./assets/sprites/nb_mountain_mesa.png",        w: 160, h: 94,  tags: "painted mountain mesa canyon butte desert lego" },
  // Hills & Badlands
  nb_hills_rolling:        { label: "Rolling Green Downs",    src: "./assets/sprites/nb_hills_rolling.png",        w: 156, h: 78,  tags: "painted hills knoll downs highland meadow lego" },
  nb_hills_barrows:        { label: "Ancient Barrow Mounds",  src: "./assets/sprites/nb_hills_barrows.png",        w: 152, h: 88,  tags: "painted hills barrow tomb mound ruin lego" },
  nb_hills_dunes:          { label: "Golden Desert Dunes",    src: "./assets/sprites/nb_hills_dunes.png",          w: 156, h: 92,  tags: "painted hills desert sand dune erg lego" },
  // Forests & Flora
  nb_forest_pine:          { label: "Lush Emerald Forest",    src: "./assets/sprites/nb_forest_pine.png",          w: 132, h: 112, tags: "painted forest trees oak emerald canopy lego" },
  nb_forest_taiga:         { label: "Nordic Taiga Pines",     src: "./assets/sprites/nb_forest_taiga.png",         w: 126, h: 122, tags: "painted forest pine taiga snow spruce lego" },
  nb_forest_autumn:        { label: "Autumn Golden Weald",    src: "./assets/sprites/nb_forest_autumn.png",        w: 134, h: 114, tags: "painted forest autumn golden oak maple lego" },
  nb_forest_swamp:         { label: "Swamp Cypress & Mire",   src: "./assets/sprites/nb_forest_swamp.png",         w: 134, h: 118, tags: "painted forest swamp cypress deadwood marsh lego" },
  nb_forest_oasis:         { label: "Desert Oasis Palms",     src: "./assets/sprites/nb_forest_oasis.png",         w: 146, h: 106, tags: "painted forest palm oasis desert pool lego" },
  // Cities, Castles & Settlements
  nb_citadel_capital:      { label: "Grand Walled Citadel",   src: "./assets/sprites/nb_citadel_capital.png",      w: 142, h: 128, tags: "painted city capital castle citadel lego" },
  nb_settlement_fortress:  { label: "Stone Border Fortress",  src: "./assets/sprites/nb_settlement_fortress.png",  w: 138, h: 114, tags: "painted city fortress keep castle border lego" },
  nb_settlement_town:      { label: "Medieval Market Town",   src: "./assets/sprites/nb_settlement_town.png",      w: 136, h: 114, tags: "painted city town village market houses lego" },
  nb_settlement_lighthouse:{ label: "Coastal Lighthouse",     src: "./assets/sprites/nb_settlement_lighthouse.png",w: 84,  h: 138, tags: "painted city lighthouse watchtower beacon tower lego" },
  nb_settlement_bridge:    { label: "Arched Stone Bridge",    src: "./assets/sprites/nb_settlement_bridge.png",    w: 144, h: 104, tags: "painted city bridge river stone crossing lego" },
  // Ruins & Landmarks
  nb_ruin_keep:            { label: "Shattered Ruined Keep",  src: "./assets/sprites/nb_ruin_keep.png",            w: 136, h: 118, tags: "painted ruin keep castle tower broken lego" },
  nb_ruin_henge:           { label: "Druid Standing Stones",  src: "./assets/sprites/nb_ruin_henge.png",           w: 146, h: 102, tags: "painted ruin stonecircle henge druid stones lego" },
  nb_ruin_obelisk:         { label: "Runic Waystone Obelisk", src: "./assets/sprites/nb_ruin_obelisk.png",         w: 88,  h: 138, tags: "painted ruin obelisk monolith waystone lego" },
  nb_ruin_temple:          { label: "Sunken Marble Temple",   src: "./assets/sprites/nb_ruin_temple.png",          w: 138, h: 114, tags: "painted ruin temple classical aqueduct columns lego" },
  // Nautical & Sea Monsters
  nb_nautical_galleon:     { label: "Royal 3-Mast Galleon",   src: "./assets/sprites/nb_nautical_galleon.png",     w: 132, h: 122, tags: "painted ship galleon nautical sea vessel lego" },
  nb_longship:             { label: "Nordic Dragon Longship", src: "./assets/sprites/nb_longship.png",             w: 126, h: 116, tags: "painted ship longship nautical nordic sea lego" },
  nb_nautical_caravel:     { label: "Merchant Caravel",       src: "./assets/sprites/nb_nautical_caravel.png",     w: 122, h: 122, tags: "painted ship caravel merchant nautical sea lego" },
  nb_nautical_serpent:     { label: "Abyssal Sea Serpent",    src: "./assets/sprites/nb_nautical_serpent.png",     w: 140, h: 114, tags: "painted monster serpent leviathan nautical sea lego" },
  nb_nautical_maelstrom:   { label: "Maelstrom Whirlpool",    src: "./assets/sprites/nb_nautical_maelstrom.png",   w: 148, h: 116, tags: "painted maelstrom whirlpool vortex nautical sea lego" },
  // Top-Down City Builder
  nb_city_keep:            { label: "Fortified Stone Keep",   src: "./assets/sprites/nb_city_keep.png",            w: 158, h: 162, tags: "painted topdown city castle keep citadel lego" },
  nb_city_block:           { label: "Medieval Town Block",    src: "./assets/sprites/nb_city_block.png",           w: 138, h: 124, tags: "painted topdown city house town block lego" },
  nb_topdown_cottage:      { label: "Thatched Longhouse",     src: "./assets/sprites/nb_topdown_cottage.png",      w: 134, h: 116, tags: "painted topdown cottage hut longhouse thatch lego" },
  nb_topdown_manor:        { label: "Noble Manor House",      src: "./assets/sprites/nb_topdown_manor.png",        w: 142, h: 128, tags: "painted topdown manor estate house courtyard lego" },
  nb_topdown_tower:        { label: "Round Bastion Tower",    src: "./assets/sprites/nb_topdown_tower.png",        w: 124, h: 124, tags: "painted topdown tower bastion wall fortress lego" },
  nb_topdown_pavilion:     { label: "War Camp Pavilion",      src: "./assets/sprites/nb_topdown_pavilion.png",     w: 126, h: 126, tags: "painted topdown tent pavilion camp war lego" },
  // Dungeon & Interior Battlemaps
  nb_dungeon_altar:        { label: "Arcane Ritual Altar",    src: "./assets/sprites/nb_dungeon_altar.png",        w: 134, h: 134, tags: "painted dungeon altar dais magic ritual battlemap lego" },
  nb_dungeon_stairs:       { label: "Descending Stone Stairs",src: "./assets/sprites/nb_dungeon_stairs.png",       w: 96,  h: 136, tags: "painted dungeon stairs crypt steps battlemap lego" },
  nb_dungeon_pillar:       { label: "Carved Dungeon Pillar",  src: "./assets/sprites/nb_dungeon_pillar.png",       w: 108, h: 108, tags: "painted dungeon pillar column stone battlemap lego" },
  nb_dungeon_circle:       { label: "Arcane Summoning Circle",src: "./assets/sprites/nb_dungeon_circle.png",       w: 138, h: 138, tags: "painted dungeon circle runes summoning magic lego" },
  // Ornaments & Heraldry
  nb_compass_rose:         { label: "16-Point Baroque Rose",  src: "./assets/sprites/nb_compass_rose.png",         w: 140, h: 144, tags: "painted compass rose ornament nautical lego" },
  nb_ornament_compass8:    { label: "8-Point Navigator Star", src: "./assets/sprites/nb_ornament_compass8.png",    w: 130, h: 136, tags: "painted compass star ornament nautical lego" },
  nb_ornament_swords:      { label: "Crossed Battle Swords",  src: "./assets/sprites/nb_ornament_swords.png",      w: 118, h: 102, tags: "painted swords battle war ornament heraldry lego" },
  nb_ornament_shield:      { label: "Royal Heraldic Shield",  src: "./assets/sprites/nb_ornament_shield.png",      w: 106, h: 128, tags: "painted shield crest heraldry ornament royal lego" },
  // Factions & POIs
  nb_faction_dragon:       { label: "Dragon's Lair Peak",     src: "./assets/sprites/nb_faction_dragon.png",       w: 140, h: 132, tags: "painted dragon lair cave faction monster poi lego" },
  nb_faction_dwarven_gate: { label: "Dwarven Mountain Gate",  src: "./assets/sprites/nb_faction_dwarven_gate.png", w: 136, h: 136, tags: "painted dwarven gate mountain forge faction poi lego" },
  nb_faction_spire:        { label: "Elven Crystal Spire",    src: "./assets/sprites/nb_faction_spire.png",        w: 84,  h: 142, tags: "painted elven spire wizard tower crystal faction poi lego" },
  // 100 Brand-New Unique Nano-Banana Dungeon & Interior Props (Zero Duplicates!)
  ...DUNGEON_100_ASSETS,
  // 252 Brand-New Unique Nano-Banana Expansion Assets across all 16 Categories!
  ...MEGA_EXPANSION_ASSETS,
};

const paintedImgCache = new Map();
const paintedReadyListeners = [];
let _readyRafScheduled = false;
const _readyBatchKeys = new Set();

export function onPaintedSpritesReady(fn) {
  if (typeof fn === "function") paintedReadyListeners.push(fn);
}

export function getPaintedSpriteImage(key) {
  const def = PAINTED_SPRITE_ASSETS[key];
  if (!def) return null;
  let img = paintedImgCache.get(key);
  if (!img) {
    img = new Image();
    img.onload = () => {
      // P0-1: Coalesce sprite-ready notifications into a single animation-frame batch (eliminates 397-rebuild freeze!)
      _readyBatchKeys.add(key);
      if (_readyRafScheduled) return;
      _readyRafScheduled = true;
      const flush = () => {
        _readyRafScheduled = false;
        const keys = [..._readyBatchKeys];
        _readyBatchKeys.clear();
        for (const fn of paintedReadyListeners) {
          try { fn(keys); } catch {}
        }
      };
      if (typeof requestAnimationFrame === "function") requestAnimationFrame(flush);
      else setTimeout(flush, 16);
    };
    img.src = def.src;
    paintedImgCache.set(key, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

// Eagerly preload core atlas sprites; lazy-load the 350+ expansion sprites on demand so startup stays instant!
if (typeof Image !== "undefined") {
  Object.keys(PAINTED_SPRITE_ASSETS)
    .filter((k) => k.startsWith("nb_"))
    .forEach((k) => getPaintedSpriteImage(k));
}

// ============================================================================
// Hand-Inked Pen Drawing Primitives (Organic Nib Wobble + Cross-Hatching)
// ============================================================================

function inkLine(ctx, x1, y1, x2, y2, rng, wobble = 1.1) {
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const steps = Math.max(2, Math.min(18, Math.ceil(dist / 7)));
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const nx = x1 + (x2 - x1) * t + (rng.next() - 0.5) * wobble;
    const ny = y1 + (y2 - y1) * t + (rng.next() - 0.5) * wobble;
    ctx.lineTo(nx, ny);
  }
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function inkPath(ctx, pts, rng, close = false, wobble = 0.9) {
  if (pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const [x1, y1] = pts[i - 1];
    const [x2, y2] = pts[i];
    const mx = (x1 + x2) * 0.5 + (rng.next() - 0.5) * wobble;
    const my = (y1 + y2) * 0.5 + (rng.next() - 0.5) * wobble;
    ctx.quadraticCurveTo(mx, my, x2, y2);
  }
  if (close) ctx.closePath();
}

function drawHatchLines(ctx, x1, y1, x2, y2, x3, y3, rng, count = 6, inkColor = "rgba(42,30,20,0.45)") {
  ctx.save();
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = 0.85;
  for (let i = 1; i <= count; i++) {
    const t = i / (count + 1);
    const sx = x1 + (x2 - x1) * t;
    const sy = y1 + (y2 - y1) * t;
    const ex = x1 + (x3 - x1) * t;
    const ey = y1 + (y3 - y1) * t;
    inkLine(ctx, sx, sy, ex, ey, rng, 0.7);
  }
  ctx.restore();
}

function drawGroundShadow(ctx, cx, cy, rx, ry, alpha = 0.16) {
  ctx.save();
  const grad = ctx.createRadialGradient(cx + rx * 0.15, cy, rx * 0.1, cx + rx * 0.15, cy, rx);
  grad.addColorStop(0, `rgba(26,18,12,${alpha})`);
  grad.addColorStop(1, "rgba(26,18,12,0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(cx + rx * 0.15, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ============================================================================
// Archetype Renderers (High-Craft Ink + Watercolor Wash)
// ============================================================================

function renderMountain(ctx, w, h, p, theme, rng) {
  const cx = w * 0.5;
  const baseY = h * 0.78;
  const ink = theme.ink;
  const lightFill = p.snow ? "#F6F2E9" : (p.volcano ? "#5A4B45" : theme.mountainLit);
  const darkFill = p.volcano ? "#332824" : theme.mountainDark;

  drawGroundShadow(ctx, cx, baseY + 2, w * 0.42, h * 0.09, 0.18);

  const peaks = p.peaks || 1;
  const peakDefs = [];
  if (peaks === 1) {
    peakDefs.push({ x: cx, y: baseY, w: w * 0.76, h: h * (p.tall ? 0.68 : 0.56) });
  } else if (peaks === 2) {
    peakDefs.push({ x: cx - w * 0.16, y: baseY - 2, w: w * 0.54, h: h * 0.50 });
    peakDefs.push({ x: cx + w * 0.14, y: baseY + 2, w: w * 0.62, h: h * 0.62 });
  } else {
    peakDefs.push({ x: cx - w * 0.24, y: baseY - 4, w: w * 0.46, h: h * 0.44 });
    peakDefs.push({ x: cx + w * 0.23, y: baseY - 2, w: w * 0.46, h: h * 0.46 });
    peakDefs.push({ x: cx, y: baseY + 3, w: w * 0.58, h: h * 0.64 });
  }

  for (const pk of peakDefs) {
    const lx = pk.x - pk.w * 0.5;
    const rx = pk.x + pk.w * 0.5;
    const ty = pk.y - pk.h;
    const ridgeX = pk.x + (rng.next() - 0.5) * pk.w * 0.12;
    const midY = pk.y - pk.h * 0.48;

    // Mesa flat top?
    if (p.mesa) {
      const topW = pk.w * 0.46;
      const pts = [
        [lx, pk.y],
        [pk.x - topW * 0.65, ty + pk.h * 0.25],
        [pk.x - topW * 0.5, ty],
        [pk.x + topW * 0.5, ty],
        [pk.x + topW * 0.65, ty + pk.h * 0.25],
        [rx, pk.y],
      ];
      ctx.fillStyle = lightFill;
      inkPath(ctx, pts, rng, true, 1.2);
      ctx.fill();
      // Right shadow face
      ctx.fillStyle = darkFill;
      inkPath(ctx, [[pk.x + topW * 0.1, ty], [pk.x + topW * 0.5, ty], [pk.x + topW * 0.65, ty + pk.h * 0.25], [rx, pk.y], [pk.x + topW * 0.08, pk.y]], rng, true, 1.0);
      ctx.fill();
      // Horizontal strata lines
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.0;
      for (let s = 1; s <= 3; s++) {
        const sy = ty + (pk.h * s) / 4;
        inkLine(ctx, lx + pk.w * (0.25 - s * 0.05), sy, rx - pk.w * (0.25 - s * 0.05), sy, rng, 1.1);
      }
      ctx.lineWidth = 1.8;
      inkPath(ctx, pts, rng, false, 1.1);
      ctx.stroke();
      continue;
    }

    // Lit left slope
    const leftSlope = [
      [lx, pk.y],
      [lx + pk.w * 0.22, pk.y - pk.h * 0.36],
      [pk.x - pk.w * 0.08, pk.y - pk.h * 0.78],
      [pk.x, ty],
      [ridgeX, midY],
      [pk.x - pk.w * 0.04, pk.y + 2],
    ];
    ctx.fillStyle = lightFill;
    inkPath(ctx, leftSlope, rng, true, 1.4);
    ctx.fill();

    // Shadow right slope
    const rightSlope = [
      [pk.x, ty],
      [pk.x + pk.w * 0.15, pk.y - pk.h * 0.72],
      [rx - pk.w * 0.18, pk.y - pk.h * 0.32],
      [rx, pk.y],
      [pk.x - pk.w * 0.04, pk.y + 2],
      [ridgeX, midY],
    ];
    ctx.fillStyle = darkFill;
    inkPath(ctx, rightSlope, rng, true, 1.4);
    ctx.fill();

    // Snowcap highlight on sunlit + shadowed ridge
    if (p.snow) {
      ctx.fillStyle = "#FCFBF7";
      inkPath(ctx, [
        [pk.x, ty],
        [pk.x - pk.w * 0.17, ty + pk.h * 0.35],
        [pk.x - pk.w * 0.06, ty + pk.h * 0.28],
        [ridgeX, ty + pk.h * 0.38],
        [pk.x + pk.w * 0.13, ty + pk.h * 0.30],
      ], rng, true, 0.8);
      ctx.fill();
    }

    // Classic ink cross-hatching on shadow slope
    drawHatchLines(ctx, pk.x, ty + 6, ridgeX, pk.y - 2, rx - 4, pk.y - 2, rng, p.denseHatch ? 9 : 6, theme.inkMuted);

    // Subtle secondary ridge lines on sunlit side
    ctx.strokeStyle = theme.inkMuted;
    ctx.lineWidth = 0.85;
    inkLine(ctx, pk.x, ty, lx + pk.w * 0.28, pk.y - 3, rng, 1.4);

    // Main outer nib contour + spine ridge
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.9;
    inkPath(ctx, [
      [lx, pk.y],
      [lx + pk.w * 0.22, pk.y - pk.h * 0.36],
      [pk.x - pk.w * 0.08, pk.y - pk.h * 0.78],
      [pk.x, ty],
      [pk.x + pk.w * 0.15, pk.y - pk.h * 0.72],
      [rx - pk.w * 0.18, pk.y - pk.h * 0.32],
      [rx, pk.y],
    ], rng, false, 1.2);
    ctx.stroke();

    ctx.lineWidth = 1.5;
    inkPath(ctx, [[pk.x, ty], [ridgeX, midY], [pk.x - pk.w * 0.04, pk.y]], rng, false, 1.3);
    ctx.stroke();

    // Volcano caldera + smoke plume
    if (p.volcano) {
      ctx.fillStyle = "#D9532F";
      ctx.beginPath();
      ctx.ellipse(pk.x, ty + 3, pk.w * 0.08, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(80,70,65,0.55)";
      ctx.lineWidth = 1.6;
      for (let sm = 0; sm < 3; sm++) {
        ctx.beginPath();
        ctx.arc(pk.x + 6 + sm * 9, ty - 7 - sm * 6, 4 + sm * 2.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }
}

function renderHill(ctx, w, h, p, theme, rng) {
  const cx = w * 0.5;
  const baseY = h * 0.74;
  const count = p.count || 2;
  drawGroundShadow(ctx, cx, baseY + 3, w * 0.42, h * 0.08, 0.13);

  const mounds = [];
  if (count === 1) mounds.push({ x: cx, y: baseY, rx: w * 0.36, ry: h * (p.dune ? 0.22 : 0.30) });
  else if (count === 2) {
    mounds.push({ x: cx - w * 0.15, y: baseY - 3, rx: w * 0.26, ry: h * 0.24 });
    mounds.push({ x: cx + w * 0.13, y: baseY + 2, rx: w * 0.30, ry: h * 0.28 });
  } else {
    mounds.push({ x: cx - w * 0.22, y: baseY - 4, rx: w * 0.22, ry: h * 0.20 });
    mounds.push({ x: cx + w * 0.21, y: baseY - 3, rx: w * 0.22, ry: h * 0.21 });
    mounds.push({ x: cx, y: baseY + 4, rx: w * 0.29, ry: h * 0.27 });
  }

  for (const m of mounds) {
    // Fill mound with subtle land wash
    ctx.fillStyle = p.dune ? "#DFC79A" : theme.hillFill;
    ctx.beginPath();
    ctx.moveTo(m.x - m.rx, m.y);
    ctx.quadraticCurveTo(m.x - m.rx * 0.2, m.y - m.ry * 1.45, m.x + m.rx, m.y);
    ctx.closePath();
    ctx.fill();

    // Right-side hachure shading
    ctx.strokeStyle = theme.inkMuted;
    ctx.lineWidth = 0.9;
    const hachures = p.barrows ? 7 : 5;
    for (let i = 0; i < hachures; i++) {
      const t = 0.25 + (i / hachures) * 0.65;
      const hx = m.x + m.rx * (t * 0.9 - 0.05);
      const hy = m.y - m.ry * Math.sin((1 - t * 0.5) * Math.PI * 0.55) * 0.95;
      inkLine(ctx, hx, hy + 2, hx + 6, m.y - 1, rng, 0.7);
    }

    // Main curved ink arch
    ctx.strokeStyle = theme.ink;
    ctx.lineWidth = 1.65;
    ctx.beginPath();
    ctx.moveTo(m.x - m.rx, m.y);
    ctx.quadraticCurveTo(m.x - m.rx * 0.12, m.y - m.ry * 1.48, m.x + m.rx, m.y);
    ctx.stroke();

    // Standing stone on barrow?
    if (p.barrows) {
      ctx.fillStyle = theme.mountainDark;
      ctx.strokeStyle = theme.ink;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.rect(m.x - 3, m.y - m.ry * 0.95 - 10, 6, 12);
      ctx.fill();
      ctx.stroke();
    }
  }
}

function renderTree(ctx, w, h, p, theme, rng) {
  const cx = w * 0.5;
  const baseY = h * 0.80;
  const count = p.cluster || 1;
  drawGroundShadow(ctx, cx, baseY + 2, w * (count > 1 ? 0.38 : 0.24), h * 0.09, 0.18);

  const offsets = count === 1
    ? [[0, 0, 1.0]]
    : count === 3
      ? [[-w * 0.20, -4, 0.82], [w * 0.20, -3, 0.85], [0, 3, 1.0]]
      : [[-w * 0.26, -7, 0.74], [w * 0.24, -6, 0.76], [-w * 0.12, 1, 0.88], [w * 0.14, 2, 0.90], [0, 5, 0.96]];

  const canopy = p.autumn ? "#B6622B" : p.dead ? "#6F6254" : p.swamp ? "#4E6342" : p.palm ? "#5B8346" : theme.forestFill;
  const canopyDark = p.autumn ? "#7E3B16" : p.dead ? "#4A3F35" : theme.forestDark;

  for (const [ox, oy, sc] of offsets) {
    const tx = cx + ox;
    const ty = baseY + oy;
    const th = h * 0.54 * sc;
    const tw = w * 0.28 * sc;

    // Trunk
    ctx.strokeStyle = theme.ink;
    ctx.lineWidth = Math.max(1.4, 2.2 * sc);
    inkLine(ctx, tx, ty, tx + (rng.next() - 0.5) * 2, ty - th * 0.34, rng, 0.6);

    if (p.style === "pine") {
      // Multi-tiered alpine conifer
      const tiers = 4;
      for (let t = 0; t < tiers; t++) {
        const frac = t / tiers;
        const yBot = ty - th * (0.20 + frac * 0.62);
        const yTop = yBot - th * 0.34;
        const bw = tw * (1.05 - frac * 0.55);
        ctx.fillStyle = t % 2 === 0 ? canopy : canopyDark;
        inkPath(ctx, [[tx, yTop], [tx + bw, yBot], [tx, yBot + 2], [tx - bw, yBot]], rng, true, 0.8);
        ctx.fill();
        ctx.strokeStyle = theme.ink;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }
    } else if (p.style === "palm") {
      // Curved trunk + 5 fronds
      const topX = tx + 4 * sc;
      const topY = ty - th * 0.75;
      ctx.lineWidth = 2.2 * sc;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx - 6 * sc, ty - th * 0.4, topX, topY);
      ctx.stroke();
      ctx.fillStyle = canopy;
      for (let f = 0; f < 6; f++) {
        const ang = (f / 6) * Math.PI * 2 + 0.3;
        const fx = topX + Math.cos(ang) * tw * 1.1;
        const fy = topY + Math.sin(ang) * tw * 0.65 + 4;
        ctx.beginPath();
        ctx.moveTo(topX, topY);
        ctx.quadraticCurveTo((topX + fx) * 0.5, Math.min(topY, fy) - 6, fx, fy);
        ctx.strokeStyle = theme.ink;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    } else if (p.style === "dead") {
      // Gnarled deadwood branches
      ctx.strokeStyle = theme.ink;
      ctx.lineWidth = 1.6 * sc;
      const topY = ty - th * 0.55;
      inkLine(ctx, tx, ty - th * 0.25, tx - tw * 0.8, topY - th * 0.25, rng, 1.4);
      inkLine(ctx, tx, ty - th * 0.32, tx + tw * 0.75, topY - th * 0.20, rng, 1.4);
      inkLine(ctx, tx, ty - th * 0.45, tx - tw * 0.2, topY - th * 0.38, rng, 1.1);
    } else {
      // Deciduous / Oak / Deepwood puffy cloud canopy with shadow crescent
      const cy = ty - th * 0.60;
      const r = tw * 0.85;
      ctx.fillStyle = canopy;
      ctx.beginPath();
      ctx.arc(tx - r * 0.45, cy + r * 0.15, r * 0.62, 0, Math.PI * 2);
      ctx.arc(tx + r * 0.45, cy + r * 0.15, r * 0.60, 0, Math.PI * 2);
      ctx.arc(tx, cy - r * 0.22, r * 0.72, 0, Math.PI * 2);
      ctx.fill();

      // Shadow crescent on lower right
      ctx.fillStyle = canopyDark;
      ctx.beginPath();
      ctx.arc(tx + r * 0.32, cy + r * 0.22, r * 0.52, -0.3, Math.PI * 0.9);
      ctx.fill();

      // Stipple ink foliage outline
      ctx.strokeStyle = theme.ink;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.arc(tx - r * 0.45, cy + r * 0.15, r * 0.62, Math.PI * 0.5, Math.PI * 1.6);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(tx, cy - r * 0.22, r * 0.72, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(tx + r * 0.45, cy + r * 0.15, r * 0.60, -Math.PI * 0.45, Math.PI * 0.65);
      ctx.stroke();
    }
  }
}

function renderSettlement(ctx, w, h, p, theme, rng) {
  const cx = w * 0.5;
  const baseY = h * 0.78;
  const ink = theme.ink;
  const wallFill = "#E6DCC8";
  const wallShade = "#B7AA92";
  const roof = p.roofColor || theme.roofColor;

  drawGroundShadow(ctx, cx, baseY + 3, w * 0.40, h * 0.10, 0.22);

  if (p.kind === "capital" || p.kind === "castle" || p.kind === "citadel") {
    // Curtain wall
    const cw = w * (p.kind === "capital" ? 0.66 : 0.54);
    const ch = h * 0.24;
    ctx.fillStyle = wallFill;
    ctx.fillRect(cx - cw * 0.5, baseY - ch, cw, ch);
    ctx.fillStyle = wallShade;
    ctx.fillRect(cx + cw * 0.15, baseY - ch, cw * 0.35, ch);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - cw * 0.5, baseY - ch, cw, ch);

    // Battlements
    for (let x = cx - cw * 0.5; x < cx + cw * 0.48; x += 7) {
      ctx.fillStyle = wallFill;
      ctx.fillRect(x, baseY - ch - 4, 4, 4);
      ctx.strokeRect(x, baseY - ch - 4, 4, 4);
    }

    // Towers (2, 3, or 5)
    const towers = p.kind === "capital"
      ? [[-cw * 0.46, h * 0.42, 11], [-cw * 0.20, h * 0.54, 12], [0, h * 0.66, 15], [cw * 0.22, h * 0.50, 12], [cw * 0.46, h * 0.42, 11]]
      : [[-cw * 0.44, h * 0.44, 12], [0, h * 0.58, 15], [cw * 0.44, h * 0.44, 12]];

    for (const [tx, th, tw] of towers) {
      const x = cx + tx - tw * 0.5;
      const y = baseY - th;
      ctx.fillStyle = wallFill;
      ctx.fillRect(x, y, tw, th);
      ctx.fillStyle = wallShade;
      ctx.fillRect(x + tw * 0.55, y, tw * 0.45, th);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(x, y, tw, th);

      // Spire roof
      ctx.fillStyle = roof;
      ctx.beginPath();
      ctx.moveTo(x - 2, y);
      ctx.lineTo(x + tw * 0.5, y - tw * 1.15);
      ctx.lineTo(x + tw + 2, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pennant flag on center spire
      if (tx === 0) {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.2;
        inkLine(ctx, x + tw * 0.5, y - tw * 1.15, x + tw * 0.5, y - tw * 1.15 - 10, rng, 0.3);
        ctx.fillStyle = roof;
        ctx.beginPath();
        ctx.moveTo(x + tw * 0.5, y - tw * 1.15 - 10);
        ctx.lineTo(x + tw * 0.5 + 10, y - tw * 1.15 - 7);
        ctx.lineTo(x + tw * 0.5, y - tw * 1.15 - 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    // Arched gatehouse
    ctx.fillStyle = "#2A1E14";
    ctx.beginPath();
    ctx.arc(cx, baseY - 6, 6, Math.PI, 0);
    ctx.lineTo(cx + 6, baseY);
    ctx.lineTo(cx - 6, baseY);
    ctx.closePath();
    ctx.fill();
  } else if (p.kind === "tower" || p.kind === "lighthouse") {
    const tw = 16;
    const th = h * 0.58;
    ctx.fillStyle = wallFill;
    ctx.fillRect(cx - tw * 0.5, baseY - th, tw, th);
    ctx.fillStyle = wallShade;
    ctx.fillRect(cx + 1, baseY - th, tw * 0.5 - 1, th);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - tw * 0.5, baseY - th, tw, th);
    if (p.kind === "lighthouse") {
      ctx.fillStyle = "#F5C451";
      ctx.beginPath();
      ctx.arc(cx, baseY - th - 5, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = roof;
      ctx.beginPath();
      ctx.moveTo(cx - tw * 0.65, baseY - th);
      ctx.lineTo(cx, baseY - th - 16);
      ctx.lineTo(cx + tw * 0.65, baseY - th);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (p.kind === "windmill") {
    ctx.fillStyle = wallFill;
    ctx.beginPath();
    ctx.moveTo(cx - 10, baseY);
    ctx.lineTo(cx - 6, baseY - 34);
    ctx.lineTo(cx + 6, baseY - 34);
    ctx.lineTo(cx + 10, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Sails
    const sy = baseY - 28;
    for (let a = 0; a < 4; a++) {
      const ang = a * (Math.PI / 2) + 0.4;
      inkLine(ctx, cx, sy, cx + Math.cos(ang) * 22, sy + Math.sin(ang) * 22, rng, 0.5);
    }
  } else if (p.kind === "bridge") {
    ctx.fillStyle = wallFill;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - 32, baseY);
    ctx.lineTo(cx - 32, baseY - 16);
    ctx.quadraticCurveTo(cx, baseY - 24, cx + 32, baseY - 16);
    ctx.lineTo(cx + 32, baseY);
    ctx.lineTo(cx + 18, baseY);
    ctx.arc(cx, baseY, 18, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Town / Village cluster of timber-framed houses
    const houses = p.kind === "town"
      ? [[-20, 0, 18, 16], [18, 1, 18, 15], [0, -8, 22, 20], [-8, 5, 16, 14]]
      : [[-12, 2, 16, 13], [11, 0, 18, 15], [0, 5, 15, 12]];
    for (const [hx, hy, hw, hh] of houses) {
      const x = cx + hx - hw * 0.5;
      const y = baseY + hy - hh;
      ctx.fillStyle = wallFill;
      ctx.fillRect(x, y, hw, hh);
      ctx.fillStyle = wallShade;
      ctx.fillRect(x + hw * 0.55, y, hw * 0.45, hh);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.3;
      ctx.strokeRect(x, y, hw, hh);
      ctx.fillStyle = roof;
      ctx.beginPath();
      ctx.moveTo(x - 3, y);
      ctx.lineTo(x + hw * 0.5, y - hh * 0.72);
      ctx.lineTo(x + hw + 3, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }
}

function renderRuin(ctx, w, h, p, theme, rng) {
  const cx = w * 0.5;
  const baseY = h * 0.78;
  drawGroundShadow(ctx, cx, baseY + 2, w * 0.34, h * 0.08, 0.16);
  ctx.strokeStyle = theme.ink;
  ctx.lineWidth = 1.5;

  if (p.kind === "stonecircle") {
    for (let i = 0; i < 7; i++) {
      const ang = (i / 7) * Math.PI * 2;
      const sx = cx + Math.cos(ang) * 24;
      const sy = baseY - 12 + Math.sin(ang) * 10;
      const sh = 12 + (i % 3) * 4;
      ctx.fillStyle = i % 2 === 0 ? "#D6CEBC" : "#A69D8B";
      ctx.fillRect(sx - 3, sy - sh, 6, sh);
      ctx.strokeRect(sx - 3, sy - sh, 6, sh);
    }
  } else if (p.kind === "obelisk") {
    ctx.fillStyle = "#C8C0AE";
    ctx.beginPath();
    ctx.moveTo(cx - 7, baseY);
    ctx.lineTo(cx - 4, baseY - 46);
    ctx.lineTo(cx, baseY - 54);
    ctx.lineTo(cx + 4, baseY - 46);
    ctx.lineTo(cx + 7, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    inkLine(ctx, cx, baseY - 54, cx, baseY, rng, 0.5);
  } else {
    // Broken tower / ruined arches
    ctx.fillStyle = "#D4CBB8";
    ctx.beginPath();
    ctx.moveTo(cx - 18, baseY);
    ctx.lineTo(cx - 18, baseY - 36);
    ctx.lineTo(cx - 9, baseY - 28);
    ctx.lineTo(cx - 2, baseY - 40);
    ctx.lineTo(cx + 6, baseY - 24);
    ctx.lineTo(cx + 18, baseY - 20);
    ctx.lineTo(cx + 18, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Cracks & fallen stones
    inkLine(ctx, cx - 6, baseY - 28, cx - 2, baseY - 12, rng, 1.3);
    ctx.beginPath();
    ctx.arc(cx + 24, baseY - 3, 4, 0, Math.PI * 2);
    ctx.arc(cx - 24, baseY - 2, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function renderNautical(ctx, w, h, p, theme, rng) {
  const cx = w * 0.5;
  const cy = h * 0.62;
  ctx.strokeStyle = theme.ink;
  ctx.lineWidth = 1.5;

  if (p.kind === "longship") {
    // Low sweeping Nordic dragon-prow longship hull
    ctx.fillStyle = "#7D5636";
    ctx.beginPath();
    ctx.moveTo(cx - 32, cy - 6);
    ctx.quadraticCurveTo(cx - 26, cy + 7, cx, cy + 9);
    ctx.quadraticCurveTo(cx + 26, cy + 7, cx + 32, cy - 7);
    ctx.lineTo(cx + 27, cy + 2);
    ctx.quadraticCurveTo(cx, cy + 4, cx - 27, cy + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Dragon prow & curved stern
    ctx.beginPath();
    ctx.moveTo(cx - 31, cy - 5);
    ctx.quadraticCurveTo(cx - 36, cy - 16, cx - 27, cy - 16);
    ctx.moveTo(cx + 31, cy - 6);
    ctx.quadraticCurveTo(cx + 35, cy - 14, cx + 28, cy - 13);
    ctx.stroke();
    // Single mast & striped square sail
    inkLine(ctx, cx, cy + 3, cx, cy - 32, rng, 0.35);
    ctx.fillStyle = "#F5EFE0";
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy - 26);
    ctx.lineTo(cx + 14, cy - 26);
    ctx.quadraticCurveTo(cx + 18, cy - 15, cx + 13, cy - 5);
    ctx.lineTo(cx - 13, cy - 5);
    ctx.quadraticCurveTo(cx - 10, cy - 15, cx - 14, cy - 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Crimson stripes on longship sail
    ctx.strokeStyle = theme.accent || "#9E2F23";
    ctx.lineWidth = 2.0;
    inkLine(ctx, cx - 6, cy - 25, cx - 5, cy - 6, rng, 0.3);
    inkLine(ctx, cx + 5, cy - 25, cx + 6, cy - 6, rng, 0.3);
    // Round shields along the gunwale
    ctx.strokeStyle = theme.ink;
    ctx.lineWidth = 1.0;
    for (let i = -2; i <= 2; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#D4AF5F" : (theme.accent || "#9E2F23");
      ctx.beginPath();
      ctx.arc(cx + i * 8, cy + 3, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Wake ripples
    ctx.strokeStyle = theme.inkMuted;
    ctx.lineWidth = 1.0;
    inkLine(ctx, cx - 32, cy + 12, cx + 32, cy + 12, rng, 1.2);
  } else if (p.kind === "ship") {
    // Hull
    ctx.fillStyle = "#8C6745";
    ctx.beginPath();
    ctx.moveTo(cx - 24, cy);
    ctx.quadraticCurveTo(cx, cy + 12, cx + 26, cy - 2);
    ctx.lineTo(cx + 18, cy + 9);
    ctx.lineTo(cx - 18, cy + 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Masts & billowing square sails
    inkLine(ctx, cx - 4, cy, cx - 4, cy - 34, rng, 0.4);
    inkLine(ctx, cx + 10, cy - 1, cx + 10, cy - 26, rng, 0.4);
    ctx.fillStyle = "#F7F1E1";
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy - 28);
    ctx.quadraticCurveTo(cx + 4, cy - 20, cx - 15, cy - 8);
    ctx.lineTo(cx + 4, cy - 8);
    ctx.quadraticCurveTo(cx + 12, cy - 18, cx + 3, cy - 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Wake ripples
    ctx.strokeStyle = theme.inkMuted;
    ctx.lineWidth = 1.0;
    inkLine(ctx, cx - 28, cy + 12, cx + 28, cy + 12, rng, 1.5);
  } else if (p.kind === "serpent") {
    // Classic Renaissance sea serpent coils
    ctx.fillStyle = "#5B746A";
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(cx + i * 16, cy + 4, 8, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
    }
    // Head
    ctx.beginPath();
    ctx.moveTo(cx - 24, cy + 4);
    ctx.quadraticCurveTo(cx - 28, cy - 20, cx - 14, cy - 22);
    ctx.lineTo(cx - 8, cy - 16);
    ctx.stroke();
    // Water lines
    ctx.strokeStyle = theme.inkMuted;
    inkLine(ctx, cx - 32, cy + 6, cx + 32, cy + 6, rng, 1.2);
  } else {
    // Whirlpool / Maelstrom
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 5.5; a += 0.25) {
      const r = a * 1.8;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r * 0.65;
      if (a === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

function renderTopDown(ctx, w, h, p, theme, rng) {
  // Draftsman Ink style crisp top-down pen-and-ink with directional drop shadow
  const cx = w * 0.5;
  const cy = h * 0.5;
  const bw = w * (p.large ? 0.58 : 0.44);
  const bh = h * (p.large ? 0.48 : 0.36);

  // Crisp directional cast shadow
  ctx.fillStyle = "rgba(30,22,16,0.28)";
  ctx.fillRect(cx - bw * 0.5 + 7, cy - bh * 0.5 + 7, bw, bh);

  if (p.kind === "round_tower") {
    const r = bw * 0.45;
    ctx.fillStyle = "#D8CFC0";
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = theme.ink;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    // Roof radial hatch
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 5) {
      inkLine(ctx, cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, rng, 0.5);
    }
  } else if (p.kind === "tent") {
    ctx.fillStyle = "#EDE4D2";
    ctx.beginPath();
    ctx.moveTo(cx - bw * 0.5, cy - bh * 0.4);
    ctx.lineTo(cx + bw * 0.5, cy - bh * 0.4);
    ctx.lineTo(cx + bw * 0.5, cy + bh * 0.4);
    ctx.lineTo(cx - bw * 0.5, cy + bh * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = theme.ink;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    inkLine(ctx, cx - bw * 0.5, cy, cx + bw * 0.5, cy, rng, 0.6);
  } else {
    // Gabled top-down roof with shingle hatching
    ctx.fillStyle = p.thatch ? "#C9B382" : theme.roofColor;
    ctx.fillRect(cx - bw * 0.5, cy - bh * 0.5, bw, bh);
    // Shaded half of gable
    ctx.fillStyle = "rgba(25,18,12,0.24)";
    ctx.fillRect(cx - bw * 0.5, cy, bw, bh * 0.5);
    ctx.strokeStyle = theme.ink;
    ctx.lineWidth = 1.7;
    ctx.strokeRect(cx - bw * 0.5, cy - bh * 0.5, bw, bh);
    // Ridge beam
    inkLine(ctx, cx - bw * 0.5, cy, cx + bw * 0.5, cy, rng, 0.6);
    // Shingle lines
    ctx.lineWidth = 0.7;
    for (let x = cx - bw * 0.42; x < cx + bw * 0.45; x += 6) {
      inkLine(ctx, x, cy - bh * 0.48, x, cy + bh * 0.48, rng, 0.4);
    }
  }
}

function renderDungeonProp(ctx, w, h, p, theme, rng) {
  const cx = w * 0.5;
  const cy = h * 0.5;
  ctx.strokeStyle = theme.ink;
  ctx.lineWidth = 1.6;
  drawGroundShadow(ctx, cx, cy + 4, w * 0.28, h * 0.14, 0.20);

  if (p.kind === "altar") {
    ctx.fillStyle = "#B5AEA0";
    ctx.fillRect(cx - 22, cy - 11, 44, 22);
    ctx.strokeRect(cx - 22, cy - 11, 44, 22);
    ctx.fillStyle = "#D9822B";
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === "stairs") {
    ctx.fillStyle = "#C8C1B4";
    ctx.fillRect(cx - 20, cy - 16, 40, 32);
    ctx.strokeRect(cx - 20, cy - 16, 40, 32);
    for (let y = cy - 10; y < cy + 16; y += 6) {
      inkLine(ctx, cx - 20, y, cx + 20, y, rng, 0.5);
    }
  } else if (p.kind === "pillar") {
    ctx.fillStyle = "#C4BDB0";
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Arcane circle / trap / chest
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      inkLine(ctx, cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, cx + Math.cos(a + 2.1) * 14, cy + Math.sin(a + 2.1) * 14, rng, 0.4);
    }
  }
}

function renderOrnament(ctx, w, h, p, theme, rng) {
  const cx = w * 0.5;
  const cy = h * 0.5;
  ctx.strokeStyle = theme.ink;
  ctx.lineWidth = 1.4;

  if (p.kind === "compass") {
    const r = Math.min(w, h) * 0.40;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.65, 0, Math.PI * 2);
    ctx.stroke();
    const pts = p.points || 8;
    for (let i = 0; i < pts; i++) {
      const a = (i / pts) * Math.PI * 2 - Math.PI / 2;
      const len = i % 2 === 0 ? r : r * 0.68;
      const side = r * 0.14;
      ctx.fillStyle = i % 2 === 0 ? theme.ink : theme.accent;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a - 0.35) * side, cy + Math.sin(a - 0.35) * side);
      ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#F5ECD7";
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a + 0.35) * side, cy + Math.sin(a + 0.35) * side);
      ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (p.kind === "swords") {
    ctx.lineWidth = 2.2;
    inkLine(ctx, cx - 18, cy + 18, cx + 18, cy - 18, rng, 0.5);
    inkLine(ctx, cx + 18, cy + 18, cx - 18, cy - 18, rng, 0.5);
    inkLine(ctx, cx - 14, cy + 6, cx - 6, cy + 14, rng, 0.4);
    inkLine(ctx, cx + 14, cy + 6, cx + 6, cy + 14, rng, 0.4);
  } else {
    // Heraldic Shield
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy - 18);
    ctx.lineTo(cx + 16, cy - 18);
    ctx.lineTo(cx + 16, cy);
    ctx.quadraticCurveTo(cx + 14, cy + 16, cx, cy + 22);
    ctx.quadraticCurveTo(cx - 14, cy + 16, cx - 16, cy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#F3E7CE";
    ctx.fillRect(cx - 2, cy - 18, 4, 38);
    ctx.fillRect(cx - 16, cy - 4, 32, 4);
  }
}

function renderFactionPOI(ctx, w, h, p, theme, rng) {
  const cx = w * 0.5;
  const cy = h * 0.58;
  ctx.strokeStyle = theme.ink;
  ctx.lineWidth = 1.6;
  drawGroundShadow(ctx, cx, cy + 12, w * 0.32, h * 0.08, 0.18);

  if (p.kind === "dragon") {
    // Classic red/ink heraldic dragon silhouette
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.moveTo(cx - 24, cy + 8);
    ctx.quadraticCurveTo(cx - 16, cy - 20, cx - 2, cy - 10);
    ctx.quadraticCurveTo(cx + 10, cy - 26, cx + 26, cy - 14);
    ctx.quadraticCurveTo(cx + 14, cy, cx + 4, cy + 2);
    ctx.quadraticCurveTo(cx + 12, cy + 14, cx - 18, cy + 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (p.kind === "dwarven_gate") {
    // Mountain citadel gate
    ctx.fillStyle = theme.mountainDark;
    ctx.beginPath();
    ctx.moveTo(cx - 28, cy + 14);
    ctx.lineTo(cx - 14, cy - 24);
    ctx.lineTo(cx + 14, cy - 24);
    ctx.lineTo(cx + 28, cy + 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#1B140E";
    ctx.fillRect(cx - 9, cy - 10, 18, 24);
    ctx.strokeStyle = "#D4AF37";
    ctx.strokeRect(cx - 9, cy - 10, 18, 24);
  } else {
    // Wizard Spire / Elven Tower
    ctx.fillStyle = "#EAE3D2";
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy + 16);
    ctx.lineTo(cx - 4, cy - 24);
    ctx.lineTo(cx, cy - 36);
    ctx.lineTo(cx + 4, cy - 24);
    ctx.lineTo(cx + 8, cy + 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

// ============================================================================
// Procedural Catalog Generator — 318 Distinct Named Stamps Across 10 Categories
// ============================================================================

function buildStampCatalog() {
  const catalog = [];

  // 1-to-1 ZERO-DUPLICATE Catalog: Every single item in every palette is a unique Nano-Banana painting!
  const categoryForKey = (key) => {
    if (key.startsWith("nb_mountain_")) return "mountains";
    if (key.startsWith("nb_hills_")) return "hills";
    if (key.startsWith("nb_forest_")) return "forests";
    if (key.startsWith("nb_citadel_") || key.startsWith("nb_settlement_")) return "settlements";
    if (key.startsWith("nb_ruin_")) return "ruins";
    if (key.startsWith("nb_nautical_") || key === "nb_longship") return "nautical";
    if (key.startsWith("nb_city_") || key.startsWith("nb_topdown_")) return "topdown";
    if (key.startsWith("nb_dungeon_") || key.startsWith("dgn_")) return "dungeon";
    if (key.startsWith("nb_compass_") || key.startsWith("nb_ornament_")) return "ornaments";
    if (key.startsWith("nb_faction_")) return "factions";
    return "dungeon";
  };

  const extraPropsForKey = (key) => {
    const p = { paintedKey: key, kind: key };
    if (key === "nb_mountain_volcano") p.volcano = true;
    if (key === "nb_mountain_mesa") p.mesa = true;
    if (key === "nb_mountain_alpine" || key === "nb_mountain_glacier") p.snow = true;
    if (key === "nb_hills_dunes") p.dune = true;
    if (key === "nb_hills_barrows") p.barrows = true;
    if (key === "nb_forest_pine") p.style = "oak";
    if (key === "nb_forest_taiga") p.style = "pine";
    if (key === "nb_forest_autumn") { p.style = "oak"; p.autumn = true; }
    if (key === "nb_forest_swamp") { p.style = "dead"; p.swamp = true; }
    if (key === "nb_forest_oasis") { p.style = "palm"; p.palm = true; }
    if (key === "nb_citadel_capital") p.kind = "capital";
    if (key === "nb_settlement_fortress") p.kind = "castle";
    if (key === "nb_settlement_town") p.kind = "town";
    if (key === "nb_settlement_lighthouse") p.kind = "lighthouse";
    if (key === "nb_settlement_bridge") p.kind = "bridge";
    if (key === "nb_nautical_maelstrom") p.kind = "whirlpool";
    if (key === "nb_dungeon_stairs" || key === "dgn_stairs_spiral" || key === "dgn_stairs_grand") p.kind = "stairs";
    if (key === "nb_dungeon_pillar") p.kind = "pillar";
    return p;
  };

  for (const [key, def] of Object.entries(PAINTED_SPRITE_ASSETS)) {
    const cat = def.category || categoryForKey(key);
    catalog.push({
      id: key,
      category: cat,
      name: def.label,
      tags: `${cat} ${def.label.toLowerCase()} ${def.tags || ""}`,
      baseWidth: def.w,
      baseHeight: def.h,
      props: extraPropsForKey(key),
      renderer: null,
      seed: 1000,
    });
  }

  // 12 Dedicated DM-Only Tactical Medallion Stamps (Hidden automatically in Player View & Player Export!)
  const DM_MARKER_SPECS = [
    { id: "dm_secret",  code: "S", name: "[S] Secret Door (DM)",       shape: "circle",  bg: "#B52D28", bg2: "#6E1514", ring: "#F2CF78", text: "#FFF9EA", note: "Secret Door / Pivot Wall (DC 15 Investigation)", tags: "dm secret door hidden passage" },
    { id: "dm_trap",    code: "T", name: "[T] Concealed Trap (DM)",    shape: "diamond", bg: "#D47A1E", bg2: "#85440B", ring: "#FFE08A", text: "#1B1208", note: "Concealed Trap (DC 14 Perception)", tags: "dm trap hazard poison spike" },
    { id: "dm_locked",  code: "L", name: "[L] Locked Door / Seal (DM)",shape: "circle",  bg: "#8A6628", bg2: "#4A3310", ring: "#F2CF78", text: "#FFF7E0", note: "Locked Door / Vault Seal (DC 15 Thieves' Tools)", tags: "dm lock locked door vault key" },
    { id: "dm_pit",     code: "P", name: "[P] Pit / Pressure Plate",   shape: "diamond", bg: "#9E4624", bg2: "#57210D", ring: "#F2C178", text: "#FFF6E8", note: "Hidden Pit / Pressure Plate Trigger", tags: "dm pit pressure plate fall hazard" },
    { id: "dm_ambush",  code: "A", name: "[A] Ambush Trigger (DM)",    shape: "octagon", bg: "#9C1E33", bg2: "#540C19", ring: "#F5C451", text: "#FFF5F5", note: "Monster Ambush / Patrol Trigger Zone", tags: "dm ambush monster encounter combat" },
    { id: "dm_boss",    code: "!", name: "[!] Boss Encounter (DM)",    shape: "octagon", bg: "#6E1226", bg2: "#300610", ring: "#FFD86B", text: "#FFE58F", note: "Major Boss / Climactic Encounter", tags: "dm boss encounter danger alert" },
    { id: "dm_ward",    code: "M", name: "[M] Arcane Ward / Glyph",    shape: "circle",  bg: "#6338A8", bg2: "#341866", ring: "#DFC0FF", text: "#FFFFFF", note: "Arcane Glyph / Magical Ward (Detect Magic)", tags: "dm magic ward glyph rune spell" },
    { id: "dm_clue",    code: "?", name: "[?] Clue / Investigation",   shape: "circle",  bg: "#1E748A", bg2: "#0E4050", ring: "#9EEBFF", text: "#FFFFFF", note: "Hidden Clue / Lore Investigation Point", tags: "dm clue mystery investigate lore" },
    { id: "dm_loot",    code: "$", name: "[$] Hidden Treasure / Loot", shape: "circle",  bg: "#C49123", bg2: "#704E09", ring: "#FFF0A8", text: "#1E1405", note: "Hidden Treasure Stash / Magic Item", tags: "dm loot treasure gold chest reward" },
    { id: "dm_npc",     code: "N", name: "[N] NPC / Quest Giver (DM)", shape: "circle",  bg: "#267A4B", bg2: "#124227", ring: "#A8F0C4", text: "#FFFFFF", note: "Key NPC / Prisoner / Quest Giver", tags: "dm npc ally prisoner quest" },
    { id: "dm_exit",    code: "E", name: "[E] Secret Exit / Stairs",   shape: "square",  bg: "#4A5A6E", bg2: "#232D3A", ring: "#DCE8F5", text: "#FFFFFF", note: "Hidden Exit / Escape Route / Stairwell", tags: "dm exit stairs escape entrance" },
    { id: "dm_rest",    code: "★", name: "[★] Safe Rest / Sanctuary",  shape: "circle",  bg: "#2E6A8E", bg2: "#163952", ring: "#F5D77A", text: "#FFF4C2", note: "Safe Camp / Short or Long Rest Sanctuary", tags: "dm rest camp safe sanctuary" },
  ];

  const renderDmMarkerBadge = (ctx, w, h, p) => {
    const cx = w * 0.5;
    const cy = h * 0.54;
    const r = Math.min(w, h) * 0.37;
    const traceShape = (rad) => {
      ctx.beginPath();
      if (p.shape === "diamond") {
        ctx.moveTo(cx, cy - rad * 1.08);
        ctx.lineTo(cx + rad * 1.08, cy);
        ctx.lineTo(cx, cy + rad * 1.08);
        ctx.lineTo(cx - rad * 1.08, cy);
        ctx.closePath();
      } else if (p.shape === "octagon") {
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
          const px = cx + Math.cos(a) * rad * 1.06;
          const py = cy + Math.sin(a) * rad * 1.06;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
      } else if (p.shape === "square") {
        const s = rad * 0.92;
        ctx.rect(cx - s, cy - s, s * 2, s * 2);
      } else {
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      }
    };

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.52)";
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 2;
    const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r * 1.15);
    grad.addColorStop(0, p.bg);
    grad.addColorStop(1, p.bg2);
    traceShape(r);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.shadowColor = "transparent";

    // Outer brass bezel + dark edge
    ctx.strokeStyle = "#16110B";
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.strokeStyle = p.ring;
    ctx.lineWidth = 2.0;
    ctx.stroke();

    // Inner filigree ring
    traceShape(r * 0.80);
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // Crisp bold code letter
    ctx.fillStyle = p.text;
    ctx.font = "800 20px 'Cinzel', Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(p.code, cx, cy + 1);
    ctx.restore();
  };

  for (const m of DM_MARKER_SPECS) {
    catalog.push({
      id: m.id,
      category: "dm_markers",
      name: m.name,
      tags: `dm_markers ${m.name.toLowerCase()} ${m.tags}`,
      baseWidth: 56,
      baseHeight: 56,
      dmOnly: true,
      defaultNote: m.note,
      props: m,
      renderer: renderDmMarkerBadge,
      seed: 900,
    });
  }

  // ==========================================================================
  // v3.1.0 GLOWING LANTERN, CAMPFIRE & FIRE-SMOKE LIGHT STAMPS (10 Dynamic Emitters!)
  // Each stamp carries `lightSource` metadata read by engine.drawDynamicLighting()
  // so placed lanterns, campfires, braziers & beacons cast real radial light at Dusk/Night!
  // ==========================================================================
  const LIGHT_STAMP_SPECS = [
    {
      id: "fx_iron_lantern",
      name: "Wrought-Iron Street Lantern",
      kind: "lantern",
      w: 56, h: 64,
      tags: "light lantern street lamp glow warm amber iron post",
      lightSource: { color: "rgba(255, 214, 118, 0.92)", outerColor: "rgba(255, 142, 42, 0)", radius: 105, intensity: 0.90, flicker: 0.08, smoke: false },
    },
    {
      id: "fx_hanging_brazier",
      name: "Hanging Temple Brazier",
      kind: "brazier",
      w: 60, h: 60,
      tags: "light brazier fire coals temple dungeon glow warm gold",
      lightSource: { color: "rgba(255, 188, 76, 0.95)", outerColor: "rgba(235, 92, 24, 0)", radius: 132, intensity: 0.95, flicker: 0.14, smoke: true },
    },
    {
      id: "fx_stone_campfire",
      name: "Ringed Stone Campfire",
      kind: "campfire",
      w: 68, h: 68,
      tags: "light campfire fire logs embers camp smoke glow warm",
      lightSource: { color: "rgba(255, 174, 64, 0.96)", outerColor: "rgba(232, 78, 18, 0)", radius: 155, intensity: 1.00, flicker: 0.18, smoke: true },
    },
    {
      id: "fx_bonfire_pyre",
      name: "Signal Bonfire & Smoke Plume",
      kind: "bonfire",
      w: 76, h: 82,
      tags: "light bonfire pyre signal fire flame smoke glow beacon",
      lightSource: { color: "rgba(255, 160, 48, 0.98)", outerColor: "rgba(220, 58, 12, 0)", radius: 195, intensity: 1.05, flicker: 0.22, smoke: true, heavySmoke: true },
    },
    {
      id: "fx_wall_torch",
      name: "Dungeon Wall Torch Sconce",
      kind: "torch",
      w: 52, h: 58,
      tags: "light torch sconce wall dungeon flame fire glow",
      lightSource: { color: "rgba(255, 194, 86, 0.92)", outerColor: "rgba(240, 102, 22, 0)", radius: 112, intensity: 0.88, flicker: 0.16, smoke: false },
    },
    {
      id: "fx_hearth_chimney",
      name: "Smoking Hearth & Chimney Fire",
      kind: "chimney",
      w: 62, h: 68,
      tags: "light chimney hearth smoke tavern house roof embers glow",
      lightSource: { color: "rgba(255, 168, 78, 0.78)", outerColor: "rgba(218, 88, 28, 0)", radius: 92, intensity: 0.68, flicker: 0.10, smoke: true, heavySmoke: true },
    },
    {
      id: "fx_arcane_lamp",
      name: "Arcane Violet Crystal Lamp",
      kind: "arcane",
      w: 58, h: 64,
      tags: "light arcane crystal magic violet purple lamp glow",
      lightSource: { color: "rgba(198, 142, 255, 0.92)", outerColor: "rgba(112, 54, 228, 0)", radius: 138, intensity: 0.92, flicker: 0.09, smoke: false },
    },
    {
      id: "fx_emerald_wisp",
      name: "Fey Emerald Lantern / Wisp",
      kind: "wisp",
      w: 56, h: 58,
      tags: "light fey emerald green wisp fairy lantern forest glow",
      lightSource: { color: "rgba(116, 252, 198, 0.90)", outerColor: "rgba(24, 178, 134, 0)", radius: 124, intensity: 0.88, flicker: 0.12, smoke: false },
    },
    {
      id: "fx_harbor_beacon",
      name: "Harbor Lighthouse Beacon Fire",
      kind: "beacon",
      w: 72, h: 76,
      tags: "light lighthouse beacon harbor signal fire tower glow",
      lightSource: { color: "rgba(255, 228, 138, 0.96)", outerColor: "rgba(255, 152, 36, 0)", radius: 235, intensity: 1.05, flicker: 0.10, smoke: true },
    },
    {
      id: "fx_smoke_plume",
      name: "Rising Battle / Chimney Smoke",
      kind: "smoke",
      w: 72, h: 80,
      tags: "smoke plume fire battle ruin fog ash chimney",
      lightSource: { color: "rgba(255, 124, 48, 0.42)", outerColor: "rgba(180, 56, 18, 0)", radius: 75, intensity: 0.35, flicker: 0.12, smoke: true, heavySmoke: true },
    },
  ];

  const renderLightStamp = (ctx, w, h, p) => {
    ctx.save();
    const cx = w * 0.5;
    const cy = h * 0.60;

    // Soft baked preview halo (real dynamic screen-blended glow is rendered in drawDynamicLighting!)
    const halo = ctx.createRadialGradient(cx, cy - 4, 2, cx, cy - 4, Math.min(w, h) * 0.48);
    halo.addColorStop(0, p.lightSource.color);
    halo.addColorStop(0.55, p.lightSource.color.replace(/[\d.]+\)$/, "0.28)"));
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy - 4, Math.min(w, h) * 0.48, 0, Math.PI * 2);
    ctx.fill();

    if (p.kind === "campfire" || p.kind === "bonfire") {
      const rRing = p.kind === "bonfire" ? 21 : 17;
      // Charred ash bed
      ctx.fillStyle = "rgba(38, 28, 22, 0.85)";
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4, rRing * 0.95, rRing * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      // Stone ring
      const stones = p.kind === "bonfire" ? 11 : 9;
      for (let i = 0; i < stones; i++) {
        const a = (i / stones) * Math.PI * 2;
        const sx = cx + Math.cos(a) * rRing;
        const sy = cy + 4 + Math.sin(a) * (rRing * 0.72);
        ctx.fillStyle = i % 2 === 0 ? "#8A8074" : "#6D645A";
        ctx.strokeStyle = "#261B12";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(sx, sy, 4.4, 3.3, a, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Crossed timber logs
      ctx.strokeStyle = "#4A2E19";
      ctx.lineWidth = p.kind === "bonfire" ? 4.4 : 3.6;
      ctx.lineCap = "round";
      for (const a of [-0.65, 0.15, 0.88]) {
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(a) * (rRing * 0.72), cy + 4 - Math.sin(a) * (rRing * 0.48));
        ctx.lineTo(cx + Math.cos(a) * (rRing * 0.72), cy + 4 + Math.sin(a) * (rRing * 0.48));
        ctx.stroke();
      }
      // Layered flames
      const fh = p.kind === "bonfire" ? 26 : 18;
      const drawFlame = (dx, scale, col) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(cx + dx, cy + 5);
        ctx.quadraticCurveTo(cx + dx - 10 * scale, cy - fh * 0.35 * scale, cx + dx + 1, cy - fh * scale);
        ctx.quadraticCurveTo(cx + dx + 10 * scale, cy - fh * 0.35 * scale, cx + dx, cy + 5);
        ctx.fill();
      };
      drawFlame(-3, 1.0, "#E84C14");
      drawFlame(4, 0.92, "#F2741C");
      drawFlame(0, 0.78, "#FFB82E");
      drawFlame(0, 0.45, "#FFF4B8");
    } else if (p.kind === "lantern") {
      // Wrought-iron lantern housing
      ctx.strokeStyle = "#2B2520";
      ctx.fillStyle = "#3E362E";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 16);
      ctx.lineTo(cx, cy + 4);
      ctx.stroke();
      // Base pedestal
      ctx.beginPath();
      ctx.ellipse(cx, cy + 16, 7, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Glass lantern core
      const lg = ctx.createRadialGradient(cx, cy - 5, 1, cx, cy - 5, 11);
      lg.addColorStop(0, "#FFFCE0");
      lg.addColorStop(0.55, "#FFD05C");
      lg.addColorStop(1, "#D97B1C");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.roundRect(cx - 7, cy - 14, 14, 18, 3);
      ctx.fill();
      ctx.strokeStyle = "#231D18";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // Lantern hood & finial
      ctx.fillStyle = "#352E28";
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy - 13);
      ctx.lineTo(cx, cy - 23);
      ctx.lineTo(cx + 10, cy - 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (p.kind === "brazier" || p.kind === "beacon") {
      const rBowl = p.kind === "beacon" ? 18 : 14;
      // Iron bowl
      ctx.fillStyle = "#3B342E";
      ctx.strokeStyle = "#1E1915";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cx, cy, rBowl, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Glowing embers bed
      const eg = ctx.createRadialGradient(cx, cy, 2, cx, cy, rBowl * 0.82);
      eg.addColorStop(0, "#FFF6BD");
      eg.addColorStop(0.45, "#FFA428");
      eg.addColorStop(0.85, "#C83610");
      eg.addColorStop(1, "#4A180A");
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(cx, cy, rBowl * 0.80, 0, Math.PI * 2);
      ctx.fill();
      // Decorative iron spikes
      ctx.strokeStyle = "#221C18";
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (rBowl - 2), cy + Math.sin(a) * (rBowl - 2));
        ctx.lineTo(cx + Math.cos(a) * (rBowl + 5), cy + Math.sin(a) * (rBowl + 5));
        ctx.stroke();
      }
    } else if (p.kind === "torch") {
      // Wooden handle + iron bracket
      ctx.strokeStyle = "#5C3A1E";
      ctx.lineWidth = 4.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy + 14);
      ctx.lineTo(cx + 2, cy - 2);
      ctx.stroke();
      ctx.fillStyle = "#3A3430";
      ctx.fillRect(cx - 3, cy - 4, 9, 4);
      // Flame
      ctx.fillStyle = "#F06A18";
      ctx.beginPath();
      ctx.moveTo(cx + 2, cy - 3);
      ctx.quadraticCurveTo(cx - 6, cy - 13, cx + 3, cy - 22);
      ctx.quadraticCurveTo(cx + 11, cy - 12, cx + 2, cy - 3);
      ctx.fill();
      ctx.fillStyle = "#FFF2A8";
      ctx.beginPath();
      ctx.arc(cx + 2, cy - 9, 3.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === "chimney") {
      // Brick chimney crown + glowing flue + curls of smoke
      ctx.fillStyle = "#7D4A38";
      ctx.strokeStyle = "#2B1B14";
      ctx.lineWidth = 1.6;
      ctx.fillRect(cx - 11, cy - 5, 22, 18);
      ctx.strokeRect(cx - 11, cy - 5, 22, 18);
      ctx.fillStyle = "#FF8C2A";
      ctx.fillRect(cx - 6, cy - 2, 12, 8);
      for (const [ox, oy, rad, op] of [[2, -12, 7, 0.34], [8, -21, 9.5, 0.24], [14, -30, 11, 0.16]]) {
        ctx.fillStyle = `rgba(218, 214, 206, ${op})`;
        ctx.beginPath();
        ctx.arc(cx + ox, cy + oy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.kind === "arcane" || p.kind === "wisp") {
      const cCore = p.kind === "arcane" ? "#F2DBFF" : "#D8FFF0";
      const cMid = p.kind === "arcane" ? "#B46EFF" : "#42E8A8";
      const cEdge = p.kind === "arcane" ? "#5A249E" : "#147A5C";
      // Crystal diamond
      ctx.fillStyle = cMid;
      ctx.strokeStyle = cEdge;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 18);
      ctx.lineTo(cx + 10, cy - 2);
      ctx.lineTo(cx, cy + 12);
      ctx.lineTo(cx - 10, cy - 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = cCore;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 12);
      ctx.lineTo(cx + 4.5, cy - 2);
      ctx.lineTo(cx, cy + 5);
      ctx.lineTo(cx - 4.5, cy - 2);
      ctx.closePath();
      ctx.fill();
    } else if (p.kind === "smoke") {
      // Rising layered smoke clouds + ember base
      ctx.fillStyle = "rgba(255, 110, 32, 0.55)";
      ctx.beginPath();
      ctx.ellipse(cx, cy + 10, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      for (const [ox, oy, rad, op] of [[-2, 2, 10, 0.44], [5, -8, 13, 0.36], [-3, -18, 15, 0.28], [7, -29, 17, 0.20]]) {
        ctx.fillStyle = `rgba(195, 190, 182, ${op})`;
        ctx.beginPath();
        ctx.arc(cx + ox, cy + oy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  };

  for (const l of LIGHT_STAMP_SPECS) {
    catalog.push({
      id: l.id,
      category: "lighting",
      name: l.name,
      tags: `lighting ${l.name.toLowerCase()} ${l.tags}`,
      baseWidth: l.w,
      baseHeight: l.h,
      lightSource: l.lightSource,
      props: l,
      renderer: renderLightStamp,
      seed: 950,
    });
  }

  return catalog;
}

export const STAMP_CATALOG = buildStampCatalog();
export const STAMP_BY_ID = Object.fromEntries(STAMP_CATALOG.map((s) => [s.id, s]));

// Offscreen sprite cache keyed by `${stampId}_${themeId}`
const spriteCache = new Map();

function resolvePaintedKeyForStamp(stamp) {
  if (stamp.props?.paintedKey) return stamp.props.paintedKey;
  const cat = stamp.category;
  const low = (stamp.name || "").toLowerCase();
  const p = stamp.props || {};

  if (cat === "mountains") {
    if (p.volcano || low.includes("volcano") || low.includes("caldera") || low.includes("smoldering")) return "nb_mountain_volcano";
    if (p.mesa || low.includes("mesa") || low.includes("canyon") || low.includes("butte")) return "nb_mountain_mesa";
    if (low.includes("glacier") || low.includes("frosthorn")) return "nb_mountain_glacier";
    if (low.includes("misty") || low.includes("high spine")) return "nb_mountain_misty";
    if (p.snow || low.includes("alpine") || low.includes("snow")) return "nb_mountain_alpine";
    return "nb_mountain_crag";
  }
  if (cat === "hills") {
    if (p.dune || low.includes("dune") || low.includes("sand") || low.includes("erg")) return "nb_hills_dunes";
    if (p.barrows || low.includes("barrow")) return "nb_hills_barrows";
    return "nb_hills_rolling";
  }
  if (cat === "forests") {
    if (p.palm || low.includes("palm") || low.includes("oasis")) return "nb_forest_oasis";
    if (p.autumn || low.includes("autumn") || low.includes("golden")) return "nb_forest_autumn";
    if (p.swamp || p.dead || low.includes("swamp") || low.includes("dead") || low.includes("shadow")) return "nb_forest_swamp";
    if (p.style === "pine" || low.includes("pine") || low.includes("taiga")) return "nb_forest_taiga";
    return "nb_forest_pine";
  }
  if (cat === "settlements") {
    if (p.kind === "capital" || low.includes("capital") || low.includes("citadel") || low.includes("spire city")) return "nb_citadel_capital";
    if (p.kind === "castle" || low.includes("fortress") || low.includes("keep")) return "nb_settlement_fortress";
    if (p.kind === "lighthouse" || p.kind === "tower" || low.includes("lighthouse") || low.includes("tower")) return "nb_settlement_lighthouse";
    if (p.kind === "bridge" || low.includes("bridge")) return "nb_settlement_bridge";
    return "nb_settlement_town";
  }
  if (cat === "ruins") {
    if (p.kind === "stonecircle" || low.includes("stone") || low.includes("henge")) return "nb_ruin_henge";
    if (p.kind === "obelisk" || low.includes("obelisk") || low.includes("monolith")) return "nb_ruin_obelisk";
    if (low.includes("temple") || low.includes("aqueduct")) return "nb_ruin_temple";
    return "nb_ruin_keep";
  }
  if (cat === "nautical") {
    if (p.kind === "longship" || low.includes("longship")) return "nb_longship";
    if (low.includes("caravel")) return "nb_nautical_caravel";
    if (p.kind === "ship" || low.includes("galleon")) return "nb_nautical_galleon";
    if (p.kind === "serpent" || low.includes("serpent") || low.includes("leviathan")) return "nb_nautical_serpent";
    return "nb_nautical_maelstrom";
  }
  if (cat === "topdown") {
    if (p.kind === "round_tower" || low.includes("tower")) return "nb_topdown_tower";
    if (p.kind === "tent" || low.includes("pavilion")) return "nb_topdown_pavilion";
    if (p.large && !p.thatch) return "nb_topdown_manor";
    if (p.thatch || low.includes("thatch") || low.includes("longhouse")) return "nb_topdown_cottage";
    return "nb_city_block";
  }
  if (cat === "dungeon") {
    if (p.kind === "stairs" || low.includes("stairs")) return "nb_dungeon_stairs";
    if (p.kind === "pillar" || low.includes("pillar")) return "nb_dungeon_pillar";
    if (p.kind === "circle" || low.includes("circle")) return "nb_dungeon_circle";
    return "nb_dungeon_altar";
  }
  if (cat === "ornaments") {
    if (p.kind === "swords" || low.includes("sword")) return "nb_ornament_swords";
    if (p.kind === "shield" || low.includes("shield")) return "nb_ornament_shield";
    if (p.points === 8 || low.includes("8-point")) return "nb_ornament_compass8";
    return "nb_compass_rose";
  }
  if (cat === "factions") {
    if (p.kind === "dragon" || low.includes("dragon")) return "nb_faction_dragon";
    if (p.kind === "dwarven_gate" || low.includes("dwarv")) return "nb_faction_dwarven_gate";
    return "nb_faction_spire";
  }
  return null;
}

function getVariantFilter(stamp) {
  const low = (stamp.name || "").toLowerCase();
  if (low.includes("northern") || low.includes("frost sea")) return "hue-rotate(15deg) saturate(0.88) brightness(1.04)";
  if (low.includes("southern") || low.includes("badlands") || low.includes("corsair")) return "hue-rotate(-14deg) saturate(1.16) contrast(1.04)";
  if (low.includes("guild") || low.includes("azure") || low.includes("elder")) return "hue-rotate(28deg) saturate(1.06)";
  if (low.includes("cursed") || low.includes("shadowlands")) return "saturate(0.68) brightness(0.88) contrast(1.12)";
  if (low.includes("overgrown") || low.includes("wildwood")) return "hue-rotate(-8deg) saturate(1.18)";
  if (low.includes("heavy") || low.includes("sovereign")) return "contrast(1.08) saturate(1.08)";
  return "none";
}

export function getStampSprite(stampId, theme) {
  const stamp = STAMP_BY_ID[stampId];
  if (!stamp) return null;

  // Resolve EVERY stamp in the entire library to its Nano-Banana Painted LEGO PNG!
  const paintedKey = resolvePaintedKeyForStamp(stamp);
  if (paintedKey) {
    const img = getPaintedSpriteImage(paintedKey);
    if (img) {
      const filter = getVariantFilter(stamp);
      if (filter === "none") return img;
      const vKey = `${stampId}_nb_${filter}`;
      if (spriteCache.has(vKey)) return spriteCache.get(vKey);
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext("2d");
      ctx.filter = filter;
      ctx.drawImage(img, 0, 0);
      spriteCache.set(vKey, c);
      return c;
    }
  }

  // Fallback to crisp vector only while PNGs are still in flight
  if (!stamp.renderer) return null;
  const key = `${stampId}_${theme.id}`;
  if (spriteCache.has(key)) return spriteCache.get(key);

  const scale = 2; // Retina crispness
  const c = document.createElement("canvas");
  c.width = stamp.baseWidth * scale;
  c.height = stamp.baseHeight * scale;
  const ctx = c.getContext("2d");
  ctx.scale(scale, scale);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const rng = new SeededRNG(stamp.seed);
  stamp.renderer(ctx, stamp.baseWidth, stamp.baseHeight, stamp.props, theme, rng);

  spriteCache.set(key, c);
  return c;
}

export function clearStampCache() {
  spriteCache.clear();
}
