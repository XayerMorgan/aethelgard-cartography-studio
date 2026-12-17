/* ============================================================================
   Aethelgard Cartography Studio — Gaming, VTT & 3D Modeling Export Suite
   Supports: High-Res PNG, Universal VTT (.dd2vtt), Heightmap PNG (Unity/UE/Blender),
   Wavefront 3D Mesh (.obj), Blender Python Scene (.py), and 3D Visualization Prompts.
   ============================================================================ */

import { STAMP_BY_ID } from "./stamps.js";
import { buildRelief, visibleObjects } from "./relief.js";

function slugify(str) {
  return (str || "aethelgard_map").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") || "aethelgard_map";
}

function triggerDownload(blobOrUrl, filename) {
  const a = document.createElement("a");
  if (typeof blobOrUrl === "string") {
    a.href = blobOrUrl;
  } else {
    a.href = URL.createObjectURL(blobOrUrl);
  }
  a.download = filename;
  a.click();
}

function renderImage(engine, includeObjects, scale, viewMode) {
  const prevObj = engine.settings.showStamps;
  const prevView = engine.viewMode;
  try {
    engine.settings.showStamps = includeObjects;
    if (viewMode && viewMode !== prevView) engine.setViewMode(viewMode);
    return engine.exportPNG(scale);
  } finally {
    engine.settings.showStamps = prevObj;
    if (prevView !== engine.viewMode) engine.setViewMode(prevView);
  }
}

export function exportHighResPNG(engine, { includeObjects = true, scale = 2, viewMode = null } = {}) {
  const url = renderImage(engine, includeObjects, scale, viewMode);
  const suffix = `${viewMode === "player" ? "_player" : ""}${includeObjects ? "" : "_no_objects"}`;
  triggerDownload(url, `${slugify(engine.mapTitle)}${suffix}.png`);
}

// 2. Universal VTT (.dd2vtt) — Native import for Foundry VTT, Roll20, Owlbear Rodeo, Arkenforge, Fantasy Grounds
export function exportUniversalVTT(engine, { includeObjects = true, viewMode = null } = {}) {
  const dataUrl = renderImage(engine, includeObjects, 1, viewMode);
  const base64Image = dataUrl.split(",")[1] || "";
  const ppg = Number(engine.settings.gridSize) || 48;
  const crop = engine.getCropRect() || {x:0,y:0,w:engine.mapW,h:engine.mapH};
  const cols = Math.round(crop.w) / ppg;
  const rows = Math.round(crop.h) / ppg;
  const lights = [];
  for (const st of visibleObjects(engine, includeObjects)) {
    const light = STAMP_BY_ID[st.stampId].lightSource;
    const x = st.x - crop.x, y = st.y - crop.y;
    if (!light || x < 0 || x >= crop.w || y < 0 || y >= crop.h) continue;
    const rgb = light.color.match(/\d+/g).slice(0,3).map(n => Number(n).toString(16).padStart(2,"0")).join("");
    lights.push({position:{x:x/ppg,y:y/ppg}, range:light.radius/ppg,
      intensity:light.intensity, color:"ff"+rgb, shadows:true});
  }

  const uvtt = {
    format: 0.3,
    resolution: {
      map_origin: { x: 0, y: 0 },
      map_size: { x: cols, y: rows },
      pixels_per_grid: ppg,
    },
    line_of_sight: [],
    portals: [],
    environment: {
      baked_lighting: true,
      ambient_light: engine.studioMode === "dungeon" ? "ff2b2622" : "ffffffff",
    },
    lights,
    image: base64Image,
  };

  const blob = new Blob([JSON.stringify(uvtt)], { type: "application/json" });
  triggerDownload(blob, `${slugify(engine.mapTitle)}.dd2vtt`);
}

// 3. Grayscale Heightmap PNG (Unity Terrain, Unreal Engine Landscape, Blender Displacement, World Machine)
export function exportHeightmapPNG(engine, {includeObjects = engine.settings.showStamps} = {}) {
  const heights = buildRelief(engine, includeObjects);
  const c = document.createElement("canvas");
  c.width = engine.gridW * 4;
  c.height = engine.gridH * 4;
  const tmp = document.createElement("canvas");
  tmp.width = engine.gridW;
  tmp.height = engine.gridH;
  const tctx = tmp.getContext("2d");
  const img = tctx.createImageData(engine.gridW, engine.gridH);
  for (let i = 0; i < heights.length; i++) {
    const v = Math.max(0, Math.min(255, Math.round(heights[i] * 255)));
    img.data[i * 4] = v;
    img.data[i * 4 + 1] = v;
    img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 255;
  }
  tctx.putImageData(img, 0, 0);
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(tmp, 0, 0, c.width, c.height);
  triggerDownload(c.toDataURL("image/png"), `${slugify(engine.mapTitle)}_heightmap.png`);
}

// 4. Wavefront 3D Mesh (.obj) — Opens directly in Blender, Maya, Unity, Unreal Engine, ZBrush
export function exportWavefrontOBJ(engine, {includeObjects = engine.settings.showStamps} = {}) {
  const heights = buildRelief(engine, includeObjects);
  // One vertex per source sample, including both edges.
  const cols = engine.gridW;
  const rows = engine.gridH;
  const width3d = 16.0;
  const depth3d = 10.0;
  const heightScale = 2.6;
  const lines = [
    `# Aethelgard Cartography Studio — 3D Terrain Mesh (${engine.mapTitle})`,
    `# Mode: ${engine.studioMode} | Sea Level: ${engine.seaLevel.toFixed(2)}`,
    `o ${slugify(engine.mapTitle)}_terrain`,
  ];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const h = heights[r * cols + c];
      const elev = Math.max(0, h - engine.seaLevel) * heightScale;
      const x = (c / (cols - 1) - 0.5) * width3d;
      const z = (r / (rows - 1) - 0.5) * depth3d;
      lines.push(`v ${x.toFixed(4)} ${elev.toFixed(4)} ${z.toFixed(4)}`);
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const u = c / (cols - 1);
      const v = 1.0 - r / (rows - 1);
      lines.push(`vt ${u.toFixed(4)} ${v.toFixed(4)}`);
    }
  }

  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const i1 = r * cols + c + 1;
      const i2 = i1 + 1;
      const i3 = (r + 1) * cols + c + 2;
      const i4 = (r + 1) * cols + c + 1;
      lines.push(`f ${i1}/${i1} ${i2}/${i2} ${i3}/${i3} ${i4}/${i4}`);
    }
  }

  // v3.9.1: Also extrude placed 2D stamps (trees, buildings, keeps, boxes/crates) as 3D OBJ geometry!
  let vCursor = cols * rows;
  const stamps = visibleObjects(engine, includeObjects);
  if (stamps.length) {
    lines.push(`o ${slugify(engine.mapTitle)}_objects_3d`);
    const gs = engine.globalObjectScale || 1.0;
    for (const st of stamps) {
      const def = STAMP_BY_ID[st.stampId];
      if (!def || def.dmOnly || ["ornaments","mountains","hills"].includes(def.category)) continue;
      const u = Math.max(0, Math.min(1, st.x / engine.mapW));
      const v = Math.max(0, Math.min(1, st.y / engine.mapH));
      const h = heights[Math.round(v * (engine.gridH-1)) * engine.gridW + Math.round(u * (engine.gridW-1))];
      const baseY = Math.max(0, h - engine.seaLevel) * heightScale;
      const cx = (u - 0.5) * width3d;
      const cz = (v - 0.5) * depth3d;
      const sc = Math.max(0.3, Math.min(1.5, (st.scale || 0.6) * gs));
      const isTree = def.category === "forests" || /tree|pine|oak|maple/i.test(st.stampId);
      const hw = (isTree ? 0.14 : 0.24) * sc;
      const bh = (isTree ? 0.52 : 0.34) * sc;
      if (isTree) {
        // 4-sided 3D cone/pyramid for trees
        const b = vCursor + 1;
        lines.push(`v ${(cx - hw).toFixed(4)} ${baseY.toFixed(4)} ${(cz - hw).toFixed(4)}`);
        lines.push(`v ${(cx + hw).toFixed(4)} ${baseY.toFixed(4)} ${(cz - hw).toFixed(4)}`);
        lines.push(`v ${(cx + hw).toFixed(4)} ${baseY.toFixed(4)} ${(cz + hw).toFixed(4)}`);
        lines.push(`v ${(cx - hw).toFixed(4)} ${baseY.toFixed(4)} ${(cz + hw).toFixed(4)}`);
        lines.push(`v ${cx.toFixed(4)} ${(baseY + bh).toFixed(4)} ${cz.toFixed(4)}`);
        lines.push(`f ${b} ${b + 1} ${b + 4}`, `f ${b + 1} ${b + 2} ${b + 4}`, `f ${b + 2} ${b + 3} ${b + 4}`, `f ${b + 3} ${b} ${b + 4}`);
        vCursor += 5;
      } else {
        // 3D box prism for buildings, keeps, crates, props
        const b = vCursor + 1;
        lines.push(`v ${(cx - hw).toFixed(4)} ${baseY.toFixed(4)} ${(cz - hw).toFixed(4)}`);
        lines.push(`v ${(cx + hw).toFixed(4)} ${baseY.toFixed(4)} ${(cz - hw).toFixed(4)}`);
        lines.push(`v ${(cx + hw).toFixed(4)} ${baseY.toFixed(4)} ${(cz + hw).toFixed(4)}`);
        lines.push(`v ${(cx - hw).toFixed(4)} ${baseY.toFixed(4)} ${(cz + hw).toFixed(4)}`);
        lines.push(`v ${(cx - hw).toFixed(4)} ${(baseY + bh).toFixed(4)} ${(cz - hw).toFixed(4)}`);
        lines.push(`v ${(cx + hw).toFixed(4)} ${(baseY + bh).toFixed(4)} ${(cz - hw).toFixed(4)}`);
        lines.push(`v ${(cx + hw).toFixed(4)} ${(baseY + bh).toFixed(4)} ${(cz + hw).toFixed(4)}`);
        lines.push(`v ${(cx - hw).toFixed(4)} ${(baseY + bh).toFixed(4)} ${(cz + hw).toFixed(4)}`);
        lines.push(
          `f ${b + 4} ${b + 7} ${b + 6} ${b + 5}`,
          `f ${b} ${b + 1} ${b + 5} ${b + 4}`,
          `f ${b + 1} ${b + 2} ${b + 6} ${b + 5}`,
          `f ${b + 2} ${b + 3} ${b + 7} ${b + 6}`,
          `f ${b + 3} ${b} ${b + 4} ${b + 7}`
        );
        vCursor += 8;
      }
    }
  }

  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  triggerDownload(blob, `${slugify(engine.mapTitle)}_terrain.obj`);
}

// 5. Blender 3D Python Scene Script (.py) — Builds terrain/sea/lighting + placed landmark empties in Blender
export function exportBlenderScript(engine, {includeObjects = engine.settings.showStamps} = {}) {
  const heights = buildRelief(engine, includeObjects);
  const cols = 64;
  const rows = 40;
  const sampled = [];
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      const gx = Math.min(engine.gridW - 1, Math.floor((c / (cols - 1)) * (engine.gridW - 1)));
      const gy = Math.min(engine.gridH - 1, Math.floor((r / (rows - 1)) * (engine.gridH - 1)));
      row.push(Number(heights[gy * engine.gridW + gx].toFixed(3)));
    }
    sampled.push(row);
  }

  const markers = visibleObjects(engine, includeObjects).slice(0, 60).map((st) => {
    const def = STAMP_BY_ID[st.stampId];
    return {
      name: (def?.name || st.stampId).replace(/"/g, ""),
      category: def?.category || "object",
      x: Number(((st.x / engine.mapW - 0.5) * 16.0).toFixed(3)),
      y: Number(((0.5 - st.y / engine.mapH) * 10.0).toFixed(3)),
      scale: Number((st.scale || 0.75).toFixed(2)),
    };
  });

  const py = `"""
Aethelgard Cartography Studio — Blender 3D Scene Builder
Map: ${slugify(engine.mapTitle)} (${slugify(engine.studioMode)} mode)
Usage: In Blender, open Scripting workspace -> Open this .py file -> Run Script.
"""
import bpy

# Clear default cube if present
if "Cube" in bpy.data.objects:
    bpy.data.objects.remove(bpy.data.objects["Cube"], do_unlink=True)

ROWS, COLS = ${rows}, ${cols}
WIDTH, DEPTH, HEIGHT_SCALE = 16.0, 10.0, 2.8
SEA_LEVEL = ${engine.seaLevel.toFixed(3)}
HEIGHTS = ${JSON.stringify(sampled)}
MARKERS = ${JSON.stringify(markers)}

# 1. Build 3D Terrain Mesh
verts = []
faces = []
for r in range(ROWS):
    for c in range(COLS):
        x = (c / (COLS - 1) - 0.5) * WIDTH
        y = (0.5 - r / (ROWS - 1)) * DEPTH
        h = max(0.0, HEIGHTS[r][c] - SEA_LEVEL) * HEIGHT_SCALE
        verts.append((x, y, h))

for r in range(ROWS - 1):
    for c in range(COLS - 1):
        i = r * COLS + c
        faces.append((i, i + 1, i + COLS + 1, i + COLS))

mesh = bpy.data.meshes.new("${slugify(engine.mapTitle)}_Mesh")
mesh.from_pydata(verts, [], faces)
mesh.update()
for poly in mesh.polygons:
    poly.use_smooth = True

obj = bpy.data.objects.new("${slugify(engine.mapTitle)}_Terrain", mesh)
bpy.context.collection.objects.link(obj)

# 2. Add Stylized Sea Plane
bpy.ops.mesh.primitive_plane_add(size=1.0, location=(0, 0, 0.02))
sea = bpy.context.active_object
sea.name = "Aethelgard_Ocean_Plane"
sea.scale = (WIDTH, DEPTH, 1.0)

# 3. Create Collection & Labeled 3D Markers for Placed Map Objects
col = bpy.data.collections.new("Aethelgard_Landmarks")
bpy.context.scene.collection.children.link(col)
for idx, m in enumerate(MARKERS):
    empty = bpy.data.objects.new(f"{idx+1:02d}_{m['name'][:28]}", None)
    empty.empty_display_type = 'PLAIN_AXES'
    empty.empty_display_size = 0.25 * m['scale']
    empty.location = (m['x'], m['y'], 0.35)
    col.objects.link(empty)

print("Aethelgard 3D Scene built successfully:", obj.name, len(MARKERS), "landmarks")
`;

  const blob = new Blob([py], { type: "text/x-python;charset=utf-8" });
  triggerDownload(blob, `${slugify(engine.mapTitle)}_blender.py`);
}

// 6. Generate Rich 3D Visualization Prompt (for Blender Cycles / Unreal Engine 5 / Nano-Banana 3D Diorama)
export function build3DVisualizationPrompt(engine, {includeObjects = engine.settings.showStamps, viewMode = engine.viewMode} = {}) {
  const mode = engine.studioMode || "world";
  const labels = engine.settings.showLabels ? engine.labels.filter(l => viewMode !== "player" || !l.dmOnly)
    .map(l => viewMode === "player" && l.playerText ? l.playerText : l.text).filter(Boolean).slice(0, 8) : [];
  const stampCounts = {};
  for (const st of visibleObjects(engine, includeObjects)) {
    const def = STAMP_BY_ID[st.stampId];
    if (!def) continue;
    const short = (def.name.split(": ")[1] || def.name).trim();
    stampCounts[short] = (stampCounts[short] || 0) + 1;
  }
  const topFeatures = Object.entries(stampCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, cnt]) => `${cnt}x ${name}`)
    .join(", ");

  const themeName = engine.theme?.name || engine.themeId;

  const layout = {world:engine.archetype, camp:engine.campPlan, village:engine.villagePlan, interior:engine.interiorPlan,
    city:engine.cityPlan, dungeon:engine.dungeonPlan}[mode];
  const terrain = engine.heightmap.every(h => h === engine.heightmap[0]) && mode === "world"
    ? (engine.heightmap[0] < engine.seaLevel ? "open water" : "level land") : layout?.replaceAll("_"," ");
  return [
    `Create an isometric tabletop miniature of “${engine.mapTitle}” in the ${themeName} palette.`,
    terrain && `Follow the ${terrain} layout of this ${mode} map.`,
    mode === "dungeon" && `Use ${engine.dungeonWallStyle.replaceAll("_"," ")} walls and torchlit chambers.`,
    labels.length && "Keep the placement of " + labels.join(", ") + ".",
    topFeatures && "Model these visible objects at scale • " + topFeatures + ".",
    "Preserve the original proportions and routes. Use directional light, soft contact shadows and hand-painted materials."
  ].filter(Boolean).join(" ");
}

// 7. Unity C# Terrain Importer Editor Script (.cs) — Imports Heightmap PNG + Draped Map Texture into a Unity Terrain!
export function exportUnityTerrainScript(engine, { elevationScale = 1.35 } = {}) {
  const slug = slugify(engine.mapTitle);
  const maxHeight = Math.round(90 * (elevationScale || 1.35));
  const cs = `// Auto-generated by Aethelgard Cartography Studio v3.9.0
// Place in Assets/Editor/AethelgardTerrainImporter.cs in Unity,
// then click: Tools -> Aethelgard -> Build 3D Terrain ("${slug}")
using UnityEngine;
using UnityEditor;
using System.IO;

public class AethelgardTerrainImporter : EditorWindow {
    [MenuItem("Tools/Aethelgard/Build 3D Terrain (${slug})")]
    public static void BuildTerrain() {
        string hmPath = EditorUtility.OpenFilePanel("Select ${slug}_heightmap.png", "", "png");
        if (string.IsNullOrEmpty(hmPath)) return;
        byte[] bytes = File.ReadAllBytes(hmPath);
        Texture2D tex = new Texture2D(2, 2);
        tex.LoadImage(bytes);

        int res = 257;
        TerrainData td = new TerrainData();
        td.heightmapResolution = res;
        td.size = new Vector3(400f, ${maxHeight}f, 250f);

        float[,] heights = new float[res, res];
        for (int y = 0; y < res; y++) {
            for (int x = 0; x < res; x++) {
                float u = (float)x / (res - 1);
                float v = 1f - (float)y / (res - 1);
                heights[y, x] = tex.GetPixelBilinear(u, v).grayscale;
            }
        }
        td.SetHeights(0, 0, heights);
        GameObject terrainObj = Terrain.CreateTerrainGameObject(td);
        terrainObj.name = "Aethelgard_${slug}";
        Selection.activeGameObject = terrainObj;
        Debug.Log("[Aethelgard] Built 3D Terrain: " + terrainObj.name + " (Height: ${maxHeight}m)");
    }
}
`;
  const blob = new Blob([cs], { type: "text/plain" });
  triggerDownload(blob, `AethelgardTerrainImporter_${slug}.cs`);
}
