import { STAMP_BY_ID } from "./stamps.js";

export function visibleObjects(engine, include = engine.settings.showStamps) {
  return include ? engine.stamps.filter(st => {
    const def = STAMP_BY_ID[st.stampId];
    return def && !def.dmOnly && !st.dmOnly && st.opacity !== 0 && engine.isStampVisible(st);
  }) : [];
}

// Use the same derived surface in WebGL, OBJ, Blender and heightmap exports.
// The editor height field stays untouched, so hiding a layer is reversible.
export function buildRelief(eng, includeObjects = eng.settings.showStamps) {
  const cols = eng.gridW, rows = eng.gridH;
  if (["dungeon", "interior"].includes(eng.studioMode)) return eng.heightmap.slice();
  // 1. Sample base heightmap & check relief range
  const elev = new Float32Array(cols * rows);
  let minLand = 1, maxLand = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const h = eng.heightmap[r * cols + c];
      elev[r * cols + c] = h;
      if (h >= eng.seaLevel) {
        if (h < minLand) minLand = h;
        if (h > maxLand) maxLand = h;
      }
    }
  }

  // 1B. If the outdoor map is flat (e.g. Camp / Village / inland City), synthesize NWN2 rolling perimeter hills
  // while keeping the central camp/town plaza flat & walkable!
  if (["camp","city","village"].includes(eng.studioMode) && (maxLand - minLand) < 0.09) {
    const s = (eng.seed % 1000) * 0.013;
    for (let r = 0; r < rows; r++) {
      const v = r / (rows - 1);
      for (let c = 0; c < cols; c++) {
        const u = c / (cols - 1);
        const idx = r * cols + c;
        if (elev[idx] < eng.seaLevel) continue;
        const distFromCenter = Math.hypot((u - 0.5) * 1.4, (v - 0.5) * 1.2);
        const rimFactor = Math.max(0, Math.min(1, (distFromCenter - 0.22) * 1.55));
        const hill =
          0.5 * Math.sin(u * 6.5 + s) * Math.cos(v * 5.2 - s) +
          0.3 * Math.sin((u + v) * 11.0 + s * 2) +
          0.2 * Math.cos((u - v) * 15.0);
        elev[idx] = Math.min(0.98, elev[idx] + rimFactor * (0.14 + 0.11 * Math.max(0, hill + 0.35)));
      }
    }
  }

  // 2. Boost 3D elevation under placed Mountain & Hill stamps
  for (const st of visibleObjects(eng, includeObjects)) {
    const def = STAMP_BY_ID[st.stampId];
    if (!def) continue;
    const isMtn = def.category === "mountains";
    const isHill = def.category === "hills";
    if (!isMtn && !isHill) continue;
    const cu = st.x / eng.mapW;
    const cv = st.y / eng.mapH;
    const rad = (isMtn ? 0.045 : 0.036) * (st.scale || 1);
    const boost = (isMtn ? 0.24 : 0.10) * Math.min(1.6, st.scale || 1);
    const minC = Math.max(0, Math.floor((cu - rad * 2) * cols));
    const maxC = Math.min(cols - 1, Math.ceil((cu + rad * 2) * cols));
    const minR = Math.max(0, Math.floor((cv - rad * 2) * rows));
    const maxR = Math.min(rows - 1, Math.ceil((cv + rad * 2) * rows));
    for (let r = minR; r <= maxR; r++) {
      const dv = r / (rows - 1) - cv;
      for (let c = minC; c <= maxC; c++) {
        const du = c / (cols - 1) - cu;
        const d2 = du * du + dv * dv;
        if (d2 < rad * rad * 3.5) {
          elev[r * cols + c] = Math.min(1.0, elev[r * cols + c] + boost * Math.exp(-d2 / (rad * rad * 0.85)));
        }
      }
    }
  }


  // Use distance to the nearest segment so long, sparse paths cut a
  // continuous valley and densely sampled rivers don't create deep pits.
  const valleys = new Float32Array(elev.length);
  const radius = 3.5;
  for (const sp of eng.settings.showSplines ? eng.splines : []) {
    if (sp.type !== "river") continue;
    for (let i = 1; i < sp.points.length; i++) {
      const a = sp.points[i-1], b = sp.points[i];
      const ax = a.x / eng.mapW * (cols-1), ay = a.y / eng.mapH * (rows-1);
      const bx = b.x / eng.mapW * (cols-1), by = b.y / eng.mapH * (rows-1);
      const x0 = Math.max(0, Math.floor(Math.min(ax,bx)-radius));
      const x1 = Math.min(cols-1, Math.ceil(Math.max(ax,bx)+radius));
      const y0 = Math.max(0, Math.floor(Math.min(ay,by)-radius));
      const y1 = Math.min(rows-1, Math.ceil(Math.max(ay,by)+radius));
      for (let y=y0; y<=y1; y++) for (let x=x0; x<=x1; x++) {
        const d = eng.distPointToSegment(x,y,ax,ay,bx,by);
        const idx = y*cols+x;
        if (d < radius) valleys[idx] = Math.max(valleys[idx], 0.055 * Math.exp(-d*d/3.6));
      }
    }
  }
  for (let i=0; i<elev.length; i++) elev[i] = Math.max(0, elev[i]-valleys[i]);
  return elev;
}
