/* ============================================================================
   Aethelgard Cartography Studio — High-Craft Hand-Inked Stamp Library (318 Stamps)
   Original Stylistic Models: Sovereign Atlas, Chronicler's Vellum & Draftsman Ink
   ============================================================================ */

import { SeededRNG } from "./noise.js";

export const STAMP_CATEGORIES = [
  { id: "painted",     name: "Painted LEGO Art",      icon: "🎨" },
  { id: "mountains",   name: "Mountains & Peaks",     icon: "⛰" },
  { id: "hills",       name: "Hills & Badlands",      icon: "〰" },
  { id: "forests",     name: "Forests & Flora",       icon: "🌲" },
  { id: "settlements", name: "Cities & Castles",      icon: "🏰" },
  { id: "ruins",       name: "Ruins & Landmarks",     icon: "🏛" },
  { id: "nautical",    name: "Nautical & Monsters",   icon: "⛵" },
  { id: "topdown",     name: "Top-Down Town & Keep",  icon: "🏘" },
  { id: "dungeon",     name: "Dungeon & Interior",    icon: "⚔" },
  { id: "ornaments",   name: "Ornaments & Heraldry",  icon: "🧭" },
  { id: "factions",    name: "Factions & POIs",       icon: "🐉" },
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
};

const paintedImgCache = new Map();
const paintedReadyListeners = [];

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
      for (const fn of paintedReadyListeners) {
        try { fn(key); } catch {}
      }
    };
    img.src = def.src;
    paintedImgCache.set(key, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

// Kick off eager preloading of all Nano-Banana LEGO sprites
if (typeof Image !== "undefined") {
  Object.keys(PAINTED_SPRITE_ASSETS).forEach((k) => getPaintedSpriteImage(k));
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
  let idx = 1;

  const addGroup = (category, baseName, variants, renderer, baseProps) => {
    for (let i = 0; i < variants.length; i++) {
      const v = variants[i];
      catalog.push({
        id: `${category}_${idx++}`,
        category,
        name: `${baseName}: ${v.label}`,
        tags: `${category} ${baseName.toLowerCase()} ${v.label.toLowerCase()} ${v.tags || ""}`,
        renderer,
        seed: idx * 7919 + i * 104729,
        baseWidth: v.w || baseProps.w || 96,
        baseHeight: v.h || baseProps.h || 84,
        props: { ...baseProps, ...(v.props || {}) },
      });
    }
  };

  // 0. NANO-BANANA PAINTED LEGO ART PACK (8 Flagship Illustrated Sprites)
  for (const [key, def] of Object.entries(PAINTED_SPRITE_ASSETS)) {
    catalog.push({
      id: key,
      category: "painted",
      name: `Painted LEGO: ${def.label}`,
      tags: def.tags,
      baseWidth: def.w,
      baseHeight: def.h,
      props: { paintedKey: key, kind: key },
      renderer: null,
      seed: 1000,
    });
  }

  // 1. MOUNTAINS & PEAKS (36 stamps)
  const mtnVariants = [
    { label: "Alpine Peak I", props: { peaks: 1, snow: true, tall: true } },
    { label: "Alpine Peak II", props: { peaks: 1, snow: true } },
    { label: "Twin Snow Peaks", props: { peaks: 2, snow: true } },
    { label: "High Spine Range", props: { peaks: 3, snow: true, tall: true }, w: 124, h: 92 },
    { label: "Glacier Spire", props: { peaks: 1, snow: true, tall: true, denseHatch: true } },
    { label: "Frosthorn Ridge", props: { peaks: 3, snow: true }, w: 120, h: 88 },
    { label: "Iron Crag I", props: { peaks: 1, denseHatch: true } },
    { label: "Iron Crag II", props: { peaks: 2, denseHatch: true } },
    { label: "Misty Range I", props: { peaks: 3 }, w: 118, h: 88 },
    { label: "Misty Range II", props: { peaks: 3, tall: true }, w: 124, h: 94 },
    { label: "Jagged Fang", props: { peaks: 1, tall: true } },
    { label: "Ashen Volcano", props: { peaks: 1, volcano: true, tall: true } },
    { label: "Ashen Caldera", props: { peaks: 2, volcano: true } },
    { label: "Smoldering Ridge", props: { peaks: 3, volcano: true }, w: 122, h: 90 },
    { label: "Red Mesa", props: { peaks: 1, mesa: true } },
    { label: "Canyon Plateau", props: { peaks: 2, mesa: true }, w: 116, h: 80 },
    { label: "Twin Buttes", props: { peaks: 2, mesa: true } },
    { label: "Basalt Monolith", props: { peaks: 1, tall: true, denseHatch: true } },
  ];
  addGroup("mountains", "Chronicler Ink", mtnVariants, renderMountain, { w: 98, h: 84 });
  addGroup("mountains", "Sovereign Relief", mtnVariants.map((v) => ({ ...v, label: `${v.label} (Heavy)` })), renderMountain, { w: 106, h: 88, denseHatch: true });

  // 2. HILLS & BADLANDS (30 stamps)
  const hillBase = [
    { label: "Single Knoll", props: { count: 1 } },
    { label: "Rolling Downs", props: { count: 2 } },
    { label: "Highland Chain", props: { count: 3 }, w: 112, h: 72 },
    { label: "Barrow Mound", props: { count: 1, barrows: true } },
    { label: "Ancient Barrows", props: { count: 3, barrows: true }, w: 112, h: 74 },
    { label: "Desert Dune I", props: { count: 1, dune: true } },
    { label: "Shifting Sands", props: { count: 2, dune: true } },
    { label: "Great Erg Dunes", props: { count: 3, dune: true }, w: 114, h: 68 },
    { label: "Chalk Bluffs", props: { count: 2 } },
    { label: "Moorland Tor", props: { count: 3 } },
  ];
  addGroup("hills", "Meadow", hillBase, renderHill, { w: 94, h: 68 });
  addGroup("hills", "Highland", hillBase, renderHill, { w: 102, h: 72 });
  addGroup("hills", "Badlands", hillBase, renderHill, { w: 108, h: 74 });

  // 3. FORESTS & FLORA (36 stamps)
  const treeBase = [
    { label: "Lone Pine", props: { style: "pine", cluster: 1 } },
    { label: "Pine Thicket", props: { style: "pine", cluster: 3 } },
    { label: "Taiga Timberland", props: { style: "pine", cluster: 5 }, w: 114, h: 84 },
    { label: "Ancient Oak", props: { style: "oak", cluster: 1 } },
    { label: "Oak Grove", props: { style: "oak", cluster: 3 } },
    { label: "Deepwood Canopy", props: { style: "oak", cluster: 5 }, w: 116, h: 84 },
    { label: "Autumn Copse", props: { style: "oak", cluster: 3, autumn: true } },
    { label: "Golden Weald", props: { style: "oak", cluster: 5, autumn: true }, w: 116, h: 84 },
    { label: "Swamp Cypress", props: { style: "oak", cluster: 3, swamp: true } },
    { label: "Blighted Deadwood", props: { style: "dead", cluster: 3, dead: true } },
    { label: "Oasis Palms", props: { style: "palm", cluster: 3, palm: true } },
    { label: "Shadowwood Tangle", props: { style: "pine", cluster: 5, swamp: true }, w: 116, h: 86 },
  ];
  addGroup("forests", "Woodland", treeBase, renderTree, { w: 86, h: 78 });
  addGroup("forests", "Wildwood", treeBase, renderTree, { w: 94, h: 84 });
  addGroup("forests", "Old Forest", treeBase, renderTree, { w: 102, h: 88 });

  // 4. CITIES, CASTLES & KEEPS (40 stamps)
  const cityBase = [
    { label: "Walled Capital", props: { kind: "capital" }, w: 118, h: 98 },
    { label: "Crimson Citadel", props: { kind: "capital", roofColor: "#A63429" }, w: 120, h: 100 },
    { label: "Ivory Spire City", props: { kind: "capital", roofColor: "#486882" }, w: 120, h: 100 },
    { label: "Stone Fortress", props: { kind: "castle" }, w: 104, h: 92 },
    { label: "Border Keep", props: { kind: "castle", roofColor: "#5E6B47" }, w: 100, h: 90 },
    { label: "Market Town", props: { kind: "town" }, w: 96, h: 82 },
    { label: "Timber Village", props: { kind: "village" }, w: 84, h: 72 },
    { label: "Watchtower", props: { kind: "tower" }, w: 72, h: 88 },
    { label: "Coastal Lighthouse", props: { kind: "lighthouse" }, w: 72, h: 90 },
    { label: "Stone Bridge", props: { kind: "bridge" }, w: 94, h: 66 },
  ];
  addGroup("settlements", "Imperial", cityBase, renderSettlement, {});
  addGroup("settlements", "Northern", cityBase.map((v) => ({ ...v, props: { ...v.props, roofColor: "#4F5D6B" } })), renderSettlement, {});
  addGroup("settlements", "Southern", cityBase.map((v) => ({ ...v, props: { ...v.props, roofColor: "#C46E35" } })), renderSettlement, {});
  addGroup("settlements", "Guild Cities", cityBase.map((v) => ({ ...v, props: { ...v.props, roofColor: "#3D7367" } })), renderSettlement, {});

  // 5. RUINS & LANDMARKS (32 stamps)
  const ruinBase = [
    { label: "Shattered Keep", props: { kind: "ruin" } },
    { label: "Fallen Watchtower", props: { kind: "ruin" } },
    { label: "Standing Stones", props: { kind: "stonecircle" } },
    { label: "Druid Henge", props: { kind: "stonecircle" } },
    { label: "Ancient Obelisk", props: { kind: "obelisk" } },
    { label: "Waystone Monolith", props: { kind: "obelisk" } },
    { label: "Sunken Temple", props: { kind: "ruin" } },
    { label: "Crumbling Aqueduct", props: { kind: "ruin" } },
  ];
  addGroup("ruins", "Ancient", ruinBase, renderRuin, { w: 88, h: 82 });
  addGroup("ruins", "Overgrown", ruinBase, renderRuin, { w: 92, h: 84 });
  addGroup("ruins", "Cursed", ruinBase, renderRuin, { w: 90, h: 84 });
  addGroup("ruins", "Elder Age", ruinBase, renderRuin, { w: 94, h: 86 });

  // 6. NAUTICAL & SEA MONSTERS (30 stamps)
  const seaBase = [
    { label: "Royal Galleon", props: { kind: "ship" } },
    { label: "Northern Longship", props: { kind: "longship" } },
    { label: "Merchant Caravel", props: { kind: "ship" } },
    { label: "Sea Serpent", props: { kind: "serpent" } },
    { label: "Abyssal Leviathan", props: { kind: "serpent" } },
    { label: "Maelstrom Whirlpool", props: { kind: "whirlpool" } },
  ];
  addGroup("nautical", "High Seas", seaBase, renderNautical, { w: 94, h: 78 });
  addGroup("nautical", "Sovereign Strait", seaBase, renderNautical, { w: 98, h: 80 });
  addGroup("nautical", "Azure Deep", seaBase, renderNautical, { w: 92, h: 76 });
  addGroup("nautical", "Frost Sea", seaBase, renderNautical, { w: 96, h: 78 });
  addGroup("nautical", "Corsair", seaBase, renderNautical, { w: 90, h: 76 });

  // 7. TOP-DOWN TOWN / DRAFTSMAN ARCHITECTURAL (36 stamps)
  const topBase = [
    { label: "Slate Cottage", props: { kind: "house" } },
    { label: "Thatched Hut", props: { kind: "house", thatch: true } },
    { label: "Noble Manor", props: { kind: "house", large: true } },
    { label: "Timber Longhouse", props: { kind: "house", large: true, thatch: true } },
    { label: "Round Bastion Tower", props: { kind: "round_tower" } },
    { label: "War Camp Pavilion", props: { kind: "tent" } },
  ];
  addGroup("topdown", "Village", topBase, renderTopDown, { w: 86, h: 76 });
  addGroup("topdown", "Burg", topBase, renderTopDown, { w: 92, h: 80 });
  addGroup("topdown", "Citadel", topBase, renderTopDown, { w: 96, h: 84 });
  addGroup("topdown", "Harbor", topBase, renderTopDown, { w: 88, h: 78 });
  addGroup("topdown", "Encampment", topBase, renderTopDown, { w: 84, h: 74 });
  addGroup("topdown", "District", topBase, renderTopDown, { w: 94, h: 82 });

  // 8. DUNGEON & INTERIOR (30 stamps)
  const dungBase = [
    { label: "Stone Altar", props: { kind: "altar" } },
    { label: "Ritual Dais", props: { kind: "altar" } },
    { label: "Descend Stairs", props: { kind: "stairs" } },
    { label: "Carved Pillar", props: { kind: "pillar" } },
    { label: "Arcane Summoning Circle", props: { kind: "circle" } },
  ];
  addGroup("dungeon", "Crypt", dungBase, renderDungeonProp, { w: 84, h: 74 });
  addGroup("dungeon", "Sanctum", dungBase, renderDungeonProp, { w: 88, h: 78 });
  addGroup("dungeon", "Vault", dungBase, renderDungeonProp, { w: 86, h: 76 });
  addGroup("dungeon", "Cavern", dungBase, renderDungeonProp, { w: 84, h: 74 });
  addGroup("dungeon", "Stronghold", dungBase, renderDungeonProp, { w: 90, h: 80 });
  addGroup("dungeon", "Labyrinth", dungBase, renderDungeonProp, { w: 86, h: 76 });

  // 9. CARTOGRAPHIC ORNAMENTS (24 stamps)
  const ornBase = [
    { label: "8-Point Compass Rose", props: { kind: "compass", points: 8 }, w: 112, h: 112 },
    { label: "16-Point Navigator Rose", props: { kind: "compass", points: 16 }, w: 120, h: 120 },
    { label: "Crossed Swords Battle", props: { kind: "swords" }, w: 76, h: 76 },
    { label: "Royal Heraldic Shield", props: { kind: "shield" }, w: 78, h: 82 },
  ];
  addGroup("ornaments", "Royal", ornBase, renderOrnament, {});
  addGroup("ornaments", "Antique", ornBase, renderOrnament, {});
  addGroup("ornaments", "Guild", ornBase, renderOrnament, {});
  addGroup("ornaments", "Atlas", ornBase, renderOrnament, {});
  addGroup("ornaments", "Heraldic", ornBase, renderOrnament, {});
  addGroup("ornaments", "Gilded", ornBase, renderOrnament, {});

  // 10. FACTIONS & POINTS OF INTEREST (24 stamps)
  const facBase = [
    { label: "Dragon Lair", props: { kind: "dragon" } },
    { label: "Dwarven Mountain Gate", props: { kind: "dwarven_gate" } },
    { label: "Elven Crystal Spire", props: { kind: "spire" } },
    { label: "Arcane Wizard Tower", props: { kind: "spire" } },
  ];
  addGroup("factions", "Western", facBase, renderFactionPOI, { w: 94, h: 86 });
  addGroup("factions", "Northern", facBase, renderFactionPOI, { w: 94, h: 86 });
  addGroup("factions", "Eastern", facBase, renderFactionPOI, { w: 94, h: 86 });
  addGroup("factions", "Shadowlands", facBase, renderFactionPOI, { w: 94, h: 86 });
  addGroup("factions", "High Realm", facBase, renderFactionPOI, { w: 94, h: 86 });
  addGroup("factions", "Mythic", facBase, renderFactionPOI, { w: 94, h: 86 });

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
