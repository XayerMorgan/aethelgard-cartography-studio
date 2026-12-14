/* ============================================================================
   Aethelgard Cartography Studio — Gaming, VTT & 3D Modeling Export Suite
   Supports: High-Res PNG, Universal VTT (.dd2vtt), Heightmap PNG (Unity/UE/Blender),
   Wavefront 3D Mesh (.obj), Blender Python Scene (.py), and 3D Visualization Prompts.
   ============================================================================ */

import { STAMP_BY_ID } from "./stamps.js";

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

// 1. High-Res PNG Export (Optional: hide objects layer; supports DM Annotated vs. Player Handout per Blueprint DGN-07)
export function exportHighResPNG(engine, { includeObjects = true, scale = 2, viewMode = null } = {}) {
  const prevObj = engine.settings.showStamps;
  const prevView = engine.viewMode;
  engine.settings.showStamps = includeObjects;
  if (viewMode && viewMode !== prevView) engine.setViewMode(viewMode);
  const url = engine.exportPNG(scale);
  engine.settings.showStamps = prevObj;
  if (viewMode && viewMode !== prevView) engine.setViewMode(prevView);
  else engine.render();
  const suffix = `${viewMode === "player" ? "_player" : ""}${includeObjects ? "" : "_no_objects"}`;
  triggerDownload(url, `${slugify(engine.mapTitle)}${suffix}.png`);
}

// 2. Universal VTT (.dd2vtt) — Native import for Foundry VTT, Roll20, Owlbear Rodeo, Arkenforge, Fantasy Grounds
export function exportUniversalVTT(engine, { includeObjects = true, viewMode = null } = {}) {
  const prevObj = engine.settings.showStamps;
  const prevView = engine.viewMode;
  engine.settings.showStamps = includeObjects;
  if (viewMode && viewMode !== prevView) engine.setViewMode(viewMode);
  const dataUrl = engine.exportPNG(1); // 1600x1000 crisp VTT resolution
  engine.settings.showStamps = prevObj;
  if (viewMode && viewMode !== prevView) engine.setViewMode(prevView);
  else engine.render();

  const base64Image = dataUrl.split(",")[1] || "";
  const ppg = 64; // 64px per 5ft square -> 25 x 15.625 grid
  const cols = Number((engine.mapW / ppg).toFixed(2));
  const rows = Number((engine.mapH / ppg).toFixed(2));

  // Generate subtle warm lights for dungeon/city torches or settlements
  const lights = [];
  if (engine.studioMode === "dungeon") {
    for (const lb of engine.labels.slice(0, 10)) {
      lights.push({
        position: { x: Number((lb.x / ppg).toFixed(2)), y: Number((Math.max(40, lb.y - 60) / ppg).toFixed(2)) },
        range: 4.5,
        intensity: 1.2,
        color: "ffffb86c",
        shadows: true,
      });
    }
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
export function exportHeightmapPNG(engine) {
  const c = document.createElement("canvas");
  c.width = engine.gridW * 4;
  c.height = engine.gridH * 4;
  const tmp = document.createElement("canvas");
  tmp.width = engine.gridW;
  tmp.height = engine.gridH;
  const tctx = tmp.getContext("2d");
  const img = tctx.createImageData(engine.gridW, engine.gridH);
  for (let i = 0; i < engine.heightmap.length; i++) {
    const v = Math.max(0, Math.min(255, Math.round(engine.heightmap[i] * 255)));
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
export function exportWavefrontOBJ(engine) {
  // Downsample heightfield to clean 80x50 quad mesh (4,000 vertices, instant export & crisp terrain)
  const cols = 80;
  const rows = 50;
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
      const gx = Math.min(engine.gridW - 1, Math.floor((c / (cols - 1)) * (engine.gridW - 1)));
      const gy = Math.min(engine.gridH - 1, Math.floor((r / (rows - 1)) * (engine.gridH - 1)));
      const h = engine.heightmap[gy * engine.gridW + gx];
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
  const stamps = (engine.stamps || []).filter((st) => engine.isStampVisible(st));
  if (stamps.length) {
    lines.push(`o ${slugify(engine.mapTitle)}_objects_3d`);
    const gs = engine.globalObjectScale || 1.0;
    for (const st of stamps) {
      const def = STAMP_BY_ID[st.stampId];
      if (!def || def.dmOnly || def.category === "ornaments") continue;
      const u = Math.max(0, Math.min(1, st.x / engine.mapW));
      const v = Math.max(0, Math.min(1, st.y / engine.mapH));
      const h = engine.sampleHeight(st.x, st.y);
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
export function exportBlenderScript(engine) {
  const cols = 64;
  const rows = 40;
  const sampled = [];
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      const gx = Math.min(engine.gridW - 1, Math.floor((c / (cols - 1)) * (engine.gridW - 1)));
      const gy = Math.min(engine.gridH - 1, Math.floor((r / (rows - 1)) * (engine.gridH - 1)));
      row.push(Number(engine.heightmap[gy * engine.gridW + gx].toFixed(3)));
    }
    sampled.push(row);
  }

  const markers = engine.stamps.slice(0, 60).map((st) => {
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
Map: ${engine.mapTitle} (${engine.studioMode.toUpperCase()} MODE)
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
export function build3DVisualizationPrompt(engine) {
  const mode = engine.studioMode || "world";
  const labels = engine.labels.map((l) => l.text).filter(Boolean).slice(0, 8);
  const stampCounts = {};
  for (const st of engine.stamps) {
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

  if (mode === "dungeon") {
    return `3D isometric tabletop diorama visualization in Blender Cycles / Unreal Engine 5 of "${engine.mapTitle}" — a torchlit subterranean fantasy dungeon delve (${themeName} palette). Carved flagstone chambers and connecting stone corridors with thick rough-hewn walls, flickering warm amber torchlight pools, atmospheric volumetric dust motes, and subtle 5ft floor flagstones. Key chambers: ${labels.join(", ") || "Entry Crypt, Guard Barracks, Arcane Sanctum"}. Featured 3D props: ${topFeatures || "Carved Stone Pillars, Descending Stairs, Glowing Arcane Ritual Altar"}. Cinematic 45-degree isometric camera, rich PBR stone and brass materials, dramatic chiaroscuro rim lighting, ultra-detailed miniature game-table aesthetic.`;
  }

  if (mode === "city") {
    return `3D aerial tilt-shift fantasy city diorama in Blender Cycles / Unreal Engine 5 of "${engine.mapTitle}" — a walled medieval sovereign port city (${themeName} palette). Octagonal fortified stone curtain walls with crenelated bastion towers, radiating cobblestone avenues converging on a grand central citadel keep and market plaza, wooden harbor piers jutting into deep coastal waters with moored sailing ships. Key wards & establishments: ${labels.join(", ") || "Royal Citadel, Merchant Ward, Harbor Quay"}. Architectural elements: ${topFeatures || "Fortified Stone Keep, Noble Manors, Red-Tile Merchant Blocks, Market Pavilions"}. Golden hour raking sunlight, soft cast shadows, painterly PBR textures, museum-grade 3D tabletop visualization.`;
  }

  return `3D relief-map tabletop diorama in Blender Cycles / Unreal Engine 5 of "${engine.mapTitle}" — an illuminated fantasy world atlas (${themeName} palette). Sculpted 3D continental topography rising cleanly from mottled cerulean-to-turquoise ocean bathymetry with coastal surf ripples and an antique gilded brass compass rose. Key regions & seas: ${labels.join(", ") || "Sovereign Heartland, Great Sea"}. Sculpted 3D miniature landmarks: ${topFeatures || "Snow-Capped Alpine Peaks, Lush Emerald Forests, Grand Walled Citadels, Sailing Ships"}. Warm directional studio key light, subtle parchment-grain shader unification, handcrafted miniature relief-map aesthetic, 8K crisp detail.`;
}

// 7. Unity C# Terrain Importer Editor Script (.cs) — Imports Heightmap PNG + Draped Map Texture into a Unity Terrain!
export function exportUnityTerrainScript(engine, { elevationScale = 1.35 } = {}) {
  const slug = slugify(engine.mapTitle);
  const maxHeight = Math.round(90 * (elevationScale || 1.35));
  const cs = `// Auto-generated by Aethelgard Cartography Studio v3.9.0
// Place in Assets/Editor/AethelgardTerrainImporter.cs in Unity,
// then click: Tools -> Aethelgard -> Build 3D Terrain ("${engine.mapTitle}")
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
