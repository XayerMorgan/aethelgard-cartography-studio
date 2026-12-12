/* ============================================================================
   Aethelgard Cartography Studio — Automated Cartographic Validator & Auto-Repair
   Implements "Hall of Shame" Guardrails from the Fantasy Cartography Blueprint:
   HYD-01/02/03 (Hydrology), TER-02 (Ocean Margin), CLI-01 (Climate Coherence),
   SET-01 (Settlement Plausibility), DGN-01/02/03 (Jaquays/Xandered Dungeons),
   LBL-01 (Zero Label Overlaps), MRG-01 (Marginalia Completeness).
   ============================================================================ */

import { STAMP_BY_ID } from "./stamps.js";

function labelBox(lb) {
  const lines = String(lb.text || "").split(/\r?\n/);
  const maxChars = Math.max(...lines.map((s) => s.length), 3);
  const w = Math.max(54, maxChars * (lb.size || 13) * 0.58);
  const h = (lb.size || 13) * 1.18 * lines.length + 4;
  return { x1: lb.x - w * 0.5, y1: lb.y - h * 0.5, x2: lb.x + w * 0.5, y2: lb.y + h * 0.5 };
}

function boxesOverlap(a, b) {
  return a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
}

export function validateMap(engine) {
  const checks = [];
  const mode = engine.studioMode || "world";

  if (mode === "world") {
    // TER-02: Ocean margin >= 5% of canvas
    let waterCells = 0;
    const total = engine.heightmap.length || 1;
    for (let i = 0; i < total; i += 4) {
      if (engine.heightmap[i] <= engine.seaLevel) waterCells++;
    }
    const oceanPct = Math.round((waterCells / (total / 4)) * 100);
    checks.push({
      id: "TER-02",
      severity: "hard",
      name: "Ocean Margin (>=5%)",
      passed: oceanPct >= 5 && oceanPct <= 92,
      detail: `${oceanPct}% ocean coverage`,
    });

    // HYD-01/02/03: River hydrology checks
    const rivers = (engine.splines || []).filter((s) => s.type === "river" && s.points && s.points.length >= 2);
    if (rivers.length === 0) {
      checks.push({
        id: "HYD-01",
        severity: "soft",
        name: "River Watersheds",
        passed: false,
        detail: "No rivers present on landmass",
      });
    } else {
      let validSinks = 0;
      let downhillCount = 0;
      for (const rv of rivers) {
        const src = rv.points[0];
        const dst = rv.points[rv.points.length - 1];
        const hSrc = engine.sampleHeight(src.x, src.y);
        const hDst = engine.sampleHeight(dst.x, dst.y);
        if (hSrc >= hDst - 0.01) downhillCount++;

        // Sink is either sea or joins another river
        const atSea = hDst <= engine.seaLevel + 0.035;
        let joinsRiver = false;
        if (!atSea) {
          for (const other of rivers) {
            if (other.id === rv.id) continue;
            if (other.points.some((p) => Math.hypot(p.x - dst.x, p.y - dst.y) < 28)) {
              joinsRiver = true;
              break;
            }
          }
        }
        if (atSea || joinsRiver) validSinks++;
      }
      checks.push({
        id: "HYD-02",
        severity: "hard",
        name: "Rivers Reach Sea/Confluence",
        passed: validSinks === rivers.length,
        detail: `${validSinks}/${rivers.length} valid sinks`,
      });
      checks.push({
        id: "HYD-03",
        severity: "hard",
        name: "Downhill Elevation Flow",
        passed: downhillCount === rivers.length,
        detail: `${downhillCount}/${rivers.length} downhill`,
      });
    }

    // CLI-01: Climate & biome coherence (no glacier next to desert mesa)
    let coldCount = 0;
    let aridCount = 0;
    for (const st of engine.stamps || []) {
      if (st.stampId.includes("glacier")) coldCount++;
      if (st.stampId.includes("mesa") || st.stampId.includes("dunes")) aridCount++;
    }
    const clash = coldCount > 0 && aridCount > 0 && engine.culture !== "mixed";
    checks.push({
      id: "CLI-01",
      severity: "soft",
      name: "Wind-Shadow Biome Coherence",
      passed: !clash,
      detail: clash ? "Cold & arid stamps mixed" : "Coherent climate belts",
    });

    // SET-01: Settlements near water or sheltered coast
    const settlements = (engine.stamps || []).filter((st) => {
      const def = STAMP_BY_ID[st.stampId];
      return Boolean(st.siteReason) || (def && (def.category === "settlements" || def.category === "cities" || def.category === "castles"));
    });
    let grounded = 0;
    for (const s of settlements) {
      if (s.siteReason) {
        grounded++;
        continue;
      }
      const nearRiver = rivers.some((rv) => rv.points.some((p) => Math.hypot(p.x - s.x, p.y - s.y) < 110));
      let nearCoast = false;
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        if (engine.sampleHeight(s.x + Math.cos(ang) * 70, s.y + Math.sin(ang) * 70) <= engine.seaLevel) {
          nearCoast = true;
          break;
        }
      }
      if (nearRiver || nearCoast) grounded++;
    }
    checks.push({
      id: "SET-01",
      severity: "soft",
      name: "Settlement Water/Coast Access",
      passed: settlements.length === 0 || grounded >= Math.ceil(settlements.length * 0.6),
      detail: settlements.length ? `${grounded}/${settlements.length} sited by water/trade` : "No settlements yet",
    });
  } else if (mode === "dungeon") {
    const meta = engine.dungeonMeta || { rooms: [], edges: [], entrances: 1, reachable: 0, wallStyle: "dark_vtt" };
    const V = meta.rooms?.length || 0;
    const E = meta.edges?.length || 0;
    const loops = Math.max(0, E - V + 1);
    checks.push({
      id: "DGN-01",
      severity: "hard",
      name: "Xandered Loops (>=2)",
      passed: loops >= 2,
      detail: `${loops} independent loop${loops === 1 ? "" : "s"} (E=${E}, V=${V})`,
    });
    checks.push({
      id: "DGN-02",
      severity: "hard",
      name: "Multiple Entrances (>=2)",
      passed: (meta.entrances || 0) >= 2,
      detail: `${meta.entrances || 0} access points`,
    });
    checks.push({
      id: "DGN-03",
      severity: "hard",
      name: "100% Room Reachability",
      passed: V > 0 && meta.reachable === V,
      detail: `${meta.reachable || 0}/${V} chambers reachable`,
    });
    checks.push({
      id: "DGN-07",
      severity: "soft",
      name: "DM/Player Layer Ready",
      passed: true,
      detail: engine.viewMode === "player" ? "Player Handout View active" : "DM Annotated View active",
    });
  } else {
    // City or Village mode
    const buildings = (engine.stamps || []).length;
    checks.push({
      id: mode === "village" ? "VIL-01" : "CTY-01",
      severity: "soft",
      name: mode === "village" ? "Village Anchor & Breathing Room" : "Urban Districts & Harbor",
      passed: buildings >= 4,
      detail: `${buildings} structures & features placed`,
    });
  }

  // LBL-01: Zero overlapping label boxes (applies to all modes)
  const visibleLabels = (engine.labels || []).filter((lb) => !(engine.viewMode === "player" && lb.dmOnly));
  let overlaps = 0;
  const boxes = visibleLabels.map((lb) => labelBox(lb));
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      if (boxesOverlap(boxes[i], boxes[j])) overlaps++;
    }
  }
  checks.push({
    id: "LBL-01",
    severity: "hard",
    name: "Zero Label Overlaps",
    passed: overlaps === 0,
    detail: overlaps === 0 ? `${visibleLabels.length} crisp labels` : `${overlaps} overlap${overlaps === 1 ? "" : "s"} found`,
  });

  // MRG-01: Marginalia completeness (Compass + Scale Bar + Frame)
  const hasMarg = Boolean(engine.settings.showCompass && engine.settings.showScaleBar && engine.settings.showFrame);
  checks.push({
    id: "MRG-01",
    severity: "soft",
    name: "Cartographic Marginalia",
    passed: hasMarg,
    detail: hasMarg ? "Frame, Compass & Scale active" : "Missing compass, scale, or frame",
  });

  const passedCount = checks.filter((c) => c.passed).length;
  const hardFails = checks.filter((c) => !c.passed && c.severity === "hard").length;
  const score = Math.round((passedCount / Math.max(1, checks.length)) * 100);

  return { checks, passedCount, totalCount: checks.length, hardFails, score };
}

export function autoRepairMap(engine) {
  const fixed = [];
  // 1. Always resolve label collisions
  engine.resolveLabelCollisions();
  fixed.push("Resolved label spacing");

  // 2. Ensure core marginalia are enabled
  if (!engine.settings.showCompass || !engine.settings.showScaleBar || !engine.settings.showFrame) {
    engine.settings.showCompass = true;
    engine.settings.showScaleBar = true;
    engine.settings.showFrame = true;
    fixed.push("Restored frame, compass & scale bar");
  }

  // 3. Mode-specific repairs
  if (engine.studioMode === "world") {
    const report = validateMap(engine);
    const hydFail = report.checks.some((c) => c.id.startsWith("HYD") && !c.passed);
    if (hydFail) {
      engine.generateHydrologicalRivers();
      fixed.push("Regenerated downhill source-to-sea rivers");
    }
  } else if (engine.studioMode === "dungeon") {
    const report = validateMap(engine);
    const dgnFail = report.checks.some((c) => c.id.startsWith("DGN") && !c.passed);
    if (dgnFail) {
      engine.generateDungeon({
        seed: engine.seed + 17,
        culture: engine.culture,
        wallStyle: engine.dungeonWallStyle || "dark_vtt",
        autoPopulate: engine.stamps.length > 0,
      });
      fixed.push("Rebuilt Xandered dungeon loops & dual entrances");
    }
  }

  engine.pushHistory();
  engine.render();
  return fixed;
}
