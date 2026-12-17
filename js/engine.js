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
    labelHalo: "rgba(236,223,193,0.90)",
    oceanLabelColor: "#E8F1F4",
    oceanLabelHalo: "rgba(32,62,84,0.65)",
    vignette: "rgba(38,24,12,0.34)",
  },
  chronicler_vellum: {
    id: "chronicler_vellum",
    name: "Chronicler's Ink & Vellum",
    parchmentBase: [241, 226, 196],
    landHigh: [222, 202, 166],
    seaDeep: [168, 153, 122],
    seaMid: [191, 175, 142],
    seaShallow: [215, 202, 173],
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
    labelHalo: "rgba(241,226,196,0.90)",
    oceanLabelColor: "#3D2B1D",
    oceanLabelHalo: "rgba(234,224,198,0.78)",
    vignette: "rgba(56,36,16,0.38)",
  },
  draftsman_ink: {
    id: "draftsman_ink",
    name: "Draftsman's Architectural Ink",
    parchmentBase: [244, 239, 227],
    landHigh: [230, 224, 210],
    seaDeep: [163, 178, 186],
    seaMid: [184, 197, 202],
    seaShallow: [214, 221, 222],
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
    labelHalo: "rgba(244,239,227,0.90)",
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
    labelHalo: "rgba(246,232,190,0.90)",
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
    labelHalo: "rgba(242,229,192,0.90)",
    oceanLabelColor: "#E8D5A3",
    oceanLabelHalo: "rgba(10,13,18,0.88)",
    vignette: "rgba(8,10,14,0.46)",
  },
  obsidian_folio: {
    id: "obsidian_folio",
    name: "Obsidian Folio / Nightfall",
    parchmentBase: [64, 55, 47],
    landHigh: [94, 80, 66],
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
    labelHalo: "rgba(22,19,17,0.90)",
    oceanLabelColor: "#D6B56E",
    oceanLabelHalo: "rgba(16,22,30,0.78)",
    vignette: "rgba(0,0,0,0.58)",
    shadowColor: "rgba(0,0,0,0.55)",
  },
  sunlit_burgh: {
    id: "sunlit_burgh",
    name: "Sunlit Burgh (Cobalt Shadows)",
    parchmentBase: [242, 238, 212],
    landHigh: [224, 219, 190],
    seaDeep: [48, 92, 134],
    seaMid: [76, 126, 166],
    seaShallow: [132, 178, 206],
    ink: "#23293A",
    inkMuted: "rgba(35,41,58,0.42)",
    coastInk: "rgba(35,41,58,0.88)",
    rippleColor: "rgba(242,246,252,0.52)",
    rippleInk: "rgba(44,68,116,0.34)",
    mountainLit: "#ECE7D5",
    mountainDark: "#6A7894",
    hillFill: "#E0D9BE",
    forestFill: "#7C9264",
    forestDark: "#4B6042",
    roofColor: "#7F8B9C",
    accent: "#3B5B9A",
    riverColor: "#4D82B5",
    roadColor: "#7D7362",
    borderColor: "#3B5B9A",
    labelHalo: "rgba(244,240,218,0.88)",
    oceanLabelColor: "#F2F6FC",
    oceanLabelHalo: "rgba(34,62,102,0.70)",
    vignette: "rgba(26,38,68,0.22)",
    shadowColor: "rgba(42,68,128,0.46)",
  },
  winter_frost: {
    id: "winter_frost",
    name: "Frostbridge Ink & Snow",
    parchmentBase: [242, 245, 248],
    landHigh: [224, 232, 240],
    seaDeep: [64, 114, 132],
    seaMid: [96, 148, 164],
    seaShallow: [152, 194, 206],
    ink: "#1E2630",
    inkMuted: "rgba(30,38,48,0.38)",
    coastInk: "rgba(30,42,56,0.88)",
    rippleColor: "rgba(248,252,255,0.62)",
    rippleInk: "rgba(56,92,114,0.32)",
    mountainLit: "#F5F8FA",
    mountainDark: "#7F93A6",
    hillFill: "#E2E9F0",
    forestFill: "#98AAB6",
    forestDark: "#5A6E7D",
    roofColor: "#6B7F94",
    accent: "#3B6B82",
    riverColor: "#6CA6B8",
    roadColor: "#7B8A99",
    borderColor: "#3B6B82",
    labelHalo: "rgba(246,249,252,0.92)",
    oceanLabelColor: "#F2F8FC",
    oceanLabelHalo: "rgba(42,84,102,0.72)",
    vignette: "rgba(36,54,76,0.20)",
    shadowColor: "rgba(54,84,122,0.38)",
  },
  flooded_lagoon: {
    id: "flooded_lagoon",
    name: "Sunken Lagoon & Seafoam",
    parchmentBase: [236, 232, 212],
    landHigh: [216, 212, 188],
    seaDeep: [76, 138, 140],
    seaMid: [112, 174, 172],
    seaShallow: [164, 212, 204],
    ink: "#263332",
    inkMuted: "rgba(38,51,50,0.40)",
    coastInk: "rgba(38,56,56,0.86)",
    rippleColor: "rgba(236,252,248,0.54)",
    rippleInk: "rgba(54,104,104,0.32)",
    mountainLit: "#E8E4D2",
    mountainDark: "#7E948E",
    hillFill: "#D8D6C0",
    forestFill: "#7EA186",
    forestDark: "#4E725A",
    roofColor: "#8A8270",
    accent: "#2C7A78",
    riverColor: "#68B4B0",
    roadColor: "#7A7462",
    borderColor: "#2C7A78",
    labelHalo: "rgba(240,238,222,0.90)",
    oceanLabelColor: "#F0FAF8",
    oceanLabelHalo: "rgba(46,98,100,0.68)",
    vignette: "rgba(30,66,68,0.22)",
    shadowColor: "rgba(42,88,104,0.38)",
  },
  golden_meadow: {
    id: "golden_meadow",
    name: "Sunlit Meadow & Amber Ink",
    parchmentBase: [246, 236, 192],
    landHigh: [232, 216, 162],
    seaDeep: [62, 108, 128],
    seaMid: [96, 146, 158],
    seaShallow: [158, 196, 192],
    ink: "#302414",
    inkMuted: "rgba(48,36,20,0.42)",
    coastInk: "rgba(48,34,16,0.88)",
    rippleColor: "rgba(252,246,222,0.52)",
    rippleInk: "rgba(62,92,102,0.32)",
    mountainLit: "#F4E8C4",
    mountainDark: "#9E8B62",
    hillFill: "#E8D8A0",
    forestFill: "#7E9656",
    forestDark: "#4E6632",
    roofColor: "#A66A38",
    accent: "#B8432E",
    riverColor: "#5C98A8",
    roadColor: "#8C6838",
    borderColor: "#C84232",
    labelHalo: "rgba(250,242,208,0.88)",
    oceanLabelColor: "#FAF4DC",
    oceanLabelHalo: "rgba(46,84,96,0.68)",
    vignette: "rgba(86,62,24,0.24)",
    shadowColor: "rgba(66,76,98,0.36)",
  },
  storybook_adventure: {
    id: "storybook_adventure",
    name: "Storybook Adventure (Vibrant Atlas)",
    parchmentBase: [164, 212, 114],
    landHigh: [134, 188, 92],
    seaDeep: [56, 134, 186],
    seaMid: [86, 164, 212],
    seaShallow: [132, 200, 232],
    ink: "#1E2B1E",
    inkMuted: "rgba(30,43,30,0.42)",
    coastInk: "rgba(28,56,42,0.88)",
    rippleColor: "rgba(242,252,255,0.60)",
    rippleInk: "rgba(44,104,148,0.34)",
    mountainLit: "#ECEFF2",
    mountainDark: "#6E7A86",
    hillFill: "#A2C96E",
    forestFill: "#4A963E",
    forestDark: "#2A6424",
    roofColor: "#D65A48",
    accent: "#D94A38",
    riverColor: "#5AAAD8",
    roadColor: "#A66A36",
    borderColor: "#D94A38",
    labelHalo: "rgba(255,255,255,0.92)",
    oceanLabelColor: "#F5FAFF",
    oceanLabelHalo: "rgba(34,88,128,0.72)",
    vignette: "rgba(22,52,32,0.16)",
    shadowColor: "rgba(28,58,42,0.38)",
  },
  autumn_shrine: {
    id: "autumn_shrine",
    name: "Autumn Shrine (Crimson Maple & Warm Ochre)",
    parchmentBase: [236, 214, 174],
    landHigh: [212, 166, 112],
    seaDeep: [48, 78, 86],
    seaMid: [74, 112, 118],
    seaShallow: [128, 166, 164],
    ink: "#3A1F14",
    inkMuted: "rgba(58,31,20,0.44)",
    coastInk: "rgba(72,38,24,0.88)",
    rippleColor: "rgba(255,244,224,0.54)",
    rippleInk: "rgba(62,92,98,0.36)",
    mountainLit: "#F2DEC0",
    mountainDark: "#8F5A3C",
    hillFill: "#D8A66C",
    forestFill: "#C4522A",
    forestDark: "#7A2616",
    roofColor: "#C83B24",
    accent: "#D44820",
    riverColor: "#639AA0",
    roadColor: "#9A6838",
    borderColor: "#B8341E",
    labelHalo: "rgba(252,238,210,0.90)",
    oceanLabelColor: "#FCEFD8",
    oceanLabelHalo: "rgba(38,64,72,0.74)",
    vignette: "rgba(92,38,16,0.28)",
    shadowColor: "rgba(82,36,24,0.40)",
  },
  sunset_harbor: {
    id: "sunset_harbor",
    name: "Sunset Harbor (Coral Dusk & Indigo Sea)",
    parchmentBase: [244, 210, 178],
    landHigh: [224, 174, 136],
    seaDeep: [38, 44, 82],
    seaMid: [66, 68, 118],
    seaShallow: [138, 108, 146],
    ink: "#2E1A22",
    inkMuted: "rgba(46,26,34,0.46)",
    coastInk: "rgba(64,34,48,0.90)",
    rippleColor: "rgba(255,212,164,0.56)",
    rippleInk: "rgba(116,74,110,0.38)",
    mountainLit: "#F8D8BC",
    mountainDark: "#7C5266",
    hillFill: "#DBA482",
    forestFill: "#6A7C58",
    forestDark: "#3C4C3A",
    roofColor: "#C85A3A",
    accent: "#E87442",
    riverColor: "#7878B4",
    roadColor: "#9E6444",
    borderColor: "#D86238",
    labelHalo: "rgba(255,232,210,0.90)",
    oceanLabelColor: "#FFE8CC",
    oceanLabelHalo: "rgba(34,34,74,0.78)",
    vignette: "rgba(68,26,44,0.32)",
    shadowColor: "rgba(48,32,74,0.44)",
  },
  antique_circular: {
    id: "antique_circular",
    name: "Antique Circular Folio (Parchment, Navy Sea & Lore Marginalia)",
    parchmentBase: [236, 221, 191],
    landHigh: [216, 196, 158],
    seaDeep: [18, 38, 76],
    seaMid: [26, 52, 98],
    seaShallow: [44, 78, 128],
    ink: "#231810",
    inkMuted: "rgba(35,24,16,0.46)",
    coastInk: "rgba(24,16,10,0.92)",
    rippleColor: "rgba(184,206,232,0.44)",
    rippleInk: "rgba(22,42,78,0.42)",
    mountainLit: "#EFE2C4",
    mountainDark: "#8B7456",
    hillFill: "#D2BC92",
    forestFill: "#7A8762",
    forestDark: "#455138",
    roofColor: "#9E2B20",
    accent: "#9E2B20",
    riverColor: "#264B84",
    roadColor: "#8A6842",
    borderColor: "#9E2B20",
    labelHalo: "rgba(242,230,204,0.92)",
    oceanLabelColor: "#F2E6CC",
    oceanLabelHalo: "rgba(16,32,64,0.82)",
    vignette: "rgba(62,44,24,0.28)",
    shadowColor: "rgba(36,28,20,0.36)",
  },
  desert_sultanate: {
    id: "desert_sultanate",
    name: "Astral Sultanate (Saffron Dunes & Lapis Sea)",
    parchmentBase: [242, 214, 158],
    landHigh: [222, 178, 108],
    seaDeep: [18, 46, 104],
    seaMid: [30, 74, 142],
    seaShallow: [72, 134, 178],
    ink: "#36200E",
    inkMuted: "rgba(54,32,14,0.44)",
    coastInk: "rgba(64,36,14,0.88)",
    rippleColor: "rgba(255,232,178,0.52)",
    rippleInk: "rgba(28,62,124,0.38)",
    mountainLit: "#F5DFB0",
    mountainDark: "#A66A36",
    hillFill: "#D8A45C",
    forestFill: "#6A8A48",
    forestDark: "#3E5A28",
    roofColor: "#C84B28",
    accent: "#C84B28",
    riverColor: "#3A88B4",
    roadColor: "#9A6232",
    borderColor: "#B83C1E",
    labelHalo: "rgba(250,234,196,0.92)",
    oceanLabelColor: "#F9E6B8",
    oceanLabelHalo: "rgba(18,44,96,0.82)",
    vignette: "rgba(104,64,22,0.30)",
    shadowColor: "rgba(74,42,18,0.38)",
  },
  emerald_feywild: {
    id: "emerald_feywild",
    name: "Sylvan Feywild (Misty Sage & Moonlit Teal)",
    parchmentBase: [218, 232, 212],
    landHigh: [184, 212, 176],
    seaDeep: [22, 58, 68],
    seaMid: [38, 92, 102],
    seaShallow: [96, 162, 160],
    ink: "#1A3228",
    inkMuted: "rgba(26,50,40,0.46)",
    coastInk: "rgba(24,56,44,0.88)",
    rippleColor: "rgba(218,248,236,0.56)",
    rippleInk: "rgba(38,92,102,0.36)",
    mountainLit: "#E2EFE0",
    mountainDark: "#5A7D6C",
    hillFill: "#9EC094",
    forestFill: "#2F8A5A",
    forestDark: "#1B5238",
    roofColor: "#8E4AA8",
    accent: "#7C3C9E",
    riverColor: "#4EA8A2",
    roadColor: "#8A7A58",
    borderColor: "#7C3C9E",
    labelHalo: "rgba(232,246,228,0.92)",
    oceanLabelColor: "#D8F6EC",
    oceanLabelHalo: "rgba(18,52,62,0.80)",
    vignette: "rgba(24,64,48,0.28)",
    shadowColor: "rgba(22,58,52,0.38)",
  },
  volcanic_ashen: {
    id: "volcanic_ashen",
    name: "Cinder & Obsidian (Basalt Land & Magma Amber)",
    parchmentBase: [78, 72, 68],
    landHigh: [106, 94, 86],
    seaDeep: [24, 28, 36],
    seaMid: [38, 44, 54],
    seaShallow: [66, 62, 66],
    ink: "#F2DEC2",
    inkMuted: "rgba(242,222,194,0.52)",
    coastInk: "rgba(232,126,52,0.75)",
    rippleColor: "rgba(242,148,72,0.38)",
    rippleInk: "rgba(18,20,26,0.55)",
    mountainLit: "#9E8C80",
    mountainDark: "#38302C",
    hillFill: "#6A5E56",
    forestFill: "#4E5648",
    forestDark: "#2E342A",
    roofColor: "#E86424",
    accent: "#F28430",
    riverColor: "#E26828",
    roadColor: "#A88C72",
    borderColor: "#F28430",
    labelHalo: "rgba(28,22,20,0.90)",
    oceanLabelColor: "#F5CCA0",
    oceanLabelHalo: "rgba(16,18,24,0.88)",
    vignette: "rgba(14,8,6,0.48)",
    shadowColor: "rgba(10,6,6,0.58)",
  },
  nautical_chart: {
    id: "nautical_chart",
    name: "Admiralty Nautical Chart (Hydrographic Cream & Prussian Blue)",
    parchmentBase: [246, 242, 228],
    landHigh: [232, 224, 202],
    seaDeep: [168, 198, 222],
    seaMid: [192, 218, 236],
    seaShallow: [216, 234, 246],
    ink: "#162A44",
    inkMuted: "rgba(22,42,68,0.45)",
    coastInk: "rgba(22,42,68,0.92)",
    rippleColor: "rgba(255,255,255,0.65)",
    rippleInk: "rgba(42,88,136,0.38)",
    mountainLit: "#F4EFE0",
    mountainDark: "#8A94A0",
    hillFill: "#D4CEB8",
    forestFill: "#7E9A7A",
    forestDark: "#4B684A",
    roofColor: "#C43428",
    accent: "#C43428",
    riverColor: "#3C76A8",
    roadColor: "#786C58",
    borderColor: "#C43428",
    labelHalo: "rgba(248,245,234,0.94)",
    oceanLabelColor: "#18385C",
    oceanLabelHalo: "rgba(232,244,252,0.88)",
    vignette: "rgba(32,54,78,0.18)",
    shadowColor: "rgba(24,48,78,0.32)",
  },
  sakura_scroll: {
    id: "sakura_scroll",
    name: "Imperial Blossom Scroll (Rice Paper, Vermilion & Indigo)",
    parchmentBase: [248, 240, 226],
    landHigh: [236, 222, 202],
    seaDeep: [34, 52, 86],
    seaMid: [54, 78, 118],
    seaShallow: [118, 142, 174],
    ink: "#261B1A",
    inkMuted: "rgba(38,27,26,0.46)",
    coastInk: "rgba(38,27,26,0.90)",
    rippleColor: "rgba(248,236,228,0.52)",
    rippleInk: "rgba(46,66,104,0.38)",
    mountainLit: "#FAF2E8",
    mountainDark: "#8E7A82",
    hillFill: "#DFC8BE",
    forestFill: "#D87A88",
    forestDark: "#8E3C4C",
    roofColor: "#C83428",
    accent: "#C83428",
    riverColor: "#5C84B4",
    roadColor: "#9A745E",
    borderColor: "#C83428",
    labelHalo: "rgba(252,246,238,0.92)",
    oceanLabelColor: "#FBF2E6",
    oceanLabelHalo: "rgba(28,44,74,0.82)",
    vignette: "rgba(72,42,46,0.22)",
    shadowColor: "rgba(56,36,48,0.34)",
  },
  gothic_crimson: {
    id: "gothic_crimson",
    name: "Bloodmoon Barony (Pale Bone, Crimson & Midnight Sea)",
    parchmentBase: [226, 218, 208],
    landHigh: [198, 188, 178],
    seaDeep: [24, 18, 32],
    seaMid: [42, 28, 52],
    seaShallow: [78, 52, 84],
    ink: "#1E1216",
    inkMuted: "rgba(30,18,22,0.50)",
    coastInk: "rgba(128,24,32,0.88)",
    rippleColor: "rgba(218,162,168,0.36)",
    rippleInk: "rgba(36,22,44,0.50)",
    mountainLit: "#DDD4CA",
    mountainDark: "#6A5A60",
    hillFill: "#B8AAA2",
    forestFill: "#4A5248",
    forestDark: "#282E28",
    roofColor: "#9C1C24",
    accent: "#A81C24",
    riverColor: "#6A3446",
    roadColor: "#7A6258",
    borderColor: "#9C1C24",
    labelHalo: "rgba(234,226,218,0.92)",
    oceanLabelColor: "#EED6D8",
    oceanLabelHalo: "rgba(24,14,28,0.88)",
    vignette: "rgba(42,12,18,0.38)",
    shadowColor: "rgba(34,14,24,0.44)",
  },
  celestial_blueprint: {
    id: "celestial_blueprint",
    name: "Astral Indigo Blueprint (Prussian Paper & Ivory Ink)",
    parchmentBase: [44, 79, 127],
    landHigh: [65, 107, 154],
    seaDeep: [16, 34, 66],
    seaMid: [22, 46, 86],
    seaShallow: [36, 68, 116],
    ink: "#F4EFE2",
    inkMuted: "rgba(244,239,226,0.55)",
    coastInk: "rgba(244,239,226,0.92)",
    rippleColor: "rgba(176,214,250,0.42)",
    rippleInk: "rgba(14,28,56,0.48)",
    mountainLit: "#DCE8F8",
    mountainDark: "#5A82B8",
    hillFill: "#3E6AA6",
    forestFill: "#4A88A8",
    forestDark: "#2A5878",
    roofColor: "#E8C468",
    accent: "#F2CE72",
    riverColor: "#96C8F4",
    roadColor: "#E2D4AE",
    borderColor: "#F2CE72",
    labelHalo: "rgba(16,34,66,0.88)",
    oceanLabelColor: "#D8ECFF",
    oceanLabelHalo: "rgba(12,26,52,0.88)",
    vignette: "rgba(8,18,38,0.42)",
    shadowColor: "rgba(8,16,34,0.52)",
  },
  tropical_archipelago: {
    id: "tropical_archipelago",
    name: "Coral Reef & Turquoise (Sun-Bleached Sand & Aqua Lagoon)",
    parchmentBase: [248, 236, 204],
    landHigh: [228, 214, 168],
    seaDeep: [18, 96, 124],
    seaMid: [34, 148, 168],
    seaShallow: [112, 214, 212],
    ink: "#26322C",
    inkMuted: "rgba(38,50,44,0.44)",
    coastInk: "rgba(32,78,86,0.88)",
    rippleColor: "rgba(232,255,252,0.68)",
    rippleInk: "rgba(28,128,148,0.34)",
    mountainLit: "#F6ECD0",
    mountainDark: "#829A74",
    hillFill: "#C4D498",
    forestFill: "#3E9C5C",
    forestDark: "#22663A",
    roofColor: "#D85A34",
    accent: "#D85A34",
    riverColor: "#3CC2C4",
    roadColor: "#B08C54",
    borderColor: "#D85A34",
    labelHalo: "rgba(252,244,224,0.92)",
    oceanLabelColor: "#F2FFFC",
    oceanLabelHalo: "rgba(16,84,108,0.78)",
    vignette: "rgba(22,86,98,0.22)",
    shadowColor: "rgba(24,78,84,0.34)",
  },
  monochrome_woodcut: {
    id: "monochrome_woodcut",
    name: "16th-Century Woodcut Engraving (Pure Rag Paper & Charcoal Ink)",
    parchmentBase: [238, 232, 218],
    landHigh: [222, 215, 198],
    seaDeep: [157, 153, 142],
    seaMid: [184, 179, 165],
    seaShallow: [207, 202, 188],
    ink: "#161412",
    inkMuted: "rgba(22,20,18,0.48)",
    coastInk: "rgba(22,20,18,0.96)",
    rippleColor: "rgba(22,20,18,0.28)",
    rippleInk: "rgba(22,20,18,0.44)",
    mountainLit: "#ECE6D8",
    mountainDark: "#6E6A62",
    hillFill: "#CFC8B8",
    forestFill: "#8A867C",
    forestDark: "#4A4842",
    roofColor: "#3A3632",
    accent: "#1E1C1A",
    riverColor: "#4A4842",
    roadColor: "#6A665E",
    borderColor: "#161412",
    labelHalo: "rgba(244,240,228,0.95)",
    oceanLabelColor: "#1E1C1A",
    oceanLabelHalo: "rgba(232,226,214,0.92)",
    vignette: "rgba(38,34,28,0.24)",
    shadowColor: "rgba(24,22,20,0.34)",
    stampFilter: "grayscale(1) contrast(1.15) brightness(0.96)",
  },
  copperplate_atlas: {
    id: "copperplate_atlas",
    name: "Gilded Copperplate Engraving (Verdigris Patina & Burnished Copper)",
    parchmentBase: [232, 214, 188],
    landHigh: [208, 180, 146],
    seaDeep: [48, 86, 84],
    seaMid: [72, 118, 112],
    seaShallow: [122, 162, 152],
    ink: "#321C10",
    inkMuted: "rgba(50,28,16,0.46)",
    coastInk: "rgba(58,32,18,0.90)",
    rippleColor: "rgba(226,242,234,0.48)",
    rippleInk: "rgba(44,82,78,0.40)",
    mountainLit: "#E8D2B4",
    mountainDark: "#8E5E3E",
    hillFill: "#C69A6E",
    forestFill: "#648462",
    forestDark: "#3B563E",
    roofColor: "#A84C28",
    accent: "#B45628",
    riverColor: "#5C9892",
    roadColor: "#8A5E3A",
    borderColor: "#A84C28",
    labelHalo: "rgba(242,228,206,0.92)",
    oceanLabelColor: "#EAF6F0",
    oceanLabelHalo: "rgba(36,68,66,0.82)",
    vignette: "rgba(68,42,24,0.30)",
    shadowColor: "rgba(52,32,22,0.38)",
    stampFilter: "sepia(0.52) hue-rotate(-8deg) saturate(0.84)",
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

    // Atmosphere, Lighting & Pro Grid settings
    this.settings = {
      showGrid: "none", // none | square | hex | graticule
      gridLabels: "none", // none | alpha_num (A1) | numeric_xy (0101) | xy_coords ((1,1)) | sequential (1..N)
      gridColor: "#261B12",
      gridOpacity: 0.42,
      gridSize: 48,
      gridThickness: 1.15,
      gridRotation: 0,
      gridAxisRulers: false,
      shadowAngle: 135,
      shadowLength: 9,
      shadowOpacity: 0.36,
      shadowTint: "",
      envBrightness: 1.0,
      envContrast: 1.0,
      envSaturation: 1.0,
      wallOccludedLighting: true,
      dungeonDarkness: 0.62,
      riverStartWidth: 0.8,
      riverEndWidth: 5.5,
      riverStartColor: "",
      riverEndColor: "",
      objectDensity: 0.62, // 0.30 (Sparse) .. 1.00 (Dense) — default balanced breathing room!
      timeOfDay: "noon", // dawn | morning | noon | golden_hour | sunset | dusk | midnight | custom
      timeHour: 12.0,    // 0.0 - 24.0 continuous solar clock
      animateLights: true,
      weatherType: "none", // none | snow | rain | clouds | embers | leaves
      weatherIntensity: 0.55,
      weatherWind: 0.25,
      sunlightTint: "",
      waterTint: "",
      cropPreset: "none", // none | a4_portrait | a4_landscape | letter_landscape | vtt_16_9 | square_vtt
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
    this.stamps = [];  // { id, stampId, x, y, scale, rotation, flipX, opacity, groupId?, plotId? }
    this.splines = []; // { id, type: 'river'|'road'|'border'|'sealane'|'wall_stone'|'wall_palisade'|'fence_hedge'|'avenue_buildings', points: [{x,y}], width, closed? }
    this.labels = [];  // { id, text, x, y, style: 'kingdom'|'ocean'|'region'|'city', size, curve, rotation }
    this.plots = [];   // { id, kind: 'forest'|'market'|'farm'|'town'|'lake', points: [{x,y}], seed, density, stampIds: [] }
    this.groups = this.defaultGroups();
    this.activeGroupId = null;
    this.addNewToActiveGroup = false;
    this.activePlot = null;
    this.activeTerrainPoly = null; // { mode: "raise"|"lower", points: [{x,y},...] }
    this.lastPlotId = null;
    this.weatherParticles = [];
    this.laserActive = false;
    this.laserTrail = [];
    this._isExporting = false;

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

    // v3.14.0: High-Res Nano-Banana Painted Seamless Path Textures (Rivers, Roads, Walls, Hedges)
    this.pathTextures = {};
    this._loadPathTextures();

    this.buildParchmentTexture();
  }

  _loadPathTextures() {
    const manifest = {
      road_dirt: "./assets/textures/tex_road_dirt.png",
      road_cobble: "./assets/textures/tex_road_cobble.png",
      river_water: "./assets/textures/tex_river_water.png",
      wall_stone: "./assets/textures/tex_wall_stone.png",
      wall_palisade: "./assets/textures/tex_wall_palisade.png",
      wall_hedge: "./assets/textures/tex_wall_hedge.png",
    };
    for (const [key, src] of Object.entries(manifest)) {
      const img = new Image();
      img.onload = () => {
        this.pathTextures[key] = img;
        this.render();
      };
      img.src = src;
    }
  }

  /**
   * v3.14.0: High-Res Textured Path Ribbon Renderer (Canvas of Kings style!)
   * Tiles a seamless painted PNG strip smoothly rotated along any curved or polygonal spline.
   */
  drawTexturedRibbon(ctx, pts, texImg, widthAtFn, { closed = false, shadow = false, alpha = 1.0, overlap = 1.6 } = {}) {
    if (!texImg || !texImg.complete || !texImg.naturalWidth || !pts || pts.length < 2) return false;
    const tw = texImg.naturalWidth;
    const th = texImg.naturalHeight;
    const poly = closed ? [...pts, pts[0]] : pts;

    // Precompute total arc length for normalized t in [0, 1]
    let totalLen = 0;
    const segLens = [];
    for (let i = 0; i < poly.length - 1; i++) {
      const d = Math.hypot(poly[i + 1].x - poly[i].x, poly[i + 1].y - poly[i].y);
      segLens.push(d);
      totalLen += d;
    }
    if (totalLen < 2) return true;

    ctx.save();
    ctx.globalAlpha = alpha;
    if (this.theme?.stampFilter) ctx.filter = this.theme.stampFilter;
    if (shadow) {
      ctx.shadowColor = "rgba(18, 12, 6, 0.45)";
      ctx.shadowBlur = 7;
      ctx.shadowOffsetX = 3;
      ctx.shadowOffsetY = 5;
    }

    let distSoFar = 0;
    for (let i = 0; i < poly.length - 1; i++) {
      const p0 = poly[i];
      const p1 = poly[i + 1];
      const segLen = segLens[i];
      if (segLen < 0.5) continue;
      const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
      // Slice segment into fine steps so curves bend seamlessly without kinks
      const stepPx = Math.max(4, Math.min(10, segLen));
      const nSteps = Math.max(1, Math.ceil(segLen / stepPx));
      const ds = segLen / nSteps;

      for (let s = 0; s < nSteps; s++) {
        const frac = (s + 0.5) / nSteps;
        const cx = p0.x + (p1.x - p0.x) * frac;
        const cy = p0.y + (p1.y - p0.y) * frac;
        const curDist = distSoFar + (s + 0.5) * ds;
        const t = Math.min(1, curDist / totalLen);
        const w = Math.max(4, typeof widthAtFn === "function" ? widthAtFn(t) : widthAtFn);
        // Preserve natural aspect ratio of the texture strip along the path
        const texPxPerMapPx = th / w;
        const sw = Math.max(2, Math.min(tw * 0.45, (ds + overlap) * texPxPerMapPx));
        let sx = (curDist * texPxPerMapPx) % tw;
        if (sx + sw > tw) sx = Math.max(0, tw - sw);

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        ctx.drawImage(texImg, sx, 0, sw, th, -(ds + overlap) * 0.5, -w * 0.5, ds + overlap, w);
        ctx.restore();
      }
      distSoFar += segLen;
    }
    ctx.restore();
    return true;
  }

  get theme() {
    return MAP_THEMES[this.themeId] || MAP_THEMES.sovereign_atlas;
  }

  setTheme(themeId) {
    if (!Object.hasOwn(MAP_THEMES, themeId)) return;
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
    this.userCamera = false;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = Math.max(300, Math.floor(rect.width * dpr));
    this.canvas.height = Math.max(300, Math.floor(rect.height * dpr));
    // Phase 1 U2: Tighter margins so the painted map folio fills the canvas cleanly!
    const padX = 12 * dpr;
    const padTop = 40 * dpr; // clears 34px folio tab bar
    const padBot = 46 * dpr; // clears bottom HUD pill
    const availW = Math.max(120, this.canvas.width - padX * 2);
    const availH = Math.max(120, this.canvas.height - padTop - padBot);
    const scaleX = availW / this.mapW;
    const scaleY = availH / this.mapH;
    this.camera.zoom = Math.min(scaleX, scaleY);
    this.camera.x = (this.canvas.width - this.mapW * this.camera.zoom) * 0.5;
    this.camera.y = padTop + (availH - this.mapH * this.camera.zoom) * 0.5;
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

  defaultGroups() {
    return [
      { id: "buildings", name: "Buildings & Keeps", visible: true, locked: false },
      { id: "nature", name: "Trees & Nature", visible: true, locked: false },
      { id: "walls", name: "Walls, Roads & Rivers", visible: true, locked: false },
      { id: "props", name: "Props & Landmarks", visible: true, locked: false },
      { id: "dm_markers", name: "DM Markers (DM-Only)", visible: true, locked: false },
    ];
  }

  resetDrawing({generate = false} = {}) {
    if (generate && this.settings.blankCanvas) {
      Object.assign(this.settings, {showFrame:true, showCompass:true, showScaleBar:true});
    }
    this.settings.blankCanvas = false;
    this.layerRevision = (this.layerRevision || 0) + 1;
    this.activeSpline = this.activeTerrainPoly = this.activePlot = this.lastPlotId = null;
    this.selectedEntity = null;
    this.plots = [];
    this.dungeonMeta = null;
    this.dungeonFeatures = [];
    this.laserTrail = [];
    this.dirtyParchment = true;
  }

  createBlankSlate({ mode = "sea", title = "UNCHARTED REALM", subtitle = "Blank Cartographer's Folio" } = {}) {
    this.resetDrawing();
    this.groups = this.defaultGroups();
    this.activeGroupId = null;
    this.addNewToActiveGroup = false;
    this.weatherParticles = [];
    Object.assign(this.settings, {blankCanvas:true, weatherType:"none", showLabels:true, showStamps:true,
      showSplines:true, gridLabels:"none", gridAxisRulers:false, waterTint:"", sunlightTint:"",
      shadowTint:"", envBrightness:1, envContrast:1, envSaturation:1, timeOfDay:"noon", timeHour:12});
    this.studioMode = "world";
    this.modeOverlayCtx.clearRect(0, 0, this.mapW, this.mapH);
    Object.assign(this.settings, {showGrid:"none", showFrame:false, showCompass:false,
      showLegend:false, showScaleBar:false, showRhumbLines:false, cropPreset:"none"});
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
    this.resetDrawing({generate:true});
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
        } else if (archetype === "great_inland_bay") {
          // Mediterranean-style enclosed inland sea with narrow western strait
          const outerLand = Math.max(0, 1.0 - Math.hypot(dx * 0.85, dy * 0.92) * 0.86);
          const innerSea = Math.max(0, 1.0 - Math.hypot((nx - 0.52) * 2.7, (ny - 0.54) * 3.4));
          const strait = (nx < 0.36 && Math.abs(ny - 0.54) < 0.09) ? 0.55 : 0;
          mask = outerLand - innerSea * 0.95 - strait;
        } else if (archetype === "northern_fjords") {
          // Glacial jagged northern peninsulas + southern barrier islands
          const fjordTeeth = Math.sin(nx * 24 + spineWave) * 0.14;
          const northMass = Math.max(0, 1.0 - (ny - 0.15 + fjordTeeth) * 1.65);
          const southIsles = Math.max(0, 0.62 - Math.abs(ny - 0.78) * 5.2) * (0.5 + 0.5 * Math.cos(nx * 14));
          mask = Math.max(northMass, southIsles);
        } else if (archetype === "crescent_atoll") {
          // Sweeping volcanic crescent archipelago around a turquoise lagoon
          const r = Math.hypot((nx - 0.50) * 1.1, (ny - 0.54) * 1.25);
          const ang = Math.atan2(ny - 0.54, nx - 0.50);
          const openGap = ang > 0.45 && ang < 2.15 ? 0.62 : 0;
          mask = Math.max(0, 1.0 - Math.abs(r - 0.36) * 4.2) - openGap;
        } else if (archetype === "polar_supercontinent") {
          // Massive northern supercontinent tapering into jagged southern capes
          const taper = 0.65 + (1 - ny) * 0.55;
          const main = Math.max(0, 1.0 - Math.abs(dx) / taper) * Math.max(0, 1.12 - ny * 1.18);
          mask = main;
        } else if (archetype === "isthmus_bridge") {
          // Two massive continents joined by a narrow strategic land bridge
          const westC = Math.max(0, 1.0 - Math.hypot((nx - 0.22) * 2.9, (ny - 0.44) * 2.1));
          const eastC = Math.max(0, 1.0 - Math.hypot((nx - 0.78) * 2.9, (ny - 0.58) * 2.1));
          const bridge = Math.max(0, 0.85 - Math.abs((ny - 0.50) - (nx - 0.50) * 0.28) * 8.5) * (nx > 0.24 && nx < 0.76 ? 1 : 0);
          mask = Math.max(westC, eastC, bridge * 0.92);
        } else if (archetype === "trident_peninsulas") {
          // Three dramatic parallel peninsulas jutting south from northern highlands
          const northBase = Math.max(0, 1.0 - ny * 2.8);
          const p1 = Math.max(0, 1.0 - Math.abs(nx - 0.22) * 7.8) * Math.max(0, 1.0 - Math.max(0, ny - 0.78) * 5);
          const p2 = Math.max(0, 1.0 - Math.abs(nx - 0.50) * 7.2) * Math.max(0, 1.0 - Math.max(0, ny - 0.85) * 5);
          const p3 = Math.max(0, 1.0 - Math.abs(nx - 0.78) * 7.8) * Math.max(0, 1.0 - Math.max(0, ny - 0.76) * 5);
          mask = Math.max(northBase, p1 * 0.92, p2 * 0.96, p3 * 0.90);
        } else if (archetype === "caldera_crater") {
          // Sunken volcanic super-caldera ring with a dramatic central peak island
          const r = Math.hypot(dx * 0.95, dy * 1.05);
          const rim = Math.max(0, 1.0 - Math.abs(r - 0.66) * 3.4);
          const centerPeak = Math.max(0, 1.0 - r * 3.8);
          mask = Math.max(rim, centerPeak * 0.96);
        } else if (archetype === "river_rift_valley") {
          // Deep tectonic sea-rift splitting east & west mountainous highlands
          const riftX = 0.50 + Math.sin(ny * 5.2 + spineShift * 6) * 0.08;
          const riftCut = Math.max(0, 1.0 - Math.abs(nx - riftX) * 7.5);
          const land = Math.max(0, 1.0 - Math.hypot(dx * 0.86, dy * 0.96) * 0.88);
          mask = land - riftCut * 0.95;
        } else if (archetype === "stepping_stone_chain") {
          // Diagonal island-hopping sea trade chain from SW to NE
          let best = 0;
          for (let k = 0; k < 6; k++) {
            const ix = 0.16 + k * 0.136;
            const iy = 0.78 - k * 0.112 + Math.sin(k * 1.9 + spineWave) * 0.07;
            const sz = k % 2 === 0 ? 4.4 : 5.4;
            best = Math.max(best, Math.max(0, 1.0 - Math.hypot((nx - ix) * sz, (ny - iy) * sz * 0.85)));
          }
          mask = best;
        } else if (archetype === "dual_hemispheres") {
          // Balanced twin continental spheres ideal for Antique Circular Folio
          const wSphere = Math.max(0, 1.0 - Math.hypot((nx - 0.33) * 3.4, (ny - 0.50) * 2.5));
          const eSphere = Math.max(0, 1.0 - Math.hypot((nx - 0.67) * 3.4, (ny - 0.50) * 2.5));
          mask = Math.max(wSphere, eSphere);
        } else if (archetype === "emerald_sound") {
          // Protected inland sound framed by twin barrier headlands
          const land = Math.max(0, 1.0 - Math.hypot((nx - 0.48) * 1.8, (ny - 0.45) * 1.9));
          const sound = Math.max(0, 1.0 - Math.hypot((nx - 0.52) * 4.0, (ny - 0.62) * 3.8));
          mask = land - sound * 0.88;
        } else if (archetype === "shattered_pangea") {
          // 4 drifting tectonic plates separated by narrow navigable channels
          const pA = Math.max(0, 1.0 - Math.hypot((nx - 0.28) * 3.3, (ny - 0.30) * 3.2));
          const pB = Math.max(0, 1.0 - Math.hypot((nx - 0.72) * 3.2, (ny - 0.28) * 3.2));
          const pC = Math.max(0, 1.0 - Math.hypot((nx - 0.30) * 3.2, (ny - 0.72) * 3.2));
          const pD = Math.max(0, 1.0 - Math.hypot((nx - 0.70) * 3.3, (ny - 0.70) * 3.2));
          mask = Math.max(pA, pB, pC, pD);
        } else if (archetype === "coastal_heartland") {
          // Sweeping eastern mainland with deep western bay & offshore fortress isle
          const mainland = Math.max(0, Math.min(1, (nx - 0.34) * 2.1)) * (1.0 - Math.pow(Math.abs(dy), 3.0) * 0.55);
          const bay = Math.max(0, 0.72 - Math.hypot((nx - 0.48) * 3.4, (ny - 0.50) * 3.2));
          const fortIsle = Math.max(0, 0.92 - Math.hypot((nx - 0.20) * 5.2, (ny - 0.52) * 4.8));
          mask = Math.max(mainland - bay * 0.65, fortIsle);
        } else if (archetype === "dragon_tail_cape") {
          // Curving serpentine peninsula coiling gracefully around a sheltered bay
          const curveY = 0.26 + Math.pow(nx, 1.65) * 0.52 + Math.sin(nx * 6.0) * 0.08;
          const spine = Math.max(0, 1.0 - Math.abs(ny - curveY) * 4.4) * (1.0 - Math.max(0, nx - 0.85) * 5);
          const head = Math.max(0, 1.0 - Math.hypot((nx - 0.24) * 3.2, (ny - 0.32) * 2.8));
          mask = Math.max(spine, head);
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

  // ==========================================================================
  // COLLISION ENGINE & AUTOMATIC CLEANUP (No Houses on Walls, Roads, or Gates!)
  // ==========================================================================
  distPointToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 1e-6) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  hasSplineOrGateCollision(x, y, { wallPad = 34, roadPad = 24, gatePad = 50, stampPad = 0, ignoreStampId = null } = {}) {
    for (const sp of this.splines || []) {
      const pts = sp.points;
      if (!pts || pts.length < 2) continue;
      const isWall = sp.type === "wall_stone" || sp.type === "wall_palisade" || sp.type === "harbor_mole";
      const isRoad = sp.type === "road" || sp.type === "avenue_buildings";
      if (!isWall && !isRoad) continue;
      const pad = isWall ? wallPad : roadPad;
      if (pad <= 0) continue;
      const segCount = sp.closed ? pts.length : pts.length - 1;
      for (let i = 0; i < segCount; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % pts.length];
        if (this.distPointToSegment(x, y, a.x, a.y, b.x, b.y) < pad) return isWall ? "wall" : "road";
      }
    }
    if (gatePad > 0 || stampPad > 0) {
      for (const st of this.stamps || []) {
        if (ignoreStampId && st.id === ignoreStampId) continue;
        const def = STAMP_BY_ID[st.stampId];
        const isGate = /gate|turret|lighthouse/i.test(`${st.stampId} ${def?.name || ""}`);
        const d = Math.hypot(x - st.x, y - st.y);
        if (gatePad > 0 && isGate && d < gatePad) return "gate";
        if (stampPad > 0 && d < stampPad) return "stamp";
      }
    }
    return null;
  }

  autoDeclutter(minDistOverride = null) {
    const baseDist = minDistOverride || (this.studioMode === "world" ? 72 : this.studioMode === "dungeon" ? 50 : 58);
    const isWallAttached = (st) => {
      const def = STAMP_BY_ID[st.stampId];
      if (!def) return false;
      if (def.dmOnly || st.dmOnly || def.lightSource) return true;
      return /gate|turret|lighthouse|door|stairs|bridge|pier|ship|galleon|longship/i.test(`${st.stampId} ${def.name}`);
    };
    const isHero = (st) => {
      const def = STAMP_BY_ID[st.stampId];
      if (!def) return false;
      if (isWallAttached(st)) return true;
      return /keep|citadel|castle|cathedral|altar|throne|portal|tower|fountain/i.test(`${st.stampId} ${def.name}`);
    };
    const beforeStamps = this.stamps.length;
    const kept = [];
    // Pass 1: Keep all wall-attached fixtures (gates, turrets, lights, DM markers) and non-colliding hero landmarks
    for (const st of this.stamps) {
      if (isWallAttached(st)) { kept.push(st); continue; }
      if (isHero(st)) {
        const hit = this.hasSplineOrGateCollision(st.x, st.y, { wallPad: 26, roadPad: 18, gatePad: 0 });
        if (!hit) kept.push(st);
      }
    }
    // Pass 2: Keep regular buildings/trees only if clear of walls, roads, gates, and other kept stamps!
    for (const st of this.stamps) {
      if (isHero(st)) continue;
      const hit = this.hasSplineOrGateCollision(st.x, st.y, { wallPad: 34, roadPad: 24, gatePad: 48 });
      if (hit) continue;
      const tooClose = kept.some((k) => Math.hypot(k.x - st.x, k.y - st.y) < baseDist);
      if (!tooClose) kept.push(st);
    }
    this.stamps = kept;

    // Pass 3: Remove colliding/overlapping text labels
    const beforeLabels = this.labels.length;
    const keptLabels = [];
    for (const lb of this.labels) {
      const collides = keptLabels.some((k) => Math.abs(k.x - lb.x) < 115 && Math.abs(k.y - lb.y) < 30);
      if (!collides || lb.style === "kingdom" || lb.style === "ocean") {
        keptLabels.push(lb);
      }
    }
    this.labels = keptLabels;

    this.pushHistory();
    this.render();
    return {
      removedStamps: beforeStamps - this.stamps.length,
      removedLabels: beforeLabels - this.labels.length,
    };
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
          // Verify road doesn't cut across deep open sea
          const wetPts = pts.filter((p) => this.sampleHeight(p.x, p.y) < this.seaLevel - 0.03).length;
          if (wetPts <= Math.max(1, Math.floor(pts.length * 0.12))) {
            this.splines.push({
              id: `rd_${i}`,
              type: "road",
              points: pts,
              width: 3.8,
            });
          }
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
    this.resolveLabelStampCollisions();
  }

  // ==========================================================================
  // 2B. Procedural CITY BUILDER — 6 Distinct Randomized Medieval Town Plans
  // True Seed Variety + Miniature Cartographic Scale + Full 24-Building Top-Down Library!
  // Plans: random | harbor_crescent | river_bifurcation | radial_citadel |
  //        island_fortress | crossroads_burg | cliff_acropolis
  // ==========================================================================
  generateCity({ seed = cryptoSeed(), culture = "medieval", customCityBatch = null, autoPopulate = true, plan = "random" } = {}) {
    this.resetDrawing({generate:true});
    this.studioMode = "city";
    this.seed = Number(seed) || cryptoSeed();
    this.culture = culture || "medieval";
    this.dungeonFeatures = [];
    this.dungeonMeta = null;
    this.settings.showGrid = "none";

    const rng = new SeededRNG(this.seed);
    const forge = new GazetteerForge(cryptoSeed(), this.culture);
    const cityBatch = customCityBatch && customCityBatch.mode === "city" ? customCityBatch : forge.generateCityBatch(8);

    const ALL_PLANS = [
      "harbor_crescent",
      "river_bifurcation",
      "radial_citadel",
      "island_fortress",
      "crossroads_burg",
      "cliff_acropolis",
      "imperial_ring",
      "star_fortress",
      "lagoon_hexagon",
      "river_delta",
      "canal_venice",
      "twin_citadels",
      "oasis_caravanserai",
      "cliffside_terrace",
      "roman_castrum",
      "bridge_city",
      "sunken_atoll_port",
      "forest_glade_haven",
      "mining_pit_town",
      "cathedral_precinct",
      "nordic_fjord_port",
      "dwarven_mountain_gate",
      "tiered_ziggurat_city",
      "cliff_monastery_town",
      "sunken_canal_citadel",
    ];
    const activePlan = plan && plan !== "random" && ALL_PLANS.includes(plan)
      ? plan
      : rng.pick(ALL_PLANS);
    this.cityPlan = activePlan;

    // 1. Sculpt Plan-Specific Terrain & Water (Coast, River, Island, or Pure Inland Countryside!)
    const gw = this.gridW, gh = this.gridH;
    const waterSide = rng.pick(["south", "west", "east"]);
    const riverAngle = rng.range(-0.32, 0.32);
    const riverPhase = rng.range(0, Math.PI * 2);
    const riverCenterY = rng.range(0.42, 0.58);
    const islandRx = rng.range(0.24, 0.30);
    const islandRy = rng.range(0.26, 0.33);
    const islandCx = rng.range(0.45, 0.55);
    const islandCy = rng.range(0.46, 0.54);

    for (let gy = 0; gy < gh; gy++) {
      const yn = gy / gh;
      for (let gx = 0; gx < gw; gx++) {
        const xn = gx / gw;
        let h = 0.62;
        if (activePlan === "harbor_crescent") {
          const wave = Math.sin(xn * 5.2 + riverPhase) * 0.045 + Math.cos(yn * 4.8 + riverPhase) * 0.035;
          if (waterSide === "south") {
            const bayDepth = 0.76 - Math.exp(-Math.pow((xn - 0.5) / 0.34, 2)) * 0.14 + wave;
            h = yn > bayDepth ? 0.26 : 0.62;
          } else if (waterSide === "west") {
            const bayX = 0.25 + Math.exp(-Math.pow((yn - 0.5) / 0.34, 2)) * 0.11 + wave;
            h = xn < bayX ? 0.26 : 0.62;
          } else {
            const bayX = 0.75 - Math.exp(-Math.pow((yn - 0.5) / 0.34, 2)) * 0.11 + wave;
            h = xn > bayX ? 0.26 : 0.62;
          }
        } else if (activePlan === "river_bifurcation") {
          const rY = riverCenterY + (xn - 0.5) * riverAngle + Math.sin(xn * 6.0 + riverPhase) * 0.055;
          h = Math.abs(yn - rY) < 0.068 ? 0.28 : 0.62;
        } else if (activePlan === "island_fortress") {
          const dx = (xn - islandCx) / islandRx;
          const dy = (yn - islandCy) / islandRy;
          const wobble = Math.sin(Math.atan2(dy, dx) * 5 + riverPhase) * 0.11;
          const dist = Math.hypot(dx, dy) + wobble;
          // Island in center, moat/river channel around it, mainland outside!
          if (dist < 0.96) h = 0.64;
          else if (dist < 1.38) h = 0.27;
          else h = 0.60;
        } else if (activePlan === "cliff_acropolis") {
          // Inland plateau with optional small creek along the far edge
          const creekY = 0.84 + Math.sin(xn * 5.5 + riverPhase) * 0.04;
          h = yn > creekY ? 0.29 : 0.62;
        } else if (activePlan === "imperial_ring") {
          // Concentric circular Imperial Canal Moat separating Inner Palace Isle from Outer Metropolis
          const dx = (xn - 0.50) / 0.165;
          const dy = (yn - 0.50) / 0.215;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.86 && dist < 1.12) h = 0.28;
          else h = 0.62;
        } else if (activePlan === "star_fortress") {
          // Vauban / Trace Italienne 8-pointed star-shaped defensive moat around fortress
          const dx = (xn - 0.50) / 0.245;
          const dy = (yn - 0.50) / 0.315;
          const ang = Math.atan2(dy, dx);
          const starR = 0.94 + 0.17 * Math.cos(ang * 8);
          const dist = Math.hypot(dx, dy);
          if (dist > starR * 0.96 && dist < starR * 1.24) h = 0.27;
          else h = 0.62;
        } else if (activePlan === "lagoon_hexagon") {
          // Geometric Hexagonal Island Citadel floating in a coastal lagoon + 3 interior grand canals!
          const dx = (xn - 0.50) / 0.265;
          const dy = (yn - 0.50) / 0.345;
          const ax = Math.abs(dx);
          const ay = Math.abs(dy);
          const hexDist = Math.max(ay, ax * 0.866025 + ay * 0.5);
          // 3 grand canals cutting at 0°, 60°, 120° into a central hexagonal basin
          const ang = Math.atan2(dy, dx);
          const d0 = Math.abs(dy);
          const d1 = Math.abs(dx * 0.866025 + dy * 0.5);
          const d2 = Math.abs(-dx * 0.866025 + dy * 0.5);
          const inCentralBasin = Math.hypot(dx, dy) < 0.19;
          const inCanal = hexDist < 1.02 && (d0 < 0.055 || d1 < 0.055 || d2 < 0.055);
          if (hexDist > 0.98) h = 0.25;
          else if (inCentralBasin || inCanal) h = 0.29;
          else h = 0.64;
        } else if (activePlan === "river_delta") {
          // Braided River-Delta Port: Northern trunk splitting into 3 distributary channels into southern bay
          const bayLine = 0.80 + Math.sin(xn * 7.5 + riverPhase) * 0.035;
          if (yn > bayLine) {
            h = 0.25;
          } else if (yn < 0.26) {
            const trunkX = 0.50 + Math.sin(yn * 8.0 + riverPhase) * 0.025;
            h = Math.abs(xn - trunkX) < 0.048 ? 0.27 : 0.62;
          } else {
            const t = (yn - 0.26) / 0.56;
            const cLeft = 0.50 - t * 0.25 + Math.sin(yn * 9.0 + riverPhase) * 0.022;
            const cMid = 0.50 + Math.sin(yn * 10.0 + riverPhase + 1.2) * 0.025;
            const cRight = 0.50 + t * 0.25 + Math.cos(yn * 8.5 + riverPhase) * 0.022;
            const inWest = Math.abs(xn - cLeft) < (0.036 + t * 0.018);
            const inMid = Math.abs(xn - cMid) < (0.028 + t * 0.012);
            const inEast = Math.abs(xn - cRight) < (0.036 + t * 0.018);
            h = (inWest || inMid || inEast) ? 0.27 : 0.62;
          }
        } else if (activePlan === "canal_venice") {
          // Venetian Grand Canal S-curve + 2 intersecting cross-canals
          const grandX = 0.50 + Math.sin(yn * Math.PI * 2.1 + riverPhase) * 0.14;
          const cross1 = Math.abs(yn - 0.34) < 0.028;
          const cross2 = Math.abs(yn - 0.68) < 0.028;
          const outerLagoon = Math.hypot((xn - 0.50) * 1.9, (yn - 0.50) * 2.1) > 0.88;
          h = (outerLagoon || Math.abs(xn - grandX) < 0.044 || cross1 || cross2) ? 0.27 : 0.63;
        } else if (activePlan === "twin_citadels") {
          // Wide N-S river strait separating two rival walled fortress-towns
          const straitX = 0.50 + Math.sin(yn * 5.0 + riverPhase) * 0.04;
          h = Math.abs(xn - straitX) < 0.072 ? 0.27 : 0.62;
        } else if (activePlan === "oasis_caravanserai") {
          // Desert oasis circular turquoise spring at the heart of a walled bazaar
          const r = Math.hypot((xn - 0.50) * 1.6, (yn - 0.50) * 1.0);
          h = r < 0.12 ? 0.28 : 0.63;
        } else if (activePlan === "cliffside_terrace") {
          // Southern sea cliff with curving amphitheater coast
          const coastY = 0.72 + Math.pow((xn - 0.50) * 1.5, 2) * 0.14;
          h = yn > coastY ? 0.26 : 0.64;
        } else if (activePlan === "bridge_city") {
          // Wide navigable river channel spanned by an inhabited Great Bridge
          const rY = 0.50 + Math.sin(xn * 4.2 + riverPhase) * 0.035;
          h = Math.abs(yn - rY) < 0.115 ? 0.26 : 0.63;
        } else if (activePlan === "sunken_atoll_port") {
          // Ring-reef atoll island enclosing a calm circular inner harbor basin
          const r = Math.hypot((xn - 0.50) * 1.45, (yn - 0.50) * 1.15);
          const mouth = yn > 0.55 && Math.abs(xn - 0.50) < 0.08;
          h = (r < 0.18 || r > 0.44 || mouth) ? 0.26 : 0.63;
        } else if (activePlan === "mining_pit_town") {
          // Flooded deep quarry pit at center encircled by terraced mine town
          const r = Math.hypot((xn - 0.50) * 1.45, (yn - 0.50) * 1.15);
          h = r < 0.14 ? 0.29 : 0.64;
        } else if (activePlan === "nordic_fjord_port") {
          // Deep U-shaped glacial fjord inlet cutting from the south into a timber-walled port
          const fjordX = 0.50 + Math.sin(yn * 4.5 + riverPhase) * 0.05;
          h = (yn > 0.42 && Math.abs(xn - fjordX) < 0.13) || yn > 0.84 ? 0.26 : 0.64;
        } else if (activePlan === "dwarven_mountain_gate") {
          // Great mountain gorge chasm on the north + fortified stone terrace forecourt
          const gorge = yn < 0.24 && Math.abs(xn - 0.50) > 0.16;
          h = gorge ? 0.86 : 0.63;
        } else if (activePlan === "sunken_canal_citadel") {
          // Concentric twin water-moat rings with 4 cardinal causeways
          const r = Math.hypot((xn - 0.50) * 1.5, (yn - 0.50) * 1.15);
          const causeway = Math.abs(xn - 0.50) < 0.045 || Math.abs(yn - 0.50) < 0.045;
          const moat1 = r > 0.18 && r < 0.23;
          const moat2 = r > 0.36 && r < 0.42;
          h = (!causeway && (moat1 || moat2)) ? 0.27 : 0.63;
        } else {
          // radial_citadel, crossroads_burg, roman_castrum, forest_glade_haven, cathedral_precinct, tiered_ziggurat_city, cliff_monastery_town
          h = 0.62;
        }
        this.heightmap[gy * gw + gx] = h;
      }
    }

    this.seaLevel = 0.45;
    this.biomeCtx.clearRect(0, 0, this.mapW, this.mapH);
    this.stamps = [];
    this.splines = [];
    this.labels = [];

    const octx = this.modeOverlayCtx;
    octx.clearRect(0, 0, this.mapW, this.mapH);
    octx.save();

    // Subtle pastoral countryside wash over land
    octx.fillStyle = this.theme.id === "obsidian_folio" ? "rgba(42, 48, 36, 0.30)" : "rgba(138, 160, 102, 0.20)";
    octx.fillRect(0, 0, this.mapW, this.mapH);

    // Determine city center based on plan & water orientation
    let cx = this.mapW * rng.range(0.45, 0.55);
    let cy = this.mapH * rng.range(0.45, 0.53);
    if (activePlan === "harbor_crescent") {
      if (waterSide === "south") { cx = this.mapW * rng.range(0.46, 0.54); cy = this.mapH * 0.42; }
      else if (waterSide === "west") { cx = this.mapW * 0.60; cy = this.mapH * rng.range(0.46, 0.54); }
      else { cx = this.mapW * 0.40; cy = this.mapH * rng.range(0.46, 0.54); }
    } else if (activePlan === "island_fortress") {
      cx = this.mapW * islandCx;
      cy = this.mapH * islandCy;
    } else if (activePlan === "river_bifurcation") {
      cx = this.mapW * rng.range(0.46, 0.54);
      cy = this.mapH * (riverCenterY - 0.14);
    } else if (activePlan === "cliff_acropolis") {
      cx = this.mapW * rng.range(0.44, 0.56);
      cy = this.mapH * 0.47;
    } else if (activePlan === "imperial_ring" || activePlan === "star_fortress" || activePlan === "lagoon_hexagon") {
      cx = this.mapW * 0.50;
      cy = this.mapH * 0.50;
    } else if (activePlan === "river_delta") {
      cx = this.mapW * 0.50;
      cy = this.mapH * 0.49;
    }

    // Build randomized irregular or iconic geometric curtain-wall polygon!
    const sides = activePlan === "star_fortress"
      ? 16
      : activePlan === "lagoon_hexagon"
        ? 6
        : activePlan === "roman_castrum" || activePlan === "cathedral_precinct"
          ? 4
          : activePlan === "imperial_ring" || activePlan === "oasis_caravanserai" || activePlan === "sunken_atoll_port" || activePlan === "mining_pit_town"
            ? 12
            : activePlan === "island_fortress"
              ? rng.int(7, 10)
              : rng.int(6, 11);
    const baseRx = activePlan === "imperial_ring" || activePlan === "sunken_atoll_port"
      ? 365
      : activePlan === "star_fortress"
        ? 340
        : activePlan === "lagoon_hexagon"
          ? 385
          : activePlan === "roman_castrum"
            ? 340
            : activePlan === "river_delta" || activePlan === "twin_citadels"
              ? 275
              : activePlan === "island_fortress"
                ? this.mapW * islandRx * 0.78
                : activePlan === "river_bifurcation" || activePlan === "bridge_city"
                  ? rng.range(250, 310)
                  : rng.range(270, 355);
    const baseRy = activePlan === "imperial_ring" || activePlan === "sunken_atoll_port"
      ? 282
      : activePlan === "star_fortress"
        ? 272
        : activePlan === "lagoon_hexagon"
          ? 305
          : activePlan === "roman_castrum"
            ? 250
            : activePlan === "river_delta" || activePlan === "twin_citadels"
              ? 215
              : activePlan === "island_fortress"
                ? this.mapH * islandRy * 0.76
                : activePlan === "river_bifurcation" || activePlan === "bridge_city"
                  ? rng.range(165, 205)
                  : rng.range(210, 275);
    const rotOff = (activePlan === "roman_castrum" || activePlan === "cathedral_precinct")
      ? Math.PI * 0.25
      : (activePlan === "star_fortress" || activePlan === "lagoon_hexagon" || activePlan === "imperial_ring" || activePlan === "oasis_caravanserai" || activePlan === "sunken_atoll_port")
        ? 0
        : rng.range(0, Math.PI * 2);

    const wallPts = [];
    for (let i = 0; i < sides; i++) {
      const ang = (i / sides) * Math.PI * 2 + rotOff;
      let mult = rng.range(0.84, 1.14);
      if (activePlan === "star_fortress") {
        mult = i % 2 === 0 ? 1.10 : 0.76;
      } else if (["lagoon_hexagon", "imperial_ring", "roman_castrum", "oasis_caravanserai", "sunken_atoll_port", "mining_pit_town", "cathedral_precinct"].includes(activePlan)) {
        mult = 1.0;
      }
      let px = cx + Math.cos(ang) * baseRx * mult;
      let py = cy + Math.sin(ang) * baseRy * mult;
      // Keep organic wall vertices safely on land
      if (activePlan !== "lagoon_hexagon" && activePlan !== "star_fortress" && activePlan !== "imperial_ring" && activePlan !== "river_delta") {
        if (this.sampleHeight(px, py) <= this.seaLevel + 0.02) {
          px = cx + (px - cx) * 0.72;
          py = cy + (py - cy) * 0.72;
        }
      }
      wallPts.push({ x: px, y: py });
    }

    // Helper: point-in-polygon test so buildings stay crisply inside or outside walls!
    const pointInPoly = (x, y, poly) => {
      let inside = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const xi = poly[i].x, yi = poly[i].y, xj = poly[j].x, yj = poly[j].y;
        const intersect = ((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-6) + xi);
        if (intersect) inside = !inside;
      }
      return inside;
    };

    // Soft organic watercolor meadow washes in countryside (zero hard rectangular artifacts!)
    const meadowTint = this.theme.id === "obsidian_folio"
      ? ["rgba(86,98,64,0.16)", "rgba(112,96,62,0.14)"]
      : this.theme.id === "winter_frost"
        ? ["rgba(218,228,238,0.22)", "rgba(196,214,228,0.18)"]
        : ["rgba(154,174,104,0.18)", "rgba(198,184,126,0.16)", "rgba(132,158,96,0.15)"];
    for (let i = 0; i < 12; i++) {
      const fx = rng.range(90, this.mapW - 140);
      const fy = rng.range(110, this.mapH - 120);
      if (pointInPoly(fx, fy, wallPts) || this.sampleHeight(fx, fy) <= this.seaLevel + 0.04) continue;
      if (Math.hypot(fx - cx, fy - cy) < Math.max(baseRx, baseRy) * 1.05) continue;
      const rad = rng.range(95, 175);
      const grad = octx.createRadialGradient(fx, fy, rad * 0.12, fx, fy, rad);
      grad.addColorStop(0, rng.pick(meadowTint));
      grad.addColorStop(1, "rgba(0,0,0,0)");
      octx.fillStyle = grad;
      octx.beginPath();
      octx.arc(fx, fy, rad, 0, Math.PI * 2);
      octx.fill();
    }

    // v3.11.0: Removed uneditable baked wireframe farm boxes for aesthetic purity —
    // all farms/fields are placed as selectable, deletable painted stamps!

    // Draw warm cobblestone urban ground inside the curtain wall
    octx.fillStyle = this.theme.id === "obsidian_folio" ? "rgba(74, 68, 58, 0.88)" : "rgba(216, 200, 168, 0.88)";
    octx.beginPath();
    wallPts.forEach((p, i) => (i === 0 ? octx.moveTo(p.x, p.y) : octx.lineTo(p.x, p.y)));
    octx.closePath();
    octx.fill();

    // Re-carve interior canals & moats cleanly so water shines right through urban cobblestones!
    if (activePlan === "imperial_ring") {
      // Inner circular palace wall & concentric stone canal ring
      octx.save();
      octx.globalCompositeOperation = "destination-out";
      octx.lineWidth = 34;
      octx.beginPath();
      octx.ellipse(cx, cy, this.mapW * 0.165, this.mapH * 0.215, 0, 0, Math.PI * 2);
      octx.stroke();
      octx.restore();
      // Inner Imperial Curtain Wall around the Sacred Isle
      octx.save();
      octx.strokeStyle = "#4F463B";
      octx.lineWidth = 9;
      octx.beginPath();
      octx.ellipse(cx, cy, this.mapW * 0.142, this.mapH * 0.184, 0, 0, Math.PI * 2);
      octx.stroke();
      octx.strokeStyle = "#B2A48D";
      octx.lineWidth = 4.5;
      octx.stroke();
      octx.restore();
    } else if (activePlan === "lagoon_hexagon") {
      // Carve the 3 grand intersecting canals & central hexagonal basin out of cobblestone overlay
      octx.save();
      octx.globalCompositeOperation = "destination-out";
      octx.lineWidth = 24;
      for (const ang of [0, Math.PI / 3, (2 * Math.PI) / 3]) {
        octx.beginPath();
        octx.moveTo(cx - Math.cos(ang) * baseRx * 0.96, cy - Math.sin(ang) * baseRy * 0.96);
        octx.lineTo(cx + Math.cos(ang) * baseRx * 0.96, cy + Math.sin(ang) * baseRy * 0.96);
        octx.stroke();
      }
      octx.beginPath();
      octx.arc(cx, cy, 56, 0, Math.PI * 2);
      octx.fill();
      octx.restore();
    } else if (activePlan === "river_delta") {
      // Carve braided channels out of cobblestone overlay so delta waterways remain vivid!
      octx.save();
      octx.globalCompositeOperation = "destination-out";
      octx.lineWidth = 28;
      octx.lineCap = "round";
      for (const offset of [-0.24, 0, 0.24]) {
        octx.beginPath();
        octx.moveTo(cx, this.mapH * 0.24);
        octx.quadraticCurveTo(cx + offset * this.mapW * 0.55, this.mapH * 0.52, cx + offset * this.mapW, this.mapH * 0.84);
        octx.stroke();
      }
      octx.restore();
    }

    // If cliff_acropolis, draw a dramatic inner terraced acropolis escarpment on one side
    const keepX = activePlan === "cliff_acropolis" ? cx + rng.range(-120, 120) : cx + rng.range(-55, 55);
    const keepY = activePlan === "cliff_acropolis" ? cy - rng.range(55, 95) : cy + rng.range(-45, 45);
    if (activePlan === "cliff_acropolis") {
      octx.fillStyle = "rgba(148, 134, 108, 0.72)";
      octx.strokeStyle = "#4A3F32";
      octx.lineWidth = 4;
      octx.beginPath();
      octx.ellipse(keepX, keepY, 118, 82, rng.range(-0.2, 0.2), 0, Math.PI * 2);
      octx.fill();
      octx.stroke();
    }

    // Organic arterial avenues radiating from Market Plaza out through 3-5 city gates (curved, never rigid!)
    const plazaX = activePlan === "cliff_acropolis" ? cx + rng.range(-40, 40) : cx + rng.range(-65, 65);
    const plazaY = activePlan === "cliff_acropolis" ? cy + rng.range(55, 90) : cy + rng.range(-40, 55);

    const gateIndices = [];
    const gateStep = Math.max(1, Math.floor(sides / rng.int(3, 5)));
    for (let i = 0; i < sides; i += gateStep) gateIndices.push(i);

    const drawRoadRibbon = (pts, width) => {
      octx.lineCap = "round";
      octx.lineJoin = "round";
      octx.strokeStyle = "#8C7A5B";
      octx.lineWidth = width + 3;
      octx.beginPath();
      pts.forEach((p, i) => (i === 0 ? octx.moveTo(p.x, p.y) : octx.lineTo(p.x, p.y)));
      octx.stroke();
      octx.strokeStyle = this.theme.id === "obsidian_folio" ? "#685E4E" : "#C9B794";
      octx.lineWidth = width;
      octx.stroke();
    };

    for (const gi of gateIndices) {
      const gp = wallPts[gi];
      const ang = Math.atan2(gp.y - plazaY, gp.x - plazaX);
      const midX = (plazaX + gp.x) * 0.5 + Math.cos(ang + Math.PI * 0.5) * rng.range(-28, 28);
      const midY = (plazaY + gp.y) * 0.5 + Math.sin(ang + Math.PI * 0.5) * rng.range(-28, 28);
      // March outer road step-by-step and stop cleanly at shoreline (never cut across rivers/sea!)
      const targetLen = rng.range(180, 320);
      let safeLen = 0;
      for (let d = 14; d <= targetLen; d += 12) {
        const tx = gp.x + Math.cos(ang) * d;
        const ty = gp.y + Math.sin(ang) * d;
        if (tx < 36 || tx > this.mapW - 36 || ty < 36 || ty > this.mapH - 36) break;
        if (this.sampleHeight(tx, ty) <= this.seaLevel + 0.025) break;
        safeLen = d;
      }
      const roadSeg = [{ x: plazaX, y: plazaY }, { x: midX, y: midY }, { x: gp.x, y: gp.y }];
      if (safeLen >= 28) {
        roadSeg.push({ x: gp.x + Math.cos(ang) * safeLen, y: gp.y + Math.sin(ang) * safeLen });
      }
      // Push as real editable road spline so users can select, curve, widen, or delete any city road!
      this.splines.push({
        id: `city_road_${gi}_${this.seed}`,
        type: "road",
        width: 4.2,
        points: roadSeg,
      });
    }

    // Organic spiderweb of inner ring lanes + secondary district alleys (Street-First Urban Blocks!)
    octx.strokeStyle = this.theme.id === "obsidian_folio" ? "rgba(110,100,84,0.65)" : "rgba(196,178,142,0.88)";
    octx.lineWidth = 8;
    octx.beginPath();
    wallPts.forEach((p, i) => {
      const rx = cx + (p.x - cx) * 0.58;
      const ry = cy + (p.y - cy) * 0.58;
      if (i === 0) octx.moveTo(rx, ry); else octx.lineTo(rx, ry);
    });
    octx.closePath();
    octx.stroke();
    // Outer ring lane hugging the inside of the curtain wall
    octx.lineWidth = 5.5;
    octx.beginPath();
    wallPts.forEach((p, i) => {
      const rx = cx + (p.x - cx) * 0.84;
      const ry = cy + (p.y - cy) * 0.84;
      if (i === 0) octx.moveTo(rx, ry); else octx.lineTo(rx, ry);
    });
    octx.closePath();
    octx.stroke();
    // Cross-ward residential alleys
    octx.lineWidth = 4;
    for (let i = 0; i < wallPts.length; i++) {
      const p1 = wallPts[i];
      const rx1 = cx + (p1.x - cx) * 0.34;
      const ry1 = cy + (p1.y - cy) * 0.34;
      const rx2 = cx + (p1.x - cx) * 0.84;
      const ry2 = cy + (p1.y - cy) * 0.84;
      octx.beginPath();
      octx.moveTo(rx1, ry1);
      octx.lineTo(rx2, ry2);
      octx.stroke();
    }

    // Central Market Plaza (varied shape: circular, oval, or cobbled square!)
    octx.fillStyle = this.theme.id === "obsidian_folio" ? "#5A5245" : "#DECFA9";
    octx.strokeStyle = "#6E5D43";
    octx.lineWidth = 2.2;
    octx.beginPath();
    if (rng.next() < 0.5) {
      octx.ellipse(plazaX, plazaY, rng.range(46, 62), rng.range(38, 52), rng.range(-0.3, 0.3), 0, Math.PI * 2);
    } else {
      octx.rect(plazaX - 48, plazaY - 38, 96, 76);
    }
    octx.fill();
    octx.stroke();

    // Editable Stone Curtain Wall + Auto-Bastion Towers (real selectable wall_stone spline!)
    this.splines.push({
      id: `city_wall_${this.seed}`,
      type: "wall_stone",
      closed: true,
      width: 11,
      points: wallPts.map((p) => ({ x: p.x, y: p.y })),
    });

    // Plan-specific Bridges or Wooden Harbor Piers + Stone Breakwater Moles!
    const pierSpots = [];
    if (activePlan === "harbor_crescent") {
      // Editable Fortified Stone Harbor Breakwater Moles with Ashlar Masonry, Sea-Foam Surf & Lighthouse Tips!
      const sampleQuad = (p0, p1, p2, steps = 8) => {
        const out = [];
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const u = 1 - t;
          out.push({
            x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
            y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
          });
        }
        return out;
      };
      if (waterSide === "south") {
        // Snap landward anchors cleanly onto the actual coastline
        const findShoreY = (x0) => {
          let y = this.mapH * 0.56;
          while (y < this.mapH * 0.80 && this.sampleHeight(x0, y) > this.seaLevel) y += 6;
          return y - 6;
        };
        const lx = this.mapW * 0.24, rx = this.mapW * 0.76;
        const ly0 = findShoreY(lx), ry0 = findShoreY(rx);
        this.splines.push({
          id: `harbor_mole_w_${this.seed}`,
          type: "harbor_mole",
          width: 17,
          points: sampleQuad({ x: lx, y: ly0 }, { x: this.mapW * 0.25, y: this.mapH * 0.83 }, { x: this.mapW * 0.43, y: this.mapH * 0.84 }, 8),
        });
        this.splines.push({
          id: `harbor_mole_e_${this.seed}`,
          type: "harbor_mole",
          width: 17,
          points: sampleQuad({ x: rx, y: ry0 }, { x: this.mapW * 0.75, y: this.mapH * 0.83 }, { x: this.mapW * 0.57, y: this.mapH * 0.84 }, 8),
        });
      } else if (waterSide === "west") {
        const findShoreX = (y0) => {
          let x = this.mapW * 0.44;
          while (x > this.mapW * 0.14 && this.sampleHeight(x, y0) > this.seaLevel) x -= 6;
          return x + 6;
        };
        const ny = this.mapH * 0.22, sy = this.mapH * 0.78;
        this.splines.push({
          id: `harbor_mole_n_${this.seed}`,
          type: "harbor_mole",
          width: 17,
          points: sampleQuad({ x: findShoreX(ny), y: ny }, { x: this.mapW * 0.14, y: this.mapH * 0.24 }, { x: this.mapW * 0.13, y: this.mapH * 0.42 }, 8),
        });
        this.splines.push({
          id: `harbor_mole_s_${this.seed}`,
          type: "harbor_mole",
          width: 17,
          points: sampleQuad({ x: findShoreX(sy), y: sy }, { x: this.mapW * 0.14, y: this.mapH * 0.76 }, { x: this.mapW * 0.13, y: this.mapH * 0.58 }, 8),
        });
      }
      // Detailed Timber Harbor Piers with Cast Water Shadows, Plank Seams & Mooring Bollards
      const drawTimberPier = (x, y, w, h, vertical) => {
        octx.save();
        octx.shadowColor = "rgba(12, 20, 32, 0.45)";
        octx.shadowBlur = 7;
        octx.shadowOffsetX = 3;
        octx.shadowOffsetY = 4;
        octx.fillStyle = "#8B6844";
        octx.strokeStyle = "#2B1D12";
        octx.lineWidth = 1.5;
        octx.fillRect(x, y, w, h);
        octx.shadowColor = "transparent";
        octx.strokeRect(x, y, w, h);
        // Individual deck planks
        octx.strokeStyle = "rgba(43, 29, 18, 0.42)";
        octx.lineWidth = 0.9;
        if (vertical) {
          for (let py = y + 6; py < y + h - 3; py += 6) {
            octx.beginPath(); octx.moveTo(x + 1, py); octx.lineTo(x + w - 1, py); octx.stroke();
          }
          // Mooring posts along both sides
          octx.fillStyle = "#3E2918";
          for (let py = y + 10; py <= y + h - 4; py += 20) {
            octx.beginPath(); octx.arc(x - 1, py, 2.3, 0, Math.PI * 2); octx.fill();
            octx.beginPath(); octx.arc(x + w + 1, py, 2.3, 0, Math.PI * 2); octx.fill();
          }
        } else {
          for (let px = x + 6; px < x + w - 3; px += 6) {
            octx.beginPath(); octx.moveTo(px, y + 1); octx.lineTo(px, y + h - 1); octx.stroke();
          }
          octx.fillStyle = "#3E2918";
          for (let px = x + 10; px <= x + w - 4; px += 20) {
            octx.beginPath(); octx.arc(px, y - 1, 2.3, 0, Math.PI * 2); octx.fill();
            octx.beginPath(); octx.arc(px, y + h + 1, 2.3, 0, Math.PI * 2); octx.fill();
          }
        }
        octx.restore();
      };
      const numPiers = rng.int(3, 5);
      for (let i = 0; i < numPiers; i++) {
        const t = (i + 1) / (numPiers + 1);
        if (waterSide === "south") {
          const px = this.mapW * (0.28 + t * 0.44);
          let py = this.mapH * 0.56;
          while (py < this.mapH * 0.88 && this.sampleHeight(px, py) > this.seaLevel) py += 8;
          drawTimberPier(px - 7, py - 10, 14, 70, true);
          pierSpots.push({ x: px, y: py + 66 });
        } else if (waterSide === "west") {
          const py = this.mapH * (0.26 + t * 0.48);
          let px = this.mapW * 0.44;
          while (px > this.mapW * 0.10 && this.sampleHeight(px, py) > this.seaLevel) px -= 8;
          drawTimberPier(px - 60, py - 7, 70, 14, false);
          pierSpots.push({ x: px - 66, y: py });
        } else {
          const py = this.mapH * (0.26 + t * 0.48);
          let px = this.mapW * 0.56;
          while (px < this.mapW * 0.90 && this.sampleHeight(px, py) > this.seaLevel) px += 8;
          drawTimberPier(px - 10, py - 7, 70, 14, false);
          pierSpots.push({ x: px + 66, y: py });
        }
      }
    } else if (activePlan === "river_bifurcation") {
      // Draw 2-3 detailed stone masonry bridges with abutments, cutwater piers & cobblestone deck
      const numBr = rng.int(2, 3);
      for (let i = 0; i < numBr; i++) {
        const bx = this.mapW * (0.28 + (i + 0.5) * (0.44 / numBr));
        const rY = (riverCenterY + ((bx / this.mapW) - 0.5) * riverAngle + Math.sin((bx / this.mapW) * 6.0 + riverPhase) * 0.055) * this.mapH;
        const brH = 148;
        const brW = 26;
        // South-bank road approach leading away from the bridge
        drawRoadRibbon([{ x: bx, y: rY + brH * 0.48 }, { x: bx + rng.range(-38, 38), y: Math.min(this.mapH - 60, rY + brH * 0.48 + rng.range(85, 165)) }], 10);
        octx.save();
        // Cast shadow on water
        octx.shadowColor = "rgba(18, 28, 42, 0.42)";
        octx.shadowBlur = 9;
        octx.shadowOffsetX = 6;
        octx.shadowOffsetY = 5;
        // Cutwater triangular stone piers on upstream/downstream flanks
        octx.fillStyle = "#6E6557";
        octx.strokeStyle = "#2B1D12";
        octx.lineWidth = 1.4;
        for (const pyOff of [-28, 28]) {
          octx.beginPath();
          octx.moveTo(bx - brW * 0.5, rY + pyOff - 9);
          octx.lineTo(bx - brW * 0.5 - 9, rY + pyOff);
          octx.lineTo(bx - brW * 0.5, rY + pyOff + 9);
          octx.closePath();
          octx.fill(); octx.stroke();
          octx.beginPath();
          octx.moveTo(bx + brW * 0.5, rY + pyOff - 9);
          octx.lineTo(bx + brW * 0.5 + 9, rY + pyOff);
          octx.lineTo(bx + brW * 0.5, rY + pyOff + 9);
          octx.closePath();
          octx.fill(); octx.stroke();
        }
        // Cobblestone road deck
        octx.fillStyle = "#B8A98F";
        octx.fillRect(bx - brW * 0.5, rY - brH * 0.5, brW, brH);
        octx.shadowColor = "transparent";
        // Stone parapet walls on left & right sides
        octx.fillStyle = "#7D7262";
        octx.fillRect(bx - brW * 0.5, rY - brH * 0.5, 4.5, brH);
        octx.fillRect(bx + brW * 0.5 - 4.5, rY - brH * 0.5, 4.5, brH);
        // Subtle paving joints across the deck
        octx.strokeStyle = "rgba(56, 44, 30, 0.34)";
        octx.lineWidth = 1;
        for (let dy = -brH * 0.46; dy <= brH * 0.46; dy += 11) {
          octx.beginPath();
          octx.moveTo(bx - brW * 0.5 + 4.5, rY + dy);
          octx.lineTo(bx + brW * 0.5 - 4.5, rY + dy);
          octx.stroke();
        }
        // End stone abutments / gate bollards
        octx.fillStyle = "#62584B";
        octx.strokeStyle = "#261B12";
        octx.lineWidth = 1.6;
        for (const ey of [rY - brH * 0.5, rY + brH * 0.5]) {
          for (const ex of [bx - brW * 0.5 + 2, bx + brW * 0.5 - 2]) {
            octx.beginPath();
            octx.arc(ex, ey, 5.2, 0, Math.PI * 2);
            octx.fill(); octx.stroke();
          }
        }
        octx.strokeRect(bx - brW * 0.5, rY - brH * 0.5, brW, brH);
        octx.restore();
      }
    } else if (activePlan === "imperial_ring") {
      // 4 Grand Imperial Stone Bridges crossing the concentric palace canal ring
      const rx = this.mapW * 0.165, ry = this.mapH * 0.215;
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2;
        const bx = cx + Math.cos(ang) * rx;
        const by = cy + Math.sin(ang) * ry;
        octx.save();
        octx.translate(bx, by);
        octx.rotate(ang);
        octx.fillStyle = "#B8A98F";
        octx.strokeStyle = "#3E342A";
        octx.lineWidth = 2;
        octx.fillRect(-26, -11, 52, 22);
        octx.strokeRect(-26, -11, 52, 22);
        octx.fillStyle = "#7D7262";
        octx.fillRect(-26, -11, 52, 4);
        octx.fillRect(-26, 7, 52, 4);
        octx.restore();
      }
    } else if (activePlan === "star_fortress") {
      // 4 Fortified Stone Causeways spanning the Vauban star moat
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2 + Math.PI / 8;
        const bx = cx + Math.cos(ang) * (baseRx * 1.14);
        const by = cy + Math.sin(ang) * (baseRy * 1.14);
        octx.save();
        octx.translate(bx, by);
        octx.rotate(ang);
        octx.fillStyle = "#A99B84";
        octx.strokeStyle = "#362C22";
        octx.lineWidth = 2;
        octx.fillRect(-44, -9, 88, 18);
        octx.strokeRect(-44, -9, 88, 18);
        octx.restore();
      }
    } else if (activePlan === "lagoon_hexagon") {
      // 6 Wooden Sea-Piers jutting from the hexagonal sea-walls into the turquoise lagoon
      octx.fillStyle = "#7D5B3B";
      octx.strokeStyle = "#2B1D12";
      octx.lineWidth = 1.4;
      for (let i = 0; i < 6; i++) {
        const p1 = wallPts[i], p2 = wallPts[(i + 1) % 6];
        const mx = (p1.x + p2.x) * 0.5;
        const my = (p1.y + p2.y) * 0.5;
        const ang = Math.atan2(my - cy, mx - cx);
        octx.save();
        octx.translate(mx, my);
        octx.rotate(ang);
        octx.fillRect(0, -6, 66, 12);
        octx.strokeRect(0, -6, 66, 12);
        octx.restore();
        pierSpots.push({ x: mx + Math.cos(ang) * 72, y: my + Math.sin(ang) * 72 });
      }
    } else if (activePlan === "river_delta") {
      // Arched stone bridges spanning the 3 braided distributary channels + southern river wharves
      for (const [bx, by, rot] of [
        [this.mapW * 0.36, this.mapH * 0.54, 0.25],
        [this.mapW * 0.50, this.mapH * 0.50, 0.0],
        [this.mapW * 0.64, this.mapH * 0.54, -0.25],
        [this.mapW * 0.42, this.mapH * 0.70, 0.18],
        [this.mapW * 0.58, this.mapH * 0.70, -0.18],
      ]) {
        octx.save();
        octx.translate(bx, by);
        octx.rotate(rot);
        octx.fillStyle = "#B8A98F";
        octx.strokeStyle = "#2B1D12";
        octx.lineWidth = 1.6;
        octx.fillRect(-38, -9, 76, 18);
        octx.strokeRect(-38, -9, 76, 18);
        octx.fillStyle = "#7D7262";
        octx.fillRect(-38, -9, 76, 3.5);
        octx.fillRect(-38, 5.5, 76, 3.5);
        octx.restore();
      }
      // Southern delta wharves
      octx.fillStyle = "#7D5B3B";
      octx.strokeStyle = "#2B1D12";
      octx.lineWidth = 1.4;
      for (const wx of [0.30, 0.44, 0.56, 0.70]) {
        const px = this.mapW * wx;
        const py = this.mapH * 0.78;
        octx.fillRect(px - 6, py, 12, 54);
        octx.strokeRect(px - 6, py, 12, 54);
        pierSpots.push({ x: px, y: py + 58 });
      }
    }
    octx.restore();

    // 2. Furnish City with Properly Scaled, Diverse Top-Down Buildings (Scale 0.28 - 0.54!)
    const pickDef = (ids) => {
      for (const id of ids) if (STAMP_BY_ID[id]) return STAMP_BY_ID[id];
      return STAMP_CATALOG.find((s) => s.category === "topdown");
    };
    const keepDef = pickDef(["nb_city_keep"]);
    const cathedralDef = pickDef(["td_cathedral_roof", "nb_topdown_manor"]);
    const guildDef = pickDef(["td_guildhall_court", "nb_topdown_manor"]);
    const fountainDef = pickDef(["td_plaza_fountain"]);
    const stallsDef = pickDef(["td_market_stalls", "nb_topdown_pavilion"]);
    const gateDef = pickDef(["td_city_gatehouse", "nb_topdown_tower"]);
    const turretDef = pickDef(["td_wall_turret", "nb_topdown_tower"]);
    const arenaDef = pickDef(["td_jousting_arena", "td_noble_garden"]);
    const warehouseDef = pickDef(["td_harbor_warehouse", "nb_city_block"]);
    const millDef = pickDef(["td_timber_windmill", "td_river_watermill"]);
    const watermillDef = pickDef(["td_river_watermill", "td_timber_windmill"]);
    const farmDef = pickDef(["td_peasant_farm", "nb_topdown_cottage"]);
    const housePool = [
      "td_terraced_houses", "td_tavern_inn", "td_blacksmith_forge", "td_city_stables",
      "td_noble_garden", "nb_city_block", "nb_topdown_manor", "nb_topdown_cottage",
    ].map((id) => STAMP_BY_ID[id]).filter(Boolean);
    const forestPool = ["nb_forest_pine", "for_mossy_glade", "for_autumn_maple", "for_tuscan_cypress"]
      .map((id) => STAMP_BY_ID[id]).filter(Boolean);
    const shipPool = ["nb_longship", "nb_nautical_caravel", "nau_fishing_trawler", "nb_nautical_galleon"]
      .map((id) => STAMP_BY_ID[id]).filter(Boolean);

    const placed = [];
    const canPlace = (x, y, minDist) =>
      x > 75 && x < this.mapW - 75 && y > 95 && y < this.mapH - 80 &&
      !placed.some((p) => Math.hypot(p.x - x, p.y - y) < minDist);
    const putStamp = (def, x, y, scale, rot = 0, flip = false) => {
      if (!def) return null;
      const ent = {
        id: `ct_${placed.length}_${Math.random().toString(36).slice(2, 6)}`,
        stampId: def.id,
        x, y, scale, rotation: rot, flipX: flip, opacity: 1,
      };
      this.stamps.push(ent);
      placed.push({ x, y });
      return ent;
    };

    const venueSpots = [];
    if (autoPopulate) {
      // Citadel Keep (crisp focal scale 0.50-0.56 — NOT 1.06!)
      putStamp(keepDef, keepX, keepY, rng.range(0.48, 0.55), rng.pick([0, 90, -90, 180]), rng.next() > 0.5);

      // Central Plaza Fountain + Market Stalls (miniature scale 0.30-0.38)
      if (fountainDef && Math.hypot(plazaX - keepX, plazaY - keepY) > 65) {
        putStamp(fountainDef, plazaX, plazaY, 0.34, 0, false);
      }
      if (stallsDef) {
        putStamp(stallsDef, plazaX - 46, plazaY + 26, 0.32, rng.pick([0, 90]), false);
        putStamp(stallsDef, plazaX + 46, plazaY + 22, 0.32, rng.pick([0, -90]), true);
      }

      // 2-3 Major Civic Landmarks inside walls (Cathedral, Guildhall, Jousting Arena / Noble Garden)
      const civicDefs = [cathedralDef, guildDef, arenaDef].filter(Boolean);
      for (const cDef of civicDefs) {
        for (let t = 0; t < 40; t++) {
          const ang = rng.range(0, Math.PI * 2);
          const rx = rng.range(0.32, 0.68) * baseRx;
          const ry = rng.range(0.32, 0.68) * baseRy;
          const bx = cx + Math.cos(ang) * rx;
          const by = cy + Math.sin(ang) * ry;
          if (pointInPoly(bx, by, wallPts) && this.sampleHeight(bx, by) > this.seaLevel + 0.03 && canPlace(bx, by, 72) && !this.hasSplineOrGateCollision(bx, by, { wallPad: 42, roadPad: 28, gatePad: 58 })) {
            putStamp(cDef, bx, by, rng.range(0.38, 0.45), rng.pick([0, 90, -90, 180]), rng.next() > 0.5);
            venueSpots.push({ x: bx, y: by });
            break;
          }
        }
      }

      // Gatehouses on main gates & turrets on selected corners (scale 0.30-0.36)
      gateIndices.forEach((gi) => {
        const gp = wallPts[gi];
        putStamp(gateDef, gp.x, gp.y, 0.34, 0, false);
      });
      wallPts.forEach((wp, idx) => {
        if (!gateIndices.includes(idx) && idx % 2 === 0 && turretDef) {
          putStamp(turretDef, wp.x, wp.y, 0.28, 0, false);
        }
      });

      // Density-scaled urban blocks INSIDE the curtain wall (clean breathing room — no clutter pileups!)
      const dens = Math.max(0.25, Math.min(1.0, this.settings.objectDensity ?? 0.62));
      const innerCount = Math.round(rng.int(34, 48) * dens);
      const innerMinDist = Math.round(58 - dens * 18); // 40px at dense, 52px at sparse!
      for (let t = 0; t < 480 && placed.length < innerCount + 10; t++) {
        const bx = cx + rng.range(-baseRx * 0.94, baseRx * 0.94);
        const by = cy + rng.range(-baseRy * 0.94, baseRy * 0.94);
        if (!pointInPoly(bx, by, wallPts)) continue;
        if (this.sampleHeight(bx, by) <= this.seaLevel + 0.03) continue;
        if (!canPlace(bx, by, innerMinDist)) continue;
        if (this.hasSplineOrGateCollision(bx, by, { wallPad: 36, roadPad: 26, gatePad: 54 })) continue;
        const chosen = rng.pick(housePool);
        putStamp(chosen, bx, by, rng.range(0.26, 0.34), rng.pick([0, 90, -90, 180]), rng.next() > 0.5);
        if (venueSpots.length < 5 && rng.next() < 0.22) venueSpots.push({ x: bx, y: by });
      }

      // Opposite-bank Market / Suburb Quarter OUTSIDE the walls (density-scaled & collision-safe!)
      const outerCount = Math.round(rng.int(10, 16) * dens);
      let outerPlaced = 0;
      for (let t = 0; t < 180 && outerPlaced < outerCount; t++) {
        const ang = rng.range(0, Math.PI * 2);
        const distMult = rng.range(1.14, 1.55);
        const bx = cx + Math.cos(ang) * baseRx * distMult;
        const by = cy + Math.sin(ang) * baseRy * distMult;
        if (pointInPoly(bx, by, wallPts)) continue;
        if (this.sampleHeight(bx, by) <= this.seaLevel + 0.03) continue;
        if (!canPlace(bx, by, 72)) continue;
        if (this.hasSplineOrGateCollision(bx, by, { wallPad: 40, roadPad: 28, gatePad: 58 })) continue;
        const outerChoice = t % 5 === 0 ? millDef : t % 4 === 0 ? warehouseDef : farmDef;
        putStamp(outerChoice, bx, by, rng.range(0.26, 0.34), rng.pick([0, 90, -90, 180]), rng.next() > 0.5);
        outerPlaced++;
      }

      // Riverside Watermill if river_bifurcation
      if (activePlan === "river_bifurcation" && watermillDef) {
        const wx = cx + rng.range(-180, 180);
        const wy = (riverCenterY + ((wx / this.mapW) - 0.5) * riverAngle) * this.mapH + 78;
        if (canPlace(wx, wy, 48)) putStamp(watermillDef, wx, wy, 0.36, 0, false);
      }

      // Countryside Hand-Painted Farms, Orchards & Pastures (density-scaled!)
      const ruralPlotPool = ["rur_wheat_fields", "rur_apple_orchard", "rur_sheep_pasture", "rur_hillside_vineyard"]
        .map((id) => STAMP_BY_ID[id]).filter(Boolean);
      if (ruralPlotPool.length) {
        const plotTarget = Math.max(2, Math.round(rng.int(4, 6) * dens));
        let plotsPlaced = 0;
        for (let t = 0; t < 110 && plotsPlaced < plotTarget; t++) {
          const fx = rng.range(105, this.mapW - 110);
          const fy = rng.range(120, this.mapH - 105);
          if (pointInPoly(fx, fy, wallPts)) continue;
          if (this.sampleHeight(fx, fy) <= this.seaLevel + 0.04) continue;
          if (Math.hypot(fx - cx, fy - cy) < Math.max(baseRx, baseRy) * 1.24) continue;
          if (!canPlace(fx, fy, 96)) continue;
          if (this.hasSplineOrGateCollision(fx, fy, { wallPad: 44, roadPad: 32, gatePad: 60 })) continue;
          putStamp(rng.pick(ruralPlotPool), fx, fy, rng.range(0.32, 0.40), rng.range(-12, 12), rng.next() > 0.5);
          plotsPlaced++;
        }
      }

      // Perimeter Woodland Groves (density-scaled!)
      const treeTarget = Math.max(5, Math.round(rng.int(12, 20) * dens));
      let treesPlaced = 0;
      for (let t = 0; t < 160 && treesPlaced < treeTarget; t++) {
        const fx = rng.range(85, this.mapW - 85);
        const fy = rng.range(105, this.mapH - 85);
        if (pointInPoly(fx, fy, wallPts)) continue;
        if (this.sampleHeight(fx, fy) <= this.seaLevel + 0.03) continue;
        if (Math.hypot(fx - cx, fy - cy) < Math.max(baseRx, baseRy) * 1.18) continue;
        if (!canPlace(fx, fy, 68)) continue;
        if (this.hasSplineOrGateCollision(fx, fy, { wallPad: 36, roadPad: 26, gatePad: 52 })) continue;
        putStamp(rng.pick(forestPool), fx, fy, rng.range(0.26, 0.35), 0, rng.next() > 0.5);
        treesPlaced++;
      }

      // Proportionate Ships / Boats in Harbor or River (scale 0.32-0.40)
      if (activePlan === "harbor_crescent" || activePlan === "island_fortress" || activePlan === "lagoon_hexagon" || activePlan === "river_delta") {
        let ships = 0;
        for (let t = 0; t < 140 && ships < rng.int(3, 5); t++) {
          const sx = rng.range(110, this.mapW - 110);
          const sy = rng.range(110, this.mapH - 90);
          if (this.sampleHeight(sx, sy) < this.seaLevel - 0.06 && canPlace(sx, sy, 110)) {
            putStamp(rng.pick(shipPool), sx, sy, rng.range(0.32, 0.40), 0, rng.next() > 0.5);
            ships++;
          }
        }
      }
    }

    const planLabels = {
      harbor_crescent: "Walled Crescent Harbor Port",
      river_bifurcation: "Twin-Bank Bridged River City",
      radial_citadel: "Concentric Citadel & Outer Suburbs",
      island_fortress: "Fortified River-Island Stronghold",
      crossroads_burg: "Inland Walled Market Burg",
      cliff_acropolis: "Hilltop Acropolis & Terraced Town",
      imperial_ring: "Imperial Ring Metropolis & Inner Canal",
      star_fortress: "Trace Italienne Star-Fortress Bastion",
      lagoon_hexagon: "Hexagonal Lagoon Citadel & Grand Canals",
      river_delta: "Braided River-Delta Merchant Port",
      canal_venice: "Grand Canal Lagoon Republic",
      twin_citadels: "Twin-Strait Rival Fortresses",
      oasis_caravanserai: "Walled Desert Oasis Caravanserai",
      cliffside_terrace: "Terraced Coastal Amphitheater City",
      roman_castrum: "Imperial Rectangular Castrum Grid",
      bridge_city: "Inhabited Great-Bridge Span Town",
      sunken_atoll_port: "Ring-Reef Atoll Sanctuary Port",
      forest_glade_haven: "Sylvan Glade & Starlight Enclave",
      mining_pit_town: "Terraced Quarry-Rim Mining Burg",
      cathedral_precinct: "Cruciform Abbey & Cathedral Precinct",
      nordic_fjord_port: "Nordic Fjord Longship Port & Timber Burgh",
      dwarven_mountain_gate: "Mountain-Gate Citadel & Great Stone Forecourt",
      tiered_ziggurat_city: "Stepped Ziggurat Temple-City & Solar Plaza",
      cliff_monastery_town: "High-Cliff Monastery & Pilgrim Terrace Town",
      sunken_canal_citadel: "Twin-Moat Ringed Canal Citadel",
    };

    this.mapTitle = cityBatch.title;
    this.mapSubtitle = `${planLabels[activePlan]} — ${cityBatch.subtitle}`;
    this.labels.push(
      { id: "ct_lb_1", text: cityBatch.citadel, x: keepX, y: keepY - 46, style: "kingdom", size: 15, curve: 0, rotation: 0 },
      { id: "ct_lb_2", text: cityBatch.ward, x: cx - baseRx * 0.58, y: cy - baseRy * 0.42, style: "region", size: 13, curve: 0, rotation: 0 },
      { id: "ct_lb_3", text: cityBatch.market, x: plazaX, y: plazaY + 46, style: "region", size: 13, curve: 0, rotation: 0 }
    );
    if (activePlan === "harbor_crescent" || activePlan === "island_fortress" || activePlan === "lagoon_hexagon" || activePlan === "river_delta") {
      const hy = activePlan === "river_delta" ? this.mapH * 0.89 : activePlan === "lagoon_hexagon" ? this.mapH * 0.88 : waterSide === "south" ? this.mapH * 0.87 : this.mapH * 0.50;
      const hx = activePlan === "river_delta" || activePlan === "lagoon_hexagon" ? cx : waterSide === "west" ? this.mapW * 0.14 : waterSide === "east" ? this.mapW * 0.86 : cx;
      this.labels.push({ id: "ct_lb_4", text: cityBatch.harbor, x: hx, y: hy, style: "ocean", size: 16, curve: 0.08, rotation: 0 });
    }
    venueSpots.slice(0, 4).forEach((pt, idx) => {
      const vName = cityBatch.venues?.[idx];
      if (vName) {
        this.labels.push({
          id: `ct_vn_${idx}`,
          text: this.wrapMapLabel(vName, 16),
          x: pt.x,
          y: pt.y + 30,
          style: "city",
          size: 10.5,
          curve: 0,
          rotation: 0,
        });
      }
    });
    this.resolveLabelCollisions();
    this.resolveLabelStampCollisions();

    this.dirtyTerrain = true;
    this.pushHistory();
    this.render();
  }

  // ==========================================================================
  // 2C. Jaquays-Style ("Xandered") DUNGEON BUILDER — 6 Distinct Architectural Plans!
  // Plans: random | xandered_crypt | grand_stronghold | cavern_delve |
  //        arcane_sanctum | sewer_cistern | dwarven_forge
  // Supports Rect, Octagonal, Circular & Organic Cavern Chambers + 3 Wall Styles +
  // Guaranteed >=2 Loops, >=2 Entrances, DM/Player Mode, & Miniature 5ft Prop Scaling!
  // ==========================================================================
  generateDungeon({ seed = cryptoSeed(), culture = "gothic", customDungeonBatch = null, autoPopulate = true, wallStyle = null, plan = "random", roomCount = null, publicSpaces = null } = {}) {
    this.resetDrawing({generate:true});
    this.studioMode = "dungeon";
    this.seed = Number(seed) || cryptoSeed();
    this.culture = culture || "gothic";
    const targetRooms = Math.max(5, Math.min(36, Number(roomCount ?? this.dungeonRoomCount ?? 12) || 12));
    const targetPublic = Math.max(0, Math.min(6, Number(publicSpaces ?? this.dungeonPublicSpaces ?? 2) || 0));
    this.dungeonRoomCount = targetRooms;
    this.dungeonPublicSpaces = targetPublic;

    const rng = new SeededRNG(this.seed);
    const forge = new GazetteerForge(cryptoSeed(), this.culture);

    const DGN_PLANS = [
      "xandered_crypt",
      "grand_stronghold",
      "cavern_delve",
      "cavern_sanctum",
      "arcane_sanctum",
      "sewer_cistern",
      "dwarven_forge",
      "sunken_temple",
      "spider_warren",
      "prison_panopticon",
      "catacomb_grid",
      "volcanic_caldera_lair",
      "abandoned_mine",
      "wizards_spire",
      "thieves_guild_cellars",
      "gladiator_arena",
      "necropolis_mausoleum",
      "clockwork_orrery",
      "ice_glacier_rift",
      "fortress_undercroft",
      // v3.6.0: Nine Infernal Circles (100% original IP)
      "infernal_circle_1_ashen_gate",
      "infernal_circle_2_iron_citadel",
      "infernal_circle_3_mire_pit",
      "infernal_circle_4_magma_furnace",
      "infernal_circle_5_frozen_wastes",
      "infernal_circle_6_flesh_labyrinth",
      "infernal_circle_7_ruined_necropolis",
      "infernal_circle_8_glacial_palace",
      "infernal_circle_9_crimson_sanctum",
      // v3.6.0: Ethereal, Astral, Fey & Shadow Planes
      "ethereal_mist_isles",
      "astral_citadel",
      "fey_twilight_court",
      "shadow_necropolis",
      // v3.6.0: Deep Cavern & Elemental Interiors
      "crystal_geode_cavern",
      "subterranean_sea_grotto",
      "elemental_crucible",
    ];
    const activePlan = plan && plan !== "random" && DGN_PLANS.includes(plan)
      ? plan
      : rng.pick(DGN_PLANS);
    this.dungeonPlan = activePlan;

    // Auto-match planar atmosphere style when wallStyle is 'auto' or omitted on planar archetypes
    const PLAN_DEFAULT_STYLE = {
      infernal_circle_1_ashen_gate: "infernal_brimstone",
      infernal_circle_2_iron_citadel: "infernal_iron",
      infernal_circle_3_mire_pit: "cavern_underdark",
      infernal_circle_4_magma_furnace: "infernal_brimstone",
      infernal_circle_5_frozen_wastes: "infernal_frozen",
      infernal_circle_6_flesh_labyrinth: "infernal_brimstone",
      infernal_circle_7_ruined_necropolis: "infernal_iron",
      infernal_circle_8_glacial_palace: "infernal_frozen",
      infernal_circle_9_crimson_sanctum: "infernal_brimstone",
      ethereal_mist_isles: "ethereal_astral",
      astral_citadel: "ethereal_astral",
      fey_twilight_court: "fey_twilight",
      shadow_necropolis: "fey_twilight",
      crystal_geode_cavern: "cavern_underdark",
      subterranean_sea_grotto: "cavern_underdark",
      elemental_crucible: "ethereal_astral",
      volcanic_caldera_lair: "infernal_brimstone",
      ice_glacier_rift: "infernal_frozen",
    };
    if (wallStyle && wallStyle !== "auto") {
      this.dungeonWallStyle = wallStyle;
    } else if (PLAN_DEFAULT_STYLE[activePlan]) {
      this.dungeonWallStyle = PLAN_DEFAULT_STYLE[activePlan];
    } else if (wallStyle === "auto" || !this.dungeonWallStyle) {
      this.dungeonWallStyle = "dark_vtt";
    }
    const style = this.dungeonWallStyle || "dark_vtt";
    this.settings.showGrid = ["dyson_crosshatch","crimson_blueprint","parchment_ink"].includes(style) ? "none" : "square";

    const dungBatch = customDungeonBatch && customDungeonBatch.mode === "dungeon"
      ? customDungeonBatch
      : forge.generateDungeonBatch(Math.max(10, targetRooms));

    this.heightmap.fill(0.55);
    this.biomeCtx.clearRect(0, 0, this.mapW, this.mapH);
    this.stamps = [];
    this.splines = [];
    this.labels = [];
    this.dungeonFeatures = [];

    // 1. Build Plan-Specific Chambers (Varied Shapes: rect | octagon | circle | cavern!)
    const rooms = [];
    const overlaps = (rx, ry, rw, rh, pad = 42) =>
      rooms.some((r) => rx < r.x + r.w + pad && rx + rw + pad > r.x && ry < r.y + r.h + pad && ry + rh + pad > r.y);
    const addRoom = (x, y, w, h, shape = "rect", role = "chamber") => {
      const rx = Math.max(96, Math.min(this.mapW - w - 96, Math.round(x / 32) * 32));
      const ry = Math.max(128, Math.min(this.mapH - h - 96, Math.round(y / 32) * 32));
      rooms.push({ id: rooms.length, x: rx, y: ry, w, h, cx: rx + w * 0.5, cy: ry + h * 0.5, shape, role });
    };

    if (activePlan === "grand_stronghold") {
      // Monumental central Throne/Feast Hall flanked by symmetrical wings & corner vaults
      const midX = Math.round((this.mapW * rng.range(0.45, 0.55)) / 32) * 32;
      const midY = Math.round((this.mapH * rng.range(0.44, 0.54)) / 32) * 32;
      addRoom(midX - 160, midY - 96, 320, 192, "rect", "hall");
      const wingOffsets = [
        [-384, -192, 160, 128, "rect", "barracks"],
        [224, -192, 160, 128, "rect", "armory"],
        [-384, 64, 160, 128, "rect", "prison"],
        [224, 64, 160, 128, "rect", "vault"],
        [-96, -288, 192, 128, "octagon", "sanctum"],
        [-96, 160, 192, 128, "rect", "entry"],
        [-544, -64, 128, 128, "circle", "tower"],
        [416, -64, 128, 128, "circle", "tower"],
      ];
      for (const [ox, oy, w, h, shp, role] of wingOffsets) {
        const jx = ox + rng.int(-1, 1) * 32;
        const jy = oy + rng.int(-1, 1) * 32;
        if (!overlaps(midX + jx, midY + jy, w, h, 24)) addRoom(midX + jx, midY + jy, w, h, shp, role);
      }
    } else if (activePlan === "arcane_sanctum") {
      // Central circular Observatory/Ritual Rotunda surrounded by radial octagonal & circular labs!
      const cx0 = this.mapW * rng.range(0.46, 0.54);
      const cy0 = this.mapH * rng.range(0.46, 0.54);
      addRoom(cx0 - 112, cy0 - 112, 224, 224, "circle", "rotunda");
      const nSpokes = rng.int(7, 9);
      const startAng = rng.range(0, Math.PI * 2);
      for (let i = 0; i < nSpokes; i++) {
        const ang = startAng + (i / nSpokes) * Math.PI * 2 + rng.range(-0.14, 0.14);
        const dist = rng.range(260, 390);
        const rw = rng.pick([128, 160, 192]);
        const rh = rng.pick([128, 160]);
        const rx = cx0 + Math.cos(ang) * dist * 1.25 - rw * 0.5;
        const ry = cy0 + Math.sin(ang) * dist * 0.85 - rh * 0.5;
        const shp = i % 3 === 0 ? "circle" : i % 3 === 1 ? "octagon" : "rect";
        if (!overlaps(rx, ry, rw, rh, 36)) addRoom(rx, ry, rw, rh, shp, i === 0 ? "entry" : "lab");
      }
    } else if (activePlan === "cavern_delve") {
      // 9-11 Organic rounded cavern chambers scattered across the subterranean depth
      const target = rng.int(9, 11);
      for (let tries = 0; tries < 280 && rooms.length < target; tries++) {
        const rw = rng.int(4, 8) * 32;
        const rh = rng.int(4, 7) * 32;
        const rx = rng.int(3, Math.floor((this.mapW - rw) / 32) - 3) * 32;
        const ry = rng.int(4, Math.floor((this.mapH - rh) / 32) - 3) * 32;
        if (!overlaps(rx, ry, rw, rh, 44)) addRoom(rx, ry, rw, rh, "cavern", "cavern");
      }
    } else if (activePlan === "cavern_sanctum") {
      // Natural Cave & Cut-Stone Hybrid (CC3+ Blood God's Altar style):
      // Organic rocky caverns on the west transitioning into dressed-stone temple halls on the east!
      addRoom(256, 352, 224, 224, "cavern", "cavern_hub");
      addRoom(192, 144, 160, 128, "cavern", "cavern_grotto");
      addRoom(224, 672, 192, 160, "cavern", "magma_cavern");
      addRoom(576, 384, 192, 160, "rect", "vestibule");
      addRoom(864, 384, 160, 160, "octagon", "crossing");
      addRoom(1120, 352, 256, 224, "rect", "altar_sanctum");
      addRoom(864, 144, 160, 160, "rect", "north_shrine");
      addRoom(864, 640, 160, 160, "rect", "south_vault");
      addRoom(544, 160, 160, 128, "cavern", "fungal_den");
    } else if (activePlan === "sewer_cistern") {
      // Central flooded cistern basin + long vaulted aqueduct galleries & side sluice rooms
      const cx0 = this.mapW * 0.5;
      const cy0 = this.mapH * 0.5;
      addRoom(cx0 - 128, cy0 - 128, 256, 256, "octagon", "cistern");
      const gallerySpecs = [
        [cx0 - 480, cy0 - 64, 256, 128, "rect", "aqueduct"],
        [cx0 + 224, cy0 - 64, 256, 128, "rect", "aqueduct"],
        [cx0 - 96, cy0 - 320, 192, 128, "rect", "sluice"],
        [cx0 - 96, cy0 + 192, 192, 128, "rect", "sluice"],
        [cx0 - 448, cy0 - 288, 160, 128, "circle", "drain"],
        [cx0 + 288, cy0 - 288, 160, 128, "circle", "drain"],
        [cx0 - 448, cy0 + 160, 160, 128, "rect", "storage"],
        [cx0 + 288, cy0 + 160, 160, 128, "rect", "storage"],
      ];
      for (const [gx, gy, w, h, shp, role] of gallerySpecs) {
        const jx = gx + rng.int(-1, 1) * 32;
        const jy = gy + rng.int(-1, 1) * 32;
        if (!overlaps(jx, jy, w, h, 28)) addRoom(jx, jy, w, h, shp, role);
      }
    } else if (activePlan === "dwarven_forge") {
      // Monumental pillared Great Hall + Foundry Wings + Clockwork Vaults
      const startLeft = rng.next() > 0.5;
      const hallX = startLeft ? 224 : this.mapW - 544;
      addRoom(hallX, this.mapH * 0.5 - 128, 320, 256, "rect", "great_hall");
      const target = rng.int(8, 10);
      for (let tries = 0; tries < 240 && rooms.length < target; tries++) {
        const rw = rng.int(4, 7) * 32;
        const rh = rng.int(4, 6) * 32;
        const rx = rng.int(3, Math.floor((this.mapW - rw) / 32) - 3) * 32;
        const ry = rng.int(4, Math.floor((this.mapH - rh) / 32) - 3) * 32;
        const shp = rng.next() < 0.35 ? "octagon" : "rect";
        if (!overlaps(rx, ry, rw, rh, 44)) addRoom(rx, ry, rw, rh, shp, "forge");
      }
    } else if (activePlan === "sunken_temple") {
      // Symmetrical flooded ziggurat sanctum with grand nave & twin colonnades
      addRoom(640, 352, 320, 256, "octagon", "sanctum");
      addRoom(256, 384, 224, 192, "rect", "vestibule");
      addRoom(1120, 384, 224, 192, "rect", "altar");
      addRoom(672, 128, 256, 128, "rect", "north_pool");
      addRoom(672, 704, 256, 128, "rect", "south_pool");
      addRoom(320, 144, 160, 144, "circle", "shrine");
      addRoom(1120, 144, 160, 144, "circle", "shrine");
      addRoom(320, 672, 160, 144, "circle", "shrine");
      addRoom(1120, 672, 160, 144, "circle", "shrine");
    } else if (activePlan === "spider_warren") {
      // Web-like radial cavern brood nest with 8 silk-hung chambers
      addRoom(672, 384, 256, 224, "cavern", "brood_nest");
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + rng.range(-0.1, 0.1);
        const rx = 800 + Math.cos(a) * rng.range(320, 440) - 80;
        const ry = 500 + Math.sin(a) * rng.range(240, 310) - 64;
        if (!overlaps(rx, ry, 160, 128, 28)) addRoom(rx, ry, 160, 128, "cavern", "egg_sac");
      }
    } else if (activePlan === "prison_panopticon") {
      // Circular central guard watch-rotunda ringed by 8 radial cellblocks
      addRoom(688, 388, 224, 224, "circle", "watchtower");
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const rx = 800 + Math.cos(a) * 360 - 72;
        const ry = 500 + Math.sin(a) * 280 - 64;
        if (!overlaps(rx, ry, 144, 128, 24)) addRoom(rx, ry, 144, 128, "rect", "cellblock");
      }
    } else if (activePlan === "catacomb_grid") {
      // Ordered ossuary grid of 12 crypt alcoves around a central reliquary nave
      addRoom(640, 384, 320, 192, "rect", "nave");
      const cols = [224, 480, 992, 1248];
      const rows = [160, 416, 672];
      for (const gx of cols) {
        for (const gy of rows) {
          if (!overlaps(gx, gy, 160, 128, 24)) addRoom(gx, gy, 160, 128, "rect", "alcove");
        }
      }
    } else if (activePlan === "volcanic_caldera_lair") {
      // Magma-ringed dragon/cultist lair with huge central obsidian island sanctum
      addRoom(576, 320, 448, 320, "cavern", "dragon_lair");
      addRoom(192, 384, 224, 192, "cavern", "lava_gate");
      addRoom(1184, 384, 224, 192, "cavern", "hoard_vault");
      addRoom(640, 112, 320, 128, "cavern", "fumarole");
      addRoom(640, 736, 320, 128, "cavern", "magma_pit");
    } else if (activePlan === "abandoned_mine") {
      // Long horizontal haulage shaft with branching ore stopes
      addRoom(160, 416, 224, 160, "rect", "mine_entry");
      addRoom(480, 416, 224, 160, "cavern", "junction");
      addRoom(800, 416, 224, 160, "cavern", "junction");
      addRoom(1152, 416, 256, 160, "cavern", "motherlode");
      addRoom(480, 160, 192, 160, "cavern", "stope");
      addRoom(832, 160, 192, 160, "cavern", "stope");
      addRoom(480, 672, 192, 160, "cavern", "stope");
      addRoom(832, 672, 192, 160, "cavern", "stope");
    } else if (activePlan === "wizards_spire") {
      // 4 circular stacked tower floors arranged side-by-side (Cellar, Entry, Library, Observatory!)
      addRoom(160, 352, 256, 256, "circle", "cellar");
      addRoom(480, 352, 256, 256, "circle", "entry_hall");
      addRoom(800, 352, 256, 256, "circle", "library");
      addRoom(1120, 352, 256, 256, "circle", "observatory");
    } else if (activePlan === "thieves_guild_cellars") {
      // Interconnected irregular tavern cellars, hidden vaults & canal dock
      addRoom(224, 224, 224, 160, "rect", "tavern_cellar");
      addRoom(576, 192, 256, 160, "rect", "fence_den");
      addRoom(960, 224, 224, 160, "rect", "vault");
      addRoom(320, 512, 256, 192, "octagon", "guild_hall");
      addRoom(704, 512, 256, 192, "rect", "smuggler_dock");
      addRoom(1088, 512, 224, 192, "rect", "escape_tunnel");
    } else if (activePlan === "gladiator_arena") {
      // Grand oval subterranean fighting pit ringed by beast pens & champion vaults
      addRoom(544, 320, 512, 320, "circle", "arena_pit");
      addRoom(224, 384, 192, 192, "rect", "west_gate");
      addRoom(1184, 384, 192, 192, "rect", "east_gate");
      addRoom(640, 128, 320, 128, "rect", "emperor_box");
      addRoom(640, 720, 320, 128, "rect", "beast_pens");
      addRoom(256, 160, 160, 128, "rect", "armory");
      addRoom(1184, 160, 160, 128, "rect", "infirmary");
    } else if (activePlan === "necropolis_mausoleum") {
      // Monumental linear processional nave flanked by noble sarcophagus chapels
      addRoom(192, 416, 192, 160, "rect", "portico");
      addRoom(480, 384, 256, 224, "rect", "outer_nave");
      addRoom(832, 384, 256, 224, "rect", "inner_nave");
      addRoom(1184, 352, 224, 288, "octagon", "high_tomb");
      addRoom(512, 144, 192, 144, "rect", "chapel");
      addRoom(864, 144, 192, 144, "rect", "chapel");
      addRoom(512, 688, 192, 144, "rect", "chapel");
      addRoom(864, 688, 192, 144, "rect", "chapel");
    } else if (activePlan === "clockwork_orrery") {
      // Concentric gear-ringed octagonal & circular chambers
      addRoom(672, 384, 256, 224, "octagon", "main_gear");
      const ring = [[672, 128], [672, 688], [288, 384], [1056, 384], [384, 176], [1024, 176], [384, 640], [1024, 640]];
      for (const [gx, gy] of ring) {
        if (!overlaps(gx, gy, 160, 144, 24)) addRoom(gx, gy, 160, 144, "circle", "cog_chamber");
      }
    } else if (activePlan === "ice_glacier_rift") {
      // Diagonal crystalline frost caverns along a glacial crevasse
      for (let i = 0; i < 7; i++) {
        const gx = 192 + i * 176;
        const gy = 224 + (i % 2 === 0 ? 64 : 256) + rng.int(-2, 2) * 32;
        if (!overlaps(gx, gy, 192, 160, 28)) addRoom(gx, gy, 192, 160, "cavern", "glacier");
      }
    } else if (activePlan === "fortress_undercroft") {
      // Bastion-shaped star undercroft with corner sally-ports & central cistern
      addRoom(672, 384, 256, 224, "octagon", "central_cistern");
      addRoom(256, 160, 192, 160, "octagon", "nw_bastion");
      addRoom(1152, 160, 192, 160, "octagon", "ne_bastion");
      addRoom(256, 656, 192, 160, "octagon", "sw_bastion");
      addRoom(1152, 656, 192, 160, "octagon", "se_bastion");
      addRoom(672, 144, 256, 128, "rect", "north_sally");
      addRoom(672, 704, 256, 128, "rect", "south_sally");
    } else if (activePlan === "infernal_circle_1_ashen_gate") {
      // Circle I: Ashen Bastion & War-Plains — fortified bronze gatehouse + flanking war trenches
      addRoom(160, 384, 224, 224, "octagon", "ashen_gate");
      addRoom(544, 352, 352, 288, "rect", "war_muster_hall");
      addRoom(1056, 384, 256, 224, "octagon", "command_citadel");
      addRoom(576, 128, 288, 128, "rect", "north_trench");
      addRoom(576, 736, 288, 128, "rect", "south_trench");
    } else if (activePlan === "infernal_circle_2_iron_citadel") {
      // Circle II: Iron Foundry & Chain Citadel — concentric iron furnace rings
      addRoom(640, 352, 320, 288, "octagon", "great_smelter");
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const rx = 800 + Math.cos(a) * 390 - 88;
        const ry = 496 + Math.sin(a) * 280 - 64;
        if (!overlaps(rx, ry, 176, 128, 24)) addRoom(rx, ry, 176, 128, i % 2 === 0 ? "rect" : "octagon", "chain_foundry");
      }
    } else if (activePlan === "infernal_circle_3_mire_pit") {
      // Circle III: Pestilent Bog & Sunken Ziggurat — boggy organic islands around sunken ziggurat
      addRoom(640, 352, 320, 256, "octagon", "sunken_ziggurat");
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + 0.3;
        const rx = 800 + Math.cos(a) * rng.range(320, 440) - 96;
        const ry = 496 + Math.sin(a) * rng.range(220, 300) - 64;
        if (!overlaps(rx, ry, 192, 128, 24)) addRoom(rx, ry, 192, 128, "cavern", "plague_mire");
      }
    } else if (activePlan === "infernal_circle_4_magma_furnace") {
      // Circle IV: Obsidian Magma Furnace — volcanic basalt islands linked by narrow lava-bridges
      addRoom(576, 320, 448, 320, "cavern", "soul_furnace");
      addRoom(160, 192, 224, 160, "cavern", "slag_pit");
      addRoom(1216, 192, 224, 160, "cavern", "obsidian_anvil");
      addRoom(160, 624, 224, 160, "cavern", "brimstone_vent");
      addRoom(1216, 624, 224, 160, "cavern", "cinder_vault");
    } else if (activePlan === "infernal_circle_5_frozen_wastes") {
      // Circle V: Stygian Frozen Trench — jagged glacial fissures & ice-locked oubliettes
      addRoom(640, 384, 320, 224, "cavern", "frozen_lake_hall");
      for (let i = 0; i < 6; i++) {
        const gx = 192 + (i % 3) * 448 + rng.int(-1, 1) * 32;
        const gy = i < 3 ? 144 : 688;
        if (!overlaps(gx, gy, 192, 144, 24)) addRoom(gx, gy, 192, 144, i % 2 === 0 ? "cavern" : "octagon", "ice_tomb");
      }
    } else if (activePlan === "infernal_circle_6_flesh_labyrinth") {
      // Circle VI: Twisted Bone & Sinew Labyrinth — organic sinuous abyssal chambers
      addRoom(640, 352, 320, 256, "cavern", "ossified_heart");
      for (let tries = 0; tries < 240 && rooms.length < Math.min(12, targetRooms); tries++) {
        const rw = rng.int(4, 7) * 32;
        const rh = rng.int(3, 6) * 32;
        const rx = rng.int(3, Math.floor((this.mapW - rw) / 32) - 3) * 32;
        const ry = rng.int(4, Math.floor((this.mapH - rh) / 32) - 3) * 32;
        if (!overlaps(rx, ry, rw, rh, 28)) addRoom(rx, ry, rw, rh, "cavern", "abyssal_cell");
      }
    } else if (activePlan === "infernal_circle_7_ruined_necropolis") {
      // Circle VII: Shattered Ash-Ruins Necropolis — ruined cathedral nave & ash-choked cloisters
      addRoom(480, 352, 640, 256, "rect", "shattered_nave");
      addRoom(160, 384, 224, 192, "rect", "collapsed_narthex");
      addRoom(1216, 384, 224, 192, "octagon", "ash_apse");
      addRoom(480, 128, 256, 144, "rect", "ruined_cloister");
      addRoom(864, 128, 256, 144, "rect", "charred_scriptorium");
      addRoom(480, 688, 256, 144, "rect", "bone_crypt");
      addRoom(864, 688, 256, 144, "rect", "reliquary_ruin");
    } else if (activePlan === "infernal_circle_8_glacial_palace") {
      // Circle VIII: Crystalline Ice-Spire Palace — symmetrical frost-glass galleries
      addRoom(640, 352, 320, 288, "octagon", "frost_throne_hall");
      addRoom(256, 384, 256, 224, "circle", "mirror_rotunda");
      addRoom(1088, 384, 256, 224, "circle", "prism_gallery");
      addRoom(672, 128, 256, 144, "octagon", "north_spire");
      addRoom(672, 704, 256, 144, "octagon", "south_spire");
    } else if (activePlan === "infernal_circle_9_crimson_sanctum") {
      // Circle IX: Arch-Fiend's Crimson Throne Sanctum — monumental 9-chamber infernal basilica
      addRoom(608, 320, 384, 320, "octagon", "crimson_throne_basilica");
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const rx = 800 + Math.cos(a) * 440 - 80;
        const ry = 480 + Math.sin(a) * 300 - 64;
        if (!overlaps(rx, ry, 160, 128, 22)) addRoom(rx, ry, 160, 128, i % 2 === 0 ? "circle" : "octagon", "circle_shrine");
      }
    } else if (activePlan === "ethereal_mist_isles") {
      // Ethereal Mist Islands & Silver Bridges — floating circular/octagonal mist platforms
      addRoom(640, 352, 320, 256, "circle", "aether_nexus");
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + 0.25;
        const dist = rng.range(300, 440);
        const rx = 800 + Math.cos(a) * dist - 88;
        const ry = 480 + Math.sin(a) * dist * 0.72 - 72;
        if (!overlaps(rx, ry, 176, 144, 28)) addRoom(rx, ry, 176, 144, i % 2 === 0 ? "circle" : "octagon", "mist_isle");
      }
    } else if (activePlan === "astral_citadel") {
      // Astral Void Citadel & Star-Gates — geometric star-aligned bastions
      addRoom(656, 368, 288, 256, "octagon", "star_gate_core");
      const starPts = [[800, 144], [1248, 352], [1120, 736], [480, 736], [352, 352]];
      for (const [sx, sy] of starPts) {
        if (!overlaps(sx - 96, sy - 72, 192, 144, 24)) addRoom(sx - 96, sy - 72, 192, 144, "octagon", "astral_bastion");
      }
    } else if (activePlan === "fey_twilight_court") {
      // Feywild Twilight Court & Ringed Glades — organic moon-ringed sylvan pavilions
      addRoom(608, 336, 384, 288, "circle", "twilight_throne_glade");
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const rx = 800 + Math.cos(a) * 410 - 96;
        const ry = 480 + Math.sin(a) * 285 - 72;
        if (!overlaps(rx, ry, 192, 144, 24)) addRoom(rx, ry, 192, 144, i % 2 === 0 ? "cavern" : "circle", "fae_pavilion");
      }
    } else if (activePlan === "shadow_necropolis") {
      // Shadowmire Plane Mirror-Citadel — twin-mirrored gloom halls
      addRoom(672, 352, 256, 288, "octagon", "mirror_threshold");
      addRoom(256, 224, 288, 224, "rect", "west_echo_hall");
      addRoom(1056, 224, 288, 224, "rect", "east_echo_hall");
      addRoom(256, 544, 288, 224, "rect", "west_gloom_vault");
      addRoom(1056, 544, 288, 224, "rect", "east_gloom_vault");
    } else if (activePlan === "crystal_geode_cavern") {
      // Bioluminescent Crystal Geode Caverns — interlocking giant cavern chambers
      addRoom(576, 320, 448, 320, "cavern", "grand_geode_heart");
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + rng.range(-0.15, 0.15);
        const rx = 800 + Math.cos(a) * rng.range(330, 460) - 96;
        const ry = 480 + Math.sin(a) * rng.range(230, 320) - 72;
        if (!overlaps(rx, ry, 192, 144, 24)) addRoom(rx, ry, 192, 144, "cavern", "crystal_grotto");
      }
    } else if (activePlan === "subterranean_sea_grotto") {
      // Underground Sea & Stalactite Grotto — vast flooded sea caves & pier ledges
      addRoom(448, 288, 704, 384, "cavern", "underground_sea_basin");
      addRoom(160, 224, 224, 192, "cavern", "west_landing_cove");
      addRoom(1216, 224, 224, 192, "cavern", "east_smuggler_ledge");
      addRoom(160, 576, 224, 192, "cavern", "stalactite_shrine");
      addRoom(1216, 576, 224, 192, "cavern", "abyssal_wharf");
    } else if (activePlan === "elemental_crucible") {
      // Four-Element Planar Crucible — Fire, Ice, Storm, Stone cardinal halls around central nexus
      addRoom(656, 368, 288, 256, "circle", "planar_nexus");
      addRoom(640, 112, 320, 160, "octagon", "fire_crucible");
      addRoom(640, 720, 320, 160, "octagon", "frost_crucible");
      addRoom(192, 368, 320, 256, "cavern", "earth_crucible");
      addRoom(1088, 368, 320, 256, "circle", "storm_crucible");
    } else {
      // xandered_crypt: asymmetric crypt chambers + circular ossuary rotunda
      const target = Math.min(targetRooms > 24 ? 6 : 12, targetRooms);
      for (let tries = 0; tries < 260 && rooms.length < target; tries++) {
        const rw = rng.int(4, 8) * 32;
        const rh = rng.int(4, 6) * 32;
        const rx = rng.int(3, Math.floor((this.mapW - rw) / 32) - 3) * 32;
        const ry = rng.int(4, Math.floor((this.mapH - rh) / 32) - 3) * 32;
        const shp = rooms.length === 3 ? "circle" : rooms.length === 6 ? "octagon" : "rect";
        if (!overlaps(rx, ry, rw, rh, 40)) addRoom(rx, ry, rw, rh, shp, "crypt");
      }
    }

    // 1B. v3.6.0 Programmable Mega-Dungeon Room & Grand Public Space Sculptor!
    const isCavernPlan = ["cavern_delve", "cavern_sanctum", "spider_warren", "volcanic_caldera_lair", "abandoned_mine", "ice_glacier_rift", "infernal_circle_3_mire_pit", "infernal_circle_4_magma_furnace", "infernal_circle_5_frozen_wastes", "infernal_circle_6_flesh_labyrinth", "crystal_geode_cavern", "subterranean_sea_grotto"].includes(activePlan);
    const isOrbitalPlan = ["arcane_sanctum", "wizards_spire", "clockwork_orrery", "ethereal_mist_isles", "astral_citadel", "fey_twilight_court", "infernal_circle_8_glacial_palace", "infernal_circle_9_crimson_sanctum", "elemental_crucible"].includes(activePlan);

    // Trim down if user requested a compact delve smaller than the base template
    if (rooms.length > targetRooms) {
      rooms.length = targetRooms;
    }

    // Guarantee requested number of Grand Public Spaces (large halls/plazas/grottos >= 224px wide)
    const countPublic = () => rooms.filter((r) => r.w * r.h >= 224 * 160).length;
    let pubTries = 0;
    while (countPublic() < targetPublic && rooms.length < targetRooms && pubTries < 220) {
      pubTries++;
      const rw = rng.pick([224, 256, 288]);
      const rh = rng.pick([160, 192, 224]);
      const rx = rng.int(3, Math.floor((this.mapW - rw) / 32) - 3) * 32;
      const ry = rng.int(4, Math.floor((this.mapH - rh) / 32) - 3) * 32;
      const shp = isCavernPlan ? "cavern" : isOrbitalPlan ? rng.pick(["circle", "octagon"]) : rng.pick(["rect", "octagon"]);
      if (!overlaps(rx, ry, rw, rh, targetRooms > 18 ? 20 : 32)) {
        addRoom(rx, ry, rw, rh, shp, "grand_public_hall");
      }
    }

    // Expand up to targetRooms (supports up to 36-room Mega-Dungeons with adaptive compact packing!)
    const pad = targetRooms > 24 ? 14 : targetRooms > 16 ? 20 : 30;
    const maxWCells = targetRooms > 30 ? 3 : targetRooms > 24 ? 4 : targetRooms > 16 ? 5 : 6;
    const maxHCells = targetRooms > 30 ? 3 : targetRooms > 24 ? 4 : targetRooms > 16 ? 4 : 5;
    for (let tries = 0; tries < 950 && rooms.length < targetRooms; tries++) {
      const rw = rng.int(3, maxWCells) * 32;
      const rh = rng.int(3, maxHCells) * 32;
      const rx = rng.int(3, Math.floor((this.mapW - rw - 96) / 32)) * 32;
      const ry = rng.int(4, Math.floor((this.mapH - rh - 96) / 32)) * 32;
      const shp = isCavernPlan
        ? "cavern"
        : isOrbitalPlan
          ? rng.pick(["circle", "octagon", "rect"])
          : rng.pick(["rect", "rect", "octagon", "circle"]);
      if (!overlaps(rx, ry, rw, rh, pad)) {
        addRoom(rx, ry, rw, rh, shp, "chamber");
      }
    }

    // Fit compact side chambers in the remaining gaps. Check the final
    // snapped coordinates, including the space reserved for the border.
    for (const [w,h] of [[96,96],[96,64],[64,96],[64,64]]) {
      for (let y = 128; rooms.length < targetRooms && y + h <= this.mapH - 96; y += 32) {
        for (let x = 96; rooms.length < targetRooms && x + w <= this.mapW - 96; x += 32) {
          if (!overlaps(x, y, w, h, 12)) addRoom(x, y, w, h, isCavernPlan ? "cavern" : "rect", "chamber");
        }
      }
    }

    // A tightly packed template can exhaust even the side niches. Partition
    // the longest remaining chamber with a one-square gap before routing.
    while (rooms.length < targetRooms) {
      const candidates = rooms.filter(r => Math.max(r.w, r.h) >= 160);
      if (!candidates.length) break;
      const span = r => Math.max(r.w, r.h);
      const r = candidates.sort((a,b) => span(b) - span(a))[0];
      const across = r.w >= r.h;
      const first = Math.floor((span(r) - 32) / 64) * 32;
      const second = span(r) - first - 32;
      if (across) {
        addRoom(r.x + first + 32, r.y, second, r.h, r.shape, "chamber");
        r.w = first;
        r.cx = r.x + first / 2;
      } else {
        addRoom(r.x, r.y + first + 32, r.w, second, r.shape, "chamber");
        r.h = first;
        r.cy = r.y + first / 2;
      }
    }

    // 2. Build Minimum Spanning Tree + >=3 Loop Shortcuts (Jaquays/Xandered E - V + 1 >= 2!)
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
        if (bestU !== -1) { addEdge(bestU, bestV, false); inTree.add(bestV); }
        else break;
      }

      const candidates = [];
      for (let i = 0; i < rooms.length; i++) {
        for (let j = i + 1; j < rooms.length; j++) {
          if (!edgeSet.has(`${i}-${j}`)) {
            candidates.push({ u: i, v: j, d: Math.hypot(rooms[i].cx - rooms[j].cx, rooms[i].cy - rooms[j].cy) });
          }
        }
      }
      candidates.sort((a, b) => a.d - b.d);
      let loopsAdded = 0;
      const targetLoops = Math.max(3, Math.min(12, Math.round(rooms.length * 0.35)));
      for (const cand of candidates) {
        if (loopsAdded >= targetLoops) break;
        addEdge(cand.u, cand.v, loopsAdded === 1 || loopsAdded === 5);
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

    // 3. Clean Dungeon Default: zero auto-sprinkled vector dots/rectangles!
    // Users place DM Tactical Markers ([S], [T], [!], etc.) deliberately from the DM Markers stamp palette.
    let secondEntryIdx = Math.min(rooms.length - 1, 2);
    if (rooms.length > 2) {
      let maxD = -1;
      for (let i = 1; i < rooms.length - 1; i++) {
        const d = Math.hypot(rooms[i].cx - rooms[0].cx, rooms[i].cy - rooms[0].cy);
        if (d > maxD) { maxD = d; secondEntryIdx = i; }
      }
    }
    this.dungeonFeatures = [];

    this.dungeonMeta = {
      rooms,
      edges,
      entrances: rooms.length > 1 ? 2 : 1,
      reachable: visited.size,
      wallStyle: style,
      plan: activePlan,
    };

    // 4. Render Dungeon Architecture (All 3 Wall Styles + Rect/Octagon/Circle/Cavern Shapes!)
    this.renderDungeonArchitecture();

    // 5. Furnish Chambers with Theme-Matched Miniature 5ft-Scale Props (0.28 - 0.44!) from ALL 104 Dungeon Props!
    const PLAN_THEMES = {
      xandered_crypt: {
        subtitle: "Jaquays Catacombs & Ossuary Delve",
        center: ["dgn_sarcophagus_king", "dgn_coffin_open", "dgn_altar_blood", "dgn_skeleton_throne", "dgn_statue_gargoyle", "dgn_statue_knight", "dgn_idol_demon", "dgn_rune_pentagram"],
        corner: ["dgn_brazier_iron", "dgn_candelabra_gold", "dgn_urn_canopic", "dgn_bone_pile", "dgn_cobweb_giant", "dgn_trap_spikes", "dgn_chest_locked"],
      },
      grand_stronghold: {
        subtitle: "Fortified Vault, Barracks & Throne Keep",
        center: ["dgn_throne_iron", "dgn_table_feast", "dgn_bunk_bed", "dgn_cage_iron", "dgn_iron_maiden", "dgn_vault_safe", "dgn_chest_gold", "dgn_rug_ornate"],
        corner: ["dgn_weapon_rack", "dgn_armor_stand", "dgn_target_dummy", "dgn_brazier_iron", "dgn_hearth_fireplace", "dgn_barrels_cluster", "dgn_banner_war", "dgn_chains_shackles"],
      },
      cavern_delve: {
        subtitle: "Subterranean Underdark Caverns & Mines",
        center: ["dgn_lava_pool", "dgn_tentacle_pit", "dgn_egg_clutch", "dgn_minecart_ore", "dgn_firepit_camp", "dgn_pit_chasm", "dgn_stalagmite_rock", "dgn_tent_underground"],
        corner: ["dgn_mushroom_glow", "dgn_mushroom_red", "dgn_crystal_blue", "dgn_crystal_crimson", "dgn_spider_cocoon", "dgn_moss_vines", "dgn_bedroll_camp", "dgn_rubble_pile"],
      },
      cavern_sanctum: {
        subtitle: "Natural Cavern & Cut-Stone Temple Hybrid",
        center: ["dgn_altar_blood", "fx_stone_campfire", "dgn_lava_pool", "dgn_rune_pentagram", "dgn_statue_gargoyle", "dgn_chest_gold", "dgn_portal_arcane"],
        corner: ["fx_wall_torch", "fx_hanging_brazier", "dgn_mushroom_glow", "dgn_crystal_crimson", "dgn_brazier_iron", "dgn_rubble_pile", "dgn_bone_pile"],
      },
      arcane_sanctum: {
        subtitle: "Arcane Observatory & Wizard Labyrinth",
        center: ["dgn_portal_arcane", "dgn_orrery_brass", "dgn_alchemy_table", "dgn_cauldron_bubbling", "dgn_crystal_ball", "dgn_desk_wizard", "dgn_mosaic_floor", "dgn_rune_pentagram"],
        corner: ["dgn_brazier_green", "dgn_bookshelf_arcane", "dgn_magic_mirror", "dgn_scroll_rack", "dgn_lectern_tome", "dgn_obelisk_runic", "dgn_crystal_blue", "dgn_candelabra_gold"],
      },
      sewer_cistern: {
        subtitle: "Sunken Aqueducts & Flooded Cisterns",
        center: ["dgn_fountain_stone", "dgn_well_dungeon", "dgn_sewer_grate", "dgn_acid_pool", "dgn_bridge_plank", "dgn_tentacle_pit", "dgn_crates_supply", "dgn_barrels_cluster"],
        corner: ["dgn_lantern_hanging", "dgn_moss_vines", "dgn_sacks_grain", "dgn_cobweb_giant", "dgn_trap_bear", "dgn_cart_supply", "dgn_rubble_pile", "dgn_bone_pile"],
      },
      dwarven_forge: {
        subtitle: "Deepforge Smelter Halls & Clockwork Vaults",
        center: ["dgn_forge_furnace", "dgn_gears_brass", "dgn_hoard_coins", "dgn_pedestal_crown", "dgn_sword_stone", "dgn_reliquary_case", "dgn_bell_bronze", "dgn_statue_dragon"],
        corner: ["dgn_anvil_hammer", "dgn_grindstone", "dgn_workbench_carp", "dgn_winch_chain", "dgn_lever_floor", "dgn_vault_safe", "dgn_brazier_iron", "dgn_pillar_broken"],
      },
      sunken_temple: {
        subtitle: "Flooded Ziggurat & Twin Colonnade Sanctum",
        center: ["dgn_fountain_stone", "dgn_altar_blood", "dgn_statue_dragon", "dgn_mosaic_floor", "dgn_idol_demon"],
        corner: ["fx_hanging_brazier", "dgn_moss_vines", "dgn_pillar_broken", "dgn_urn_canopic"],
      },
      spider_warren: {
        subtitle: "Silk-Hung Arachnid Brood Warren",
        center: ["dgn_egg_clutch", "dgn_spider_cocoon", "dgn_pit_chasm", "dgn_bone_pile"],
        corner: ["dgn_cobweb_giant", "dgn_mushroom_glow", "dgn_rubble_pile", "fx_wall_torch"],
      },
      prison_panopticon: {
        subtitle: "Circular Watchtower & Radial Cellblocks",
        center: ["dgn_cage_iron", "dgn_iron_maiden", "dgn_throne_iron", "dgn_table_feast"],
        corner: ["dgn_chains_shackles", "dgn_bunk_bed", "fx_wall_torch", "dgn_weapon_rack"],
      },
      catacomb_grid: {
        subtitle: "Ossuary Alcoves & Reliquary Nave",
        center: ["dgn_sarcophagus_king", "dgn_coffin_open", "dgn_reliquary_case", "dgn_skeleton_throne"],
        corner: ["dgn_candelabra_gold", "dgn_urn_canopic", "dgn_bone_pile", "fx_wall_torch"],
      },
      volcanic_caldera_lair: {
        subtitle: "Magma-Ringed Caldera & Obsidian Lair",
        center: ["dgn_lava_pool", "dgn_hoard_coins", "dgn_statue_dragon", "dgn_altar_blood"],
        corner: ["dgn_crystal_crimson", "fx_hanging_brazier", "dgn_rubble_pile", "dgn_bone_pile"],
      },
      abandoned_mine: {
        subtitle: "Haulage Shafts & Collapsed Ore Stopes",
        center: ["dgn_minecart_ore", "dgn_crates_supply", "dgn_firepit_camp", "dgn_pit_chasm"],
        corner: ["dgn_barrels_cluster", "dgn_rubble_pile", "dgn_crystal_blue", "fx_stone_campfire"],
      },
      wizards_spire: {
        subtitle: "Four-Tier Circular Wizard's Tower Floorplan",
        center: ["dgn_orrery_brass", "dgn_portal_arcane", "dgn_alchemy_table", "dgn_desk_wizard"],
        corner: ["dgn_bookshelf_arcane", "dgn_crystal_ball", "fx_arcane_lamp", "dgn_lectern_tome"],
      },
      thieves_guild_cellars: {
        subtitle: "Smugglers' Cellars & Hidden Canal Vaults",
        center: ["dgn_chest_gold", "dgn_vault_safe", "dgn_table_feast", "dgn_crates_supply"],
        corner: ["dgn_barrels_cluster", "dgn_sacks_grain", "fx_iron_lantern", "dgn_trap_bear"],
      },
      gladiator_arena: {
        subtitle: "Subterranean Fighting Pit & Beast Pens",
        center: ["dgn_statue_knight", "dgn_cage_iron", "dgn_weapon_rack", "dgn_target_dummy"],
        corner: ["dgn_banner_war", "fx_hanging_brazier", "dgn_armor_stand", "dgn_chains_shackles"],
      },
      necropolis_mausoleum: {
        subtitle: "Processional Nave & Noble Sarcophagus Chapels",
        center: ["dgn_sarcophagus_king", "dgn_statue_gargoyle", "dgn_altar_blood", "dgn_reliquary_case"],
        corner: ["dgn_candelabra_gold", "dgn_urn_canopic", "fx_hanging_brazier", "dgn_cobweb_giant"],
      },
      clockwork_orrery: {
        subtitle: "Concentric Brass Gears & Automaton Vaults",
        center: ["dgn_gears_brass", "dgn_orrery_brass", "dgn_forge_furnace", "dgn_bell_bronze"],
        corner: ["dgn_lever_floor", "dgn_winch_chain", "fx_arcane_lamp", "dgn_workbench_carp"],
      },
      ice_glacier_rift: {
        subtitle: "Crystalline Frost Caverns & Frozen Lake",
        center: ["dgn_crystal_blue", "dgn_pit_chasm", "dgn_stalagmite_rock", "dgn_fountain_stone"],
        corner: ["dgn_crystal_blue", "fx_emerald_wisp", "dgn_rubble_pile", "dgn_bone_pile"],
      },
      fortress_undercroft: {
        subtitle: "Bastion Star-Undercroft & Sally-Ports",
        center: ["dgn_well_dungeon", "dgn_vault_safe", "dgn_weapon_rack", "dgn_table_feast"],
        corner: ["dgn_armor_stand", "dgn_barrels_cluster", "fx_wall_torch", "dgn_banner_war"],
      },
      // v3.6.0: Nine Infernal Circles + Planar Realms + Deep Caverns
      infernal_circle_1_ashen_gate: {
        subtitle: "Circle I — Ashen Bastion & Infernal War-Plains",
        center: ["dgn_altar_blood", "dgn_lava_pool", "dgn_banner_war", "dgn_cage_iron", "fx_bonfire_pyre"],
        corner: ["fx_hanging_brazier", "dgn_weapon_rack", "dgn_chains_shackles", "dgn_bone_pile"],
      },
      infernal_circle_2_iron_citadel: {
        subtitle: "Circle II — Stygian Iron Foundry & Chain Citadel",
        center: ["dgn_forge_furnace", "dgn_iron_maiden", "dgn_cage_iron", "dgn_anvil_hammer", "dgn_lava_pool"],
        corner: ["dgn_chains_shackles", "dgn_brazier_iron", "dgn_winch_chain", "fx_hanging_brazier"],
      },
      infernal_circle_3_mire_pit: {
        subtitle: "Circle III — Pestilent Bog & Sunken Ziggurat",
        center: ["dgn_acid_pool", "dgn_tentacle_pit", "dgn_altar_blood", "dgn_idol_demon"],
        corner: ["dgn_mushroom_red", "dgn_moss_vines", "dgn_bone_pile", "fx_emerald_wisp"],
      },
      infernal_circle_4_magma_furnace: {
        subtitle: "Circle IV — Obsidian Magma Furnace & Soul-Forges",
        center: ["dgn_lava_pool", "dgn_forge_furnace", "dgn_idol_demon", "dgn_rune_pentagram"],
        corner: ["dgn_crystal_crimson", "fx_hanging_brazier", "dgn_rubble_pile", "fx_bonfire_pyre"],
      },
      infernal_circle_5_frozen_wastes: {
        subtitle: "Circle V — Stygian Frozen Trench & Ice Oubliettes",
        center: ["dgn_crystal_blue", "dgn_sarcophagus_king", "dgn_cage_iron", "dgn_pit_chasm"],
        corner: ["dgn_crystal_blue", "dgn_chains_shackles", "dgn_bone_pile", "fx_emerald_wisp"],
      },
      infernal_circle_6_flesh_labyrinth: {
        subtitle: "Circle VI — Twisted Bone & Abyssal Labyrinth",
        center: ["dgn_skeleton_throne", "dgn_altar_blood", "dgn_tentacle_pit", "dgn_egg_clutch"],
        corner: ["dgn_bone_pile", "dgn_crystal_crimson", "dgn_cobweb_giant", "fx_hanging_brazier"],
      },
      infernal_circle_7_ruined_necropolis: {
        subtitle: "Circle VII — Shattered Ash-Ruins & Fire-Scarred Cloisters",
        center: ["dgn_sarcophagus_king", "dgn_statue_gargoyle", "dgn_reliquary_case", "dgn_lava_pool"],
        corner: ["dgn_pillar_broken", "dgn_rubble_pile", "dgn_candelabra_gold", "fx_hanging_brazier"],
      },
      infernal_circle_8_glacial_palace: {
        subtitle: "Circle VIII — Crystalline Ice-Spire Palace & Prism Vaults",
        center: ["dgn_throne_iron", "dgn_crystal_blue", "dgn_fountain_stone", "dgn_magic_mirror"],
        corner: ["dgn_crystal_blue", "dgn_candelabra_gold", "fx_arcane_lamp", "dgn_statue_knight"],
      },
      infernal_circle_9_crimson_sanctum: {
        subtitle: "Circle IX — Arch-Fiend's Crimson Throne Basilica",
        center: ["dgn_throne_iron", "dgn_rune_pentagram", "dgn_idol_demon", "dgn_lava_pool", "dgn_hoard_coins"],
        corner: ["fx_hanging_brazier", "dgn_crystal_crimson", "dgn_banner_war", "dgn_statue_dragon"],
      },
      ethereal_mist_isles: {
        subtitle: "Border Ethereal — Floating Mist Isles & Silver Bridges",
        center: ["dgn_portal_arcane", "dgn_orrery_brass", "dgn_magic_mirror", "dgn_crystal_ball"],
        corner: ["fx_arcane_lamp", "dgn_crystal_blue", "dgn_obelisk_runic", "fx_emerald_wisp"],
      },
      astral_citadel: {
        subtitle: "Astral Void Citadel & Star-Gate Bastions",
        center: ["dgn_portal_arcane", "dgn_orrery_brass", "dgn_mosaic_floor", "dgn_pedestal_crown"],
        corner: ["fx_arcane_lamp", "dgn_obelisk_runic", "dgn_bookshelf_arcane", "dgn_crystal_blue"],
      },
      fey_twilight_court: {
        subtitle: "Feywild Twilight Court & Moon-Ringed Glades",
        center: ["dgn_fountain_stone", "dgn_mushroom_glow", "dgn_portal_arcane", "dgn_table_feast"],
        corner: ["fx_emerald_wisp", "dgn_moss_vines", "dgn_mushroom_glow", "dgn_candelabra_gold"],
      },
      shadow_necropolis: {
        subtitle: "Shadowmire Plane — Mirror-Citadel & Echo Vaults",
        center: ["dgn_magic_mirror", "dgn_sarcophagus_king", "dgn_skeleton_throne", "dgn_obelisk_runic"],
        corner: ["fx_emerald_wisp", "dgn_urn_canopic", "dgn_pillar_broken", "dgn_cobweb_giant"],
      },
      crystal_geode_cavern: {
        subtitle: "Deep Underdark — Bioluminescent Crystal Geode Caverns",
        center: ["dgn_crystal_blue", "dgn_crystal_crimson", "dgn_stalagmite_rock", "dgn_fountain_stone"],
        corner: ["dgn_mushroom_glow", "dgn_crystal_blue", "dgn_rubble_pile", "fx_emerald_wisp"],
      },
      subterranean_sea_grotto: {
        subtitle: "Underground Sea & Stalactite Smuggler Grotto",
        center: ["dgn_bridge_plank", "dgn_tentacle_pit", "dgn_stalagmite_rock", "dgn_crates_supply"],
        corner: ["dgn_mushroom_glow", "dgn_barrels_cluster", "fx_stone_campfire", "dgn_moss_vines"],
      },
      elemental_crucible: {
        subtitle: "Planar Confluence — Four-Element Crucible Nexus",
        center: ["dgn_portal_arcane", "dgn_lava_pool", "dgn_crystal_blue", "dgn_orrery_brass"],
        corner: ["fx_hanging_brazier", "fx_arcane_lamp", "dgn_crystal_crimson", "dgn_obelisk_runic"],
      },
    };
    const themePool = PLAN_THEMES[activePlan] || PLAN_THEMES.xandered_crypt;
    const pickFrom = (arr) => {
      const valid = arr.map((id) => STAMP_BY_ID[id]).filter(Boolean);
      return valid.length ? rng.pick(valid) : STAMP_CATALOG.find((s) => s.category === "dungeon");
    };

    const roomNames = dungBatch.rooms || ["ENTRY CRYPT", "GUARD BARRACKS", "SUNKEN CISTERN", "HALL OF PILLARS", "ALCHEMIST'S LABORATORY", "WARDEN'S STUDY", "ROYAL TREASURY VAULT", "ARCANE SANCTUM", "DEEPFORGE VAULT", "INNER SANCTUARY"];
    rooms.forEach((r, idx) => {
      if (autoPopulate) {
        if (idx === 0) {
          const stDef = pickFrom(["dgn_stairs_spiral", "dgn_stairs_grand", "nb_dungeon_stairs"]);
          if (stDef) this.stamps.push({ id: "dg_stairs_0", stampId: stDef.id, x: r.cx, y: r.cy + 10, scale: 0.38, rotation: 0, flipX: false, opacity: 1 });
        } else if (idx === secondEntryIdx) {
          const ladDef = pickFrom(["dgn_ladder_wood", "dgn_trapdoor_iron", "dgn_stairs_spiral"]);
          if (ladDef) this.stamps.push({ id: `dg_stairs_${idx}`, stampId: ladDef.id, x: r.cx, y: r.cy + 10, scale: 0.36, rotation: 0, flipX: false, opacity: 1 });
        } else {
          const mainDef = pickFrom(themePool.center);
          if (mainDef) {
            this.stamps.push({
              id: `dg_m_${idx}`,
              stampId: mainDef.id,
              x: r.cx,
              y: r.cy + 10,
              scale: rng.range(0.36, 0.44),
              rotation: rng.pick([0, 0, 90, -90]),
              flipX: rng.next() > 0.5,
              opacity: 1,
            });
          }
        }
        // Add 1-2 miniature corner props (braziers, chests, barrels, racks, crystals at scale 0.26-0.34!)
        if (r.w >= 160 && r.h >= 128) {
          const c1 = pickFrom(themePool.corner);
          const c2 = pickFrom(themePool.corner);
          const insetX = Math.min(42, r.w * 0.24);
          const insetY = Math.min(38, r.h * 0.26);
          if (c1) this.stamps.push({ id: `dg_c1_${idx}`, stampId: c1.id, x: r.x + insetX, y: r.y + insetY + 8, scale: rng.range(0.26, 0.33), rotation: 0, flipX: false, opacity: 1 });
          if (c2 && rng.next() < 0.72) this.stamps.push({ id: `dg_c2_${idx}`, stampId: c2.id, x: r.x + r.w - insetX, y: r.y + r.h - insetY + 8, scale: rng.range(0.26, 0.33), rotation: 0, flipX: true, opacity: 1 });
        }
      }
      this.labels.push({
        id: `dg_lb_${idx}`,
        text: this.wrapMapLabel(`${idx + 1}. ${roomNames[idx % roomNames.length]}`, 17),
        playerText: `${idx + 1}`,
        x: r.cx,
        y: r.y + r.h + 18,
        style: "city",
        size: 11.5,
        curve: 0,
        rotation: 0,
      });
    });

    this.mapTitle = dungBatch.title;
    this.mapSubtitle = `${themePool.subtitle} — ${dungBatch.subtitle}`;
    this.settings.showRhumbLines = false;
    this.resolveLabelCollisions();
    this.resolveLabelStampCollisions();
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

    // Background rock mass per style (Blueprint p. 24 + CC3+ Crimson Blueprint & Ashlar Flagstone!)
    if (style === "dyson_crosshatch") {
      octx.fillStyle = "#F7F6F2";
      octx.fillRect(0, 0, this.mapW, this.mapH);
    } else if (style === "parchment_ink") {
      octx.fillStyle = "#D8C5A2";
      octx.fillRect(0, 0, this.mapW, this.mapH);
      // Warm hand-drawn parchment mottling (CC3+ Infinite Dungeon look)
      const pRng = new SeededRNG(this.seed + 521);
      for (let i = 0; i < 360; i++) {
        octx.fillStyle = i % 2 === 0 ? "rgba(138, 108, 68, 0.08)" : "rgba(255, 248, 230, 0.09)";
        octx.beginPath();
        octx.arc(pRng.range(0, this.mapW), pRng.range(0, this.mapH), pRng.range(24, 92), 0, Math.PI * 2);
        octx.fill();
      }
    } else if (style === "crimson_blueprint") {
      octx.fillStyle = "#FFFDF9";
      octx.fillRect(0, 0, this.mapW, this.mapH);
    } else if (style === "ashlar_stone") {
      octx.fillStyle = "#5B5D60";
      octx.fillRect(0, 0, this.mapW, this.mapH);
      // Subtle weathered rock grain
      const grRng = new SeededRNG(this.seed + 307);
      for (let i = 0; i < 420; i++) {
        octx.fillStyle = i % 2 === 0 ? "rgba(32,34,38,0.12)" : "rgba(210,214,220,0.08)";
        octx.beginPath();
        octx.arc(grRng.range(0, this.mapW), grRng.range(0, this.mapH), grRng.range(16, 62), 0, Math.PI * 2);
        octx.fill();
      }
    } else if (style === "solid_poche") {
      octx.fillStyle = "#111111";
      octx.fillRect(0, 0, this.mapW, this.mapH);
    } else if (style === "infernal_brimstone") {
      // Charred volcanic basalt with glowing magma fissures
      octx.fillStyle = "#1A0B0A";
      octx.fillRect(0, 0, this.mapW, this.mapH);
      const lavaRng = new SeededRNG(this.seed + 666);
      for (let i = 0; i < 42; i++) {
        octx.strokeStyle = i % 3 === 0 ? "rgba(255, 118, 28, 0.34)" : "rgba(196, 38, 18, 0.28)";
        octx.lineWidth = lavaRng.range(1.2, 3.8);
        octx.beginPath();
        let lx = lavaRng.range(0, this.mapW), ly = lavaRng.range(0, this.mapH);
        octx.moveTo(lx, ly);
        for (let s = 0; s < 5; s++) {
          lx += lavaRng.range(-70, 70); ly += lavaRng.range(-60, 60);
          octx.lineTo(lx, ly);
        }
        octx.stroke();
      }
    } else if (style === "infernal_iron") {
      // Forged Stygian iron armor-plating with crimson forge seams
      octx.fillStyle = "#161214";
      octx.fillRect(0, 0, this.mapW, this.mapH);
      octx.strokeStyle = "rgba(164, 42, 36, 0.14)";
      octx.lineWidth = 1.2;
      for (let x = 0; x < this.mapW; x += 64) { octx.beginPath(); octx.moveTo(x, 0); octx.lineTo(x, this.mapH); octx.stroke(); }
      for (let y = 0; y < this.mapH; y += 64) { octx.beginPath(); octx.moveTo(0, y); octx.lineTo(this.mapW, y); octx.stroke(); }
    } else if (style === "infernal_frozen") {
      // Ninth-Circle abyssal black ice & glacial fracture veins
      octx.fillStyle = "#0B1622";
      octx.fillRect(0, 0, this.mapW, this.mapH);
      const iceRng = new SeededRNG(this.seed + 909);
      for (let i = 0; i < 55; i++) {
        octx.strokeStyle = "rgba(130, 214, 248, 0.18)";
        octx.lineWidth = iceRng.range(0.8, 2.2);
        octx.beginPath();
        const ix = iceRng.range(0, this.mapW), iy = iceRng.range(0, this.mapH);
        octx.moveTo(ix, iy);
        octx.lineTo(ix + iceRng.range(-90, 90), iy + iceRng.range(-90, 90));
        octx.stroke();
      }
    } else if (style === "cavern_underdark") {
      // Deep subterranean bedrock with mineral & fungal shimmer flecks
      octx.fillStyle = "#14121C";
      octx.fillRect(0, 0, this.mapW, this.mapH);
      const uRng = new SeededRNG(this.seed + 419);
      for (let i = 0; i < 260; i++) {
        octx.fillStyle = i % 3 === 0 ? "rgba(74, 218, 212, 0.08)" : i % 3 === 1 ? "rgba(156, 98, 224, 0.08)" : "rgba(42, 38, 52, 0.24)";
        octx.beginPath();
        octx.arc(uRng.range(0, this.mapW), uRng.range(0, this.mapH), uRng.range(12, 54), 0, Math.PI * 2);
        octx.fill();
      }
    } else if (style === "ethereal_astral") {
      // Deep Astral Void & Border Ethereal starfield + silver-violet nebula mist
      const neb = octx.createRadialGradient(this.mapW * 0.5, this.mapH * 0.5, 40, this.mapW * 0.5, this.mapH * 0.5, this.mapW * 0.65);
      neb.addColorStop(0, "#1D1A3A");
      neb.addColorStop(0.55, "#11122A");
      neb.addColorStop(1, "#070814");
      octx.fillStyle = neb;
      octx.fillRect(0, 0, this.mapW, this.mapH);
      const sRng = new SeededRNG(this.seed + 777);
      for (let i = 0; i < 380; i++) {
        const sr = sRng.range(0.6, 2.2);
        octx.fillStyle = i % 5 === 0 ? "rgba(182, 226, 255, 0.72)" : i % 7 === 0 ? "rgba(222, 184, 255, 0.64)" : "rgba(255, 255, 255, 0.45)";
        octx.beginPath(); octx.arc(sRng.range(0, this.mapW), sRng.range(0, this.mapH), sr, 0, Math.PI * 2); octx.fill();
      }
    } else if (style === "fey_twilight") {
      // Feywild & Shadowmire twilight emerald/indigo mist
      const fey = octx.createRadialGradient(this.mapW * 0.5, this.mapH * 0.5, 50, this.mapW * 0.5, this.mapH * 0.5, this.mapW * 0.65);
      fey.addColorStop(0, "#17262A");
      fey.addColorStop(0.6, "#121828");
      fey.addColorStop(1, "#090D16");
      octx.fillStyle = fey;
      octx.fillRect(0, 0, this.mapW, this.mapH);
      const fRng = new SeededRNG(this.seed + 808);
      for (let i = 0; i < 160; i++) {
        octx.fillStyle = i % 2 === 0 ? "rgba(92, 218, 168, 0.08)" : "rgba(218, 178, 92, 0.07)";
        octx.beginPath(); octx.arc(fRng.range(0, this.mapW), fRng.range(0, this.mapH), fRng.range(18, 72), 0, Math.PI * 2); octx.fill();
      }
    } else {
      octx.fillStyle = "#14171C";
      octx.fillRect(0, 0, this.mapW, this.mapH);
      octx.strokeStyle = "rgba(216, 207, 188, 0.045)";
      octx.lineWidth = 1;
      for (let i = -this.mapH; i < this.mapW; i += 24) {
        octx.beginPath(); octx.moveTo(i, 0); octx.lineTo(i + this.mapH, this.mapH); octx.stroke();
      }
    }

    // Helper: trace any room shape (rect, circle, octagon, organic cavern) with optional expansion pad!
    const traceShape = (rc, pad = 0) => {
      const x = rc.x - pad, y = rc.y - pad, w = rc.w + pad * 2, h = rc.h + pad * 2;
      const cx = x + w * 0.5, cy = y + h * 0.5;
      const rx = w * 0.5, ry = h * 0.5;
      octx.beginPath();
      if (rc.shape === "circle") {
        octx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      } else if (rc.shape === "octagon") {
        const cutX = w * 0.24, cutY = h * 0.24;
        octx.moveTo(x + cutX, y);
        octx.lineTo(x + w - cutX, y);
        octx.lineTo(x + w, y + cutY);
        octx.lineTo(x + w, y + h - cutY);
        octx.lineTo(x + w - cutX, y + h);
        octx.lineTo(x + cutX, y + h);
        octx.lineTo(x, y + h - cutY);
        octx.lineTo(x, y + cutY);
        octx.closePath();
      } else if (rc.shape === "cavern") {
        const pts = 16;
        const seedOff = (rc.id || 1) * 1.73 + (this.seed % 97);
        for (let i = 0; i < pts; i++) {
          const a = (i / pts) * Math.PI * 2;
          const wob = 0.84 + 0.16 * Math.sin(a * 3 + seedOff) + 0.10 * Math.cos(a * 5 - seedOff);
          const px = cx + Math.cos(a) * rx * wob;
          const py = cy + Math.sin(a) * ry * wob;
          if (i === 0) octx.moveTo(px, py); else octx.lineTo(px, py);
        }
        octx.closePath();
      } else {
        octx.rect(x, y, w, h);
      }
    };

    // Build unified corridor + room shapes list
    const shapes = [];
    const cw = this.dungeonPlan === "sewer_cistern" ? 44 : 38;
    for (const e of edges) {
      if (e.isSecret && this.viewMode === "player") continue;
      const a = rooms[e.u];
      const b = rooms[e.v];
      const x1 = Math.min(a.cx, b.cx);
      const x2 = Math.max(a.cx, b.cx);
      const y1 = Math.min(a.cy, b.cy);
      const y2 = Math.max(a.cy, b.cy);
      shapes.push({ x: x1 - cw * 0.5, y: a.cy - cw * 0.5, w: x2 - x1 + cw, h: cw, shape: "rect", isSecret: e.isSecret });
      shapes.push({ x: b.cx - cw * 0.5, y: y1 - cw * 0.5, w: cw, h: y2 - y1 + cw, shape: "rect", isSecret: e.isSecret });
    }
    for (const r of rooms) shapes.push({ ...r, isRoom: true });

    // Pass 1: Dyson Crosshatch Outer Rock Band OR Solid Poche OR Dark VTT Wall Rim
    if (style === "dyson_crosshatch") {
      const rng = new SeededRNG(this.seed + 911);
      octx.strokeStyle = "#3A3A3A";
      octx.lineWidth = 1.1;
      for (const rc of shapes) {
        const pad = 26;
        const x0 = rc.x - pad, y0 = rc.y - pad, w0 = rc.w + pad * 2, h0 = rc.h + pad * 2;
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
      octx.fillStyle = "#111111";
      for (const rc of shapes) { traceShape(rc, 6); octx.fill(); }
    } else if (style === "parchment_ink") {
      // Heavy black ink outer-shadow walls on warm parchment (CC3+ Infinite Dungeon!)
      octx.save();
      octx.shadowColor = "rgba(18, 12, 6, 0.65)";
      octx.shadowBlur = 12;
      octx.fillStyle = "#141210";
      for (const rc of shapes) { traceShape(rc, 5); octx.fill(); }
      octx.restore();
    } else if (style === "crimson_blueprint") {
      octx.fillStyle = "#8B1A1A";
      for (const rc of shapes) { traceShape(rc, 6); octx.fill(); }
    } else if (style === "ashlar_stone") {
      octx.save();
      octx.shadowColor = "rgba(0, 0, 0, 0.65)";
      octx.shadowBlur = 14;
      octx.fillStyle = "#242629";
      for (const rc of shapes) { traceShape(rc, 9); octx.fill(); }
      octx.shadowColor = "transparent";
      octx.strokeStyle = "#8B8E92";
      octx.lineWidth = 3;
      octx.setLineDash([8, 4]);
      for (const rc of shapes) { traceShape(rc, 5); octx.stroke(); }
      octx.setLineDash([]);
      octx.restore();
    } else if (style === "solid_poche") {
      octx.fillStyle = "#000000";
      for (const rc of shapes) { traceShape(rc, 8); octx.fill(); }
    } else if (style === "infernal_brimstone") {
      octx.save();
      octx.shadowColor = "rgba(255, 76, 20, 0.72)";
      octx.shadowBlur = 16;
      octx.fillStyle = "#2A0C08";
      for (const rc of shapes) { traceShape(rc, 9); octx.fill(); }
      octx.shadowColor = "transparent";
      octx.strokeStyle = "#FF6A2B";
      octx.lineWidth = 2.4;
      for (const rc of shapes) { traceShape(rc, 4); octx.stroke(); }
      octx.restore();
    } else if (style === "infernal_iron") {
      octx.fillStyle = "#0D0A0C";
      for (const rc of shapes) { traceShape(rc, 10); octx.fill(); }
      octx.strokeStyle = "#B84234";
      octx.lineWidth = 2.6;
      for (const rc of shapes) { traceShape(rc, 4); octx.stroke(); }
    } else if (style === "infernal_frozen") {
      octx.save();
      octx.shadowColor = "rgba(96, 206, 255, 0.55)";
      octx.shadowBlur = 14;
      octx.fillStyle = "#0E2236";
      for (const rc of shapes) { traceShape(rc, 9); octx.fill(); }
      octx.shadowColor = "transparent";
      octx.strokeStyle = "#8BE0FF";
      octx.lineWidth = 2.2;
      for (const rc of shapes) { traceShape(rc, 4); octx.stroke(); }
      octx.restore();
    } else if (style === "cavern_underdark") {
      octx.save();
      octx.shadowColor = "rgba(96, 224, 210, 0.45)";
      octx.shadowBlur = 12;
      octx.fillStyle = "#1E1A2A";
      for (const rc of shapes) { traceShape(rc, 10); octx.fill(); }
      octx.shadowColor = "transparent";
      octx.strokeStyle = "#7CE2D6";
      octx.lineWidth = 2.0;
      for (const rc of shapes) { traceShape(rc, 4); octx.stroke(); }
      octx.restore();
    } else if (style === "ethereal_astral") {
      octx.save();
      octx.shadowColor = "rgba(174, 152, 255, 0.72)";
      octx.shadowBlur = 18;
      octx.fillStyle = "#24224A";
      for (const rc of shapes) { traceShape(rc, 8); octx.fill(); }
      octx.shadowColor = "transparent";
      octx.strokeStyle = "#D6CEFF";
      octx.lineWidth = 2.2;
      for (const rc of shapes) { traceShape(rc, 3); octx.stroke(); }
      octx.restore();
    } else if (style === "fey_twilight") {
      octx.save();
      octx.shadowColor = "rgba(92, 224, 168, 0.52)";
      octx.shadowBlur = 14;
      octx.fillStyle = "#1A2E2C";
      for (const rc of shapes) { traceShape(rc, 9); octx.fill(); }
      octx.shadowColor = "transparent";
      octx.strokeStyle = "#8EE8BE";
      octx.lineWidth = 2.2;
      for (const rc of shapes) { traceShape(rc, 4); octx.stroke(); }
      octx.restore();
    } else {
      octx.fillStyle = "#0E1013";
      for (const rc of shapes) { traceShape(rc, 10); octx.fill(); }
      octx.strokeStyle = "#D8CFBC";
      octx.lineWidth = 2.2;
      for (const rc of shapes) { traceShape(rc, 4); octx.stroke(); }
    }

    // Pass 2: Clean Interior Floors + Clipped 5ft Grid + 3D Carved Inner-Wall Bevel + Flooded Pools!
    for (let si = 0; si < shapes.length; si++) {
      const rc = shapes[si];
      octx.save();
      traceShape(rc, 0);
      if (style === "dyson_crosshatch") {
        octx.fillStyle = rc.isSecret ? "#EFECE2" : "#FFFFFF";
      } else if (style === "parchment_ink") {
        octx.fillStyle = rc.isSecret ? "#BFC3C8" : "#CFD3D8";
      } else if (style === "crimson_blueprint") {
        octx.fillStyle = rc.isSecret ? "#F5E0E0" : "#FDF2F2";
      } else if (style === "ashlar_stone") {
        octx.fillStyle = rc.isSecret ? "#B0B3B8" : "#C9CBCF";
      } else if (style === "solid_poche") {
        octx.fillStyle = rc.isSecret ? "#DFD2B8" : "#F3E9D2";
      } else if (style === "infernal_brimstone") {
        octx.fillStyle = rc.isSecret ? "#4A2218" : "#3A1F1C";
      } else if (style === "infernal_iron") {
        octx.fillStyle = rc.isSecret ? "#3C2E32" : "#322A2E";
      } else if (style === "infernal_frozen") {
        octx.fillStyle = rc.isSecret ? "#284A62" : "#223D54";
      } else if (style === "cavern_underdark") {
        octx.fillStyle = rc.isSecret ? "#3A344B" : "#302B40";
      } else if (style === "ethereal_astral") {
        octx.fillStyle = rc.isSecret ? "#3D3A6A" : "#32305C";
      } else if (style === "fey_twilight") {
        octx.fillStyle = rc.isSecret ? "#2E4A44" : "#283E3C";
      } else {
        octx.fillStyle = rc.isSecret ? "#4B443E" : (rc.shape === "cavern" || this.dungeonPlan === "cavern_delve" ? "#453E38" : "#3A404B");
      }
      octx.fill();
      octx.clip();

      octx.strokeStyle = style === "dyson_crosshatch"
        ? "rgba(78, 120, 152, 0.42)"
        : style === "parchment_ink"
          ? "rgba(58, 64, 72, 0.34)"
          : style === "crimson_blueprint"
            ? "rgba(155, 28, 28, 0.28)"
            : style === "ashlar_stone"
              ? "rgba(42, 44, 48, 0.34)"
              : style === "solid_poche"
                ? "rgba(43, 33, 24, 0.24)"
                : style === "infernal_brimstone"
                  ? "rgba(255, 118, 48, 0.22)"
                  : style === "infernal_iron"
                    ? "rgba(196, 82, 68, 0.22)"
                    : style === "infernal_frozen"
                      ? "rgba(148, 224, 255, 0.24)"
                      : style === "ethereal_astral"
                        ? "rgba(208, 198, 255, 0.26)"
                        : style === "fey_twilight"
                          ? "rgba(136, 232, 188, 0.22)"
                          : style === "cavern_underdark"
                            ? "rgba(128, 226, 214, 0.20)"
                            : "rgba(216, 207, 188, 0.18)";
      octx.lineWidth = 0.9;
      for (let tx = Math.floor(rc.x / 32) * 32; tx < rc.x + rc.w; tx += 32) {
        octx.beginPath(); octx.moveTo(tx, rc.y); octx.lineTo(tx, rc.y + rc.h); octx.stroke();
      }
      for (let ty = Math.floor(rc.y / 32) * 32; ty < rc.y + rc.h; ty += 32) {
        octx.beginPath(); octx.moveTo(rc.x, ty); octx.lineTo(rc.x + rc.w, ty); octx.stroke();
      }

      // Optional Flooded Pool (Water, Molten Magma, Bioluminescent Fungal Pool, Astral Shimmer, or Fey Pool!)
      if (rc.isRoom && (this.dungeonPlan === "sewer_cistern" || this.dungeonPlan === "subterranean_sea_grotto" || style === "infernal_brimstone" && si % 2 === 0 || style === "parchment_ink" && si % 3 === 1 || (si % 4 === 2 && style !== "crimson_blueprint"))) {
        octx.fillStyle = style === "infernal_brimstone"
          ? "rgba(255, 86, 20, 0.48)"
          : style === "cavern_underdark"
            ? "rgba(78, 224, 212, 0.34)"
            : style === "ethereal_astral"
              ? "rgba(178, 146, 255, 0.32)"
              : style === "fey_twilight"
                ? "rgba(96, 226, 168, 0.32)"
                : style === "infernal_frozen"
                  ? "rgba(138, 224, 255, 0.34)"
                  : (style === "dyson_crosshatch" || style === "parchment_ink")
                    ? "rgba(128, 178, 214, 0.36)"
                    : "rgba(74, 134, 176, 0.34)";
        octx.beginPath();
        octx.ellipse(rc.x + rc.w * 0.62, rc.y + rc.h * 0.65, rc.w * 0.44, rc.h * 0.36, 0.2, 0, Math.PI * 2);
        octx.fill();
      }
      // Crimson Blueprint architectural crosshatch stone texture (CC3+ Simon Orne's House!)
      if (style === "crimson_blueprint") {
        octx.strokeStyle = "rgba(155, 28, 28, 0.14)";
        octx.lineWidth = 0.8;
        for (let d = -rc.h; d < rc.w + rc.h; d += 14) {
          octx.beginPath();
          octx.moveTo(rc.x + d, rc.y);
          octx.lineTo(rc.x + d - rc.h, rc.y + rc.h);
          octx.stroke();
        }
      }

      // 3D Carved Inner-Wall Drop Shadow Bevel (CC3+ Image 4 & 9!)
      if (style !== "crimson_blueprint") {
        octx.shadowColor = "rgba(0, 0, 0, 0.48)";
        octx.shadowBlur = 11;
        octx.strokeStyle = "rgba(0, 0, 0, 0.35)";
        octx.lineWidth = 5;
        traceShape(rc, 2);
        octx.stroke();
      }
      octx.restore();

      if (rc.isSecret) {
        octx.save();
        octx.strokeStyle = "#C94A38";
        octx.lineWidth = 1.6;
        octx.setLineDash([5, 4]);
        traceShape(rc, -2);
        octx.stroke();
        octx.restore();
      }
    }

    // Pass 3: Atmospheric Radial Glow for Dark VTT & Planar Styles
    if (["dark_vtt", "infernal_brimstone", "infernal_iron", "infernal_frozen", "cavern_underdark", "ethereal_astral", "fey_twilight"].includes(style)) {
      const glowColor = style === "infernal_brimstone"
        ? "rgba(255, 92, 28, 0.34)"
        : style === "infernal_iron"
          ? "rgba(220, 72, 46, 0.26)"
          : style === "infernal_frozen"
            ? "rgba(118, 214, 255, 0.26)"
            : style === "cavern_underdark"
              ? "rgba(88, 232, 218, 0.24)"
              : style === "ethereal_astral"
                ? "rgba(186, 162, 255, 0.30)"
                : style === "fey_twilight"
                  ? "rgba(116, 236, 178, 0.26)"
                  : "rgba(255, 198, 108, 0.26)";
      for (const r of rooms) {
        octx.save();
        traceShape(r, 0);
        octx.clip();
        const glow = octx.createRadialGradient(r.cx, r.cy, 10, r.cx, r.cy, Math.max(r.w, r.h) * 0.65);
        glow.addColorStop(0, glowColor);
        glow.addColorStop(1, "rgba(0, 0, 0, 0.16)");
        octx.fillStyle = glow;
        octx.fillRect(r.x, r.y, r.w, r.h);
        octx.restore();
      }
    }
    octx.restore();
  }

  // ==========================================================================
  // 2D-ALT. Procedural TOWN / VILLAGE BUILDER — 4 Distinct Randomized Hamlet Plans
  // Plans: random | creek_ford | coastal_fishing | linear_ribbon | hilltop_green
  // ==========================================================================
  generateVillage({ seed = cryptoSeed(), culture = "mixed", autoPopulate = true, plan = "random" } = {}) {
    this.resetDrawing({generate:true});
    this.studioMode = "village";
    this.seed = Number(seed) || cryptoSeed();
    this.culture = culture || "mixed";
    this.dungeonFeatures = [];
    this.dungeonMeta = null;
    this.settings.showGrid = "none";

    const rng = new SeededRNG(this.seed);
    const forge = new GazetteerForge(cryptoSeed(), this.culture);
    const villageName = forge.settlementName({ yNorm: rng.next() });
    const cityBatch = forge.generateCityBatch(6);

    const VIL_PLANS = [
      "creek_ford", "coastal_fishing", "linear_ribbon", "hilltop_green",
      "marsh_stilt", "vineyard_terrace", "lumber_mill", "desert_oasis_hamlet",
      "nordic_fjord_steading", "orchard_crossroads", "abbey_grange", "quarry_hamlet",
      "river_ferry", "alpine_chalet", "peat_moor_croft", "salt_pan_coast",
      "bridge_toll_hamlet", "charcoal_glade", "border_palisade", "island_causeway",
    ];
    const activePlan = plan && plan !== "random" && VIL_PLANS.includes(plan)
      ? plan
      : rng.pick(VIL_PLANS);
    this.villagePlan = activePlan;

    // 1. Sculpt Plan-Specific Terrain (Coast, Marsh, Fjord, Oasis, Causeway Isle, River, Quarry, or Pastoral Inland)
    const gw = this.gridW, gh = this.gridH;
    const coveEdge = rng.pick(["south", "west", "east"]);
    const covePhase = rng.range(0, Math.PI * 2);
    const isCoastal = ["coastal_fishing", "nordic_fjord_steading", "salt_pan_coast"].includes(activePlan);
    for (let gy = 0; gy < gh; gy++) {
      const yn = gy / gh;
      for (let gx = 0; gx < gw; gx++) {
        const xn = gx / gw;
        let h = 0.60;
        if (isCoastal) {
          const w = Math.sin(xn * 5.4 + covePhase) * 0.04 + Math.cos(yn * 4.8 + covePhase) * 0.035;
          if (coveEdge === "south") h = yn > (0.68 - Math.exp(-Math.pow((xn - 0.5) / 0.35, 2)) * 0.14 + w) ? 0.27 : 0.60;
          else if (coveEdge === "west") h = xn < (0.28 + Math.exp(-Math.pow((yn - 0.5) / 0.35, 2)) * 0.12 + w) ? 0.27 : 0.60;
          else h = xn > (0.72 - Math.exp(-Math.pow((yn - 0.5) / 0.35, 2)) * 0.12 + w) ? 0.27 : 0.60;
        } else if (activePlan === "marsh_stilt") {
          const r = Math.hypot((xn - 0.5) * 1.4, (yn - 0.5) * 1.2);
          const fen = Math.sin(xn * 11 + covePhase) * Math.cos(yn * 9 - covePhase);
          h = (r > 0.42 || fen > 0.45) ? 0.30 : 0.58;
        } else if (activePlan === "desert_oasis_hamlet") {
          const r = Math.hypot((xn - 0.5) * 1.6, (yn - 0.5) * 1.1);
          h = r < 0.13 ? 0.28 : 0.62;
        } else if (activePlan === "river_ferry" || activePlan === "bridge_toll_hamlet" || activePlan === "lumber_mill") {
          const rX = 0.50 + Math.sin(yn * 5.5 + covePhase) * 0.06;
          h = Math.abs(xn - rX) < 0.065 ? 0.27 : 0.61;
        } else if (activePlan === "island_causeway") {
          const r = Math.hypot((xn - 0.52) * 1.7, (yn - 0.52) * 1.35);
          const causeway = xn < 0.52 && Math.abs(yn - 0.52) < 0.04;
          h = (r < 0.34 || causeway || xn < 0.16) ? 0.61 : 0.27;
        } else if (activePlan === "quarry_hamlet") {
          const r = Math.hypot((xn - 0.62) * 1.6, (yn - 0.48) * 1.2);
          h = r < 0.14 ? 0.29 : 0.62;
        }
        this.heightmap[gy * gw + gx] = h;
      }
    }
    this.seaLevel = 0.45;
    this.biomeCtx.clearRect(0, 0, this.mapW, this.mapH);
    this.stamps = [];
    this.splines = [];
    this.labels = [];

    const octx = this.modeOverlayCtx;
    octx.clearRect(0, 0, this.mapW, this.mapH);
    octx.save();

    // Soft pastoral meadow wash (only visible over land)
    octx.fillStyle = this.theme.id === "obsidian_folio" ? "rgba(38, 44, 34, 0.32)" : "rgba(164, 182, 114, 0.24)";
    octx.fillRect(0, 0, this.mapW, this.mapH);

    // Soft organic watercolor meadow washes (zero hard rectangular artifacts!)
    const meadowColors = this.theme.id === "obsidian_folio"
      ? ["rgba(96,112,68,0.16)", "rgba(124,106,66,0.14)"]
      : this.theme.id === "winter_frost"
        ? ["rgba(222,232,242,0.22)", "rgba(196,214,230,0.18)"]
        : ["rgba(154,174,104,0.18)", "rgba(206,188,128,0.16)", "rgba(130,156,94,0.15)"];
    const numMeadows = rng.int(8, 13);
    for (let i = 0; i < numMeadows; i++) {
      const fx = rng.range(100, this.mapW - 140);
      const fy = rng.range(110, this.mapH - 120);
      if (this.sampleHeight(fx, fy) <= this.seaLevel + 0.04) continue;
      const rad = rng.range(100, 190);
      const grad = octx.createRadialGradient(fx, fy, rad * 0.14, fx, fy, rad);
      grad.addColorStop(0, rng.pick(meadowColors));
      grad.addColorStop(1, "rgba(0,0,0,0)");
      octx.fillStyle = grad;
      octx.beginPath();
      octx.arc(fx, fy, rad, 0, Math.PI * 2);
      octx.fill();
    }

    // v3.11.0: Removed uneditable baked wireframe farm boxes for aesthetic purity —
    // all farms/fields are placed as selectable, deletable painted stamps!

    // Plan-specific anchor center, creek/roads & editable bridges
    let gx = this.mapW * rng.range(0.38, 0.62);
    let gy = this.mapH * rng.range(0.40, 0.58);
    const hasCarvedRiver = ["river_ferry", "bridge_toll_hamlet", "lumber_mill"].includes(activePlan);
    if (hasCarvedRiver) {
      // Keep village center cleanly on the dry east or west bank (never straddling the water!)
      gx = rng.next() > 0.5 ? this.mapW * rng.range(0.64, 0.72) : this.mapW * rng.range(0.28, 0.36);
    }
    if (isCoastal) {
      if (coveEdge === "south") { gx = this.mapW * rng.range(0.42, 0.58); gy = this.mapH * 0.44; }
      else if (coveEdge === "west") { gx = this.mapW * 0.58; gy = this.mapH * rng.range(0.40, 0.58); }
      else { gx = this.mapW * 0.42; gy = this.mapH * rng.range(0.40, 0.58); }
    }
    if (activePlan === "border_palisade") {
      // Editable circular frontier timber palisade wall around the settlement!
      const palPts = [];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        palPts.push({ x: gx + Math.cos(a) * 230, y: gy + Math.sin(a) * 185 });
      }
      this.splines.push({ id: `vil_palisade_${this.seed}`, type: "wall_palisade", closed: true, width: 9, points: palPts });
    }

    const roadPts = [];
    if (activePlan === "creek_ford" || activePlan === "river_ferry" || activePlan === "bridge_toll_hamlet" || activePlan === "lumber_mill" || activePlan === "marsh_stilt" || activePlan === "island_causeway") {
      // Only add a spline creek if the terrain heightmap didn't already carve a full river
      let brX = this.mapW * (0.50 + Math.sin((gy / this.mapH) * 5.5 + covePhase) * 0.06);
      if (!hasCarvedRiver) {
        const creekOnEast = rng.next() > 0.5;
        const creekX = creekOnEast ? gx + rng.range(160, 240) : gx - rng.range(160, 240);
        const creekPts = [];
        for (let y = 20; y <= this.mapH - 20; y += 65) {
          creekPts.push({ x: creekX + Math.sin(y * 0.008 + this.seed) * rng.range(45, 75), y });
        }
        this.splines.push({ id: "vil_creek", type: "river", points: creekPts, width: 7.4 });
        brX = creekX + Math.sin(gy * 0.008 + this.seed) * 55;
      }

      // Place a real, selectable, deletable painted bridge stamp centered on the river crossing (zero baked ovals or boxes!)
      const bridgeDef = STAMP_BY_ID["nb_settlement_bridge"] || STAMP_BY_ID["dgn_bridge_plank"];
      if (bridgeDef) {
        this.stamps.push({ id: `vil_bridge_${this.seed}`, stampId: bridgeDef.id, x: brX, y: gy, scale: 0.42, rotation: 0, flipX: false, opacity: 1 });
      }

      const meander = (p0, p1, segs = 4, sway = 34) => {
        const out = [p0];
        const dx = p1.x - p0.x, dy = p1.y - p0.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        for (let s = 1; s < segs; s++) {
          const t = s / segs;
          const off = Math.sin(t * Math.PI) * rng.range(-sway, sway);
          out.push({ x: p0.x + dx * t + nx * off, y: p0.y + dy * t + ny * off });
        }
        out.push(p1);
        return out;
      };
      [
        [...meander({ x: 55, y: gy + rng.range(-85, 85) }, { x: brX, y: gy }, 3, 28).slice(0, -1), ...meander({ x: brX, y: gy }, { x: gx, y: gy }, 2, 14)],
        meander({ x: gx, y: gy }, { x: this.mapW - 55, y: gy + rng.range(-85, 85) }, 4, 32),
        meander({ x: gx + rng.range(-80, 80), y: 55 }, { x: gx, y: gy }, 4, 30),
        meander({ x: gx, y: gy }, { x: gx + rng.range(-80, 80), y: this.mapH - 55 }, 4, 30),
      ].forEach((pts, i) => this.splines.push({ id: `vil_rd_${i}`, type: "road", points: pts, width: 7.4 }));
    } else if (activePlan === "linear_ribbon") {
      // Sweeping S-curved King's Road across the map — buildings hug both sides!
      const diag = rng.range(-220, 220);
      const amp = rng.range(70, 130);
      for (let t = 0; t <= 10; t++) {
        const u = t / 10;
        const rx = 70 + u * (this.mapW - 140);
        const ry = this.mapH * 0.5 + (u - 0.5) * diag + Math.sin(u * Math.PI * 2 + covePhase) * amp;
        roadPts.push({ x: rx, y: ry });
      }
      this.splines.push({ id: "vil_ribbon_rd", type: "road", points: roadPts, width: 6.4 });
      // Side spur lane
      const mid = roadPts[5];
      this.splines.push({ id: "vil_spur", type: "road", points: [mid, { x: mid.x + rng.range(-60, 60), y: mid.y > this.mapH * 0.5 ? 70 : this.mapH - 70 }], width: 4.8 });
      gx = mid.x; gy = mid.y;
    } else if (activePlan === "hilltop_green" || activePlan === "abbey_grange" || activePlan === "vineyard_terrace" || activePlan === "orchard_crossroads" || activePlan === "border_palisade" || activePlan === "desert_oasis_hamlet" || activePlan === "alpine_chalet" || activePlan === "peat_moor_croft" || activePlan === "charcoal_glade" || activePlan === "quarry_hamlet") {
      // Radial country lanes converging cleanly on the village crossroads (zero baked beige circles!)
      const numLanes = rng.int(4, 6);
      for (let i = 0; i < numLanes; i++) {
        const ang = (i / numLanes) * Math.PI * 2 + rng.range(-0.18, 0.18);
        const mx = gx + Math.cos(ang) * 240 + rng.range(-30, 30);
        const my = gy + Math.sin(ang) * 180 + rng.range(-30, 30);
        const ex = Math.max(55, Math.min(this.mapW - 55, gx + Math.cos(ang) * 680));
        const ey = Math.max(55, Math.min(this.mapH - 55, gy + Math.sin(ang) * 460));
        this.splines.push({ id: `vil_rad_${i}`, type: "road", points: [{ x: gx, y: gy }, { x: mx, y: my }, { x: ex, y: ey }], width: 5.2 });
      }
    } else {
      // coastal_fishing: dirt road curving into cove + wooden fishing piers
      const inlandX = coveEdge === "west" ? this.mapW - 70 : coveEdge === "east" ? 70 : gx + rng.range(-120, 120);
      const inlandY = coveEdge === "south" ? 70 : gy + rng.range(-90, 90);
      this.splines.push({ id: "vil_cove_rd", type: "road", points: [{ x: inlandX, y: inlandY }, { x: gx, y: gy }], width: 5.5 });
      octx.fillStyle = "#7D5B3B"; octx.strokeStyle = "#2A1E12"; octx.lineWidth = 1.4;
      for (let i = 0; i < 3; i++) {
        const off = (i - 1) * 95;
        if (coveEdge === "south") {
          let py = gy + 40; while (py < this.mapH - 120 && this.sampleHeight(gx + off, py) > this.seaLevel) py += 10;
          octx.fillRect(gx + off - 5, py - 8, 10, 56); octx.strokeRect(gx + off - 5, py - 8, 10, 56);
        } else if (coveEdge === "west") {
          let px = gx - 40; while (px > 120 && this.sampleHeight(px, gy + off) > this.seaLevel) px -= 10;
          octx.fillRect(px - 48, gy + off - 5, 56, 10); octx.strokeRect(px - 48, gy + off - 5, 56, 10);
        } else {
          let px = gx + 40; while (px < this.mapW - 120 && this.sampleHeight(px, gy + off) > this.seaLevel) px += 10;
          octx.fillRect(px - 8, gy + off - 5, 56, 10); octx.strokeRect(px - 8, gy + off - 5, 56, 10);
        }
      }
    }
    octx.restore();

    // 2. Place Properly Scaled Village Buildings (Scale 0.26 - 0.38!) & Randomized Names
    const pickDef = (ids) => {
      for (const id of ids) if (STAMP_BY_ID[id]) return STAMP_BY_ID[id];
      return STAMP_CATALOG.find((s) => s.category === "topdown");
    };
    const innDef = pickDef(["td_tavern_inn", "nb_topdown_manor"]);
    const smithDef = pickDef(["td_blacksmith_forge", "nb_topdown_pavilion"]);
    const millDef = pickDef(["td_river_watermill", "td_timber_windmill"]);
    const windDef = pickDef(["td_timber_windmill", "td_river_watermill"]);
    const chapelDef = pickDef(["td_cathedral_roof", "nb_topdown_manor"]);
    const wellDef = pickDef(["td_plaza_fountain", "dgn_well_dungeon"]);
    const cottagePool = ["td_peasant_farm", "nb_topdown_cottage", "td_terraced_houses", "rur_timber_barn", "td_city_stables"]
      .map((id) => STAMP_BY_ID[id]).filter(Boolean);
    const ruralPool = ["rur_wheat_fields", "rur_apple_orchard", "rur_sheep_pasture", "rur_hillside_vineyard"]
      .map((id) => STAMP_BY_ID[id]).filter(Boolean);
    const forestPool = ["nb_forest_pine", "for_mossy_glade", "for_weeping_willow", "for_autumn_maple"]
      .map((id) => STAMP_BY_ID[id]).filter(Boolean);
    const boatPool = ["nau_fishing_trawler", "nb_nautical_caravel", "nb_longship"]
      .map((id) => STAMP_BY_ID[id]).filter(Boolean);

    const placed = [];
    const canPlace = (x, y, minDist) =>
      x > 85 && x < this.mapW - 85 && y > 100 && y < this.mapH - 85 &&
      this.sampleHeight(x, y) > this.seaLevel + 0.03 &&
      !placed.some((p) => Math.hypot(p.x - x, p.y - y) < minDist);
    const put = (def, x, y, scale, rot = 0, flip = false) => {
      if (!def) return null;
      const ent = { id: `vil_${placed.length}_${Math.random().toString(36).slice(2, 6)}`, stampId: def.id, x, y, scale, rotation: rot, flipX: flip, opacity: 1 };
      this.stamps.push(ent);
      placed.push({ x, y });
      return ent;
    };

    const labeledSpots = [];
    if (autoPopulate) {
      if (activePlan === "hilltop_green" && wellDef) put(wellDef, gx, gy, 0.30, 0, false);

      // Place 4 key landmarks with randomized positions & Gazetteer names!
      const keyDefs = [
        { def: innDef, scale: 0.36, label: cityBatch.venues?.[0] || `${villageName} Coaching Inn` },
        { def: smithDef, scale: 0.34, label: cityBatch.venues?.[1] || `${villageName} Forge` },
        { def: activePlan === "creek_ford" ? millDef : windDef, scale: 0.36, label: activePlan === "creek_ford" ? `${villageName} Mill` : `${villageName} Windmill` },
        { def: chapelDef, scale: 0.38, label: cityBatch.citadel || `Chapel of ${villageName}` },
      ];
      keyDefs.forEach((kd, idx) => {
        for (let t = 0; t < 40; t++) {
          let lx, ly;
          if (activePlan === "linear_ribbon" && roadPts.length) {
            const rp = roadPts[2 + idx * 2] || roadPts[5];
            const side = idx % 2 === 0 ? -1 : 1;
            lx = rp.x + rng.range(-30, 30);
            ly = rp.y + side * rng.range(52, 85);
          } else {
            const ang = (idx / 4) * Math.PI * 2 + rng.range(-0.35, 0.35);
            const d = rng.range(95, 165);
            lx = gx + Math.cos(ang) * d * 1.15;
            ly = gy + Math.sin(ang) * d * 0.90;
          }
          if (canPlace(lx, ly, 76)) {
            put(kd.def, lx, ly, kd.scale, rng.pick([0, 90, -90, 180]), rng.next() > 0.5);
            labeledSpots.push({ x: lx, y: ly, text: kd.label });
            break;
          }
        }
      });

      // 12-18 miniature cottages & farmsteads following the active plan!
      const cottageTarget = rng.int(12, 18);
      for (let t = 0; t < 180 && placed.length < cottageTarget + 5; t++) {
        let cx0, cy0;
        if (activePlan === "linear_ribbon" && roadPts.length) {
          const rp = rng.pick(roadPts.slice(1, -1));
          const side = rng.next() > 0.5 ? 1 : -1;
          cx0 = rp.x + rng.range(-65, 65);
          cy0 = rp.y + side * rng.range(48, 130);
        } else {
          const ang = rng.range(0, Math.PI * 2);
          const dist = rng.range(135, 310);
          cx0 = gx + Math.cos(ang) * dist * 1.2;
          cy0 = gy + Math.sin(ang) * dist * 0.88;
        }
        if (!canPlace(cx0, cy0, 56)) continue;
        put(rng.pick(cottagePool), cx0, cy0, rng.range(0.26, 0.35), rng.pick([0, 90, -90, 180]), rng.next() > 0.5);
      }

      // 3-5 Rural Farm/Orchard/Pasture stamps in outer yards
      for (let t = 0; t < 50 && t < 30; t++) {
        const ang = rng.range(0, Math.PI * 2);
        const dist = rng.range(260, 420);
        const rx = gx + Math.cos(ang) * dist * 1.15;
        const ry = gy + Math.sin(ang) * dist * 0.82;
        if (canPlace(rx, ry, 105) && ruralPool.length) {
          put(rng.pick(ruralPool), rx, ry, rng.range(0.32, 0.40), 0, rng.next() > 0.5);
          if (placed.length > cottageTarget + 9) break;
        }
      }

      // Perimeter Woodland Groves (proportionate miniature scale 0.25-0.36)
      for (let t = 0; t < 140; t++) {
        const tx = rng.range(85, this.mapW - 85);
        const ty = rng.range(100, this.mapH - 85);
        if (Math.hypot(tx - gx, ty - gy) < 290) continue;
        if (!canPlace(tx, ty, 58)) continue;
        put(rng.pick(forestPool), tx, ty, rng.range(0.25, 0.36), 0, rng.next() > 0.5);
        if (this.stamps.length >= 46) break;
      }

      // Fishing Boats in Cove if coastal_fishing
      if (activePlan === "coastal_fishing" && boatPool.length) {
        let boats = 0;
        for (let t = 0; t < 80 && boats < 3; t++) {
          const bx = rng.range(110, this.mapW - 110);
          const by = rng.range(110, this.mapH - 90);
          if (this.sampleHeight(bx, by) < this.seaLevel - 0.05 && !placed.some((p) => Math.hypot(p.x - bx, p.y - by) < 95)) {
            this.stamps.push({ id: `vil_bt_${boats}`, stampId: rng.pick(boatPool).id, x: bx, y: by, scale: rng.range(0.30, 0.38), rotation: 0, flipX: rng.next() > 0.5, opacity: 0.92 });
            placed.push({ x: bx, y: by });
            boats++;
          }
        }
      }
    }

    const vPlanTitles = {
      creek_ford: "Creek Ford & Mill Hamlet",
      coastal_fishing: "Coastal Fishing Cove Village",
      linear_ribbon: "King's Road Ribbon Village",
      hilltop_green: "Hilltop Green & Windmill Parish",
      marsh_stilt: "Fenland Stilt-House Hamlet",
      vineyard_terrace: "Terraced Vineyard & Cellar Estate",
      lumber_mill: "Riverbank Timber & Sawmill Camp",
      desert_oasis_hamlet: "Desert Oasis Caravan Hamlet",
      nordic_fjord_steading: "Nordic Fjord Longhouse Steading",
      orchard_crossroads: "Orchard Crossroads Market Parish",
      abbey_grange: "Monastic Abbey Grange & Fields",
      quarry_hamlet: "Stone Quarry & Masons' Hamlet",
      river_ferry: "River Ferry Crossing & Wharf",
      alpine_chalet: "Highland Alpine Chalet Hamlet",
      peat_moor_croft: "Moorland Peat & Crofters' Parish",
      salt_pan_coast: "Coastal Salt-Pan & Smokers' Cove",
      bridge_toll_hamlet: "Toll-Bridge Crossing & Waystation",
      charcoal_glade: "Woodland Charcoal Burners' Glade",
      border_palisade: "Frontier Palisade Timber Motte",
      island_causeway: "Tidal Causeway Island Hamlet",
    };

    this.mapTitle = `VILLAGE OF ${villageName.toUpperCase()}`;
    this.mapSubtitle = vPlanTitles[activePlan] || "Pastoral Hamlet & Parish";
    if (activePlan !== "linear_ribbon") {
      this.labels.push({ id: "vil_lb_green", text: activePlan === "coastal_fishing" ? `${villageName.toUpperCase()} COVE` : "VILLAGE GREEN", x: gx, y: gy, style: "region", size: 12, curve: 0, rotation: 0 });
    }
    labeledSpots.forEach((sp, idx) => {
      this.labels.push({ id: `vil_lb_${idx}`, text: this.wrapMapLabel(sp.text.toUpperCase(), 16), x: sp.x, y: sp.y + 28, style: "city", size: 10.5, curve: 0, rotation: 0 });
    });
    this.resolveLabelCollisions();
    this.resolveLabelStampCollisions();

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

  resolveLabelStampCollisions() {
    const gs = this.globalObjectScale || 1;
    const boxes = [];
    for (const s of this.stamps) {
      const d = STAMP_BY_ID[s.stampId];
      if (!d || d.dmOnly) continue;
      const w = d.baseWidth * s.scale * gs;
      const h = d.baseHeight * s.scale * gs;
      boxes.push({ x0: s.x - w / 2, x1: s.x + w / 2, y0: s.y - h * 0.72, y1: s.y + h * 0.28 });
    }
    const hit = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
    for (const lb of this.labels) {
      if (lb.style === "kingdom" || lb.style === "ocean") continue;
      const lines = (lb.text || "").split(/\r?\n/);
      const sz = lb.size || 14;
      const w = Math.max(...lines.map((t) => t.length), 4) * sz * 0.62;
      const h = sz * 1.25 * lines.length;
      const free = (x, y) => !boxes.some((b) => hit({ x0: x - w / 2, x1: x + w / 2, y0: y - h / 2, y1: y + h / 2 }, b));
      if (free(lb.x, lb.y)) continue;
      search: for (const k of [0.8, 1.6, 2.4]) {
        for (const [dx, dy] of [[0, h * k], [0, -h * k], [w * 0.3 * k, 0], [-w * 0.3 * k, 0]]) {
          const nx = lb.x + dx;
          const ny = lb.y + dy;
          if (ny > 125 && ny < this.mapH - 80 && nx > 60 && nx < this.mapW - 60 && free(nx, ny)) {
            lb.x = nx;
            lb.y = ny;
            break search;
          }
        }
      }
    }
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

    const tint = /^#[a-f0-9]{6}$/i.test(this.settings.waterTint)
      ? this.settings.waterTint.slice(1).match(/../g).map(hex => parseInt(hex,16)) : null;
    const rgb = color => color.match(/[\d.]+/g).slice(0,3).map(Number);
    const coast = rgb(theme.coastInk);
    const ripple = rgb(theme.rippleColor);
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

          if (tint) {
            r = lerp(r, tint[0], 0.24);
            g = lerp(g, tint[1], 0.24);
            b = lerp(b, tint[2], 0.24);
          }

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
              r = lerp(r, ripple[0], strength * 0.6);
              g = lerp(g, ripple[1], strength * 0.6);
              b = lerp(b, ripple[2], strength * 0.6);
            }
          }

          data[pi] = Math.max(0, Math.min(255, r));
          data[pi + 1] = Math.max(0, Math.min(255, g));
          data[pi + 2] = Math.max(0, Math.min(255, b));
          data[pi + 3] = theme.id === "chronicler_vellum" ? 192 : theme.id === "iron_crown" ? 242 : 225;
        } else {
          const elev = Math.min(1, (h - sea) / (1 - sea));
          // Razor-sharp 1-pixel dip-pen coastline at 800x500 (~2px on 1600x1000!)
          const isCoast =
            (x > 0 && hiH[idx - 1] < sea) ||
            (x < rw - 1 && hiH[idx + 1] < sea) ||
            (y > 0 && hiH[idx - rw] < sea) ||
            (y < rh - 1 && hiH[idx + rw] < sea);

          if (isCoast) {
            data[pi] = coast[0];
            data[pi + 1] = coast[1];
            data[pi + 2] = coast[2];
            data[pi + 3] = 242;
          } else {
            const hx = (x < rw - 1 ? hiH[idx + 1] : h) - (x > 0 ? hiH[idx - 1] : h);
            const hy = (y < rh - 1 ? hiH[idx + rw] : h) - (y > 0 ? hiH[idx - rw] : h);
            // Northwest hillshade with a soft shoulder on very steep slopes.
            const slope = Math.hypot(hx, hy);
            const shade = Math.tanh((-hx - hy) * 12) * 32 - Math.min(8, slope * 75);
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
    this.cachedWaterTint = this.settings.waterTint;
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

  /**
   * Canvas-of-Kings Style Multi-Point Polygon Land/Sea Sculptor (v3.16.0)
   * Click 3+ dots around an area to instantly raise an organic continent/island or carve a sea/bay.
   * @param {Array<{x:number,y:number}>} points - Polygon vertices in map coordinates
   * @param {"raise"|"lower"} mode - Raise land or carve sea
   * @param {number} roughness - 0.0 (smooth) to 1.0 (rugged fractal coast), default 0.55
   */
  sculptTerrainPolygon(points, mode = "raise", roughness = 0.55) {
    if (!points || points.length < 3) return false;
    const n = points.length;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const p of points) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
    const coastFeather = 44 + roughness * 42;
    const pad = coastFeather + 24;
    const gx0 = Math.max(2, Math.floor(((minX - pad) / this.mapW) * this.gridW));
    const gx1 = Math.min(this.gridW - 3, Math.ceil(((maxX + pad) / this.mapW) * this.gridW));
    const gy0 = Math.max(2, Math.floor(((minY - pad) / this.mapH) * this.gridH));
    const gy1 = Math.min(this.gridH - 3, Math.ceil(((maxY + pad) / this.mapH) * this.gridH));

    const noise = new Noise2D(Math.floor(Math.random() * 999999) + 17);
    const pointInPoly = (px, py) => {
      let inside = false;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = points[i].x, yi = points[i].y;
        const xj = points[j].x, yj = points[j].y;
        if (((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi)) {
          inside = !inside;
        }
      }
      return inside;
    };
    const distToEdges = (px, py) => {
      let minD = Infinity;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ax = points[j].x, ay = points[j].y;
        const bx = points[i].x, by = points[i].y;
        const dx = bx - ax, dy = by - ay;
        const len2 = dx * dx + dy * dy || 1;
        const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
        const d = Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
        if (d < minD) minD = d;
      }
      return minD;
    };

    const isRaise = mode !== "lower";
    for (let gy = gy0; gy <= gy1; gy++) {
      const cy = (gy / this.gridH) * this.mapH;
      for (let gx = gx0; gx <= gx1; gx++) {
        const cx = (gx / this.gridW) * this.mapW;
        const inside = pointInPoly(cx, cy);
        const edgeDist = distToEdges(cx, cy);
        // Signed distance: positive inside, negative outside
        const signed = inside ? edgeDist : -edgeDist;
        // Multi-octave fractal coastline displacement so polygon edges look hand-drawn & natural
        const n1 = noise.fbm(cx * 0.009, cy * 0.009, 4) - 0.5;
        const n2 = noise.fbm(cx * 0.024 + 13.7, cy * 0.024 - 7.1, 3) - 0.5;
        const jitter = (n1 * 1.15 + n2 * 0.55) * (18 + roughness * 78);
        const effDist = signed + jitter;
        if (effDist < -coastFeather) continue;

        const blend = Math.max(0, Math.min(1, (effDist + coastFeather * 0.45) / (coastFeather * 1.25)));
        const smooth = blend * blend * (3 - 2 * blend);
        const idx = gy * this.gridW + gx;
        const cur = this.heightmap[idx];

        if (isRaise) {
          // Gentle rolling interior topography above sea level
          const interiorLift = Math.min(0.24, Math.max(0, effDist / 260) * 0.16);
          const hills = (n1 + 0.5) * 0.10;
          const target = Math.min(0.92, this.seaLevel + 0.09 + interiorLift + hills);
          if (target > cur) {
            this.heightmap[idx] = cur + (target - cur) * smooth;
          }
        } else {
          const depth = Math.min(0.26, Math.max(0.08, effDist / 220 * 0.20 + 0.09));
          const target = Math.max(0.04, this.seaLevel - depth);
          if (target < cur) {
            this.heightmap[idx] = cur + (target - cur) * smooth;
          }
        }
      }
    }
    this.dirtyTerrain = true;
    this.pushHistory();
    this.render();
    return true;
  }

  /**
   * 1-Click Starter Landmass Shapes for Blank Slates (v3.16.0)
   * Lets cartographers start from a large organic landmass and refine edges immediately.
   */
  applyTerrainPreset(preset = "center_continent") {
    const gw = this.gridW;
    const gh = this.gridH;
    const noise = new Noise2D(Math.floor(Math.random() * 999999) + 31);

    if (preset === "full_land") {
      for (let gy = 0; gy < gh; gy++) {
        for (let gx = 0; gx < gw; gx++) {
          const n = noise.fbm(gx * 0.04, gy * 0.04, 4);
          this.heightmap[gy * gw + gx] = Math.min(0.88, this.seaLevel + 0.11 + (n - 0.45) * 0.16);
        }
      }
    } else if (preset === "open_sea") {
      this.heightmap.fill(Math.max(0.05, this.seaLevel - 0.24));
    } else if (preset === "twin_continents") {
      for (let gy = 0; gy < gh; gy++) {
        const ny = (gy / gh) * 2 - 1;
        for (let gx = 0; gx < gw; gx++) {
          const nx = (gx / gw) * 2 - 1;
          const dLeft = Math.hypot((nx + 0.44) * 1.45, (ny + 0.04) * 1.18);
          const dRight = Math.hypot((nx - 0.44) * 1.45, (ny - 0.05) * 1.18);
          const d = Math.min(dLeft, dRight);
          const warp = (noise.fbm(gx * 0.032, gy * 0.032, 4) - 0.5) * 0.46;
          const v = 0.78 - d * 0.56 + warp;
          this.heightmap[gy * gw + gx] = Math.max(0.05, Math.min(0.92, v));
        }
      }
    } else {
      // center_continent: big organic landmass (~60% of canvas) ready to sculpt & refine
      for (let gy = 0; gy < gh; gy++) {
        const ny = (gy / gh) * 2 - 1;
        for (let gx = 0; gx < gw; gx++) {
          const nx = (gx / gw) * 2 - 1;
          const d = Math.hypot(nx * 1.08, ny * 1.18);
          const warp = (noise.fbm(gx * 0.028, gy * 0.028, 4) - 0.5) * 0.50;
          const v = 0.84 - d * 0.52 + warp;
          this.heightmap[gy * gw + gx] = Math.max(0.05, Math.min(0.92, v));
        }
      }
    }
    this.dirtyTerrain = true;
    this.pushHistory();
    this.render();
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
    if (this.dirtyTerrain || this.cachedWaterTint !== this.settings.waterTint) this.rebuildTerrainLayer();

    const ctx = this.ctx;
    const cw = this.canvas.width;
    const ch = this.canvas.height;

    // Dark sunken desk backdrop around map
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#091317";
    ctx.fillRect(0, 0, cw, ch);

    ctx.save();
    ctx.translate(this.camera.x, this.camera.y);
    ctx.scale(this.camera.zoom, this.camera.zoom);

    // U2/U5: Soft Folio Lift Shadow (lifts parchment folio off the sunken well; skipped during export)
    if (!this._isExporting) {
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.58)";
      ctx.shadowBlur = 40 * this.camera.zoom;
      ctx.shadowOffsetY = 12 * this.camera.zoom;
      ctx.fillStyle = "#14110E";
      ctx.fillRect(0, 0, this.mapW, this.mapH);
      ctx.restore();
    }

    // Optional Live Environment Grading (Brightness / Contrast / Saturation — CoK Environment Sculptor!)
    const eB = this.settings.envBrightness ?? 1.0;
    const eC = this.settings.envContrast ?? 1.0;
    const eS = this.settings.envSaturation ?? 1.0;
    const hasEnvFilter = Math.abs(eB - 1.0) > 0.01 || Math.abs(eC - 1.0) > 0.01 || Math.abs(eS - 1.0) > 0.01;
    if (hasEnvFilter) {
      ctx.filter = `brightness(${eB.toFixed(2)}) contrast(${eC.toFixed(2)}) saturate(${eS.toFixed(2)})`;
    }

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

    // Layer 3B: Interactive Plot Regions (Lake Plot fills & active/selected plot outlines)
    this.drawPlots(ctx);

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
    // (Skip overglaze on Dyson Ink Crosshatch, Crimson Blueprint & Parchment Ink so floors stay crisp)
    if (!(this.studioMode === "dungeon" && ["dyson_crosshatch", "crimson_blueprint", "parchment_ink"].includes(this.dungeonWallStyle))) {
      ctx.save();
      ctx.globalCompositeOperation = "multiply";
      ctx.globalAlpha = this.theme.id === "obsidian_folio" ? 0.08 : 0.22;
      ctx.drawImage(this.parchmentCanvas, 0, 0);
      ctx.restore();
    }

    // Layer 7C: Dynamic Time-of-Day Atmospheric Lighting + Glowing Lantern/Campfire/Fire-Smoke Emitters!
    this.drawDynamicLighting(ctx);

    // Layer 8: Calligraphic Arched Labels
    if (this.settings.showLabels) {
      this.drawLabels(ctx);
    }

    // Layer 9: Aged Paper Vignette + Ornate Cartographic Border + Compass + Scalebar + Dynamic Legend
    if (this.settings.sunlightTint) {
      ctx.save();
      ctx.globalCompositeOperation = "soft-light";
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = this.settings.sunlightTint;
      ctx.fillRect(0, 0, this.mapW, this.mapH);
      ctx.restore();
    }
    this.drawVignette(ctx);
    if (this.settings.weatherType && this.settings.weatherType !== "none") {
      this.drawWeatherFX(ctx);
    }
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

    // Print / Digital VTT Crop Box Overlay (editor only — export crops to this frame!)
    if (!this._isExporting && this.settings.cropPreset && this.settings.cropPreset !== "none") {
      this.drawCropOverlay(ctx);
    }

    // Live Tabletop Laser Pointer Trail (editor / spectator mode)
    if (!this._isExporting && (this.laserActive || this.laserTrail.length > 0)) {
      this.drawLaserPointer(ctx);
    }

    // U7: Visible Collision Guard Blocked-Placement Crimson Ring + X (450ms fade)
    if (!this._isExporting && this._blockedFlash) {
      const elapsed = performance.now() - this._blockedFlash.t;
      if (elapsed < 450) {
        const a = 1 - elapsed / 450;
        const rad = 20 + (1 - a) * 14;
        ctx.save();
        ctx.strokeStyle = `rgba(217, 91, 76, ${(a * 0.95).toFixed(2)})`;
        ctx.lineWidth = 3 / this.camera.zoom;
        ctx.beginPath();
        ctx.arc(this._blockedFlash.x, this._blockedFlash.y, rad, 0, Math.PI * 2);
        ctx.stroke();
        const xR = 9;
        ctx.beginPath();
        ctx.moveTo(this._blockedFlash.x - xR, this._blockedFlash.y - xR);
        ctx.lineTo(this._blockedFlash.x + xR, this._blockedFlash.y + xR);
        ctx.moveTo(this._blockedFlash.x + xR, this._blockedFlash.y - xR);
        ctx.lineTo(this._blockedFlash.x - xR, this._blockedFlash.y + xR);
        ctx.stroke();
        ctx.restore();
        requestAnimationFrame(() => this.render());
      } else {
        this._blockedFlash = null;
      }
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

    if (hasEnvFilter) ctx.filter = "none";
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
    const labelMode = this.settings.gridLabels || "none";
    const gridCol = this.settings.gridColor || this.theme.ink;
    const gridAlpha = Math.max(0.08, Math.min(1.0, this.settings.gridOpacity ?? 0.42));
    const cellSize = Math.max(28, Math.min(96, this.settings.gridSize || 48));
    const gridThick = Math.max(0.5, Math.min(3.5, this.settings.gridThickness ?? 1.15));
    const gridRotDeg = this.settings.gridRotation || 0;
    const showRulers = this.settings.gridAxisRulers !== false;

    const colAlpha = (c) => {
      let n = c;
      let s = "";
      do {
        s = String.fromCharCode(65 + (n % 26)) + s;
        n = Math.floor(n / 26) - 1;
      } while (n >= 0);
      return s;
    };
    const formatCoord = (col, row, seq) => {
      if (labelMode === "alpha_num") return `${colAlpha(col)}${row + 1}`;
      if (labelMode === "numeric_xy") return `${String(col + 1).padStart(2, "0")}${String(row + 1).padStart(2, "0")}`;
      if (labelMode === "xy_coords") return `${col + 1},${row + 1}`;
      if (labelMode === "sequential") return `${seq}`;
      return "";
    };

    ctx.save();
    const margin = 36;
    if (Math.abs(gridRotDeg) > 0.2) {
      ctx.beginPath();
      ctx.rect(margin, margin, this.mapW - margin * 2, this.mapH - margin * 2);
      ctx.clip();
      ctx.translate(this.mapW * 0.5, this.mapH * 0.5);
      ctx.rotate((gridRotDeg * Math.PI) / 180);
      ctx.translate(-this.mapW * 0.5, -this.mapH * 0.5);
    }
    ctx.strokeStyle = gridCol;
    ctx.fillStyle = gridCol;
    ctx.lineWidth = gridThick;

    if (mode === "square" || mode === "graticule") {
      const s = mode === "graticule" ? Math.max(120, cellSize * 3) : cellSize;
      ctx.globalAlpha = gridAlpha;
      const cols = Math.floor((this.mapW - margin * 2) / s);
      const rows = Math.floor((this.mapH - margin * 2) / s);
      for (let c = 0; c <= cols; c++) {
        const x = margin + c * s;
        ctx.beginPath(); ctx.moveTo(x, margin); ctx.lineTo(x, margin + rows * s); ctx.stroke();
      }
      for (let r = 0; r <= rows; r++) {
        const y = margin + r * s;
        ctx.beginPath(); ctx.moveTo(margin, y); ctx.lineTo(margin + cols * s, y); ctx.stroke();
      }

      if (labelMode !== "none") {
        ctx.font = `700 ${Math.max(8, Math.min(12, Math.round(s * 0.21)))}px ui-monospace, Consolas, monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.globalAlpha = Math.min(0.92, gridAlpha + 0.28);
        let seq = 1;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const txt = formatCoord(c, r, seq++);
            if (txt) {
              const tx = margin + c * s + s * 0.5;
              const ty = margin + r * s + 4;
              ctx.lineWidth = 2.4;
              ctx.strokeStyle = this.theme.labelHalo || "rgba(255,255,255,0.75)";
              ctx.strokeText(txt, tx, ty);
              ctx.fillText(txt, tx, ty);
            }
          }
        }
      }

      if (showRulers) {
        ctx.font = "700 10px ui-monospace, Consolas, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.globalAlpha = Math.min(0.95, gridAlpha + 0.35);
        for (let c = 0; c < cols; c++) {
          const rx = margin + c * s + s * 0.5;
          const lbl = labelMode === "xy_coords" || labelMode === "numeric_xy" ? String(c + 1) : colAlpha(c);
          ctx.lineWidth = 2.6; ctx.strokeStyle = this.theme.labelHalo; ctx.strokeText(lbl, rx, margin - 10);
          ctx.fillText(lbl, rx, margin - 10);
        }
        for (let r = 0; r < rows; r++) {
          const ry = margin + r * s + s * 0.5;
          ctx.lineWidth = 2.6; ctx.strokeStyle = this.theme.labelHalo; ctx.strokeText(String(r + 1), margin - 11, ry);
          ctx.fillText(String(r + 1), margin - 11, ry);
        }
      }
    } else if (mode === "hex") {
      const r = Math.round(cellSize * 0.82);
      const dx = r * 1.5;
      const dy = r * Math.sqrt(3);
      const startX = margin + r;
      const startY = margin + dy * 0.5;
      const maxCols = Math.ceil((this.mapW - margin * 2) / dx);
      const maxRows = Math.ceil((this.mapH - margin * 2) / dy);
      const fontSize = Math.max(8, Math.min(12, Math.round(r * 0.26)));

      let seq = 1;
      for (let col = 0; col < maxCols; col++) {
        for (let row = 0; row < maxRows; row++) {
          const cx = startX + col * dx;
          const cy = startY + row * dy + (col % 2 ? dy * 0.5 : 0);
          if (cx - r > this.mapW - margin || cy - r > this.mapH - margin) continue;

          ctx.globalAlpha = gridAlpha;
          ctx.strokeStyle = gridCol;
          ctx.lineWidth = gridThick;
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

          if (labelMode !== "none") {
            const txt = formatCoord(col, row, seq++);
            if (txt) {
              ctx.globalAlpha = Math.min(0.92, gridAlpha + 0.30);
              ctx.font = `700 ${fontSize}px ui-monospace, Consolas, monospace`;
              ctx.textAlign = "center";
              ctx.textBaseline = "top";
              const ty = cy - dy * 0.42;
              ctx.lineWidth = 2.6;
              ctx.strokeStyle = this.theme.labelHalo || "rgba(255,255,255,0.78)";
              ctx.strokeText(txt, cx, ty);
              ctx.fillStyle = gridCol;
              ctx.fillText(txt, cx, ty);
            }
          }
        }
      }

      if (showRulers) {
        ctx.font = "700 10px ui-monospace, Consolas, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.globalAlpha = Math.min(0.95, gridAlpha + 0.35);
        for (let col = 0; col < maxCols; col++) {
          const rx = startX + col * dx;
          if (rx > this.mapW - margin) break;
          const lbl = labelMode === "xy_coords" || labelMode === "numeric_xy" ? String(col + 1) : colAlpha(col);
          ctx.lineWidth = 2.6; ctx.strokeStyle = this.theme.labelHalo; ctx.strokeText(lbl, rx, margin - 10);
          ctx.fillStyle = gridCol; ctx.fillText(lbl, rx, margin - 10);
        }
        for (let row = 0; row < maxRows; row++) {
          const ry = startY + row * dy;
          if (ry > this.mapH - margin) break;
          ctx.lineWidth = 2.6; ctx.strokeStyle = this.theme.labelHalo; ctx.strokeText(String(row + 1), margin - 11, ry);
          ctx.fillStyle = gridCol; ctx.fillText(String(row + 1), margin - 11, ry);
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
        // U5: 2-pass Chaikin polyline smoothing so riverbanks never step in blocks at 2x!
        let rPts = sp.points;
        if (rPts.length >= 3) {
          for (let pass = 0; pass < 2; pass++) {
            const next = [rPts[0]];
            for (let i = 0; i < rPts.length - 1; i++) {
              const p0 = rPts[i], p1 = rPts[i + 1];
              next.push({ x: p0.x * 0.75 + p1.x * 0.25, y: p0.y * 0.75 + p1.y * 0.25 });
              next.push({ x: p0.x * 0.25 + p1.x * 0.75, y: p0.y * 0.25 + p1.y * 0.75 });
            }
            next.push(rPts[rPts.length - 1]);
            rPts = next;
          }
        }
        // Painterly 4-pass cartographic river (CC4 Tapered & Color-Graded River Network!):
        // floodplain depression -> delicate sepia bank -> Start->End width & color gradient -> sunlit shimmer!
        const n = rPts.length;
        const startW = Math.max(0.4, sp.startWidth ?? this.settings.riverStartWidth ?? 0.65);
        const maxW = Math.max(startW + 0.5, sp.width ?? this.settings.riverEndWidth ?? 4.8);
        const [smR, smG, smB] = theme.seaMid;
        const [ssR, ssG, ssB] = theme.seaShallow;
        const hexToRgb = (hex, fallback) => {
          if (!hex || typeof hex !== "string" || !/^#[0-9a-f]{6}$/i.test(hex)) return fallback;
          return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
        };
        const cStart = hexToRgb(sp.startColor || this.settings.riverStartColor, [
          Math.min(255, Math.round(ssR * 0.72 + 52)),
          Math.min(255, Math.round(ssG * 0.72 + 58)),
          Math.min(255, Math.round(ssB * 0.75 + 54)),
        ]);
        const cEnd = hexToRgb(sp.endColor || this.settings.riverEndColor, [
          Math.round(smR * 0.72 + ssR * 0.28),
          Math.round(smG * 0.72 + ssG * 0.28),
          Math.round(smB * 0.72 + ssB * 0.28),
        ]);
        const colorAt = (t) => {
          const r = Math.round(cStart[0] + (cEnd[0] - cStart[0]) * t);
          const g = Math.round(cStart[1] + (cEnd[1] - cStart[1]) * t);
          const b = Math.round(cStart[2] + (cEnd[2] - cStart[2]) * t);
          return `rgb(${r},${g},${b})`;
        };

        const widthAt = (t) => {
          const base = startW + Math.pow(t, 1.35) * (maxW - startW);
          const estuary = t > 0.86 ? ((t - 0.86) / 0.14) * maxW * 0.36 : 0;
          return base + estuary;
        };

        // v3.13.0: Hand-Painted 6-Pass Watercolor & Engraved River Ribbon (ZERO vertex sausage-beads!)
        // Build continuous left & right bank polylines with organic width undulation
        const leftBank = [];
        const rightBank = [];
        const leftShadow = [];
        const rightShadow = [];
        const leftDeep = [];
        const rightDeep = [];
        const riverSeed = (sp.id || "rv").split("").reduce((a, ch) => a + ch.charCodeAt(0), 0);

        for (let i = 0; i < n; i++) {
          const p = rPts[i];
          const prev = rPts[Math.max(0, i - 1)];
          const next = rPts[Math.min(n - 1, i + 1)];
          const dx = next.x - prev.x;
          const dy = next.y - prev.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const t = i / Math.max(1, n - 1);
          const wobble = 1 + 0.14 * Math.sin(i * 0.65 + riverSeed) + 0.08 * Math.cos(i * 1.35 - riverSeed);
          const hw = Math.max(0.75, widthAt(t) * 0.52 * wobble);
          leftBank.push({ x: p.x + nx * hw, y: p.y + ny * hw });
          rightBank.push({ x: p.x - nx * hw, y: p.y - ny * hw });
          leftShadow.push({ x: p.x + nx * (hw + 4.5), y: p.y + ny * (hw + 4.5) });
          rightShadow.push({ x: p.x - nx * (hw + 4.5), y: p.y - ny * (hw + 4.5) });
          leftDeep.push({ x: p.x + nx * (hw * 0.48), y: p.y + ny * (hw * 0.48) });
          rightDeep.push({ x: p.x - nx * (hw * 0.48), y: p.y - ny * (hw * 0.48) });
        }

        const traceRibbon = (lArr, rArr) => {
          ctx.beginPath();
          ctx.moveTo(lArr[0].x, lArr[0].y);
          for (let i = 1; i < lArr.length; i++) ctx.lineTo(lArr[i].x, lArr[i].y);
          for (let i = rArr.length - 1; i >= 0; i--) ctx.lineTo(rArr[i].x, rArr[i].y);
          ctx.closePath();
        };

        // Pass 1: Lush riparian floodplain & wet shore wash (grounds river into parchment!)
        ctx.fillStyle = theme.id === "obsidian_folio" ? "rgba(0,0,0,0.34)" : "rgba(74,92,62,0.16)";
        traceRibbon(leftShadow, rightShadow);
        ctx.fill();

        // v3.14.0: High-Res Nano-Banana Painted Watercolor River Strip!
        const riverTex = this.pathTextures?.river_water;
        if (riverTex && this.drawTexturedRibbon(ctx, rPts, riverTex, (t) => Math.max(8, widthAt(t) * 2.15), { shadow: false, alpha: 0.96 })) {
          // Drawn with high-res Nano-Banana painted watercolor river texture!
        } else {
        // Fallback: Carved undercut riverbank drop-shadow + Main watercolor riverbody
        const pStart = rPts[0], pEnd = rPts[n - 1];
        const riverGrad = ctx.createLinearGradient(pStart.x, pStart.y, pEnd.x, pEnd.y);
        riverGrad.addColorStop(0, colorAt(0));
        riverGrad.addColorStop(0.55, colorAt(0.55));
        riverGrad.addColorStop(1, colorAt(1));
        ctx.save();
        ctx.shadowColor = theme.id === "obsidian_folio" ? "rgba(0,0,0,0.65)" : "rgba(32,26,18,0.36)";
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 1.4;
        ctx.shadowOffsetY = 1.8;
        ctx.fillStyle = riverGrad;
        traceRibbon(leftBank, rightBank);
        ctx.fill();
        ctx.restore();

        // Pass 3: Deeper central thalweg channel (adds real watercolor depth!)
        ctx.fillStyle = theme.id === "obsidian_folio" ? "rgba(18,36,54,0.45)" : "rgba(26,64,84,0.26)";
        traceRibbon(leftDeep, rightDeep);
        ctx.fill();

        // Pass 4: Sunlit flowing current ripples & white-water riffle filaments!
        ctx.save();
        traceRibbon(leftBank, rightBank);
        ctx.clip();
        ctx.strokeStyle = theme.id === "obsidian_folio" ? "rgba(198,228,244,0.28)" : "rgba(244,252,255,0.48)";
        ctx.lineCap = "round";
        for (let i = 2; i < n - 3; i += 4) {
          const t = i / Math.max(1, n - 1);
          const wLocal = widthAt(t);
          if (wLocal < 2.2) continue;
          const p0 = rPts[i], p1 = rPts[Math.min(n - 1, i + 2)];
          const sideOff = Math.sin(i * 1.7 + riverSeed) * wLocal * 0.20;
          const dx = p1.x - p0.x, dy = p1.y - p0.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len, ny = dx / len;
          ctx.lineWidth = Math.max(0.7, wLocal * 0.14);
          ctx.beginPath();
          ctx.moveTo(p0.x + nx * sideOff, p0.y + ny * sideOff);
          ctx.lineTo(p1.x + nx * sideOff, p1.y + ny * sideOff);
          ctx.stroke();
        }
        ctx.restore();

        // Pass 5: Hand-inked fine sepia bank contours along both edges
        ctx.strokeStyle = theme.id === "obsidian_folio" ? "rgba(214,181,110,0.42)" : "rgba(44,32,20,0.56)";
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(leftBank[0].x, leftBank[0].y);
        for (let i = 1; i < leftBank.length; i++) ctx.lineTo(leftBank[i].x, leftBank[i].y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(rightBank[0].x, rightBank[0].y);
        for (let i = 1; i < rightBank.length; i++) ctx.lineTo(rightBank[i].x, rightBank[i].y);
        ctx.stroke();

        // Pass 6: Tiny scattered riverbank stones & shore reed dots along wider stretches
        ctx.fillStyle = theme.id === "obsidian_folio" ? "rgba(180,164,132,0.45)" : "rgba(74,62,44,0.44)";
        for (let i = 3; i < n - 3; i += 5) {
          const t = i / Math.max(1, n - 1);
          if (widthAt(t) < 3.4) continue;
          const bPt = (i % 2 === 0 ? leftBank : rightBank)[i];
          const stR = 1.1 + ((i * 7 + riverSeed) % 3) * 0.45;
          ctx.beginPath();
          ctx.arc(bPt.x, bPt.y, stR, 0, Math.PI * 2);
          ctx.fill();
        }
        }
      } else if (sp.type === "harbor_mole") {
        // Painterly Fortified Stone Harbor Breakwater Mole:
        // 1) Breaking sea-foam surf halo -> 2) Underwater shadow & rip-rap stone foundation ->
        // 3) Hand-inked ashlar limestone causeway with perpendicular masonry joints ->
        // 4) Landward quay bastion + Seaward crenellated Lighthouse / Beacon Bastion Tower!
        const pts = sp.points;
        const w = sp.width || 17;
        const traceMole = () => {
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length - 1; i++) {
            const mx = (pts[i].x + pts[i + 1].x) * 0.5;
            const my = (pts[i].y + pts[i + 1].y) * 0.5;
            ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
          }
          ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
        };

        // Pass 1: Breaking sea-foam & shallow surf halo around the breakwater in the harbor
        ctx.strokeStyle = "rgba(235, 246, 250, 0.24)";
        ctx.lineWidth = w + 16;
        traceMole();
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.42)";
        ctx.lineWidth = w + 7;
        ctx.setLineDash([10, 7]);
        traceMole();
        ctx.stroke();
        ctx.setLineDash([]);

        // Pass 2: Cast water shadow & dark-sepia stone rip-rap foundation
        ctx.shadowColor = "rgba(12, 18, 28, 0.55)";
        ctx.shadowBlur = 10;
        ctx.shadowOffsetX = 4;
        ctx.shadowOffsetY = 6;
        ctx.strokeStyle = "#3E352B";
        ctx.lineWidth = w + 2;
        traceMole();
        ctx.stroke();
        ctx.shadowColor = "transparent";

        // Pass 3: Warm ashlar limestone stone deck
        ctx.strokeStyle = "#C2B49A";
        ctx.lineWidth = Math.max(8, w - 3.5);
        traceMole();
        ctx.stroke();

        // Pass 4: Sunlit inner stone walkway highlight
        ctx.strokeStyle = "#DDD1B8";
        ctx.lineWidth = Math.max(4, w * 0.46);
        traceMole();
        ctx.stroke();

        // Pass 5: Crisp perpendicular ashlar masonry block joints & sea-wall crenels along the curve
        ctx.strokeStyle = "rgba(44, 34, 24, 0.62)";
        ctx.lineWidth = 1.25;
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const segLen = Math.hypot(b.x - a.x, b.y - a.y);
          const steps = Math.max(2, Math.floor(segLen / 14));
          const nx = -(b.y - a.y) / (segLen || 1);
          const ny = (b.x - a.x) / (segLen || 1);
          for (let s = 1; s < steps; s++) {
            const t = s / steps;
            const px = a.x + (b.x - a.x) * t;
            const py = a.y + (b.y - a.y) * t;
            const hw = w * 0.46;
            ctx.beginPath();
            ctx.moveTo(px - nx * hw, py - ny * hw);
            ctx.lineTo(px + nx * hw, py + ny * hw);
            ctx.stroke();
          }
        }

        // Pass 6: Landward Stone Anchor Bastion (pts[0])
        const pStart = pts[0];
        ctx.fillStyle = "#5B5043";
        ctx.strokeStyle = "#261B12";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(pStart.x, pStart.y, w * 0.82, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#C9BC9F";
        ctx.beginPath(); ctx.arc(pStart.x - 1, pStart.y - 1, w * 0.48, 0, Math.PI * 2); ctx.fill();

        // Pass 7: Seaward Harbor-Mouth Lighthouse / Beacon Bastion Tower (pts[last])!
        const pTip = pts[pts.length - 1];
        // Outer stone quay platform with surf ring
        ctx.strokeStyle = "rgba(255, 255, 255, 0.48)";
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(pTip.x, pTip.y, w * 1.48, 0, Math.PI * 2); ctx.stroke();

        ctx.shadowColor = "rgba(10, 16, 26, 0.60)";
        ctx.shadowBlur = 10;
        ctx.shadowOffsetX = 4;
        ctx.shadowOffsetY = 6;
        ctx.fillStyle = "#5A4F42";
        ctx.strokeStyle = "#241910";
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(pTip.x, pTip.y, w * 1.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.shadowColor = "transparent";

        // Crenellated stone turret ring (8 battlements)
        ctx.fillStyle = "#C7B89E";
        ctx.beginPath(); ctx.arc(pTip.x, pTip.y, w * 0.86, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        for (let c = 0; c < 8; c++) {
          const ca = (c / 8) * Math.PI * 2;
          ctx.fillStyle = "#4A4035";
          ctx.beginPath();
          ctx.arc(pTip.x + Math.cos(ca) * w * 0.88, pTip.y + Math.sin(ca) * w * 0.88, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
        // Brass Lighthouse Lantern Dome + Warm Glowing Beacon Flame!
        ctx.fillStyle = "#B88C46";
        ctx.strokeStyle = "#2A1C10";
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(pTip.x, pTip.y, w * 0.44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        const bGlow = ctx.createRadialGradient(pTip.x, pTip.y, 1, pTip.x, pTip.y, w * 2.1);
        bGlow.addColorStop(0, "rgba(255, 232, 148, 0.92)");
        bGlow.addColorStop(0.32, "rgba(255, 168, 56, 0.42)");
        bGlow.addColorStop(1, "rgba(255, 120, 20, 0)");
        ctx.fillStyle = bGlow;
        ctx.beginPath(); ctx.arc(pTip.x, pTip.y, w * 2.1, 0, Math.PI * 2); ctx.fill();
      } else if (sp.type === "wall_stone" || sp.type === "wall_palisade" || sp.type === "fence_hedge" || sp.type === "avenue_buildings") {
        const pts = sp.points;
        const isClosed = Boolean(sp.closed && pts.length >= 3);
        const traceWall = () => {
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
          if (isClosed) ctx.closePath();
        };

        if (sp.type === "wall_stone") {
          const w = sp.width || 11;
          const wallTex = this.pathTextures?.wall_stone;
          if (!wallTex || !this.drawTexturedRibbon(ctx, pts, wallTex, Math.max(18, w * 1.9), { closed: isClosed, shadow: true })) {
            ctx.shadowColor = "rgba(18, 12, 6, 0.45)";
            ctx.shadowBlur = 9;
            ctx.shadowOffsetX = 4;
            ctx.shadowOffsetY = 6;
            ctx.strokeStyle = "#4A4137";
            ctx.lineWidth = w;
            traceWall();
            ctx.stroke();
            ctx.shadowColor = "transparent";
            ctx.strokeStyle = "#A39682";
            ctx.lineWidth = Math.max(4, w * 0.54);
            traceWall();
            ctx.stroke();
          }

          // v3.14.1: Distance-based Bastion Tower placement (NEVER per freehand drag vertex!)
          const sampleTowers = (spacing = 135) => {
            const out = [pts[0]];
            let accum = 0;
            const segCount = isClosed ? pts.length : pts.length - 1;
            for (let i = 0; i < segCount; i++) {
              const a = pts[i], b = pts[(i + 1) % pts.length];
              const d = Math.hypot(b.x - a.x, b.y - a.y);
              if (d < 0.5) continue;
              let pos = spacing - accum;
              while (pos <= d) {
                const t = pos / d;
                const cand = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
                if (out.every((o) => Math.hypot(o.x - cand.x, o.y - cand.y) > spacing * 0.65)) out.push(cand);
                pos += spacing;
              }
              accum = (accum + d) % spacing;
            }
            if (!isClosed) {
              const endPt = pts[pts.length - 1];
              if (out.every((o) => Math.hypot(o.x - endPt.x, o.y - endPt.y) > 48)) out.push(endPt);
            }
            return out;
          };
          const towerPts = sampleTowers(135);
          for (const tp of towerPts) {
            const tr = Math.max(9, w * 0.92);
            ctx.save();
            ctx.shadowColor = "rgba(18, 12, 6, 0.50)";
            ctx.shadowBlur = 6;
            ctx.shadowOffsetX = 2.5;
            ctx.shadowOffsetY = 3.5;
            ctx.fillStyle = "#5F5548";
            ctx.strokeStyle = "#261B12";
            ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(tp.x, tp.y, tr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.shadowColor = "transparent";
            // Crenellated stone merlons + roof cap
            ctx.fillStyle = "#C2B49A";
            ctx.beginPath(); ctx.arc(tp.x - 1, tp.y - 1, tr * 0.68, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#463D33";
            for (let m = 0; m < 8; m++) {
              const ma = (m / 8) * Math.PI * 2;
              ctx.beginPath(); ctx.arc(tp.x + Math.cos(ma) * tr * 0.78, tp.y + Math.sin(ma) * tr * 0.78, 1.8, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
          }
        } else if (sp.type === "wall_palisade") {
          const w = sp.width || 8;
          const palTex = this.pathTextures?.wall_palisade;
          if (!palTex || !this.drawTexturedRibbon(ctx, pts, palTex, Math.max(16, w * 2.0), { closed: isClosed, shadow: true })) {
            ctx.shadowColor = "rgba(18, 12, 6, 0.35)";
            ctx.shadowBlur = 5;
            ctx.shadowOffsetX = 3;
            ctx.shadowOffsetY = 4;
            ctx.strokeStyle = "#4B331E";
            ctx.lineWidth = w;
            traceWall();
            ctx.stroke();
            ctx.shadowColor = "transparent";
          }
          // Distance-based timber watchtowers (every 150px, NEVER per freehand mouse vertex!)
          const palTowers = [pts[0]];
          let pAcc = 0;
          const pSegs = isClosed ? pts.length : pts.length - 1;
          for (let i = 0; i < pSegs; i++) {
            const a = pts[i], b = pts[(i + 1) % pts.length];
            const d = Math.hypot(b.x - a.x, b.y - a.y);
            if (d < 0.5) continue;
            let pos = 150 - pAcc;
            while (pos <= d) {
              const t = pos / d;
              const cand = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
              if (palTowers.every((o) => Math.hypot(o.x - cand.x, o.y - cand.y) > 95)) palTowers.push(cand);
              pos += 150;
            }
            pAcc = (pAcc + d) % 150;
          }
          if (!isClosed) {
            const endPt = pts[pts.length - 1];
            if (palTowers.every((o) => Math.hypot(o.x - endPt.x, o.y - endPt.y) > 52)) palTowers.push(endPt);
          }
          for (const tp of palTowers) {
            ctx.fillStyle = "#7D5634";
            ctx.strokeStyle = "#26180C";
            ctx.lineWidth = 1.6;
            ctx.fillRect(tp.x - 8, tp.y - 8, 16, 16);
            ctx.strokeRect(tp.x - 8, tp.y - 8, 16, 16);
          }
        } else if (sp.type === "fence_hedge") {
          const w = sp.width || 6;
          const hedgeTex = this.pathTextures?.wall_hedge;
          if (!hedgeTex || !this.drawTexturedRibbon(ctx, pts, hedgeTex, Math.max(16, w * 2.4), { closed: isClosed, shadow: true })) {
            ctx.strokeStyle = "#3E5432";
            ctx.lineWidth = w + 2;
            traceWall();
            ctx.stroke();
            ctx.strokeStyle = "#6D8C54";
            ctx.lineWidth = w;
            traceWall();
            ctx.stroke();
          }
        } else if (sp.type === "avenue_buildings") {
          const w = sp.width || 11;
          const cobTex = this.pathTextures?.road_cobble;
          if (!cobTex || !this.drawTexturedRibbon(ctx, pts, cobTex, Math.max(18, w * 1.85), { closed: isClosed, shadow: false })) {
            ctx.strokeStyle = "#7D6D52";
            ctx.lineWidth = w + 3;
            traceWall();
            ctx.stroke();
            ctx.strokeStyle = theme.id === "obsidian_folio" ? "#685E4E" : "#D4C3A0";
            ctx.lineWidth = w;
            traceWall();
            ctx.stroke();
          }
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
          // v3.13.0: Hand-Painted 6-Pass Wagon-Rut Country Road & City Cobblestone Avenue!
          // Smooth with 2-pass Chaikin so roads curve organically
          let rdPts = sp.points;
          if (rdPts.length >= 3) {
            for (let pass = 0; pass < 2; pass++) {
              const next = [rdPts[0]];
              for (let i = 0; i < rdPts.length - 1; i++) {
                const p0 = rdPts[i], p1 = rdPts[i + 1];
                next.push({ x: p0.x * 0.75 + p1.x * 0.25, y: p0.y * 0.75 + p1.y * 0.25 });
                next.push({ x: p0.x * 0.25 + p1.x * 0.75, y: p0.y * 0.25 + p1.y * 0.75 });
              }
              next.push(rdPts[rdPts.length - 1]);
              rdPts = next;
            }
          }
          const rw = Math.max(4.4, sp.width || 6.8);
          const isCityCobble = this.studioMode === "city" && rw >= 6.5;
          const roadTex = isCityCobble ? this.pathTextures?.road_cobble : this.pathTextures?.road_dirt;
          if (roadTex && this.drawTexturedRibbon(ctx, rdPts, roadTex, Math.max(12, rw * 2.25), { shadow: false, alpha: 0.96 })) {
            // Rendered with high-res Nano-Banana painted cobblestone or dirt wagon-rut road texture!
          } else {
          const rdSeed = (sp.id || "rd").split("").reduce((a, ch) => a + ch.charCodeAt(0), 0);
          const traceRd = (ptsArr) => {
            ctx.beginPath();
            ctx.moveTo(ptsArr[0].x, ptsArr[0].y);
            for (let i = 1; i < ptsArr.length; i++) ctx.lineTo(ptsArr[i].x, ptsArr[i].y);
          };

          // Build offset parallel polylines for dual wagon-wheel ruts & broken ink verges
          const leftVerge = [], rightVerge = [], leftRut = [], rightRut = [];
          for (let i = 0; i < rdPts.length; i++) {
            const p = rdPts[i];
            const prev = rdPts[Math.max(0, i - 1)];
            const next = rdPts[Math.min(rdPts.length - 1, i + 1)];
            const dx = next.x - prev.x, dy = next.y - prev.y;
            const len = Math.hypot(dx, dy) || 1;
            const nx = -dy / len, ny = dx / len;
            const edgeWob = 1 + 0.10 * Math.sin(i * 0.9 + rdSeed);
            leftVerge.push({ x: p.x + nx * (rw * 0.54 * edgeWob), y: p.y + ny * (rw * 0.54 * edgeWob) });
            rightVerge.push({ x: p.x - nx * (rw * 0.54 * edgeWob), y: p.y - ny * (rw * 0.54 * edgeWob) });
            leftRut.push({ x: p.x + nx * (rw * 0.24), y: p.y + ny * (rw * 0.24) });
            rightRut.push({ x: p.x - nx * (rw * 0.24), y: p.y - ny * (rw * 0.24) });
          }

          ctx.setLineDash([]);
          // Pass 1: Soft earthen verge / grass-shoulder blend into parchment
          ctx.strokeStyle = theme.id === "obsidian_folio" ? "rgba(0,0,0,0.40)" : "rgba(86,68,42,0.18)";
          ctx.lineWidth = rw + 7.5;
          traceRd(rdPts);
          ctx.stroke();

          // Pass 2: Packed warm earth or stone-grey cobblestone roadbed
          ctx.strokeStyle = theme.id === "obsidian_folio"
            ? (isCityCobble ? "#58534C" : "#5A4C3C")
            : (isCityCobble ? "#C8BEA8" : "#D4BF96");
          ctx.lineWidth = rw;
          traceRd(rdPts);
          ctx.stroke();

          // Pass 3: Cobblestone Pavers (City) OR Textured Gravel & Earth Stippling (Country/World)
          if (isCityCobble) {
            ctx.strokeStyle = theme.id === "obsidian_folio" ? "rgba(24,20,16,0.48)" : "rgba(72,62,48,0.34)";
            ctx.lineWidth = 0.85;
            for (let i = 1; i < rdPts.length - 1; i++) {
              const p = rdPts[i], prev = rdPts[i - 1], next = rdPts[i + 1];
              const segLen = Math.hypot(next.x - prev.x, next.y - prev.y);
              if (segLen < 1) continue;
              const nx = -(next.y - prev.y) / segLen, ny = (next.x - prev.x) / segLen;
              ctx.beginPath();
              ctx.moveTo(p.x - nx * rw * 0.44, p.y - ny * rw * 0.44);
              ctx.lineTo(p.x + nx * rw * 0.44, p.y + ny * rw * 0.44);
              ctx.stroke();
            }
          } else {
            // Subtle gravel pebbles & earth texture stipples along the packed-earth road
            ctx.fillStyle = theme.id === "obsidian_folio" ? "rgba(220,196,154,0.22)" : "rgba(92,70,44,0.26)";
            for (let i = 1; i < rdPts.length - 1; i += 2) {
              const p = rdPts[i];
              const ox = Math.sin(i * 2.3 + rdSeed) * rw * 0.34;
              const oy = Math.cos(i * 1.9 - rdSeed) * rw * 0.34;
              ctx.beginPath();
              ctx.arc(p.x + ox, p.y + oy, 0.95, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // Pass 4: Dual parallel wagon-wheel ruts (Canvas of Kings realism!)
          if (rw >= 4.2) {
            ctx.strokeStyle = theme.id === "obsidian_folio" ? "rgba(22,18,14,0.42)" : "rgba(104,78,46,0.34)";
            ctx.lineWidth = Math.max(0.85, rw * 0.13);
            traceRd(leftRut);
            ctx.stroke();
            traceRd(rightRut);
            ctx.stroke();
          }

          // Pass 5: Sunlit center grass/earth crown highlight
          ctx.strokeStyle = theme.id === "obsidian_folio" ? "rgba(228,204,160,0.16)" : "rgba(250,242,222,0.42)";
          ctx.lineWidth = Math.max(1.0, rw * 0.24);
          traceRd(rdPts);
          ctx.stroke();

          // Pass 6: Hand-inked slightly broken verge borders (organic dip-pen finish!)
          ctx.strokeStyle = theme.id === "obsidian_folio" ? "rgba(214,181,110,0.36)" : "rgba(62,46,28,0.46)";
          ctx.lineWidth = 1.05;
          ctx.setLineDash([14, 3, 8, 2]);
          traceRd(leftVerge);
          ctx.stroke();
          ctx.setLineDash([10, 2, 16, 3]);
          traceRd(rightVerge);
          ctx.stroke();
          ctx.setLineDash([]);
          }
        } else if (sp.type === "border") {
          ctx.strokeStyle = theme.borderColor;
          ctx.lineWidth = sp.width || 3.2;
          ctx.setLineDash([14, 6, 3, 6]);
          ctx.globalAlpha = 0.78;
          ctx.stroke();
        } else {
          ctx.strokeStyle = theme.inkMuted;
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 7]);
          ctx.stroke();
        }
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
    const shLen = this.settings.shadowLength ?? 9;
    const shOp = this.settings.shadowOpacity ?? 0.36;
    const shRad = ((this.settings.shadowAngle ?? 135) * Math.PI) / 180;
    const shOx = Math.cos(shRad) * shLen;
    const shOy = Math.sin(shRad) * shLen;
    // Theme-harmonized or Custom-Tinted directional sun-cast shadow (CoK Cobalt Parchment / Frost / Dusk!)
    let tintedShadow;
    if (this.settings.shadowTint && /^#[0-9a-f]{6}$/i.test(this.settings.shadowTint)) {
      const sr = parseInt(this.settings.shadowTint.slice(1, 3), 16);
      const sg = parseInt(this.settings.shadowTint.slice(3, 5), 16);
      const sb = parseInt(this.settings.shadowTint.slice(5, 7), 16);
      tintedShadow = `rgba(${sr}, ${sg}, ${sb}, ${shOp.toFixed(2)})`;
    } else {
      const baseShadow = theme.shadowColor || "rgba(32, 42, 64, 0.38)";
      tintedShadow = baseShadow.replace(/[\d.]+\)\s*$/, `${shOp.toFixed(2)})`);
    }

    // Y-coordinate back-to-front depth sorting (respecting Object Group visibility & DM/Player View!)
    const isPlayer = this.viewMode === "player";
    const sorted = [...this.stamps].sort((a, b) => a.y - b.y);
    for (const st of sorted) {
      if (!this.isStampVisible(st)) continue;
      const def = STAMP_BY_ID[st.stampId];
      if (!def) continue;
      const isDmOnly = Boolean(st.dmOnly || def.dmOnly);
      if (isPlayer && isDmOnly) continue;
      const sprite = getStampSprite(st.stampId, theme);
      if (!sprite) continue;

      const gs = this.globalObjectScale || 1.0;
      const dw = def.baseWidth * st.scale * gs;
      const dh = def.baseHeight * st.scale * gs;

      ctx.save();
      ctx.globalAlpha = st.opacity ?? 1;
      ctx.translate(st.x, st.y);
      if (shLen > 0.5 && shOp > 0.02) {
        ctx.shadowColor = tintedShadow;
        ctx.shadowOffsetX = shOx * this.camera.zoom;
        ctx.shadowOffsetY = shOy * this.camera.zoom;
        ctx.shadowBlur = Math.max(2, shLen * 0.45) * this.camera.zoom;
      }
      if (st.rotation) ctx.rotate((st.rotation * Math.PI) / 180);
      if (st.flipX) ctx.scale(-1, 1);
      // U5: Per-Palette Stamp Color Grading + Varicolor Roof / Faction Tint & Ruined Weathering
      const filters = [];
      if (theme.stampFilter) filters.push(theme.stampFilter);
      if (st.tintHue && Math.abs(st.tintHue) > 1) filters.push(`hue-rotate(${st.tintHue}deg)`);
      if (st.weathering && st.weathering > 0.02) {
        filters.push(`sepia(${(st.weathering * 0.72).toFixed(2)}) saturate(${(1 - st.weathering * 0.52).toFixed(2)}) contrast(${(1 + st.weathering * 0.14).toFixed(2)})`);
      }
      if (filters.length) ctx.filter = filters.join(" ");
      ctx.drawImage(sprite, -dw * 0.5, -dh * 0.72, dw, dh);
      if (filters.length) ctx.filter = "none";
      ctx.shadowColor = "transparent";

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
    if (!["dark_vtt", "dyson_crosshatch", "solid_poche", "crimson_blueprint", "ashlar_stone", "parchment_ink"].includes(style)) return;
    this.dungeonWallStyle = style;
    if (this.studioMode === "dungeon") {
      this.settings.showGrid = (style === "dyson_crosshatch" || style === "crimson_blueprint" || style === "parchment_ink") ? "none" : "square";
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
      // Golden selection highlight ring when selected!
      if (this.selectedEntity && this.selectedEntity.kind === "dungeon_feature" && this.selectedEntity.id === f.id) {
        ctx.strokeStyle = "#F5C451";
        ctx.lineWidth = 2.2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(0, 0, 17, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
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
      ctx.lineJoin = "round";
      ctx.miterLimit = 2;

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
          const glyphs = [...lineText];
          const charWidths = glyphs.map((ch) => ctx.measureText(ch).width + (isOcean ? 4 : 2));
          const totalW = charWidths.reduce((a, b) => a + b, 0);
          const totalAngle = totalW / radius;
          let curAngle = -totalAngle * 0.5;

          for (let i = 0; i < glyphs.length; i++) {
            const cw = charWidths[i];
            const a = curAngle + (cw * 0.5) / radius;
            ctx.save();
            ctx.translate(0, baseRadius);
            ctx.rotate(a);
            ctx.translate(0, -radius);
            ctx.lineWidth = Math.max(4, lb.size * 0.34);
            ctx.strokeStyle = halo;
            ctx.strokeText(glyphs[i], 0, 0);
            ctx.fillStyle = fill;
            ctx.fillText(glyphs[i], 0, 0);
            ctx.restore();
            curAngle += cw / radius;
          }
        });
      } else {
        ctx.lineWidth = Math.max(4, lb.size * 0.34);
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
    // Signature Style: Antique Circular Folio with N/S/E/W Medallions & 4-Corner Lore Marginalia!
    if (t.id === "antique_circular") {
      const cx0 = w * 0.5;
      const cy0 = h * 0.5;
      const rad = Math.min(w, h) * 0.445;
      // Mask everything outside the circular world globe with warm aged parchment
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.arc(cx0, cy0, rad, 0, Math.PI * 2, true);
      ctx.fillStyle = "#E8D7B4";
      ctx.fill("evenodd");
      // Subtle parchment grain tint over the corner margins
      ctx.globalAlpha = 0.22;
      ctx.clip("evenodd");
      ctx.drawImage(this.parchmentCanvas, 0, 0);
      ctx.restore();

      // Double antique circular brass & ink bezel
      ctx.strokeStyle = "#231810";
      ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.arc(cx0, cy0, rad + 12, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#B88C46";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(cx0, cy0, rad + 6, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#231810";
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(cx0, cy0, rad, 0, Math.PI * 2); ctx.stroke();

      // Four Illuminated Cardinal Medallions (N / E / S / W)
      const cardinals = [
        { lbl: "N", x: cx0, y: cy0 - rad - 10 },
        { lbl: "S", x: cx0, y: cy0 + rad + 10 },
        { lbl: "W", x: cx0 - rad - 10, y: cy0 },
        { lbl: "E", x: cx0 + rad + 10, y: cy0 },
      ];
      for (const cd of cardinals) {
        ctx.fillStyle = "#EFE2C4";
        ctx.strokeStyle = "#231810";
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(cd.x, cd.y, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#9E2B20";
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(cd.x, cd.y, 21, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "#231810";
        ctx.font = "700 22px 'Cinzel Decorative', 'Cinzel', Georgia, serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(cd.lbl, cd.x, cd.y + 1);
      }

      // Four Corner Lore Marginalia Calligraphy Columns (auto-chronicled from realm title & subtitle!)
      const titleStr = (this.mapTitle || "THE KNOWN WORLD").toUpperCase();
      const subStr = this.mapSubtitle || "Chronicles of the Sovereign Realm";
      const loreBlocks = [
        `OF ${titleStr}\nIn the first age of ink and astrolabe, the royal cartographers charted the outer seas and mountain spines of ${titleStr}.`,
        `CHRONICLE & CHARTER\n${subStr}. Every league measured by compass bearing, tidal reckoning, and star-sight across the known horizon.`,
        `MARINERS' MARGINALIA\nBeware the deep abyssal trenches beyond the outer reef; ancient sea-beasts and storm-squalls guard the western approaches.`,
        `SEAL OF THE ATLAS\nDrawn by order of the High Guild of Cartographers. May travelers find safe harbor, clear roads, and true bearings within.`,
      ];
      const boxCoords = [
        { x: 46, y: 54, align: "left" },
        { x: w - 46, y: 54, align: "right" },
        { x: 46, y: h - 220, align: "left" },
        { x: w - 46, y: h - 220, align: "right" },
      ];
      ctx.font = "italic 13px 'IM Fell English', Georgia, serif";
      ctx.textBaseline = "top";
      loreBlocks.forEach((txt, idx) => {
        const bc = boxCoords[idx];
        ctx.textAlign = bc.align;
        const [head, body] = txt.split("\n");
        ctx.fillStyle = "#9E2B20";
        ctx.font = "700 13px 'Cinzel', Georgia, serif";
        ctx.fillText(head, bc.x, bc.y);
        ctx.fillStyle = "#2C1E14";
        ctx.font = "italic 12.5px 'IM Fell English', Georgia, serif";
        const words = body.split(" ");
        let line = "";
        let ly = bc.y + 20;
        const maxW = 248;
        for (const wd of words) {
          const test = line ? `${line} ${wd}` : wd;
          if (ctx.measureText(test).width > maxW && line) {
            ctx.fillText(line, bc.x, ly);
            line = wd;
            ly += 17;
          } else {
            line = test;
          }
        }
        if (line) ctx.fillText(line, bc.x, ly);
      });
    }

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
      ctx.fillStyle = `rgba(${t.parchmentBase.join(",")},0.96)`;
      ctx.strokeStyle = t.ink;
      ctx.lineWidth = 2;
      ctx.fillRect(cx - cw * 0.5, cy - ch * 0.5, cw, ch);
      ctx.strokeRect(cx - cw * 0.5, cy - ch * 0.5, cw, ch);
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - cw * 0.5 + 5, cy - ch * 0.5 + 5, cw - 10, ch - 10);

      ctx.fillStyle = t.ink;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.miterLimit = 2;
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
    ctx.fillStyle = `rgba(${t.parchmentBase.join(",")},0.94)`;
    ctx.strokeStyle = t.ink;
    ctx.lineWidth = 1.2;
    ctx.fillRect(x - 14, y - 22, 232, 44);
    ctx.strokeRect(x - 14, y - 22, 232, 44);

    const tactical = ["dungeon", "camp", "interior"].includes(this.studioMode);
    const size = Math.max(28, Math.min(96, this.settings.gridSize || 48));
    const squares = Math.max(2, 2 * Math.floor(100 / size));
    const segW = tactical ? size * squares / 4 : 45;
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 === 0 ? t.ink : "#F5ECD7";
      ctx.fillRect(x + i * segW, y, segW, 7);
      ctx.strokeRect(x + i * segW, y, segW, 7);
    }
    ctx.fillStyle = t.ink;
    ctx.font = "700 10px 'Cinzel', Georgia, serif";
    ctx.textAlign = "center";
    if (tactical) {
      ctx.fillText("0", x, y - 7);
      ctx.fillText(String(squares * 2.5), x + segW * 2, y - 7);
      ctx.fillText(squares * 5 + " FT", x + segW * 4 - 6, y - 7);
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
      if (!def || !this.settings.showStamps || !this.isStampVisible(st) || seen.has(def.category)
        || (this.viewMode === "player" && (st.dmOnly || def.dmOnly))) continue;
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

    if (this.settings.showSplines && this.splines.some((s) => s.type === "river")) items.push({ kind: "river", color: t.riverColor, text: "River & Tributaries" });
    if (this.settings.showSplines && this.splines.some((s) => s.type === "road")) items.push({ kind: "road", color: t.roadColor, text: "Imperial Road / Lane" });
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
    ctx.fillStyle = `rgba(${t.parchmentBase.join(",")},0.96)`;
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
    // Share an immutable overlay between edits to the same layout.
    const overlay = this.studioMode !== "world" && this.studioMode !== "dungeon";
    if (overlay && this.overlayRevision !== this.layerRevision) {
      this.savedOverlay = this.modeOverlayCtx.getImageData(0, 0, this.mapW, this.mapH);
      this.overlayRevision = this.layerRevision;
    }
    const snap = {
      overlay: overlay ? this.savedOverlay : null,
      dungeonMeta: this.dungeonMeta,
      globalObjectScale: this.globalObjectScale,
      plans: {dungeonRoomCount:this.dungeonRoomCount, dungeonPublicSpaces:this.dungeonPublicSpaces,
        cityPlan:this.cityPlan, villagePlan:this.villagePlan, dungeonPlan:this.dungeonPlan,
        interiorPlan:this.interiorPlan, campPlan:this.campPlan},
      dungeonWallStyle: this.dungeonWallStyle,
      settings: {...this.settings},
      seed: this.seed, culture: this.culture, archetype: this.archetype,
      heightmap: new Float32Array(this.heightmap),
      biomeImageData: this.biomeCtx.getImageData(0, 0, this.mapW, this.mapH),
      stamps: JSON.parse(JSON.stringify(this.stamps)),
      splines: JSON.parse(JSON.stringify(this.splines)),
      labels: JSON.parse(JSON.stringify(this.labels)),
      plots: JSON.parse(JSON.stringify(this.plots)),
      groups: JSON.parse(JSON.stringify(this.groups)),
      dungeonFeatures: JSON.parse(JSON.stringify(this.dungeonFeatures || [])),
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
    this.resetDrawing();
    this.globalObjectScale = snap.globalObjectScale ?? 1;
    this.seed = snap.seed;
    this.culture = snap.culture;
    this.archetype = snap.archetype;
    Object.assign(this.settings, snap.settings);
    Object.assign(this, snap.plans);
    this.dungeonMeta = snap.dungeonMeta;
    this.dungeonWallStyle = snap.dungeonWallStyle;
    this.modeOverlayCtx.clearRect(0, 0, this.mapW, this.mapH);
    if (snap.overlay) {
      this.savedOverlay = snap.overlay;
      this.overlayRevision = this.layerRevision;
      this.modeOverlayCtx.putImageData(snap.overlay, 0, 0);
    }
    this.heightmap = new Float32Array(snap.heightmap);
    if (snap.biomeImageData) {
      this.biomeCtx.putImageData(snap.biomeImageData, 0, 0);
    } else {
      this.biomeCtx.clearRect(0, 0, this.mapW, this.mapH);
    }
    this.stamps = JSON.parse(JSON.stringify(snap.stamps));
    this.splines = JSON.parse(JSON.stringify(snap.splines));
    this.labels = JSON.parse(JSON.stringify(snap.labels));
    this.plots = snap.plots ? JSON.parse(JSON.stringify(snap.plots)) : [];
    if (snap.groups) this.groups = JSON.parse(JSON.stringify(snap.groups));
    if (snap.dungeonFeatures) this.dungeonFeatures = JSON.parse(JSON.stringify(snap.dungeonFeatures));
    this.seaLevel = snap.seaLevel;
    if (typeof snap.mapTitle === "string") this.mapTitle = snap.mapTitle;
    if (typeof snap.mapSubtitle === "string") this.mapSubtitle = snap.mapSubtitle;
    if (snap.compass) this.compass = { ...snap.compass };
    if (snap.studioMode) this.studioMode = snap.studioMode;
    if (this.dungeonMeta) this.renderDungeonArchitecture();
    if (snap.themeId && snap.themeId !== this.themeId) {
      this.themeId = snap.themeId;
      clearStampCache();
      this.dirtyParchment = true;
    }
    this.selectedEntity = null;
    this.dirtyTerrain = true;
    this.render();
  }

  // Invert the same anchor, rotation and flip used by drawStamps.
  stampLocalPoint(st, mapX, mapY) {
    const angle = (st.rotation || 0) * Math.PI / 180;
    const dx = mapX - st.x, dy = mapY - st.y;
    return {
      x: (dx * Math.cos(angle) + dy * Math.sin(angle)) * (st.flipX ? -1 : 1),
      y: dy * Math.cos(angle) - dx * Math.sin(angle),
    };
  }

  containsStamp(st, def, mapX, mapY) {
    if (!this.settings.showStamps || st.opacity === 0) return false;
    const pt = this.stampLocalPoint(st, mapX, mapY);
    const scale = st.scale * this.globalObjectScale;
    return Math.abs(pt.x) <= def.baseWidth * scale / 2
      && pt.y >= -def.baseHeight * scale * 0.72 && pt.y <= def.baseHeight * scale * 0.28;
  }

  hitTestResizeHandle(mapX, mapY) {
    if (!this.selectedEntity || this.selectedEntity.kind !== "stamp") return null;
    const st = this.stamps.find((s) => s.id === this.selectedEntity.id);
    if (!st) return null;
    const def = STAMP_BY_ID[st.stampId];
    if (!def) return null;
    if (!this.settings.showStamps || !this.isStampVisible(st) || this.isStampLocked(st)) return null;
    const scale = st.scale * this.globalObjectScale;
    const pt = this.stampLocalPoint(st, mapX, mapY);
    if (Math.hypot(pt.x - def.baseWidth * scale * 0.5, pt.y - def.baseHeight * scale * 0.28) <= 18 / Math.max(0.3, this.camera.zoom)) {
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
      if (!this.settings.showLabels || (this.viewMode === "player" && lb.dmOnly)) continue;
      const lines = (lb.text || "").split(/\r?\n/);
      const maxLen = Math.max(...lines.map((s) => s.length), 3);
      const halfW = maxLen * lb.size * 0.38 + 22;
      const halfH = (lines.length * lb.size * 1.18) * 0.55 + 10;
      if (Math.abs(mapX - lb.x) < halfW && Math.abs(mapY - lb.y) < halfH) {
        return { kind: "label", id: lb.id, entity: lb };
      }
    }
    // 2B. Check editable Dungeon Architectural Symbols ([T] Trap, [S] Secret Door, Doors, Portcullis, Stairs)
    if (this.studioMode === "dungeon" && this.dungeonFeatures?.length) {
      const isPlayer = this.viewMode === "player";
      for (let i = this.dungeonFeatures.length - 1; i >= 0; i--) {
        const f = this.dungeonFeatures[i];
        if (isPlayer && f.dmOnly) continue;
        if (Math.hypot(mapX - f.x, mapY - f.y) <= 18) {
          return { kind: "dungeon_feature", id: f.id, entity: f };
        }
      }
    }
    // 3. Check stamps (topmost first, skipping hidden, locked, or DM-only in Player view!)
    const isPlayerView = this.viewMode === "player";
    const sorted = [...this.stamps].sort((a, b) => b.y - a.y);
    for (const st of sorted) {
      if (!this.isStampVisible(st) || this.isStampLocked(st)) continue;
      const def = STAMP_BY_ID[st.stampId];
      if (!def) continue;
      if (isPlayerView && (st.dmOnly || def.dmOnly)) continue;
      if (this.containsStamp(st, def, mapX, mapY)) {
        return { kind: "stamp", id: st.id, entity: st };
      }
    }
    // 4. Check splines (rivers, roads, borders)
    for (let i = this.splines.length - 1; this.settings.showSplines && i >= 0; i--) {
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

  exportPNGCanvas(scale = 2, useCrop = true) {
    const crop = useCrop ? this.getCropRect() : null;
    const out = document.createElement("canvas");
    out.width = Math.round((crop ? crop.w : this.mapW) * scale);
    out.height = Math.round((crop ? crop.h : this.mapH) * scale);
    const octx = out.getContext("2d");

    // Temporarily render directly to export canvas
    const prevCanvas = this.canvas;
    const prevCtx = this.ctx;
    const prevCam = { ...this.camera };
    const prevSel = this.selectedEntity;
    const prevBrush = this.brushPreview.visible;

    this.canvas = out;
    this.ctx = octx;
    this.camera = crop
      ? { x: -crop.x * scale, y: -crop.y * scale, zoom: scale }
      : { x: 0, y: 0, zoom: scale };
    this.selectedEntity = null;
    this.brushPreview.visible = false;
    this._isExporting = true;
    try {
      this.render();
    } finally {
      this._isExporting = false;
      this.canvas = prevCanvas;
      this.ctx = prevCtx;
      this.camera = prevCam;
      this.selectedEntity = prevSel;
      this.brushPreview.visible = prevBrush;
    }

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
      version: 2,
      appVersion: APP_VERSION,
      globalObjectScale: this.globalObjectScale,
      compass: this.compass,
      app: "Aethelgard Cartography Studio",
      studioMode: this.studioMode || "world",
      themeId: this.themeId,
      seed: this.seed,
      culture: this.culture || "mixed",
      archetype: this.archetype,
      cityPlan: this.cityPlan || "random",
      villagePlan: this.villagePlan || "random",
      dungeonPlan: this.dungeonPlan || "random",
      dungeonRoomCount: this.dungeonRoomCount,
      dungeonPublicSpaces: this.dungeonPublicSpaces,
      dungeonWallStyle: this.dungeonWallStyle || "dark_vtt",
      dungeonMeta: this.dungeonMeta || null,
      interiorPlan: this.interiorPlan || "random",
      campPlan: this.campPlan || "random",
      seaLevel: this.seaLevel,
      mapTitle: this.mapTitle,
      mapSubtitle: this.mapSubtitle,
      settings: this.settings,
      heightmap: Array.from(this.heightmap),
      biomeDataUrl: this.biomeCanvas.toDataURL("image/png"),
      modeOverlayDataUrl: this.studioMode !== "world" ? this.modeOverlayCanvas.toDataURL("image/png") : null,
      stamps: this.stamps,
      splines: this.splines,
      labels: this.labels,
      plots: this.plots,
      groups: this.groups,
      dungeonFeatures: this.dungeonFeatures,
    });
  }

  loadProjectJSON(jsonStr) {
    const data = JSON.parse(jsonStr);
    this.resetDrawing();
    const revision = this.layerRevision;
    this.history = [];
    this.historyIndex = -1;
    this.globalObjectScale = data.globalObjectScale || 1;
    this.compass = data.compass || {x:this.mapW-124, y:this.mapH-124, scale:1, rotation:0};
    this.studioMode = data.studioMode || "world";
    this.themeId = Object.hasOwn(MAP_THEMES, data.themeId) ? data.themeId : "sovereign_atlas";
    this.seed = data.seed || 4207;
    if (data.culture) this.culture = data.culture;
    this.archetype = data.archetype || "crown_spine";
    if (data.cityPlan) this.cityPlan = data.cityPlan;
    if (data.villagePlan) this.villagePlan = data.villagePlan;
    if (data.dungeonPlan) this.dungeonPlan = data.dungeonPlan;
    if (data.dungeonWallStyle) this.dungeonWallStyle = data.dungeonWallStyle;
    this.dungeonMeta = data.dungeonMeta || null;
    this.dungeonRoomCount = data.dungeonRoomCount ?? this.dungeonMeta?.rooms?.length ?? 12;
    this.dungeonPublicSpaces = data.dungeonPublicSpaces ?? 2;
    if (data.interiorPlan) this.interiorPlan = data.interiorPlan;
    if (data.campPlan) this.campPlan = data.campPlan;
    this.seaLevel = data.seaLevel ?? 0.46;
    this.mapTitle = data.mapTitle ?? "UNTITLED REALM";
    this.mapSubtitle = data.mapSubtitle || "";
    if (data.settings) Object.assign(this.settings, data.settings);
    if (Array.isArray(data.heightmap) && data.heightmap.length === this.gridW * this.gridH) {
      this.heightmap = Float32Array.from(data.heightmap);
    }
    this.stamps = data.stamps || [];
    this.splines = data.splines || [];
    this.labels = data.labels || [];
    this.plots = data.plots || [];
    this.groups = Array.isArray(data.groups) && data.groups.length ? data.groups : this.defaultGroups();
    this.activeGroupId = null;
    this.addNewToActiveGroup = false;
    this.dungeonFeatures = Array.isArray(data.dungeonFeatures) ? data.dungeonFeatures : [];
    clearStampCache();
    this.dirtyParchment = true;
    this.dirtyTerrain = true;

    this.modeOverlayCtx.clearRect(0, 0, this.mapW, this.mapH);
    if (this.studioMode === "dungeon" && this.dungeonMeta) {
      this.renderDungeonArchitecture();
    } else if (data.modeOverlayDataUrl?.startsWith("data:image/png")) {
      const ovImg = new Image();
      ovImg.onload = () => {
        if (this.layerRevision !== revision) return;
        this.modeOverlayCtx.clearRect(0, 0, this.mapW, this.mapH);
        this.modeOverlayCtx.drawImage(ovImg, 0, 0);
        this.savedOverlay = this.modeOverlayCtx.getImageData(0, 0, this.mapW, this.mapH);
        for (const snap of this.history) snap.overlay = this.savedOverlay;
        this.render();
      };
      ovImg.src = data.modeOverlayDataUrl;
    }

    this.biomeCtx.clearRect(0, 0, this.mapW, this.mapH);
    if (data.biomeDataUrl?.startsWith("data:image/png")) {
      const img = new Image();
      img.onload = () => {
        if (this.layerRevision !== revision) return;
        this.biomeCtx.clearRect(0, 0, this.mapW, this.mapH);
        this.biomeCtx.drawImage(img, 0, 0);
        if (this.history[0]) this.history[0].biomeImageData = this.biomeCtx.getImageData(0, 0, this.mapW, this.mapH);
        this.render();
      };
      img.src = data.biomeDataUrl;
    } else {
      this.biomeCtx.clearRect(0, 0, this.mapW, this.mapH);
      this.render();
    }
    this.pushHistory();
  }

  // ==========================================================================
  // 6. v2.8.0 Royal Workshop: Object Groups, Plot Brush, Auto-Building Paths,
  //    Live Weather FX, Tabletop Laser Pointer & Print/VTT Crop Box
  // ==========================================================================

  inferGroupForStamp(stampId) {
    const def = STAMP_BY_ID[stampId];
    const cat = def ? def.category : "props";
    if (cat === "dm_markers" || def?.dmOnly) return "dm_markers";
    if (["cities", "settlements", "topdown", "tavern", "rural"].includes(cat)) return "buildings";
    if (["forests", "mountains", "hills", "arctic"].includes(cat)) return "nature";
    if (["military", "walls"].includes(cat)) return "walls";
    return "props";
  }

  getStampGroupId(st) {
    return st.groupId || this.inferGroupForStamp(st.stampId);
  }

  getGroup(id) {
    return this.groups.find((g) => g.id === id) || null;
  }

  isStampVisible(st) {
    const g = this.getGroup(this.getStampGroupId(st));
    return g ? g.visible !== false : true;
  }

  isStampLocked(st) {
    const g = this.getGroup(this.getStampGroupId(st));
    return g ? Boolean(g.locked) : false;
  }

  addGroup(name) {
    const clean = (name || "").trim();
    if (!clean) return null;
    const id = "grp_" + Math.random().toString(36).slice(2, 7);
    const grp = { id, name: clean, visible: true, locked: false };
    this.groups.push(grp);
    this.activeGroupId = id;
    return grp;
  }

  toggleGroupVisible(id) {
    const g = this.getGroup(id);
    if (!g) return;
    g.visible = !g.visible;
    this.render();
  }

  toggleGroupLocked(id) {
    const g = this.getGroup(id);
    if (!g) return;
    g.locked = !g.locked;
    if (g.locked && this.selectedEntity?.kind === "stamp") {
      const st = this.stamps.find((s) => s.id === this.selectedEntity.id);
      if (st && this.getStampGroupId(st) === id) this.selectedEntity = null;
    }
    this.render();
  }

  deleteGroup(id) {
    if (["buildings", "nature", "walls", "props"].includes(id)) return false;
    this.groups = this.groups.filter((g) => g.id !== id);
    for (const st of this.stamps) {
      if (st.groupId === id) delete st.groupId;
    }
    if (this.activeGroupId === id) this.activeGroupId = null;
    this.render();
    return true;
  }

  _pointInPoly(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i].x, yi = poly[i].y, xj = poly[j].x, yj = poly[j].y;
      const intersect = ((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-6) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  populatePlot(plot, reseed = false) {
    if (!plot || !plot.points || plot.points.length < 3) return 0;
    if (reseed) plot.seed = Math.floor(Math.random() * 899999 + 100000);
    // Remove previous stamps owned by this plot
    if (Array.isArray(plot.stampIds) && plot.stampIds.length) {
      const oldSet = new Set(plot.stampIds);
      this.stamps = this.stamps.filter((s) => !oldSet.has(s.id));
    }
    plot.stampIds = [];

    const rng = new SeededRNG(plot.seed || 4207);
    const xs = plot.points.map((p) => p.x);
    const ys = plot.points.map((p) => p.y);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    const area = Math.max(1000, (maxX - minX) * (maxY - minY) * 0.65);

    const pools = {
      forest: {
        ids: ["nb_forest_pine", "for_white_birch", "for_mossy_glade", "for_autumn_maple", "for_tuscan_cypress", "for_bamboo_thicket"],
        scale: [0.30, 0.44], minDist: 42, groupId: "nature", avoidWater: true,
      },
      market: {
        ids: ["td_market_stalls", "td_plaza_fountain", "td_tavern_inn", "td_terraced_houses", "td_blacksmith_forge", "nb_topdown_pavilion"],
        scale: [0.28, 0.38], minDist: 50, groupId: "buildings", avoidWater: true,
      },
      farm: {
        ids: ["rur_wheat_fields", "rur_apple_orchard", "rur_sheep_pasture", "rur_hillside_vineyard", "td_timber_windmill", "td_peasant_farm"],
        scale: [0.30, 0.42], minDist: 64, groupId: "buildings", avoidWater: true,
      },
      town: {
        ids: ["td_terraced_houses", "td_tavern_inn", "td_blacksmith_forge", "td_city_stables", "td_noble_garden", "nb_city_block", "nb_topdown_cottage"],
        scale: [0.27, 0.37], minDist: 46, groupId: "buildings", avoidWater: true,
      },
      lake: {
        ids: ["nau_fishing_trawler", "nb_longship", "for_cattail_marsh"],
        scale: [0.24, 0.34], minDist: 88, groupId: "props", avoidWater: false,
      },
    };
    const cfg = pools[plot.kind] || pools.forest;
    const poolDefs = cfg.ids.map((id) => STAMP_BY_ID[id]).filter(Boolean);
    if (!poolDefs.length) return 0;

    const density = plot.density || 1.0;
    const target = Math.max(3, Math.min(48, Math.round((area / (cfg.minDist * cfg.minDist * 1.45)) * density)));
    const placed = [];
    for (let tries = 0; tries < target * 14 && placed.length < target; tries++) {
      const px = rng.range(minX + 12, maxX - 12);
      const py = rng.range(minY + 12, maxY - 12);
      if (!this._pointInPoly(px, py, plot.points)) continue;
      if (cfg.avoidWater && this.studioMode !== "dungeon" && this.sampleHeight(px, py) <= this.seaLevel + 0.01) continue;
      if (placed.some((p) => Math.hypot(p.x - px, p.y - py) < cfg.minDist)) continue;
      const def = rng.pick(poolDefs);
      const st = {
        id: `plt_${plot.id}_${placed.length}_${Math.random().toString(36).slice(2, 5)}`,
        stampId: def.id,
        x: px,
        y: py,
        scale: rng.range(cfg.scale[0], cfg.scale[1]),
        rotation: plot.kind === "forest" || plot.kind === "lake" ? 0 : rng.pick([0, 90, -90, 180]),
        flipX: rng.next() > 0.5,
        opacity: 1,
        groupId: this.addNewToActiveGroup && this.activeGroupId ? this.activeGroupId : cfg.groupId,
        plotId: plot.id,
      };
      this.stamps.push(st);
      plot.stampIds.push(st.id);
      placed.push({ x: px, y: py });
    }
    this.lastPlotId = plot.id;
    return placed.length;
  }

  rerollPlot(plotId) {
    const targetId = plotId || this.lastPlotId || (this.plots.length ? this.plots[this.plots.length - 1].id : null);
    const plot = this.plots.find((p) => p.id === targetId);
    if (!plot) return 0;
    const n = this.populatePlot(plot, true);
    this.pushHistory();
    this.render();
    return n;
  }

  detachPlot(plotId) {
    const targetId = plotId || this.lastPlotId || (this.plots.length ? this.plots[this.plots.length - 1].id : null);
    const idx = this.plots.findIndex((p) => p.id === targetId);
    if (idx < 0) return false;
    const plot = this.plots[idx];
    for (const st of this.stamps) {
      if (st.plotId === plot.id) delete st.plotId;
    }
    this.plots.splice(idx, 1);
    this.lastPlotId = this.plots.length ? this.plots[this.plots.length - 1].id : null;
    this.pushHistory();
    this.render();
    return true;
  }

  drawPlots(ctx) {
    const theme = this.theme;
    const [smR, smG, smB] = theme.seaMid;
    const [ssR, ssG, ssB] = theme.seaShallow;
    for (const pl of this.plots) {
      if (!pl.points || pl.points.length < 3) continue;
      if (pl.kind === "lake") {
        ctx.save();
        ctx.beginPath();
        pl.points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.closePath();
        ctx.fillStyle = `rgba(${Math.round(ssR * 0.55 + smR * 0.45)}, ${Math.round(ssG * 0.55 + smG * 0.45)}, ${Math.round(ssB * 0.55 + smB * 0.45)}, 0.88)`;
        ctx.fill();
        ctx.strokeStyle = theme.coastInk || "rgba(38,28,18,0.65)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.strokeStyle = theme.rippleColor || "rgba(255,255,255,0.45)";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([8, 6]);
        ctx.stroke();
        ctx.restore();
      } else if (!this._isExporting && pl.id === this.lastPlotId) {
        ctx.save();
        ctx.strokeStyle = "rgba(245, 196, 81, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        pl.points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
    }
    // Live polygon being traced right now
    if (!this._isExporting && this.activePlot && this.activePlot.points.length >= 1) {
      const pts = this.activePlot.points;
      ctx.save();
      ctx.fillStyle = "rgba(245, 196, 81, 0.12)";
      ctx.strokeStyle = "#F5C451";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      if (this.hoverPos) ctx.lineTo(this.hoverPos.x, this.hoverPos.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      for (const p of pts) {
        ctx.fillStyle = "#F5C451";
        ctx.strokeStyle = "#18130c";
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    // Live Canvas-of-Kings Polygon Land/Sea Lasso preview (v3.16.0)
    if (!this._isExporting && this.activeTerrainPoly && this.activeTerrainPoly.points.length >= 1) {
      const pts = this.activeTerrainPoly.points;
      const isRaise = this.activeTerrainPoly.mode !== "lower";
      const strokeCol = isRaise ? "#5cd896" : "#5bb8f5";
      const fillCol = isRaise ? "rgba(92, 216, 150, 0.18)" : "rgba(91, 184, 245, 0.20)";
      ctx.save();
      ctx.fillStyle = fillCol;
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([8, 5]);
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      if (this.hoverPos) ctx.lineTo(this.hoverPos.x, this.hoverPos.y);
      if (pts.length >= 2) ctx.closePath();
      if (pts.length >= 2) ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      // Numbered corner dots + glowing close-target ring on Dot 1 when >= 3 points
      const nearStart = pts.length >= 3 && this.hoverPos && Math.hypot(this.hoverPos.x - pts[0].x, this.hoverPos.y - pts[0].y) < 22;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const r = (i === 0 && nearStart) ? 10 : 7;
        ctx.fillStyle = (i === 0 && nearStart) ? "#f5c451" : strokeCol;
        ctx.strokeStyle = "#14110c";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#14110c";
        ctx.font = "700 10px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(i + 1), p.x, p.y + 0.5);
      }
      ctx.restore();
    }
  }

  populateBuildingsAlongSpline(sp) {
    if (!sp || !sp.points || sp.points.length < 2) return 0;
    const housePool = [
      "td_terraced_houses", "td_tavern_inn", "td_blacksmith_forge",
      "td_city_stables", "nb_city_block", "nb_topdown_cottage",
    ].map((id) => STAMP_BY_ID[id]).filter(Boolean);
    if (!housePool.length) return 0;

    const rng = new SeededRNG(Math.floor(Math.random() * 999999));
    let count = 0;
    const pts = sp.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const dx = b.x - a.x, dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 42) continue;
      const ang = Math.atan2(dy, dx);
      const deg = Math.round((ang * 180) / Math.PI);
      const nx = -Math.sin(ang), ny = Math.cos(ang);
      const steps = Math.max(1, Math.floor(dist / 54));
      for (let s = 0; s < steps; s++) {
        const t = (s + 0.5) / steps;
        const bx = a.x + dx * t;
        const by = a.y + dy * t;
        for (const side of [-1, 1]) {
          if (rng.next() < 0.22) continue;
          const off = rng.range(28, 38) * side;
          const sx = bx + nx * off;
          const sy = by + ny * off;
          if (this.studioMode !== "dungeon" && this.sampleHeight(sx, sy) <= this.seaLevel + 0.02) continue;
          if (this.stamps.some((e) => Math.hypot(e.x - sx, e.y - sy) < 34)) continue;
          const def = rng.pick(housePool);
          this.stamps.push({
            id: `rd_b_${Date.now()}_${count}_${Math.random().toString(36).slice(2, 5)}`,
            stampId: def.id,
            x: sx, y: sy,
            scale: rng.range(0.28, 0.36),
            rotation: deg,
            flipX: side < 0,
            opacity: 1,
            groupId: this.addNewToActiveGroup && this.activeGroupId ? this.activeGroupId : "buildings",
          });
          count++;
        }
      }
    }
    return count;
  }

  _ensureWeatherParticles() {
    const type = this.settings.weatherType || "none";
    if (type === "none") { this.weatherParticles = []; return; }
    const intensity = this.settings.weatherIntensity ?? 0.55;
    const desired = type === "clouds"
      ? Math.max(4, Math.round(intensity * 10))
      : type === "embers"
        ? Math.max(18, Math.round(intensity * 70))
        : type === "leaves"
          ? Math.max(24, Math.round(intensity * 95))
          : Math.max(45, Math.round(intensity * 220));
    const leafPalette = ["#C83E24", "#E06A28", "#E8A430", "#9E2A22", "#D67B28", "#B6421E"];
    while (this.weatherParticles.length < desired) {
      this.weatherParticles.push({
        x: Math.random() * this.mapW,
        y: Math.random() * this.mapH,
        r: type === "clouds" ? 90 + Math.random() * 140 : type === "leaves" ? 5.0 + Math.random() * 4.5 : type === "snow" ? 1.8 + Math.random() * 3.4 : 1.5 + Math.random() * 2.5,
        vy: type === "rain" ? 10 + Math.random() * 6 : type === "snow" ? 0.9 + Math.random() * 1.4 : type === "leaves" ? 0.8 + Math.random() * 1.1 : type === "embers" ? -(0.6 + Math.random() * 1.1) : 0.15,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.08,
        color: leafPalette[Math.floor(Math.random() * leafPalette.length)],
      });
    }
    if (this.weatherParticles.length > desired) this.weatherParticles.length = desired;
  }

  hasActiveLightStamps() {
    if (this.settings.showStamps === false) return false;
    return this.stamps.some((st) => {
      if (!this.isStampVisible(st)) return false;
      const def = STAMP_BY_ID[st.stampId];
      return Boolean(def?.lightSource);
    });
  }

  tickAnimation() {
    let needsMore = false;
    const type = this.settings.weatherType || "none";
    if (type !== "none") {
      needsMore = true;
      this._ensureWeatherParticles();
      const wind = (this.settings.weatherWind ?? 0.25) * (type === "rain" ? 4.5 : type === "clouds" ? 1.8 : type === "leaves" ? 2.1 : 1.4);
      for (const p of this.weatherParticles) {
        p.phase += type === "leaves" ? 0.045 : 0.035;
        p.x += wind + (type === "snow" || type === "embers" ? Math.sin(p.phase) * 0.6 : type === "leaves" ? Math.sin(p.phase) * 1.35 : 0);
        p.y += p.vy + (type === "leaves" ? Math.cos(p.phase * 0.7) * 0.35 : 0);
        if (type === "leaves") p.rot = (p.rot || 0) + (p.spin || 0.04);
        if (p.x > this.mapW + 160) p.x = -150;
        if (p.x < -160) p.x = this.mapW + 150;
        if (p.y > this.mapH + 40) { p.y = -20; p.x = Math.random() * this.mapW; }
        if (p.y < -40) { p.y = this.mapH + 20; p.x = Math.random() * this.mapW; }
      }
    }
    if (this.settings.animateLights !== false && this.hasActiveLightStamps()) {
      needsMore = true;
    }
    if (this.laserTrail.length > 0) {
      const now = performance.now();
      this.laserTrail = this.laserTrail.filter((pt) => now - pt.t < 750);
      if (this.laserTrail.length > 0 || this.laserActive) needsMore = true;
    }
    return needsMore;
  }

  // ==========================================================================
  // v3.1.0 DYNAMIC TIME-OF-DAY LIGHTING & GLOWING LANTERN/CAMPFIRE/SMOKE FX
  // ==========================================================================
  setTimeOfDay(preset) {
    const PRESETS = {
      dawn:        { hour: 6.0,  shadowAngle: 215, shadowLength: 17, shadowOpacity: 0.44 },
      morning:     { hour: 9.0,  shadowAngle: 170, shadowLength: 11, shadowOpacity: 0.36 },
      noon:        { hour: 12.0, shadowAngle: 135, shadowLength: 9,  shadowOpacity: 0.36 },
      golden_hour: { hour: 17.0, shadowAngle: 52,  shadowLength: 16, shadowOpacity: 0.46 },
      sunset:      { hour: 19.0, shadowAngle: 28,  shadowLength: 20, shadowOpacity: 0.50 },
      dusk:        { hour: 21.0, shadowAngle: 20,  shadowLength: 12, shadowOpacity: 0.38 },
      midnight:    { hour: 0.0,  shadowAngle: 315, shadowLength: 8,  shadowOpacity: 0.32 },
    };
    const cfg = PRESETS[preset];
    if (!cfg) return;
    this.settings.timeOfDay = preset;
    this.settings.timeHour = cfg.hour;
    this.settings.shadowAngle = cfg.shadowAngle;
    this.settings.shadowLength = cfg.shadowLength;
    this.settings.shadowOpacity = cfg.shadowOpacity;
    this.render();
  }

  setTimeHour(hour) {
    const h = ((Number(hour) % 24) + 24) % 24;
    this.settings.timeHour = h;
    this.settings.timeOfDay = "custom";
    // Harmonize directional sun shadows smoothly along the daytime arc (6:00 -> 19:30)
    if (h >= 5.5 && h <= 19.5) {
      const t = (h - 5.5) / 14.0; // 0 at dawn -> 0.5 at noon -> 1 at sunset
      this.settings.shadowAngle = Math.round(220 - t * 195);
      this.settings.shadowLength = Math.round(8 + Math.pow(Math.abs(t - 0.5) * 2, 1.5) * 13);
      this.settings.shadowOpacity = Number((0.34 + Math.abs(t - 0.5) * 0.32).toFixed(2));
    } else {
      this.settings.shadowAngle = 315;
      this.settings.shadowLength = 9;
      this.settings.shadowOpacity = 0.34;
    }
    this.render();
  }

  getLightingProfile() {
    const h = ((Number(this.settings.timeHour ?? 12) % 24) + 24) % 24;
    // Keyframes across 24-hour clock: [hour, multR, multG, multB, multA, tintR, tintG, tintB, tintA, emissive]
    const keys = [
      [0.0,  14,  20,  52, 0.58,  28,  42,  96, 0.16, 1.00], // Midnight
      [4.5,  18,  24,  58, 0.52,  36,  48, 102, 0.14, 0.92], // Pre-dawn
      [6.0,  62,  44,  68, 0.18, 255, 168, 124, 0.24, 0.45], // Dawn
      [8.5,  30,  30,  40, 0.04, 255, 224, 172, 0.10, 0.08], // Morning
      [12.0,  0,   0,   0, 0.00, 255, 255, 255, 0.00, 0.00], // High Noon
      [15.5, 24,  18,  12, 0.03, 255, 214, 152, 0.10, 0.10], // Late Afternoon
      [17.0, 58,  34,  22, 0.14, 255, 168,  82, 0.26, 0.48], // Golden Hour
      [19.0, 78,  34,  56, 0.30, 246, 108,  72, 0.30, 0.78], // Sunset
      [21.0, 24,  32,  76, 0.46,  46,  54, 118, 0.20, 0.94], // Dusk / Twilight
      [24.0, 14,  20,  52, 0.58,  28,  42,  96, 0.16, 1.00], // Midnight wrap
    ];
    let a = keys[0], b = keys[keys.length - 1];
    for (let i = 0; i < keys.length - 1; i++) {
      if (h >= keys[i][0] && h <= keys[i + 1][0]) {
        a = keys[i]; b = keys[i + 1]; break;
      }
    }
    const span = Math.max(0.001, b[0] - a[0]);
    const t = Math.max(0, Math.min(1, (h - a[0]) / span));
    const lerp = (i) => a[i] + (b[i] - a[i]) * t;
    return {
      multColor: `rgba(${Math.round(lerp(1))}, ${Math.round(lerp(2))}, ${Math.round(lerp(3))}, ${lerp(4).toFixed(3)})`,
      multAlpha: lerp(4),
      tintColor: `rgba(${Math.round(lerp(5))}, ${Math.round(lerp(6))}, ${Math.round(lerp(7))}, ${lerp(8).toFixed(3)})`,
      tintAlpha: lerp(8),
      emissive: lerp(9),
    };
  }

  drawDynamicLighting(ctx) {
    const prof = this.getLightingProfile();
    const isPlayer = this.viewMode === "player";

    // 1. Atmospheric Time-of-Day Color Grade & Nocturnal Multiply Wash
    if (prof.multAlpha > 0.005) {
      ctx.save();
      ctx.globalCompositeOperation = "multiply";
      ctx.fillStyle = prof.multColor;
      ctx.fillRect(0, 0, this.mapW, this.mapH);
      ctx.restore();
    }
    if (prof.tintAlpha > 0.005) {
      ctx.save();
      ctx.globalCompositeOperation = "soft-light";
      ctx.fillStyle = prof.tintColor;
      ctx.fillRect(0, 0, this.mapW, this.mapH);
      ctx.restore();
    }

    // 2. Glowing Lantern / Campfire / Torch / Brazier / Fire-Smoke Light Emitters!
    if (this.settings.showStamps === false || !this.stamps.length) return;
    const nowSec = this._isExporting ? 1.2 : performance.now() * 0.001;
    const wind = this.settings.weatherWind ?? 0.25;
    const gs = this.globalObjectScale || 1.0;

    // Collect explicit lightSource stamps + subtle firelight for existing dungeon/camp fire stamps
    const emitters = [];
    for (let i = 0; i < this.stamps.length; i++) {
      const st = this.stamps[i];
      if (!this.isStampVisible(st)) continue;
      const def = STAMP_BY_ID[st.stampId];
      if (!def) continue;
      if (isPlayer && (st.dmOnly || def.dmOnly)) continue;
      if (def.lightSource) {
        emitters.push({ st, def, ls: def.lightSource, phase: (i * 1.73) % 6.28 });
      } else if (prof.emissive > 0.25 && /campfire|brazier|torch|lantern|crystal|volcano|lava|beacon/i.test(`${st.stampId} ${def.name}`)) {
        const isArcane = /crystal|portal|arcane/i.test(`${st.stampId} ${def.name}`);
        emitters.push({
          st, def,
          ls: {
            color: isArcane ? "rgba(182, 130, 255, 0.72)" : "rgba(255, 184, 78, 0.78)",
            outerColor: "rgba(220, 82, 20, 0)",
            radius: 95,
            intensity: 0.70,
            flicker: 0.12,
            smoke: false,
          },
          phase: (i * 2.17) % 6.28,
        });
      }
    }

    if (!emitters.length) return;

    // 2A. Additive Radial Light Halos (with optional 2D Wall-Occluded Raycast Visibility Cones in Dungeon Mode!)
    const useWallOcclusion = this.studioMode === "dungeon"
      && this.settings.wallOccludedLighting !== false
      && this.dungeonMeta?.rooms?.length > 0;
    const wallSegments = useWallOcclusion ? this.computeDungeonWallSegments() : null;

    // 2A-0. Wall-Occluded Dungeon Darkness Veil (unlit corridors stay shadowy, raycast torches carve bright visibility!)
    if (useWallOcclusion && wallSegments && wallSegments.length) {
      const darkness = Math.max(0.15, Math.min(0.90, this.settings.dungeonDarkness ?? 0.62));
      if (!this._lightMaskCanvas) {
        this._lightMaskCanvas = document.createElement("canvas");
        this._lightMaskCanvas.width = this.mapW;
        this._lightMaskCanvas.height = this.mapH;
      }
      const lctx = this._lightMaskCanvas.getContext("2d");
      lctx.clearRect(0, 0, this.mapW, this.mapH);
      lctx.globalCompositeOperation = "source-over";
      lctx.fillStyle = `rgba(8, 10, 16, ${darkness.toFixed(2)})`;
      lctx.fillRect(0, 0, this.mapW, this.mapH);

      // Punch out soft raycast visibility polygons around each dungeon light source!
      lctx.globalCompositeOperation = "destination-out";
      for (const em of emitters) {
        const { st, ls, phase } = em;
        const flick = this.settings.animateLights !== false
          ? 1 + Math.sin(nowSec * 6.5 + phase) * (ls.flicker * 0.45)
          : 1;
        const rad = (ls.radius || 120) * (st.scale || 1) * gs * 1.45 * flick;
        const ly = st.y - (em.def.baseHeight * (st.scale || 1) * gs) * 0.14;
        const poly = this.computeVisibilityPolygon(st.x, ly, rad, wallSegments);
        em._visPoly = poly;
        em._ly = ly;
        em._rad = rad;

        lctx.save();
        if (poly && poly.length >= 3) {
          lctx.beginPath();
          lctx.moveTo(poly[0].x, poly[0].y);
          for (let k = 1; k < poly.length; k++) lctx.lineTo(poly[k].x, poly[k].y);
          lctx.closePath();
          lctx.clip();
        }
        const punch = lctx.createRadialGradient(st.x, ly, Math.max(4, rad * 0.08), st.x, ly, rad);
        punch.addColorStop(0, "rgba(0,0,0,1)");
        punch.addColorStop(0.65, "rgba(0,0,0,0.85)");
        punch.addColorStop(1, "rgba(0,0,0,0)");
        lctx.fillStyle = punch;
        lctx.beginPath();
        lctx.arc(st.x, ly, rad, 0, Math.PI * 2);
        lctx.fill();
        lctx.restore();
      }
      ctx.save();
      ctx.drawImage(this._lightMaskCanvas, 0, 0);
      ctx.restore();
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, this.mapW, this.mapH);
    ctx.clip();
    ctx.globalCompositeOperation = "screen";
    for (const em of emitters) {
      const { st, ls, phase } = em;
      const flick = this.settings.animateLights !== false
        ? 1 + Math.sin(nowSec * 6.5 + phase) * (ls.flicker * 0.55) + Math.cos(nowSec * 11.3 + phase * 1.7) * (ls.flicker * 0.35)
        : 1;
      // Even at High Noon, placed fire/lantern stamps keep a gentle warm aura (0.24), scaling to 1.0+ at Night!
      const strength = Math.min(1.0, (useWallOcclusion ? 0.58 : 0.24 + prof.emissive * 0.84) * (ls.intensity ?? 0.9) * flick);
      const rad = (ls.radius || 110) * (st.scale || 1) * gs * (useWallOcclusion ? 1.15 : (0.78 + prof.emissive * 0.42)) * (0.96 + flick * 0.04);
      const ly = em._ly ?? (st.y - (em.def.baseHeight * (st.scale || 1) * gs) * 0.16);

      ctx.save();
      if (useWallOcclusion && em._visPoly && em._visPoly.length >= 3) {
        ctx.beginPath();
        ctx.moveTo(em._visPoly[0].x, em._visPoly[0].y);
        for (let k = 1; k < em._visPoly.length; k++) ctx.lineTo(em._visPoly[k].x, em._visPoly[k].y);
        ctx.closePath();
        ctx.clip();
      }
      const grad = ctx.createRadialGradient(st.x, ly, Math.max(2, rad * 0.05), st.x, ly, rad);
      grad.addColorStop(0, ls.color);
      grad.addColorStop(0.38, ls.color.replace(/[\d.]+\)$/, `${(0.45 * strength).toFixed(3)})`));
      grad.addColorStop(1, ls.outerColor || "rgba(0,0,0,0)");
      ctx.globalAlpha = strength * (st.opacity ?? 1);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(st.x, ly, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 2B. Drifting Fire-Smoke Plumes for Campfires, Bonfires, Chimneys & Smoke Stamps
    ctx.save();
    for (const em of emitters) {
      if (!em.ls.smoke) continue;
      const { st, ls, phase } = em;
      const sc = (st.scale || 1) * gs;
      const puffCount = ls.heavySmoke ? 5 : 3;
      const baseAlpha = (ls.heavySmoke ? 0.28 : 0.18) * (1 - prof.emissive * 0.35);
      for (let k = 0; k < puffCount; k++) {
        const cycle = ((nowSec * 0.34 + phase * 0.25 + k / puffCount) % 1);
        const px = st.x + wind * cycle * 48 * sc + Math.sin(cycle * 5.2 + phase + k) * 7 * sc;
        const py = st.y - 12 * sc - cycle * (ls.heavySmoke ? 74 : 46) * sc;
        const pr = (7 + cycle * (ls.heavySmoke ? 22 : 14)) * sc;
        const pa = baseAlpha * Math.sin(cycle * Math.PI);
        if (pa <= 0.01) continue;
        const sg = ctx.createRadialGradient(px, py, pr * 0.1, px, py, pr);
        sg.addColorStop(0, `rgba(214, 206, 198, ${pa.toFixed(3)})`);
        sg.addColorStop(1, "rgba(180, 174, 168, 0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // ==========================================================================
  // 2D WALL-OCCLUDED RAYCAST VISIBILITY ENGINE (Dungeon Lighting — DD3 style!)
  // ==========================================================================
  computeDungeonWallSegments() {
    if (!this.dungeonMeta || !this.dungeonMeta.rooms) return [];
    const { rooms, edges } = this.dungeonMeta;
    const cw = this.dungeonPlan === "sewer_cistern" ? 44 : 38;
    const corridors = [];
    for (const e of edges || []) {
      if (e.isSecret && this.viewMode === "player") continue;
      const a = rooms[e.u], b = rooms[e.v];
      if (!a || !b) continue;
      const x1 = Math.min(a.cx, b.cx), x2 = Math.max(a.cx, b.cx);
      const y1 = Math.min(a.cy, b.cy), y2 = Math.max(a.cy, b.cy);
      corridors.push({ x: x1 - cw * 0.5, y: a.cy - cw * 0.5, w: x2 - x1 + cw, h: cw });
      corridors.push({ x: b.cx - cw * 0.5, y: y1 - cw * 0.5, w: cw, h: y2 - y1 + cw });
    }
    // Helper: split a room wall segment around any intersecting corridor doorway so firelight spills through!
    const inCorridor = (px, py) => corridors.some((c) => px >= c.x - 2 && px <= c.x + c.w + 2 && py >= c.y - 2 && py <= c.y + c.h + 2);
    const segs = [];
    const addSplitSeg = (x1, y1, x2, y2) => {
      const steps = Math.max(4, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 18));
      let runStart = null;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = x1 + (x2 - x1) * t;
        const py = y1 + (y2 - y1) * t;
        const blocked = !inCorridor(px, py);
        if (blocked && !runStart) runStart = { x: px, y: py };
        else if (!blocked && runStart) {
          segs.push({ x1: runStart.x, y1: runStart.y, x2: px, y2: py });
          runStart = null;
        }
      }
      if (runStart) segs.push({ x1: runStart.x, y1: runStart.y, x2, y2 });
    };
    for (const r of rooms) {
      addSplitSeg(r.x, r.y, r.x + r.w, r.y);
      addSplitSeg(r.x + r.w, r.y, r.x + r.w, r.y + r.h);
      addSplitSeg(r.x + r.w, r.y + r.h, r.x, r.y + r.h);
      addSplitSeg(r.x, r.y + r.h, r.x, r.y);
    }
    // Also include user-drawn stone/palisade wall splines as light-blocking barriers!
    for (const sp of this.splines || []) {
      if ((sp.type === "wall_stone" || sp.type === "wall_palisade") && sp.points?.length >= 2) {
        for (let i = 0; i < sp.points.length - 1; i++) {
          segs.push({ x1: sp.points[i].x, y1: sp.points[i].y, x2: sp.points[i + 1].x, y2: sp.points[i + 1].y });
        }
      }
    }
    return segs;
  }

  computeVisibilityPolygon(ox, oy, maxR, segments, rayCount = 72) {
    const pts = [];
    // Filter segments within bounding box of light radius for fast 60fps raycasting
    const near = segments.filter((s) => {
      const minX = Math.min(s.x1, s.x2) - maxR;
      const maxX = Math.max(s.x1, s.x2) + maxR;
      const minY = Math.min(s.y1, s.y2) - maxR;
      const maxY = Math.max(s.y1, s.y2) + maxR;
      return ox >= minX && ox <= maxX && oy >= minY && oy <= maxY;
    });
    for (let i = 0; i < rayCount; i++) {
      const ang = (i / rayCount) * Math.PI * 2;
      const dx = Math.cos(ang), dy = Math.sin(ang);
      let bestT = maxR;
      for (const s of near) {
        const sx = s.x2 - s.x1, sy = s.y2 - s.y1;
        const denom = dx * sy - dy * sx;
        if (Math.abs(denom) < 1e-6) continue;
        const qpx = s.x1 - ox, qpy = s.y1 - oy;
        const t = (qpx * sy - qpy * sx) / denom;
        const u = (qpx * dy - qpy * dx) / denom;
        if (t > 1 && t < bestT && u >= 0 && u <= 1) bestT = t;
      }
      pts.push({ x: ox + dx * bestT, y: oy + dy * bestT });
    }
    return pts;
  }

  // Smart Symbol Helper: Align-to-Edge (finds angle in degrees of nearest dungeon wall, road, wall spline, or river!)
  getNearestEdgeAngle(x, y, maxDist = 72) {
    let bestD = maxDist;
    let bestAngle = null;
    const checkSeg = (x1, y1, x2, y2) => {
      const dx = x2 - x1, dy = y2 - y1;
      const lenSq = dx * dx + dy * dy;
      if (lenSq < 1) return;
      const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / lenSq));
      const px = x1 + t * dx, py = y1 + t * dy;
      const d = Math.hypot(x - px, y - py);
      if (d < bestD) {
        bestD = d;
        bestAngle = Math.round((Math.atan2(dy, dx) * 180) / Math.PI);
      }
    };
    for (const sp of this.splines || []) {
      if (!sp.points || sp.points.length < 2) continue;
      for (let i = 0; i < sp.points.length - 1; i++) {
        checkSeg(sp.points[i].x, sp.points[i].y, sp.points[i + 1].x, sp.points[i + 1].y);
      }
    }
    if (this.studioMode === "dungeon" && this.dungeonMeta?.rooms) {
      for (const r of this.dungeonMeta.rooms) {
        checkSeg(r.x, r.y, r.x + r.w, r.y);
        checkSeg(r.x + r.w, r.y, r.x + r.w, r.y + r.h);
        checkSeg(r.x + r.w, r.y + r.h, r.x, r.y + r.h);
        checkSeg(r.x, r.y + r.h, r.x, r.y);
      }
    }
    return bestAngle;
  }

  drawWeatherFX(ctx) {
    const type = this.settings.weatherType || "none";
    if (type === "none") return;
    this._ensureWeatherParticles();
    const wind = this.settings.weatherWind ?? 0.25;
    ctx.save();
    if (type === "snow") {
      for (const p of this.weatherParticles) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        ctx.shadowColor = "rgba(40, 72, 110, 0.35)";
        ctx.shadowBlur = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (type === "rain") {
      ctx.strokeStyle = "rgba(204, 228, 248, 0.56)";
      ctx.lineWidth = 1.4;
      ctx.lineCap = "round";
      for (const p of this.weatherParticles) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + wind * 8, p.y + 18);
        ctx.stroke();
      }
    } else if (type === "clouds") {
      for (const p of this.weatherParticles) {
        const g = ctx.createRadialGradient(p.x, p.y, p.r * 0.1, p.x, p.y, p.r);
        g.addColorStop(0, "rgba(26, 34, 48, 0.18)");
        g.addColorStop(0.55, "rgba(255, 252, 242, 0.10)");
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.r * 1.45, p.r * 0.78, 0.12, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (type === "embers") {
      for (const p of this.weatherParticles) {
        const glow = 0.55 + 0.45 * Math.sin(p.phase * 2.2);
        ctx.fillStyle = `rgba(255, 198, 76, ${glow.toFixed(2)})`;
        ctx.shadowColor = "rgba(255, 110, 28, 0.85)";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (type === "leaves") {
      for (const p of this.weatherParticles) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot || 0);
        // Subtle flutter foreshortening as the leaf tumbles
        const flutter = 0.45 + 0.55 * Math.abs(Math.cos(p.phase * 1.4));
        ctx.scale(1, flutter);
        ctx.fillStyle = p.color || "#D65A28";
        ctx.shadowColor = "rgba(42, 18, 8, 0.30)";
        ctx.shadowBlur = 3;
        ctx.shadowOffsetY = 2;
        // Autumn leaf silhouette (pointed oval blade + midrib)
        const lr = p.r || 6.5;
        ctx.beginPath();
        ctx.moveTo(-lr, 0);
        ctx.quadraticCurveTo(0, -lr * 0.72, lr, 0);
        ctx.quadraticCurveTo(0, lr * 0.72, -lr, 0);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "rgba(62, 22, 10, 0.45)";
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(-lr * 0.9, 0);
        ctx.lineTo(lr * 0.8, 0);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  pushLaserPoint(mapX, mapY) {
    this.laserTrail.push({ x: mapX, y: mapY, t: performance.now() });
    if (this.laserTrail.length > 40) this.laserTrail.shift();
  }

  flashBlocked(mapX, mapY) {
    this._blockedFlash = { x: mapX, y: mapY, t: performance.now() };
    this.render();
  }

  drawLaserPointer(ctx) {
    const now = performance.now();
    const pts = this.laserTrail.filter((p) => now - p.t < 750);
    if (!pts.length) return;
    ctx.save();
    ctx.lineCap = "round";
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const age = 1 - (now - b.t) / 750;
      ctx.strokeStyle = `rgba(255, 58, 48, ${(age * 0.82).toFixed(2)})`;
      ctx.lineWidth = Math.max(1.5, age * 7);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    const tip = pts[pts.length - 1];
    const pulse = 1 + 0.18 * Math.sin(now * 0.015);
    ctx.shadowColor = "rgba(255, 52, 42, 0.95)";
    ctx.shadowBlur = 16;
    ctx.fillStyle = "#FF3A30";
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 7 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFF5D6";
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  getCropRect() {
    const preset = this.settings.cropPreset || "none";
    if (preset === "none") return null;
    const ratios = {
      a4_portrait: { r: 210 / 297, label: "A4 Portrait (Print)" },
      a4_landscape: { r: 297 / 210, label: "A4 Landscape (Print)" },
      letter_landscape: { r: 11 / 8.5, label: "US Letter Landscape" },
      vtt_16_9: { r: 16 / 9, label: "Digital VTT (16:9)" },
      square_vtt: { r: 1.0, label: "Square Battlemap (1:1)" },
    };
    const spec = ratios[preset];
    if (!spec) return null;
    const pad = 44;
    const maxW = this.mapW - pad * 2;
    const maxH = this.mapH - pad * 2;
    let w = maxW, h = w / spec.r;
    if (h > maxH) { h = maxH; w = h * spec.r; }
    return {
      x: Math.round((this.mapW - w) * 0.5),
      y: Math.round((this.mapH - h) * 0.5),
      w: Math.round(w),
      h: Math.round(h),
      label: spec.label,
    };
  }

  drawCropOverlay(ctx) {
    const c = this.getCropRect();
    if (!c) return;
    ctx.save();
    // Dim outside crop area
    ctx.fillStyle = "rgba(8, 10, 14, 0.44)";
    ctx.fillRect(0, 0, this.mapW, c.y);
    ctx.fillRect(0, c.y + c.h, this.mapW, this.mapH - (c.y + c.h));
    ctx.fillRect(0, c.y, c.x, c.h);
    ctx.fillRect(c.x + c.w, c.y, this.mapW - (c.x + c.w), c.h);
    // Dashed golden export border
    ctx.strokeStyle = "#F5C451";
    ctx.lineWidth = 2.4;
    ctx.setLineDash([10, 6]);
    ctx.strokeRect(c.x, c.y, c.w, c.h);
    ctx.setLineDash([]);
    // Top badge
    const badge = `EXPORT CROP: ${c.label} (${c.w * 2}×${c.h * 2}px @2x)`;
    ctx.font = "700 12px 'Inter', sans-serif";
    const tw = ctx.measureText(badge).width + 20;
    ctx.fillStyle = "rgba(18, 15, 11, 0.90)";
    ctx.fillRect(c.x + 8, c.y + 8, tw, 24);
    ctx.strokeStyle = "#F5C451";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(c.x + 8, c.y + 8, tw, 24);
    ctx.fillStyle = "#F5C451";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(badge, c.x + 18, c.y + 20);
    ctx.restore();
  }

  // ==========================================================================
  // 7. v3.0 Grand Cartographer: Interior Floorplan Builder, Wilderness Camp
  //    Battlemap Builder, Dendritic Tributary Rivers, Align-to-Edge & Overlap Picker
  // ==========================================================================

  generateInterior({ seed = cryptoSeed(), culture = "medieval", plan = "random" } = {}) {
    this.resetDrawing({generate:true});
    this.studioMode = "interior";
    this.seed = Number(seed) || cryptoSeed();
    this.culture = culture || "medieval";
    this.dungeonFeatures = [];
    this.dungeonMeta = null;
    this.settings.showGrid = "none";
    this.settings.showRhumbLines = false;
    this.stamps = [];
    this.splines = [];
    this.labels = [];
    this.plots = [];
    this.biomeCtx.clearRect(0, 0, this.mapW, this.mapH);
    this.heightmap.fill(0.65);

    const rng = new SeededRNG(this.seed);
    const INT_BLUEPRINTS = {
      grand_tavern: {
        title: "THE GOLDEN STAG INN & BATHHOUSE",
        lawn: "#B6BC8E",
        rooms: [
          { name: "GRAND BANQUET HALL", x: 560, y: 580, w: 340, h: 240, floor: "wood", props: ["dgn_table_feast", "dgn_hearth_fireplace"] },
          { name: "HIGH-STAKES GAMING", x: 900, y: 610, w: 360, h: 210, floor: "wood", props: ["dgn_table_feast", "dgn_rug_ornate"] },
          { name: "STAGE & BALCONY", x: 1020, y: 240, w: 240, h: 370, floor: "carpet", props: ["dgn_candelabra_gold"] },
          { name: "BATHING CHAMBERS", x: 640, y: 320, w: 240, h: 260, floor: "marble", props: ["dgn_fountain_stone"] },
          { name: "GUEST SUITES", x: 300, y: 480, w: 260, h: 340, floor: "wood", props: ["dgn_bunk_bed", "dgn_chest_gold"] },
          { name: "STABLES & HAYLOFT", x: 200, y: 150, w: 320, h: 210, floor: "straw", props: ["dgn_barrels_cluster"] },
        ],
      },
      noble_manor: {
        title: "CRESTWOOD ARISTOCRATIC MANOR",
        lawn: "#A8B884",
        rooms: [
          { name: "GRAND BALLROOM", x: 520, y: 240, w: 560, h: 260, floor: "marble", props: ["dgn_rug_ornate", "dgn_candelabra_gold"] },
          { name: "WEST SERVANTS WING", x: 240, y: 280, w: 280, h: 460, floor: "wood", props: ["dgn_table_feast", "dgn_barrels_cluster"] },
          { name: "EAST LORD'S SUITES", x: 1080, y: 280, w: 280, h: 460, floor: "carpet", props: ["dgn_bunk_bed", "dgn_chest_gold"] },
          { name: "ENTRY FOYER & PORTICO", x: 620, y: 500, w: 360, h: 220, floor: "marble", props: ["dgn_statue_knight"] },
        ],
      },
      wizards_tower_floor: {
        title: "ARCANE ACADEMY & ORRERY HALL",
        lawn: "#95A498",
        rooms: [
          { name: "ORRERY ROTUNDA", x: 580, y: 260, w: 440, h: 340, floor: "marble", props: ["dgn_orrery_brass", "dgn_portal_arcane"] },
          { name: "SCRIPTORIUM LIBRARY", x: 240, y: 260, w: 340, h: 440, floor: "wood", props: ["dgn_bookshelf_arcane", "dgn_desk_wizard"] },
          { name: "SUMMONING ANNEX", x: 1020, y: 260, w: 340, h: 440, floor: "stone", props: ["dgn_rune_pentagram", "fx_arcane_lamp"] },
          { name: "APPRENTICE QUARTERS", x: 580, y: 600, w: 440, h: 200, floor: "wood", props: ["dgn_bunk_bed", "dgn_alchemy_table"] },
        ],
      },
      blacksmith_guild: {
        title: "IRONFOUNDERS' MASTER FORGE & ARMORY",
        lawn: "#B4A88E",
        rooms: [
          { name: "SMELTER & GREAT FORGE", x: 300, y: 260, w: 460, h: 420, floor: "stone", props: ["dgn_forge_furnace", "dgn_anvil_hammer"] },
          { name: "ARMORY SHOWROOM", x: 760, y: 260, w: 480, h: 240, floor: "wood", props: ["dgn_weapon_rack", "dgn_armor_stand"] },
          { name: "QUENCHING & GRINDING", x: 760, y: 500, w: 260, h: 260, floor: "stone", props: ["dgn_grindstone", "dgn_barrels_cluster"] },
          { name: "MASTER'S OFFICE", x: 1020, y: 500, w: 220, h: 260, floor: "carpet", props: ["dgn_desk_wizard", "dgn_vault_safe"] },
        ],
      },
      monastery_cloister: {
        title: "ABBEY CLOISTER & ILLUMINATED SCRIPTORIUM",
        lawn: "#B0BC8E",
        rooms: [
          { name: "ABBEY CHAPEL NAVE", x: 320, y: 180, w: 960, h: 200, floor: "marble", props: ["dgn_altar_blood", "dgn_candelabra_gold"] },
          { name: "WEST DORMITORY", x: 320, y: 380, w: 220, h: 400, floor: "wood", props: ["dgn_bunk_bed"] },
          { name: "EAST SCRIPTORIUM", x: 1060, y: 380, w: 220, h: 400, floor: "wood", props: ["dgn_bookshelf_arcane", "dgn_lectern_tome"] },
          { name: "REFECTORY & KITCHEN", x: 540, y: 600, w: 520, h: 180, floor: "stone", props: ["dgn_table_feast", "dgn_hearth_fireplace"] },
        ],
      },
      thieves_safehouse: {
        title: "SMUGGLERS' SAFEHOUSE & HIDDEN VAULT",
        lawn: "#9AA28C",
        rooms: [
          { name: "FRONT SHOP & COUNTER", x: 300, y: 560, w: 420, h: 220, floor: "wood", props: ["dgn_crates_supply"] },
          { name: "FALSE-WALL DEN", x: 300, y: 260, w: 420, h: 300, floor: "stone", props: ["dgn_table_feast", "fx_iron_lantern"] },
          { name: "STOLEN TREASURY VAULT", x: 720, y: 260, w: 300, h: 240, floor: "stone", props: ["dgn_vault_safe", "dgn_chest_gold"] },
          { name: "CANAL ESCAPE DOCK", x: 1020, y: 260, w: 280, h: 520, floor: "marble", props: ["dgn_barrels_cluster", "dgn_sacks_grain"] },
        ],
      },
      alchemist_apothecary: {
        title: "ALCHEMIST'S APOTHECARY & CONSERVATORY",
        lawn: "#A6BC94",
        rooms: [
          { name: "DISTILLATION LAB", x: 460, y: 300, w: 420, h: 320, floor: "stone", props: ["dgn_alchemy_table", "dgn_cauldron_bubbling"] },
          { name: "GLASS CONSERVATORY", x: 880, y: 220, w: 420, h: 480, floor: "marble", props: ["dgn_mushroom_glow", "dgn_fountain_stone"] },
          { name: "SHOP & DISPENSARY", x: 220, y: 420, w: 240, h: 320, floor: "wood", props: ["dgn_bookshelf_arcane", "dgn_crates_supply"] },
        ],
      },
      merchant_countinghouse: {
        title: "GUILD COUNTINGHOUSE & BULLION BANK",
        lawn: "#B8B498",
        rooms: [
          { name: "TELLER & COUNTING HALL", x: 360, y: 520, w: 880, h: 240, floor: "marble", props: ["dgn_table_feast", "dgn_desk_wizard"] },
          { name: "IRON BULLION VAULT", x: 580, y: 200, w: 440, h: 320, floor: "stone", props: ["dgn_vault_safe", "dgn_hoard_coins"] },
          { name: "ARMED GUARDHOUSE", x: 260, y: 240, w: 320, h: 280, floor: "stone", props: ["dgn_weapon_rack", "dgn_armor_stand"] },
          { name: "LEDGER ARCHIVE", x: 1020, y: 240, w: 280, h: 280, floor: "wood", props: ["dgn_bookshelf_arcane"] },
        ],
      },
      royal_throne_suite: {
        title: "SOVEREIGN THRONE HALL & WAR COUNCIL",
        lawn: "#ABB68A",
        rooms: [
          { name: "GREAT THRONE HALL", x: 420, y: 220, w: 760, h: 320, floor: "carpet", props: ["dgn_throne_iron", "dgn_banner_war", "dgn_candelabra_gold"] },
          { name: "WAR COUNCIL CHAMBER", x: 260, y: 540, w: 420, h: 260, floor: "wood", props: ["dgn_table_feast", "dgn_orrery_brass"] },
          { name: "ROYAL BEDCHAMBER", x: 920, y: 540, w: 420, h: 260, floor: "carpet", props: ["dgn_bunk_bed", "dgn_chest_gold"] },
          { name: "ANTEROOM", x: 680, y: 540, w: 240, h: 260, floor: "marble", props: ["dgn_statue_knight"] },
        ],
      },
      ship_galleon_decks: {
        title: "WAR GALLEON — MAIN, GUN & CARGO DECKS",
        lawn: "#4A7A96",
        rooms: [
          { name: "MAIN WEATHER DECK", x: 160, y: 220, w: 400, h: 560, floor: "wood", props: ["dgn_barrels_cluster", "dgn_bell_bronze"] },
          { name: "MIDDLE GUN DECK", x: 600, y: 220, w: 400, h: 560, floor: "wood", props: ["dgn_crates_supply", "dgn_weapon_rack"] },
          { name: "LOWER CARGO HOLD", x: 1040, y: 220, w: 400, h: 560, floor: "straw", props: ["dgn_sacks_grain", "dgn_chest_gold"] },
        ],
      },
      healers_infirmary: {
        title: "TEMPLE INFIRMARY & HERB DISPENSARY",
        lawn: "#B6C298",
        rooms: [
          { name: "MAIN RECOVERY WARD", x: 420, y: 260, w: 760, h: 280, floor: "marble", props: ["dgn_bunk_bed", "dgn_fountain_stone"] },
          { name: "SURGERY & ALCHEMY", x: 280, y: 540, w: 380, h: 240, floor: "stone", props: ["dgn_alchemy_table"] },
          { name: "HERB DRYING ROOM", x: 660, y: 540, w: 340, h: 240, floor: "wood", props: ["dgn_sacks_grain", "dgn_crates_supply"] },
          { name: "SANCTUARY CHAPEL", x: 1000, y: 540, w: 300, h: 240, floor: "carpet", props: ["dgn_candelabra_gold"] },
        ],
      },
      guard_barracks: {
        title: "CITY WATCH BARRACKS & HOLDING CELLS",
        lawn: "#ACA88E",
        rooms: [
          { name: "SOLDIERS' BUNKS", x: 260, y: 220, w: 520, h: 320, floor: "wood", props: ["dgn_bunk_bed", "dgn_table_feast"] },
          { name: "ARMORY & DRILL HALL", x: 780, y: 220, w: 540, h: 320, floor: "stone", props: ["dgn_weapon_rack", "dgn_target_dummy"] },
          { name: "IRON HOLDING CELLS", x: 260, y: 540, w: 560, h: 240, floor: "stone", props: ["dgn_cage_iron", "dgn_chains_shackles"] },
          { name: "CAPTAIN'S QUARTERS", x: 820, y: 540, w: 500, h: 240, floor: "carpet", props: ["dgn_desk_wizard", "dgn_chest_locked"] },
        ],
      },
      opera_theater: {
        title: "GRAND AMPHITHEATER & OPERA HOUSE",
        lawn: "#B0AA96",
        rooms: [
          { name: "GRAND STAGE", x: 460, y: 180, w: 680, h: 220, floor: "wood", props: ["dgn_candelabra_gold", "dgn_banner_war"] },
          { name: "AUDITORIUM & BOXES", x: 400, y: 400, w: 800, h: 340, floor: "carpet", props: ["dgn_rug_ornate"] },
          { name: "WEST DRESSING ROOMS", x: 180, y: 220, w: 220, h: 460, floor: "wood", props: ["dgn_magic_mirror", "dgn_crates_supply"] },
          { name: "EAST PROP WORKSHOP", x: 1200, y: 220, w: 220, h: 460, floor: "wood", props: ["dgn_workbench_carp"] },
        ],
      },
      bathhouse_thermae: {
        title: "IMPERIAL ROMAN THERMAE & BATHS",
        lawn: "#B4BE9A",
        rooms: [
          { name: "CALDARIUM (HOT BATH)", x: 280, y: 240, w: 340, h: 480, floor: "marble", props: ["dgn_fountain_stone", "fx_hanging_brazier"] },
          { name: "TEPIDARIUM (WARM HALL)", x: 620, y: 240, w: 360, h: 480, floor: "marble", props: ["dgn_mosaic_floor"] },
          { name: "FRIGIDARIUM (COLD POOL)", x: 980, y: 240, w: 340, h: 480, floor: "marble", props: ["dgn_well_dungeon"] },
        ],
      },
      courthouse_magistrate: {
        title: "HIGH MAGISTRATE COURTROOM & ARCHIVE",
        lawn: "#B4B098",
        rooms: [
          { name: "HIGH COURTROOM", x: 440, y: 200, w: 720, h: 420, floor: "wood", props: ["dgn_throne_iron", "dgn_lectern_tome"] },
          { name: "JURY DELIBERATION", x: 200, y: 240, w: 240, h: 340, floor: "carpet", props: ["dgn_table_feast"] },
          { name: "RECORDS & DEEDS VAULT", x: 1160, y: 240, w: 240, h: 340, floor: "stone", props: ["dgn_bookshelf_arcane", "dgn_vault_safe"] },
          { name: "PUBLIC LOBBY", x: 440, y: 620, w: 720, h: 160, floor: "marble", props: ["dgn_statue_knight"] },
        ],
      },
      library_archive: {
        title: "GRAND CATHEDRAL ARCHIVE & READING ROTUNDA",
        lawn: "#AAB29A",
        rooms: [
          { name: "READING ROTUNDA", x: 520, y: 260, w: 560, h: 440, floor: "marble", props: ["dgn_orrery_brass", "dgn_lectern_tome"] },
          { name: "NORTH FOLIO STACKS", x: 220, y: 220, w: 300, h: 520, floor: "wood", props: ["dgn_bookshelf_arcane", "dgn_scroll_rack"] },
          { name: "RESTRICTED GRIMOIRES", x: 1080, y: 220, w: 300, h: 520, floor: "carpet", props: ["dgn_bookshelf_arcane", "dgn_desk_wizard"] },
        ],
      },
      brothel_velvet_parlor: {
        title: "THE VELVET LANTERN PARLOR & SALON",
        lawn: "#A89E92",
        rooms: [
          { name: "MAIN VELVET SALON", x: 460, y: 420, w: 680, h: 340, floor: "carpet", props: ["dgn_rug_ornate", "dgn_candelabra_gold"] },
          { name: "PRIVATE SUITES WEST", x: 220, y: 200, w: 360, h: 220, floor: "carpet", props: ["dgn_bunk_bed"] },
          { name: "PRIVATE SUITES EAST", x: 1020, y: 200, w: 360, h: 220, floor: "carpet", props: ["dgn_bunk_bed"] },
          { name: "WINE CELLAR & BAR", x: 580, y: 200, w: 440, h: 220, floor: "wood", props: ["dgn_barrels_cluster", "dgn_table_feast"] },
        ],
      },
      butcher_bakery_row: {
        title: "HIGH-STREET MERCHANT SHOPFRONT ROW",
        lawn: "#BEB696",
        rooms: [
          { name: "MASTER BAKERY & OVEN", x: 200, y: 300, w: 360, h: 380, floor: "stone", props: ["dgn_hearth_fireplace", "dgn_sacks_grain"] },
          { name: "APOTHECARY & HERBS", x: 600, y: 300, w: 380, h: 380, floor: "wood", props: ["dgn_alchemy_table", "dgn_crates_supply"] },
          { name: "TAILOR & SILK DRAPER", x: 1020, y: 300, w: 380, h: 380, floor: "carpet", props: ["dgn_rug_ornate", "dgn_table_feast"] },
        ],
      },
      hunting_lodge: {
        title: "HIGHLAND TIMBER HUNTING LODGE",
        lawn: "#9EB284",
        rooms: [
          { name: "TROPHY FEAST HALL", x: 420, y: 280, w: 640, h: 360, floor: "wood", props: ["dgn_hearth_fireplace", "dgn_table_feast", "dgn_weapon_rack"] },
          { name: "HUNTERS' BUNKHOUSE", x: 1060, y: 280, w: 320, h: 360, floor: "wood", props: ["dgn_bunk_bed"] },
          { name: "SMOKEHOUSE & KENNEL", x: 200, y: 320, w: 220, h: 320, floor: "straw", props: ["dgn_barrels_cluster", "dgn_crates_supply"] },
        ],
      },
      ritual_temple_interior: {
        title: "HIGH SANCTUARY TEMPLE & RELIQUARY",
        lawn: "#B2B49E",
        rooms: [
          { name: "GRAND PROCESSIONAL NAVE", x: 460, y: 420, w: 680, h: 360, floor: "marble", props: ["dgn_mosaic_floor", "dgn_candelabra_gold"] },
          { name: "HIGH ALTAR APSE", x: 560, y: 160, w: 480, h: 260, floor: "carpet", props: ["dgn_altar_blood", "fx_hanging_brazier"] },
          { name: "WEST VESTRY", x: 220, y: 260, w: 240, h: 380, floor: "wood", props: ["dgn_lectern_tome"] },
          { name: "EAST RELIQUARY VAULT", x: 1140, y: 260, w: 240, h: 380, floor: "stone", props: ["dgn_reliquary_case", "dgn_chest_gold"] },
        ],
      },
    };
    const INT_PLANS = Object.keys(INT_BLUEPRINTS);
    const activePlan = plan && plan !== "random" && INT_BLUEPRINTS[plan] ? plan : rng.pick(INT_PLANS);
    this.interiorPlan = activePlan;
    const bp = INT_BLUEPRINTS[activePlan];

    const octx = this.modeOverlayCtx;
    octx.clearRect(0, 0, this.mapW, this.mapH);
    octx.save();

    octx.fillStyle = bp.lawn || "#B6BC8E";
    octx.fillRect(0, 0, this.mapW, this.mapH);
    for (let i = 0; i < 20; i++) {
      const gx = rng.range(0, this.mapW), gy = rng.range(0, this.mapH), rad = rng.range(90, 220);
      const g = octx.createRadialGradient(gx, gy, 10, gx, gy, rad);
      g.addColorStop(0, i % 2 === 0 ? "rgba(138,154,96,0.18)" : "rgba(210,198,148,0.16)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      octx.fillStyle = g;
      octx.beginPath(); octx.arc(gx, gy, rad, 0, Math.PI * 2); octx.fill();
    }

    if (activePlan !== "ship_galleon_decks") {
      octx.lineCap = "round"; octx.lineJoin = "round";
      octx.strokeStyle = "rgba(218, 206, 178, 0.72)";
      octx.lineWidth = 58;
      octx.beginPath(); octx.moveTo(0, this.mapH - 80); octx.lineTo(this.mapW, this.mapH - 80); octx.stroke();
    }

    const rooms = bp.rooms;
    octx.save();
    octx.shadowColor = "rgba(18, 24, 14, 0.52)";
    octx.shadowBlur = 22;
    octx.shadowOffsetX = 10;
    octx.shadowOffsetY = 12;
    octx.fillStyle = "#3E2E1E";
    for (const r of rooms) octx.fillRect(r.x - 8, r.y - 8, r.w + 16, r.h + 16);
    octx.restore();

    const addProp = (ids, x, y, sc = 0.36) => {
      const def = ids.map((id) => STAMP_BY_ID[id]).find(Boolean);
      if (def) this.stamps.push({ id: `int_${this.stamps.length}_${Math.random().toString(36).slice(2, 5)}`, stampId: def.id, x, y, scale: sc, rotation: 0, flipX: rng.next() > 0.5, opacity: 1 });
    };

    for (const r of rooms) {
      octx.save();
      octx.beginPath(); octx.rect(r.x, r.y, r.w, r.h); octx.clip();
      octx.fillStyle = r.floor === "marble" ? "#E2E4E6" : r.floor === "carpet" ? "#7C2C2A" : r.floor === "straw" ? "#D8CCA0" : r.floor === "stone" ? "#9FA3A8" : "#B8996B";
      octx.fillRect(r.x, r.y, r.w, r.h);

      if (r.floor === "wood" || r.floor === "straw") {
        octx.strokeStyle = "rgba(62, 42, 22, 0.22)";
        octx.lineWidth = 1;
        for (let px = r.x; px < r.x + r.w; px += 12) {
          octx.beginPath(); octx.moveTo(px, r.y); octx.lineTo(px, r.y + r.h); octx.stroke();
        }
      } else if (r.floor === "marble" || r.floor === "stone") {
        octx.strokeStyle = "rgba(60, 68, 78, 0.24)";
        octx.lineWidth = 1;
        for (let px = r.x; px < r.x + r.w; px += 28) {
          octx.beginPath(); octx.moveTo(px, r.y); octx.lineTo(px, r.y + r.h); octx.stroke();
        }
        for (let py = r.y; py < r.y + r.h; py += 28) {
          octx.beginPath(); octx.moveTo(r.x, py); octx.lineTo(r.x + r.w, py); octx.stroke();
        }
      }
      octx.shadowColor = "rgba(0,0,0,0.45)";
      octx.shadowBlur = 10;
      octx.strokeStyle = "#3A2A1A";
      octx.lineWidth = 6;
      octx.strokeRect(r.x, r.y, r.w, r.h);
      octx.restore();

      octx.strokeStyle = "#3E2E1E";
      octx.lineWidth = 9;
      octx.strokeRect(r.x, r.y, r.w, r.h);
      octx.strokeStyle = "#8C7454";
      octx.lineWidth = 3;
      octx.strokeRect(r.x, r.y, r.w, r.h);

      this.labels.push({
        id: `int_lb_${r.name}`,
        text: r.name,
        x: r.x + r.w * 0.5,
        y: r.y + 24,
        style: "city",
        size: 13,
        curve: 0,
        rotation: 0,
      });

      const pList = r.props || [];
      pList.forEach((pid, idx) => {
        const px = r.x + r.w * ((idx + 1) / (pList.length + 1));
        const py = r.y + r.h * 0.56;
        addProp([pid], px, py, 0.38);
      });
    }
    octx.restore();

    if (activePlan !== "ship_galleon_decks") {
      for (const [tx, ty] of [[1460, 180], [1460, 820], [100, 840], [100, 220]]) {
        addProp(["for_white_birch", "nb_forest_pine", "for_mossy_glade"], tx, ty, rng.range(0.50, 0.65));
      }
    }

    this.resolveLabelCollisions();
    this.resolveLabelStampCollisions();
    this.mapTitle = bp.title;
    this.mapSubtitle = "Architectural Interior Floorplan — 5ft Scale";
    this.dirtyTerrain = true;
    this.pushHistory();
    this.render();
  }

  generateWildernessCamp({ seed = cryptoSeed(), culture = "mixed", plan = "random" } = {}) {
    this.resetDrawing({generate:true});
    this.studioMode = "camp";
    this.seed = Number(seed) || cryptoSeed();
    this.culture = culture || "mixed";
    this.dungeonFeatures = [];
    this.dungeonMeta = null;
    this.settings.showGrid = "square";
    this.settings.showRhumbLines = false;
    this.stamps = [];
    this.splines = [];
    this.labels = [];
    this.plots = [];
    this.biomeCtx.clearRect(0, 0, this.mapW, this.mapH);
    this.heightmap.fill(0.65);

    const CAMP_THEMES = {
      woodland_clearing: { title: "WOODLAND ENCAMPMENT", bg: "#C5D4A4", clear: "rgba(196,174,142,0.92)", creek: true, road: false, wall: false, trees: ["nb_forest_pine", "for_white_birch", "for_mossy_glade"], center: ["fx_stone_campfire", "dgn_firepit_camp"] },
      bandit_ambush_road: { title: "BANDIT AMBUSH ROAD", bg: "#B8C894", clear: "rgba(186,166,134,0.85)", creek: false, road: true, wall: false, trees: ["nb_forest_pine", "for_white_birch"], center: ["dgn_cart_supply", "fx_stone_campfire"] },
      river_crossing_ford: { title: "RIVER FORD WATCHFIRE", bg: "#BFD09E", clear: "rgba(196,180,148,0.88)", creek: true, road: true, wall: false, trees: ["for_white_birch", "for_mossy_glade"], center: ["fx_stone_campfire"] },
      ancient_ruin_bivouac: { title: "STANDING STONES BIVOUAC", bg: "#BFC49E", clear: "rgba(198,190,168,0.90)", creek: false, road: false, wall: false, trees: ["for_white_birch", "nb_ruin_keep"], center: ["fx_stone_campfire", "dgn_obelisk_runic"] },
      mountain_pass_camp: { title: "ALPINE RIDGE BIVOUAC", bg: "#C4BEB2", clear: "rgba(186,178,166,0.92)", creek: false, road: true, wall: false, trees: ["nb_forest_pine", "dgn_stalagmite_rock"], center: ["fx_stone_campfire", "fx_bonfire_pyre"] },
      desert_caravan_circle: { title: "OASIS CARAVAN CIRCLE", bg: "#E4CC98", clear: "rgba(218,192,138,0.90)", creek: false, road: true, wall: false, trees: ["nb_forest_oasis", "dgn_crates_supply"], center: ["fx_stone_campfire", "dgn_well_dungeon"] },
      siege_war_camp: { title: "FORTIFIED SIEGE WAR-CAMP", bg: "#BFC698", clear: "rgba(190,170,136,0.94)", creek: false, road: true, wall: true, trees: ["nb_forest_pine"], center: ["fx_bonfire_pyre", "dgn_banner_war"] },
      swamp_hummock: { title: "MISTY CYPRESS HUMMOCK", bg: "#8CA07A", clear: "rgba(148,144,114,0.88)", creek: true, road: false, wall: false, trees: ["for_mossy_glade", "dgn_moss_vines"], center: ["fx_stone_campfire", "fx_emerald_wisp"] },
      coastal_smuggler_cove: { title: "SMUGGLERS' SEA COVE", bg: "#D4C69C", clear: "rgba(218,204,166,0.92)", creek: true, road: false, wall: false, trees: ["nb_forest_pine", "dgn_barrels_cluster"], center: ["fx_stone_campfire", "dgn_crates_supply"] },
      frozen_tundra_camp: { title: "FROZEN TUNDRA SHELTER", bg: "#DCE6EE", clear: "rgba(216,226,236,0.90)", creek: false, road: false, wall: false, trees: ["nb_forest_pine"], center: ["fx_bonfire_pyre", "fx_stone_campfire"] },
      autumn_shrine_glade: { title: "CRIMSON MAPLE SHRINE GLADE", bg: "#D4B888", clear: "rgba(218,186,142,0.88)", creek: true, road: false, wall: false, trees: ["for_autumn_maple", "for_white_birch"], center: ["fx_hanging_brazier", "dgn_fountain_stone"] },
      volcanic_ash_camp: { title: "OBSIDIAN ASH OUTCROP", bg: "#68605C", clear: "rgba(92,82,76,0.92)", creek: false, road: false, wall: false, trees: ["dgn_rubble_pile", "dgn_crystal_crimson"], center: ["dgn_lava_pool", "fx_bonfire_pyre"] },
      bridge_toll_outpost: { title: "BRIDGEHEAD TOLL OUTPOST", bg: "#BFCBA0", clear: "rgba(194,178,144,0.88)", creek: true, road: true, wall: true, trees: ["for_white_birch"], center: ["fx_stone_campfire", "dgn_barrels_cluster"] },
      pilgrim_waystation: { title: "PILGRIM WAYSIDE CHAPEL", bg: "#C8D2A4", clear: "rgba(208,192,158,0.90)", creek: false, road: true, wall: false, trees: ["for_white_birch", "for_autumn_maple"], center: ["dgn_well_dungeon", "fx_iron_lantern"] },
      logging_camp_clearing: { title: "TIMBER LOGGING CLEARING", bg: "#B8C892", clear: "rgba(192,168,132,0.94)", creek: true, road: true, wall: false, trees: ["nb_forest_pine", "for_white_birch"], center: ["fx_stone_campfire", "dgn_workbench_carp"] },
      fey_mushroom_ring: { title: "MOONLIT FEY MUSHROOM RING", bg: "#9CB498", clear: "rgba(164,192,172,0.88)", creek: true, road: false, wall: false, trees: ["for_mossy_glade", "dgn_mushroom_glow"], center: ["fx_emerald_wisp", "dgn_fountain_stone"] },
      graveyard_vigil: { title: "OLD GRAVEYARD WATCHFIRE", bg: "#A4AA96", clear: "rgba(168,164,150,0.90)", creek: false, road: true, wall: true, trees: ["nb_forest_pine", "dgn_coffin_open"], center: ["fx_stone_campfire", "dgn_sarcophagus_king"] },
      waterfall_grotto_camp: { title: "WATERFALL GROTTO BIVOUAC", bg: "#AFC89E", clear: "rgba(186,178,150,0.90)", creek: true, road: false, wall: false, trees: ["for_mossy_glade", "nb_forest_pine"], center: ["fx_stone_campfire", "dgn_crystal_blue"] },
      nomad_steppe_yurts: { title: "STEPPE NOMAD YURT CIRCLE", bg: "#D4C88E", clear: "rgba(216,202,152,0.90)", creek: false, road: false, wall: false, trees: ["rur_sheep_pasture", "for_white_birch"], center: ["fx_bonfire_pyre", "fx_stone_campfire"] },
      shipwreck_beach_camp: { title: "SHIPWRECK SHOALS SURVIVOR CAMP", bg: "#DFC99B", clear: "rgba(222,204,162,0.92)", creek: true, road: false, wall: false, trees: ["dgn_barrels_cluster", "dgn_crates_supply"], center: ["fx_bonfire_pyre", "fx_stone_campfire"] },
    };
    const rng = new SeededRNG(this.seed);
    const CAMP_PLANS = Object.keys(CAMP_THEMES);
    const activePlan = plan && plan !== "random" && CAMP_THEMES[plan] ? plan : rng.pick(CAMP_PLANS);
    this.campPlan = activePlan;
    const ct = CAMP_THEMES[activePlan];

    const octx = this.modeOverlayCtx;
    octx.clearRect(0, 0, this.mapW, this.mapH);
    octx.save();

    // A translucent wash keeps the paper and palette visible underneath.
    octx.globalAlpha = 0.7;
    octx.fillStyle = ct.bg;
    octx.fillRect(0, 0, this.mapW, this.mapH);
    octx.globalAlpha = 1;

    const clX = this.mapW * rng.range(0.38, 0.56);
    const clY = this.mapH * rng.range(0.44, 0.56);
    const clrGrad = octx.createRadialGradient(clX, clY, 40, clX, clY, 310);
    clrGrad.addColorStop(0, ct.clear);
    clrGrad.addColorStop(0.62, ct.clear.replace(/[\d.]+\)$/, "0.68)"));
    clrGrad.addColorStop(1, "rgba(0,0,0,0)");
    octx.fillStyle = clrGrad;
    octx.beginPath(); octx.arc(clX, clY, 310, 0, Math.PI * 2); octx.fill();

    const creekPts = [];
    if (ct.creek) {
      const baseX = this.mapW * rng.range(0.68, 0.80);
      for (let y = -20; y <= this.mapH + 20; y += 70) {
        creekPts.push({ x: baseX + Math.sin(y * 0.007 + this.seed) * 90, y });
      }
      this.splines.push({ id: "camp_creek", type: "river", points: creekPts, width: 12 });
    }
    if (ct.road) {
      this.splines.push({
        id: "camp_road",
        type: "road",
        width: 4.5,
        points: [
          { x: 40, y: clY + rng.range(-120, 120) },
          { x: clX, y: clY + 95 },
          { x: this.mapW - 40, y: clY + rng.range(-120, 120) },
        ],
      });
    }
    if (ct.wall) {
      const wPts = [];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        wPts.push({ x: clX + Math.cos(a) * 240, y: clY + Math.sin(a) * 190 });
      }
      this.splines.push({ id: "camp_palisade", type: "wall_palisade", closed: true, width: 8, points: wPts });
    }
    octx.restore();

    const put = (ids, x, y, sc = 0.36, rot = 0) => {
      const def = ids.map((id) => STAMP_BY_ID[id]).find(Boolean);
      if (def) this.stamps.push({ id: `cmp_${this.stamps.length}_${Math.random().toString(36).slice(2, 5)}`, stampId: def.id, x, y, scale: sc, rotation: rot, flipX: rng.next() > 0.5, opacity: 1 });
    };
    put(ct.center, clX, clY, 0.36);
    const tentCount = activePlan === "siege_war_camp" || activePlan === "nomad_steppe_yurts" ? 7 : 5;
    for (let i = 0; i < tentCount; i++) {
      const a = (i / tentCount) * Math.PI * 2 + 0.4;
      put(["nb_topdown_pavilion", "dgn_tent_underground"], clX + Math.cos(a) * 125, clY + Math.sin(a) * 100, rng.range(0.32, 0.40), Math.round((a * 180) / Math.PI));
    }
    put(["dgn_crates_supply", "dgn_barrels_cluster"], clX + 74, clY + 58, 0.32);

    const dens = Math.max(0.25, Math.min(1.0, this.settings.objectDensity ?? 0.62));
    const treePool = ct.trees.map((id) => STAMP_BY_ID[id]).filter(Boolean);
    const fallbackTrees = ["nb_forest_pine", "for_white_birch"].map((id) => STAMP_BY_ID[id]).filter(Boolean);
    const activeTrees = treePool.length ? treePool : fallbackTrees;
    const maxTries = Math.round(200 * dens);
    for (let t = 0; t < maxTries; t++) {
      const tx = rng.range(45, this.mapW - 45);
      const ty = rng.range(55, this.mapH - 45);
      if (Math.hypot(tx - clX, ty - clY) < 235) continue;
      if (creekPts.some((p) => Math.hypot(p.x - tx, p.y - ty) < 62)) continue;
      if (this.hasSplineOrGateCollision(tx, ty, { wallPad: 36, roadPad: 28, gatePad: 0 })) continue;
      if (this.stamps.some((s) => Math.hypot(s.x - tx, s.y - ty) < 64)) continue;
      const def = rng.pick(activeTrees);
      if (def) this.stamps.push({ id: `cmp_tr_${t}`, stampId: def.id, x: tx, y: ty, scale: rng.range(0.38, 0.56), rotation: 0, flipX: rng.next() > 0.5, opacity: 1 });
    }

    this.mapTitle = ct.title;
    this.mapSubtitle = "Wilderness Encounter Battlemap — 5ft Scale";
    this.dirtyTerrain = true;
    this.pushHistory();
    this.render();
  }

  generateDendriticRivers({ density = 4, startWidth = 1.6, endWidth = 6.2 } = {}) {
    const rng = new SeededRNG(this.seed + Math.floor(Math.random() * 9999));
    // Remove old rivers, keep roads/borders/walls
    this.splines = this.splines.filter((s) => s.type !== "river");
    const mainCount = Math.max(1, Math.min(10, Math.round(density)));
    const mainRivers = [];

    const traceDownhill = (sx, sy) => {
      const pts = [{ x: sx, y: sy }];
      let cx = sx, cy = sy;
      let prevAng = rng.range(0, Math.PI * 2);
      for (let step = 0; step < 52; step++) {
        let bestX = cx, bestY = cy, bestH = this.sampleHeight(cx, cy), found = false;
        for (let a = 0; a < 12; a++) {
          const ang = (a / 12) * Math.PI * 2;
          const nx = cx + Math.cos(ang) * 24;
          const ny = cy + Math.sin(ang) * 24;
          if (nx < 30 || nx > this.mapW - 30 || ny < 30 || ny > this.mapH - 30) continue;
          const nh = this.sampleHeight(nx, ny);
          if (nh < bestH) { bestH = nh; bestX = nx; bestY = ny; prevAng = ang; found = true; }
        }
        if (!found) {
          prevAng += rng.range(-0.45, 0.45);
          bestX = cx + Math.cos(prevAng) * 22;
          bestY = cy + Math.sin(prevAng) * 22;
        }
        cx = bestX; cy = bestY;
        pts.push({ x: cx, y: cy });
        if (this.sampleHeight(cx, cy) <= this.seaLevel - 0.01) break;
        if (cx < 32 || cx > this.mapW - 32 || cy < 32 || cy > this.mapH - 32) break;
      }
      return pts;
    };

    for (let r = 0; r < mainCount; r++) {
      let best = null, bestH = -1;
      for (let t = 0; t < 75; t++) {
        const x = rng.range(120, this.mapW - 120);
        const y = rng.range(120, this.mapH - 120);
        const h = this.sampleHeight(x, y);
        if (h > bestH && h > this.seaLevel + 0.14 && !mainRivers.some((m) => Math.hypot(m.points[0].x - x, m.points[0].y - y) < 160)) {
          bestH = h; best = { x, y };
        }
      }
      if (!best) continue;
      const pts = traceDownhill(best.x, best.y);
      if (pts && pts.length >= 6) {
        const sp = { id: `rv_main_${Date.now()}_${r}`, type: "river", points: pts, width: endWidth };
        this.splines.push(sp);
        mainRivers.push(sp);

        // Sprout 1-2 branching dendritic tributaries joining the main trunk!
        const numTribs = rng.int(1, 2);
        for (let tb = 0; tb < numTribs; tb++) {
          const joinIdx = Math.floor(pts.length * rng.range(0.32, 0.70));
          const jp = pts[joinIdx];
          if (!jp) continue;
          const side = tb % 2 === 0 ? 1 : -1;
          const prev = pts[Math.max(0, joinIdx - 1)];
          const ang = Math.atan2(jp.y - prev.y, jp.x - prev.x) - side * rng.range(0.65, 1.15);
          const tPts = [];
          let tx = jp.x, ty = jp.y;
          const segs = rng.int(5, 9);
          for (let s = 0; s < segs; s++) {
            tPts.unshift({ x: tx, y: ty });
            const a2 = ang + Math.sin(s * 0.9) * 0.35;
            tx -= Math.cos(a2) * rng.range(18, 28);
            ty -= Math.sin(a2) * rng.range(18, 28);
            if (tx < 40 || tx > this.mapW - 40 || ty < 40 || ty > this.mapH - 40) break;
            if (this.sampleHeight(tx, ty) <= this.seaLevel + 0.02) break;
          }
          if (tPts.length >= 4) {
            this.splines.push({ id: `rv_trib_${Date.now()}_${r}_${tb}`, type: "river", points: tPts, width: Math.max(1.2, startWidth + 1.4) });
          }
        }
      }
    }
    this.pushHistory();
    this.render();
    return this.splines.filter((s) => s.type === "river").length;
  }

  alignStampToNearestEdge(st) {
    if (!st) return false;
    let bestD = Infinity, bestAng = null;
    for (const sp of this.splines) {
      if (!sp.points || sp.points.length < 2) continue;
      for (let i = 0; i < sp.points.length - 1; i++) {
        const a = sp.points[i], b = sp.points[i + 1];
        const dx = b.x - a.x, dy = b.y - a.y;
        const lenSq = dx * dx + dy * dy || 1;
        const t = Math.max(0, Math.min(1, ((st.x - a.x) * dx + (st.y - a.y) * dy) / lenSq));
        const px = a.x + t * dx, py = a.y + t * dy;
        const d = Math.hypot(st.x - px, st.y - py);
        if (d < bestD) { bestD = d; bestAng = Math.atan2(dy, dx); }
      }
    }
    if (bestAng === null) return false;
    st.rotation = Math.round(((bestAng * 180) / Math.PI) / 5) * 5;
    this.pushHistory();
    this.render();
    return true;
  }

  hitTestAll(mapX, mapY) {
    const hits = [];
    const isPlayerView = this.viewMode === "player";
    for (let i = this.labels.length - 1; i >= 0; i--) {
      const lb = this.labels[i];
      if (!this.settings.showLabels || (this.viewMode === "player" && lb.dmOnly)) continue;
      if (isPlayerView && lb.dmOnly) continue;
      const lines = (lb.text || "").split(/\r?\n/);
      const maxLen = Math.max(...lines.map((s) => s.length), 3);
      const halfW = maxLen * lb.size * 0.38 + 22;
      const halfH = (lines.length * lb.size * 1.18) * 0.55 + 10;
      if (Math.abs(mapX - lb.x) < halfW && Math.abs(mapY - lb.y) < halfH) {
        hits.push({ kind: "label", id: lb.id, label: `✒ ${lb.text.slice(0, 22)}`, entity: lb });
      }
    }
    const sorted = [...this.stamps].sort((a, b) => b.y - a.y);
    for (const st of sorted) {
      if (!this.isStampVisible(st) || this.isStampLocked(st)) continue;
      const def = STAMP_BY_ID[st.stampId];
      if (!def) continue;
      if (isPlayerView && (st.dmOnly || def.dmOnly)) continue;
      if (this.containsStamp(st, def, mapX, mapY)) {
        hits.push({ kind: "stamp", id: st.id, label: `⛰ ${def.name.slice(0, 22)}`, entity: st });
      }
    }
    for (let i = this.splines.length - 1; this.settings.showSplines && i >= 0; i--) {
      const sp = this.splines[i];
      for (let j = 0; j < sp.points.length - 1; j++) {
        const a = sp.points[j], b = sp.points[j + 1];
        const dx = b.x - a.x, dy = b.y - a.y;
        const lenSq = dx * dx + dy * dy || 1;
        const t = Math.max(0, Math.min(1, ((mapX - a.x) * dx + (mapY - a.y) * dy) / lenSq));
        if (Math.hypot(mapX - (a.x + t * dx), mapY - (a.y + t * dy)) < 12) {
          hits.push({ kind: "spline", id: sp.id, label: `〰 ${sp.type}`, entity: sp });
          break;
        }
      }
    }
    return hits;
  }
}
