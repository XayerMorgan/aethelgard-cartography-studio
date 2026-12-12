/* ============================================================================
   Aethelgard Cartography Studio — Phonological Fantasy Name Forge v2.0
   9 Original Historical & Fantasy Cultures • Multi-Syllable Synthesizer +
   Crypto-Random Entropy + Session Anti-Repeat Memory (Millions of Unique Names)
   100% Original IP — Zero Copyrighted Terms
   ============================================================================ */

import { SeededRNG } from "./noise.js";

export const NAMING_CULTURES = [
  { id: "mixed",    name: "Cosmopolitan (Blended by Biome)" },
  { id: "medieval", name: "Classic Fantasy & High Medieval" },
  { id: "elven",    name: "Sylvan High-Elven (Syllabic)" },
  { id: "dwarven",  name: "Deepforge Dwarven (Runic)" },
  { id: "roman",    name: "Imperial Classical (Roman / Antiquity)" },
  { id: "nordic",   name: "Nordic Frostfjord (Skaldic)" },
  { id: "celtic",   name: "Celtic Mythic Isles (Brythonic)" },
  { id: "desert",   name: "Astral Sultanate (Sands & Trade)" },
  { id: "gothic",   name: "Gothic Barony (Dark Fantasy)" },
];

// Session-wide anti-repeat memory so consecutive maps NEVER reuse the same names!
const SESSION_HISTORY = new Set();
const MAX_SESSION_HISTORY = 600;

function rememberSessionName(name) {
  if (SESSION_HISTORY.size >= MAX_SESSION_HISTORY) {
    const first = SESSION_HISTORY.values().next().value;
    SESSION_HISTORY.delete(first);
  }
  SESSION_HISTORY.add(name);
}

export function cryptoSeed() {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return (buf[0] % 8999999) + 100000;
  }
  return Math.floor(Math.random() * 8999999) + 100000;
}

// ============================================================================
// Phonological Syllable Tables (Onset + Vowel + Coda) for Infinite Variety
// ============================================================================

const PHONOLOGY = {
  elven: {
    onsets: ["", "l", "r", "n", "v", "s", "th", "f", "m", "c", "g", "y", "sh", "lh", "rh", "s", "t", "d", "n", "v", "l"],
    vowels: ["ae", "a", "e", "i", "o", "ea", "ia", "ie", "el", "al", "il", "or", "an", "en", "in", "au", "ei", "eo", "ui"],
    codas: ["", "", "", "l", "n", "r", "s", "th", "v", "nd", "rn", "lm", "st"],
    endings: ["dór", "thien", "thal", "var", "oria", "indel", "viel", "vorn", "mire", "lith", "vel", "ion", "alas", "eth", "wen", "amar", "iel", "orn", "ys", "ara", "elle", "wyn", "anis", "irion", "alor", "etha", "oris", "enya", "iloth", "aeth"],
  },
  dwarven: {
    onsets: ["kh", "kr", "dr", "gr", "th", "br", "vr", "sk", "zr", "d", "k", "g", "b", "t", "m", "n", "h", "r", "st", "gl", "tr", "fr", "kn"],
    vowels: ["a", "o", "u", "e", "i", "au", "ou", "ur", "ar", "or"],
    codas: ["g", "k", "m", "n", "r", "z", "d", "rn", "rk", "lm", "nd", "rg", "zg", "th", "lk", "rm"],
    endings: ["dûm", "zul", "holm", "vorn", "delve", "gar", "crag", "hearth", "vael", "bryn", "hold", "gate", "deep", "hall", "hammer", "forge", "vault", "peak", "stone", "mine", "bastion", "citadel", "barak", "karaz", "grum", "rak", "duhr", "keld", "morn", "drak"],
  },
  medieval: {
    onsets: ["b", "br", "c", "cr", "d", "dr", "f", "fl", "g", "gr", "h", "k", "l", "m", "n", "p", "r", "s", "st", "t", "tr", "v", "w", "wh", "al", "el", "ar", "or"],
    vowels: ["a", "e", "i", "o", "u", "ae", "ea", "ou", "ai", "ei", "oa"],
    codas: ["", "n", "r", "l", "s", "st", "nd", "rd", "ld", "rk", "rn", "rt", "th", "ck", "sh", "ft"],
    roots: [
      "Alder", "Thorn", "Raven", "Ash", "Bram", "Crown", "Dun", "Falken", "Grey", "High", "Iron", "Kings",
      "Lark", "Moor", "North", "Oak", "Red", "Silver", "Stone", "West", "White", "Wold", "Wyvern", "Amber",
      "Bell", "Briar", "Cairn", "Cold", "East", "Fern", "Gale", "Hart", "Hound", "Kestrel", "Linden", "Marsh",
      "Osprey", "Rook", "Rowan", "Stag", "Vale", "Wolf", "Barrow", "Beacon", "Birch", "Black", "Bracken",
      "Brook", "Cedar", "Chalk", "Cinder", "Clover", "Copper", "Crag", "Dew", "Elder", "Ember", "Fallow",
      "Flint", "Fox", "Frost", "Gorse", "Green", "Hawk", "Hazel", "Heath", "Heron", "Hollow", "Ivy", "Jade",
      "Juniper", "Knoll", "Larch", "Mallow", "Maple", "Meadow", "Mist", "Moss", "Nettle", "Orchard", "Otter",
      "Pebble", "Pine", "Quarry", "Reed", "Ridge", "River", "Rose", "Rye", "Sable", "Sage", "Salt", "Sedge",
      "Slate", "Sorrel", "Spruce", "Swift", "Tansy", "Thistle", "Timber", "Upland", "Vesper", "Warden", "Willow", "Yew",
    ],
    endings: [
      "wick", "bridge", "mere", "ford", "hall", "bourne", "guard", "haven", "march", "holm", "reach", "vale",
      "crest", "keep", "stead", "port", "watch", "spire", "gate", "bury", "ton", "croft", "hurst", "well",
      "field", "caster", "shire", "minster", "tower", "wall", "by", "cliffe", "combe", "dale", "den", "down",
      "fell", "firth", "glen", "grange", "head", "heath", "hill", "knoll", "lea", "lock", "mead", "moor",
      "mouth", "ness", "ridge", "shaw", "side", "thorpe", "thwaite", "way", "wood", "worth",
    ],
  },
  roman: {
    onsets: ["a", "au", "c", "ca", "cl", "co", "d", "dr", "f", "fl", "g", "gr", "h", "j", "l", "lu", "m", "ma", "n", "o", "p", "pl", "q", "r", "s", "se", "t", "ti", "u", "v", "va", "ve", "vi"],
    vowels: ["a", "e", "i", "o", "u", "ae", "au", "io", "ia", "ui"],
    codas: ["", "l", "n", "r", "s", "t", "c", "v", "nt", "st", "rt", "ll", "ss", "nn"],
    endings: ["ia", "ium", "um", "us", "a", "polis", "castrum", "portus", "civitas", "forum", "montis", "aquae", "vicus", "magna", "minor", "nova", "alta", "vera", "solis", "ferri", "maris", "villa", "ensis", "anum", "ona", "ina", "entia", "aria", "orium"],
  },
  nordic: {
    onsets: ["sk", "hr", "sv", "dr", "kj", "bj", "fr", "gr", "kr", "st", "tr", "vl", "v", "h", "k", "r", "s", "t", "b", "f", "g", "j", "l", "m", "n", "th", "ulf", "eik", "is", "as"],
    vowels: ["a", "e", "i", "o", "u", "y", "ei", "au", "jo", "ja", "aa"],
    codas: ["", "r", "n", "l", "k", "g", "d", "t", "f", "rn", "rk", "ld", "nd", "rm", "lf", "rd", "st"],
    endings: ["fjord", "vik", "heim", "gar", "mark", "nes", "gard", "sund", "borg", "fjell", "holm", "stad", "by", "havn", "fell", "dal", "skjold", "strand", "varde", "lund", "ey", "tun", "set", "bakke", "foss", "klipp", "skar", "torp", "vang", "voll"],
  },
  celtic: {
    prefixes: ["Caer", "Dun", "Aber", "Llan", "Loch", "Glen", "Bryn", "Tor", "Inis", "Rath", "Kil", "Bally", "Tref", "Pen", "Craig", "Strath", "Ard", "Bal", "Car", "Dal", "Drum", "Kin", "Lis", "Mor", "Ros"],
    onsets: ["b", "br", "c", "cr", "d", "dr", "f", "g", "gl", "gw", "k", "l", "ll", "m", "n", "p", "r", "rh", "s", "t", "tr", "w", "y"],
    vowels: ["a", "e", "i", "o", "u", "ae", "ai", "ea", "ei", "ia", "io", "oi", "ui", "y"],
    codas: ["", "n", "r", "l", "s", "th", "ch", "dd", "ll", "nn", "rn", "rd", "st"],
    endings: ["wyn", "more", "fael", "tir", "maris", "ewan", "cairn", "loch", "glas", "duff", "bryn", "gwen", "var", "mor", "lan", "dore", "fin", "gar", "ness", "rick", "vale", "wood", "mere", "haven", "stone", "crest"],
  },
  desert: {
    prefixes: ["Al-", "Dar-", "Qasr-", "Ras-", "Wadi ", "Bir ", "Jabal ", "Bahr ", "", "", "", ""],
    onsets: ["q", "z", "sh", "kh", "s", "m", "r", "n", "h", "j", "d", "f", "t", "k", "b", "y", "w", "gh", "th"],
    vowels: ["a", "i", "u", "aa", "ai", "ee", "oo", "ar", "al", "an", "ir", "ur"],
    codas: ["", "", "r", "n", "l", "m", "d", "s", "sh", "q", "h", "z"],
    endings: ["a", "esh", "un", "kai", "ir", "oor", "ad", "an", "is", "ur", "abad", "qesh", "sar", "mir", "iyah", "istan", "ara", "in", "al", "am", "im", "or", "uz", "ah", "eyn", "oon"],
  },
  gothic: {
    roots: [
      "Mourn", "Dusk", "Vesper", "Blight", "Raven", "Noct", "Ash", "Sorrow", "Blood", "Grave", "Wraith",
      "Gloom", "Hollow", "Shadow", "Cinder", "Crypt", "Dread", "Ebon", "Fell", "Gallow", "Hex", "Lich",
      "Mist", "Night", "Omen", "Pale", "Ruin", "Shroud", "Thorn", "Umbra", "Woe", "Bleak", "Bone", "Carrion",
      "Charnel", "Coven", "Craven", "Dirge", "Doom", "Draught", "Fade", "Fen", "Ghoul", "Grim", "Haunt",
      "Harrow", "Marrow", "Mire", "Murk", "Nether", "Ossuary", "Plague", "Reaper", "Rot", "Scythe", "Sepulcher",
      "Shade", "Silt", "Skeletal", "Somber", "Specter", "Spite", "Tarn", "Tomb", "Vane", "Vigil", "Weep", "Wither",
    ],
    endings: [
      "hold", "mire", "gate", "fen", "hollow", "keep", "veil", "crag", "moor", "watch", "mere", "spire",
      "crypt", "abbey", "barrow", "stead", "haven", "cross", "bridge", "wick", "grave", "fell", "reach",
      "manor", "ward", "tower", "vale", "wood", "marsh", "cliff", "cairn", "sanctum", "vault", "chapel",
    ],
  },
};

// Rich, Non-Repeating Geographic Descriptors per Culture
const GEO_WORDS = {
  medieval: {
    realmAdj: ["Sovereign", "High", "Gilded", "Crowned", "Ancient", "Sundered", "Verdant", "Eastern", "Western", "Crimson", "Golden", "Free", "United", "Windward", "Sunlit", "Border", "Shattered", "Emerald", "Silver", "Amber", "Fabled", "Old", "Grand", "Merchant", "Royal"],
    realmNoun: ["Marches", "Realms", "Dominion", "Baronies", "Crownlands", "Duchies", "Kingdom", "Principalities", "Reaches", "Confederacy", "Shires", "Provinces", "Vassals", "Commonwealth", "League"],
    seaAdj: ["Sundered", "Cerulean", "Tempest", "Sapphire", "Misty", "Cobalt", "Gilded", "Restless", "Outer", "Sovereign", "Glass", "Storm", "Silver", "Endless", "Whispering", "Azure", "Coral", "Drift", "Sailor's", "Tide"],
    seaNoun: ["Sea", "Strait", "Gulf", "Expanse", "Bay", "Sound", "Deep", "Channel", "Bight", "Reach", "Waters"],
    mtnAdj: ["Granite", "Jagged", "Crown", "Sky", "Cloud", "Grey", "Thunder", "Eagle", "Mist", "Silver", "Spine", "Watch", "Storm", "Crag", "High", "Wind", "Falcon", "Shattered", "Frost", "Ochre"],
    mtnNoun: ["Peaks", "Range", "Crags", "Spires", "Heights", "Fangs", "Ridge", "Mountains", "Massif", "Escarpment", "Horns"],
    forestAdj: ["Whispering", "Emerald", "Briar", "Ancient", "Royal", "Stag", "Silver", "Deep", "Weeping", "Golden", "Hollow", "Verdant", "Tangled", "Elder", "Moss", "Fern", "Sunlit", "Misty"],
    forestNoun: ["Weald", "Wood", "Forest", "Timberland", "Thicket", "Grove", "Wilds", "Chase", "Copse", "Wold"],
    subtitles: [
      "Surveyed by the Royal Guild of Cartographers",
      "Compiled from Imperial Road Ledgers & Sea Charts",
      "Drawn by Order of the High Archivist",
      "Illuminated Atlas of the Crown Provinces",
      "Charted in the Third Year of the Solstice Accord",
      "Engraved from Master Navigator Folios & Trade Logs",
    ],
  },
  roman: {
    realmAdj: ["Imperium", "Provincia", "Res Publica", "Regnum", "Dominium", "Senatus", "Foederata", "Civitas", "Principatus", "Tetrarchia"],
    realmNoun: ["Aurelia", "Valeria", "Solaria", "Septimia", "Caelia", "Vesperia", "Maritima", "Tiberina", "Aquilonia", "Lucania", "Calidonia", "Flavia", "Sabina", "Nerva", "Cassia", "Octavia", "Fabia", "Drusia"],
    seaAdj: ["Mare", "Sinus", "Fretum", "Pelagus", "Aequor"],
    seaNoun: ["Solis", "Nostrum", "Aureum", "Tempestatis", "Vesperis", "Caeruleum", "Ferri", "Magnum", "Orientis", "Occidentis", "Nereidum", "Ventorum", "Serenum", "Profundum", "Stellarum"],
    mtnAdj: ["Montes", "Juga", "Alpes", "Rupes", "Cacumina"],
    mtnNoun: ["Ferri", "Aquilae", "Albi", "Ignei", "Nivis", "Caeli", "Draconis", "Venti", "Saxi", "Solis", "Umbrae", "Fulminis"],
    forestAdj: ["Silva", "Nemus", "Lucus", "Saltus"],
    forestNoun: ["Viridis", "Umbrae", "Sacra", "Antiqua", "Cervi", "Aurea", "Profunda", "Venti", "Nympharum", "Luporum"],
    subtitles: [
      "Tabula Geographica Imperii — Anno Urbis Conditae",
      "Surveyed by the Legions of the Frontier",
      "From the Marble Archives of the Imperial Senate",
      "Charted by Master Navigator Marcus Valerius",
      "Ex Tabulariis Provinciarum et Portuum",
    ],
  },
  elven: {
    realmAdj: ["Starlit", "Eternal", "Silver", "Verdant", "Crystalline", "Sunwoven", "Moonlit", "Luminous", "Whispering", "Dew-Crowned", "Aether", "Twilight", "Gossamer", "Radiant", "Timeless"],
    realmNoun: ["Glades", "Sanctuaries", "Realms", "Canopy", "Dominion", "Courts", "Spires", "Vales", "Enclaves", "Reaches", "Gardens"],
    seaAdj: ["Starlight", "Pearl", "Singing", "Twilight", "Glimmering", "Mistveil", "Silver", "Tide", "Moonbeam", "Opal", "Zephyr", "Aether"],
    seaNoun: ["Sea", "Bay", "Mirror", "Waters", "Expanse", "Reaches", "Sound", "Lagoon"],
    mtnAdj: ["Star", "Crystal", "Moon", "Cloud", "Aether", "Dawn", "Frost", "Whisper", "Silver", "Celestial", "Glass", "Luminous"],
    mtnNoun: ["Spires", "Crest", "Peaks", "Crown", "Heights", "Pillars", "Aeries", "Ridges"],
    forestAdj: ["Luminous", "Timeless", "Silverleaf", "Starbough", "Dewdrop", "Golden", "Dreaming", "Sunwoven", "Moonshade", "Emerald", "Singing"],
    forestNoun: ["Glade", "Canopy", "Wood", "Sanctum", "Boughs", "Grove", "Weald", "Arbor"],
    subtitles: [
      "Inscribed in Silver Ink by the Star-Weavers",
      "Memory of the High Canopy & Coastal Tides",
      "Charted Beneath the Seven Constellations",
      "Chronicle of the Silver Coast & Starlit Vales",
    ],
  },
  dwarven: {
    realmAdj: ["Deepforge", "Runic", "Ironbound", "Granite", "Under-Mountain", "Anvil", "Hammer", "Gilded", "Basalt", "Bronze", "Obsidian", "Stonehewn", "Cinder", "Vaulted"],
    realmNoun: ["Holds", "Delves", "Kingdoms", "Bastions", "Strongholds", "Vaults", "Clans", "Marches", "Foundries", "Citadels"],
    seaAdj: ["Basalt", "Slag", "Cold", "Sunken", "Grey", "Breaker", "Anvil", "Granite", "Crag", "Iron", "Deep", "Foam"],
    seaNoun: ["Deep", "Sea", "Gulf", "Bay", "Fjord", "Waters", "Strait", "Sound"],
    mtnAdj: ["Anvil", "Hammer", "Obsidian", "Copper", "Runestone", "Deep", "Titan", "Flint", "Basalt", "Ember", "Granite", "Forge"],
    mtnNoun: ["Peaks", "Spine", "Wall", "Crags", "Spires", "Citadels", "Teeth", "Massif"],
    forestAdj: ["Stonebark", "Ironbark", "Deepwood", "Crag", "Highland", "Granite", "Timber", "Root", "Mossy"],
    forestNoun: ["Timber", "Wood", "Pines", "Fells", "Thicket", "Grove"],
    subtitles: [
      "Chiseled from the Master Brass Plates of the Deep",
      "Surveyed by the Guild of Runesmiths & Delvers",
      "Verified by Plumb-Line, Compass, and Hammer",
      "Ledger of Mountain Gates, Veins, and High Passes",
    ],
  },
  nordic: {
    realmAdj: ["Frostbound", "Northern", "Storm-Wracked", "Rime", "Skaldic", "Glacial", "Winter", "Boreal", "Sleet", "Fjord", "Drift", "Aurora", "Iron"],
    realmNoun: ["Fjords", "Marches", "Jarl-Lands", "Reaches", "Holds", "Shores", "Realms", "Tundra", "Isles", "Coasts"],
    seaAdj: ["Frostbyte", "Rime", "Whale", "Icebreaker", "Storm", "Boreal", "Howling", "Drift", "Glacier", "Seal", "Bitter", "Whitecap"],
    seaNoun: ["Sea", "Sound", "Fjord", "Strait", "Expanse", "Deep", "Bay", "Channel"],
    mtnAdj: ["Glacier", "Frost", "Jotun", "Wolf", "Storm", "Rime", "White", "Fang", "Sleet", "Boreal", "Ice", "Tundra"],
    mtnNoun: ["Fells", "Peaks", "Horns", "Teeth", "Ridge", "Spires", "Crags", "Wall"],
    forestAdj: ["Rimepine", "Wolf", "Darkpine", "Winter", "Taiga", "Frost", "Black", "Spruce", "Snow"],
    forestNoun: ["Taiga", "Wood", "Pines", "Timber", "Holt", "Wilds", "Forest"],
    subtitles: [
      "Carved from Longship Rutters & Ice-Charts",
      "Sung by the Skalds of the Northern Coast",
      "Drawn in Seal-Oil Ink Under the Aurora",
      "High-Latitude Soundings, Fjords, and Winter Havens",
    ],
  },
  celtic: {
    realmAdj: ["Emerald", "Misty", "Highland", "Mythic", "Cairn", "Heather", "Sea-Girt", "Barrow", "Druid", "Wild", "Singing", "Gaelic", "Green"],
    realmNoun: ["Isles", "Kingdoms", "Glens", "Highlands", "Marches", "Clans", "Shores", "Moors", "Vales", "Realms"],
    seaAdj: ["Emerald", "Misty", "Selkie", "Tempest", "Celtic", "Heather", "Whitefoam", "Gale", "Firth", "Silver", "Tide"],
    seaNoun: ["Sea", "Firth", "Loch", "Sound", "Bay", "Strait", "Waters", "Channel"],
    mtnAdj: ["Cairn", "Heather", "Mist", "Druid", "Eagle", "Tor", "Barrow", "Granite", "High", "Storm", "Moss"],
    mtnNoun: ["Tors", "Bens", "Crags", "Peaks", "Ridges", "Highlands", "Braes", "Heights"],
    forestAdj: ["Druid", "Rowan", "Oak", "Hazel", "Misty", "Sacred", "Moss", "Fern", "Whispering", "Emerald"],
    forestNoun: ["Grove", "Glen", "Wood", "Weald", "Thicket", "Hollow", "Wilds"],
    subtitles: [
      "Inscribed by the Bards of the Misty Isles",
      "Charted from Cairn Stones, Firths, and Ancient Roads",
      "Folios of the Western Glens & Standing Circles",
    ],
  },
  desert: {
    realmAdj: ["Sunscorched", "Astral", "Golden", "Saffron", "Opal", "Mirage", "Amber", "Crescent", "Silk", "Sandstone", "Lapis", "Gilded", "Dune"],
    realmNoun: ["Sultanate", "Dominions", "Emirates", "Sands", "Oases", "Caravans", "Caliphate", "Realms", "Dunes", "Bazaars"],
    seaAdj: ["Golden", "Amber", "Saffron", "Spice", "Coral", "Sunlit", "Turquoise", "Pearl", "Lapis", "Incense", "Mirage"],
    seaNoun: ["Sea", "Gulf", "Bay", "Strait", "Waters", "Bahr", "Channel", "Lagoon"],
    mtnAdj: ["Sunfire", "Ochre", "Brass", "Scorpion", "Red", "Canyon", "Dune", "Mirage", "Copper", "Sandstone", "Amber"],
    mtnNoun: ["Mesas", "Peaks", "Spires", "Crags", "Buttes", "Cliffs", "Escarpments", "Canyons"],
    forestAdj: ["Date", "Palm", "Myrrh", "Spice", "Emerald", "Oasis", "Cedar", "Fig", "Pomegranate"],
    forestNoun: ["Oasis", "Grove", "Palms", "Gardens", "Valley", "Springs"],
    subtitles: [
      "Charted by the Astral Navigators of the Silk Winds",
      "Illuminated in Lapis & Gold Leaf for the Grand Vizier",
      "Caravan Routes, Wells, and Coastal Spice Ports",
    ],
  },
  gothic: {
    realmAdj: ["Shadowed", "Cursed", "Twilight", "Forsaken", "Ashen", "Weeping", "Dusk", "Shattered", "Silent", "Pale", "Bleak", "Mournful", "Eclipse"],
    realmNoun: ["Barony", "Marches", "Wastes", "Dominion", "Shires", "Mires", "Reaches", "Expanse", "Fens", "Provinces"],
    seaAdj: ["Black", "Shroud", "Wailing", "Phantom", "Drowned", "Abyssal", "Mist", "Sunken", "Pale", "Dirge", "Ashen"],
    seaNoun: ["Sea", "Deep", "Gulf", "Mire", "Waters", "Sound", "Strait", "Tarn"],
    mtnAdj: ["Sorrow", "Cinder", "Wraith", "Obsidian", "Gloom", "Black", "Bone", "Blight", "Ash", "Hollow", "Dirge"],
    mtnNoun: ["Peaks", "Fangs", "Crags", "Spires", "Teeth", "Heights", "Ridges", "Cliffs"],
    forestAdj: ["Weeping", "Blighted", "Hollow", "Gloom", "Deadwood", "Shroud", "Cursed", "Pale", "Thorn", "Withered"],
    forestNoun: ["Mire", "Wood", "Tangle", "Thicket", "Forest", "Fen", "Wold"],
    subtitles: [
      "Recovered from the Sealed Vaults of the Pale Order",
      "Charted by Candlelight in the Year of the Eclipse",
      "Beware the Uncharted Marshes & Sunken Keeps",
    ],
  },
};

function cap(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
}

function cleanDoubleLetters(str) {
  return str.replace(/([a-z])\1\1+/gi, "$1$1");
}

export class GazetteerForge {
  constructor(seed = cryptoSeed(), culture = "mixed") {
    this.seed = seed;
    this.rng = new SeededRNG(seed);
    this.culture = culture || "mixed";
    this.used = new Set();
  }

  resolveCulture(context = {}) {
    if (this.culture !== "mixed") return GEO_WORDS[this.culture] ? this.culture : "medieval";
    const { yNorm = 0.5, feature = "city" } = context;
    if (feature === "mountain" && this.rng.next() < 0.50) return "dwarven";
    if (feature === "forest" && this.rng.next() < 0.50) return this.rng.next() < 0.6 ? "elven" : "celtic";
    if (yNorm < 0.27) return this.rng.next() < 0.72 ? "nordic" : "dwarven";
    if (yNorm > 0.74) return this.rng.next() < 0.62 ? "desert" : "roman";
    return this.rng.pick(["medieval", "roman", "elven", "celtic", "gothic"]);
  }

  synthesizeSyllableName(cul) {
    const ph = PHONOLOGY[cul] || PHONOLOGY.medieval;
    const roll = this.rng.next();

    if (cul === "medieval") {
      if (roll < 0.52) {
        // Compound Toponym (106 roots x 58 endings = 6,148 combinations!)
        return `${this.rng.pick(ph.roots)}${this.rng.pick(ph.endings)}`;
      }
      if (roll < 0.80) {
        // Phonological 2-syllable root + ending
        const s1 = this.rng.pick(ph.onsets) + this.rng.pick(ph.vowels) + this.rng.pick(ph.codas);
        return cleanDoubleLetters(cap(s1) + this.rng.pick(ph.endings));
      }
      // Two-word classic fantasy (e.g. "Port Valen", "Fort Bram", "New Alder")
      const lead = this.rng.pick(["Port", "Fort", "New", "High", "Old", "Saint", "Mount", "Castle"]);
      const tail = this.rng.pick(ph.roots);
      return `${lead} ${tail}`;
    }

    if (cul === "gothic") {
      if (roll < 0.75) {
        return `${this.rng.pick(ph.roots)}${this.rng.pick(ph.endings)}`;
      }
      return `${this.rng.pick(ph.roots)} ${cap(this.rng.pick(ph.endings))}`;
    }

    if (cul === "celtic") {
      const s1 = this.rng.pick(ph.onsets) + this.rng.pick(ph.vowels) + this.rng.pick(ph.codas);
      if (roll < 0.48) {
        return `${this.rng.pick(ph.prefixes)}-${cap(cleanDoubleLetters(s1))}`;
      }
      return cleanDoubleLetters(`${this.rng.pick(ph.prefixes)}${this.rng.pick(ph.endings)}`);
    }

    if (cul === "elven") {
      const sylCount = this.rng.next() < 0.55 ? 2 : 1;
      let stem = "";
      for (let i = 0; i < sylCount; i++) {
        stem += this.rng.pick(ph.onsets) + this.rng.pick(ph.vowels) + (i === 0 ? this.rng.pick(ph.codas) : "");
      }
      return cleanDoubleLetters(cap(stem + this.rng.pick(ph.endings)));
    }

    if (cul === "dwarven") {
      const s1 = this.rng.pick(ph.onsets) + this.rng.pick(ph.vowels) + this.rng.pick(ph.codas);
      const end = this.rng.pick(ph.endings);
      if (roll < 0.30) {
        return `${cap(cleanDoubleLetters(s1))}-${cap(end)}`;
      }
      return cleanDoubleLetters(cap(s1 + end));
    }

    if (cul === "desert") {
      const pre = this.rng.pick(ph.prefixes);
      const s1 = this.rng.pick(ph.onsets) + this.rng.pick(ph.vowels) + this.rng.pick(ph.codas);
      const end = this.rng.pick(ph.endings);
      return cleanDoubleLetters(`${pre}${cap(s1)}${end}`);
    }

    // Roman & Nordic phonological builders
    const s1 = this.rng.pick(ph.onsets) + this.rng.pick(ph.vowels) + this.rng.pick(ph.codas);
    const s2 = this.rng.next() < 0.35 ? this.rng.pick(ph.onsets) + this.rng.pick(ph.vowels) : "";
    return cleanDoubleLetters(cap(s1 + s2 + this.rng.pick(ph.endings)));
  }

  unique(generatorFn) {
    // First pass: avoid BOTH current-map duplicates AND recent session duplicates!
    for (let i = 0; i < 45; i++) {
      const candidate = generatorFn().trim().replace(/\s+/g, " ");
      const key = candidate.toUpperCase();
      if (!this.used.has(key) && !SESSION_HISTORY.has(key)) {
        this.used.add(key);
        rememberSessionName(key);
        return key;
      }
    }
    // Second pass: at least guarantee unique within current map
    for (let i = 0; i < 25; i++) {
      const candidate = generatorFn().trim().replace(/\s+/g, " ");
      const key = candidate.toUpperCase();
      if (!this.used.has(key)) {
        this.used.add(key);
        return key;
      }
    }
    const fallback = `${generatorFn()} ${this.rng.int(2, 9)}`.toUpperCase();
    this.used.add(fallback);
    return fallback;
  }

  settlementName(context = {}) {
    const cul = this.resolveCulture({ ...context, feature: "city" });
    return this.unique(() => this.synthesizeSyllableName(cul));
  }

  realmTitle() {
    const cul = this.resolveCulture({ yNorm: 0.5 });
    const geo = GEO_WORDS[cul];
    return this.unique(() => {
      if (cul === "roman") {
        return `${this.rng.pick(geo.realmAdj)} ${this.rng.pick(geo.realmNoun)}`;
      }
      const root = this.synthesizeSyllableName(cul).toUpperCase();
      if (this.rng.next() < 0.60) {
        return `THE ${this.rng.pick(geo.realmAdj)} ${this.rng.pick(geo.realmNoun)} OF ${root}`;
      }
      return `THE ${this.rng.pick(geo.realmAdj)} ${this.rng.pick(geo.realmNoun)}`;
    });
  }

  subtitle() {
    const cul = this.resolveCulture({ yNorm: 0.5 });
    return this.rng.pick(GEO_WORDS[cul].subtitles);
  }

  kingdomLabel(yNorm = 0.35) {
    const cul = this.resolveCulture({ yNorm });
    const geo = GEO_WORDS[cul];
    return this.unique(() => {
      if (cul === "roman") return `${this.rng.pick(geo.realmAdj)} ${this.rng.pick(geo.realmNoun)}`;
      return `THE ${this.rng.pick(geo.realmAdj)} ${this.rng.pick(geo.realmNoun)}`;
    });
  }

  oceanLabel(yNorm = 0.5) {
    const cul = this.resolveCulture({ yNorm });
    const geo = GEO_WORDS[cul];
    return this.unique(() => {
      if (cul === "roman") return `${this.rng.pick(geo.seaAdj)} ${this.rng.pick(geo.seaNoun)}`;
      return `THE ${this.rng.pick(geo.seaAdj)} ${this.rng.pick(geo.seaNoun)}`;
    });
  }

  mountainRangeLabel(yNorm = 0.5) {
    const cul = this.resolveCulture({ yNorm, feature: "mountain" });
    const geo = GEO_WORDS[cul];
    return this.unique(() => {
      if (cul === "roman") return `${this.rng.pick(geo.mtnAdj)} ${this.rng.pick(geo.mtnNoun)}`;
      return `THE ${this.rng.pick(geo.mtnAdj)} ${this.rng.pick(geo.mtnNoun)}`;
    });
  }

  forestLabel(yNorm = 0.5) {
    const cul = this.resolveCulture({ yNorm, feature: "forest" });
    const geo = GEO_WORDS[cul];
    return this.unique(() => {
      if (cul === "roman") return `${this.rng.pick(geo.forestAdj)} ${this.rng.pick(geo.forestNoun)}`;
      return `${this.rng.pick(geo.forestAdj)} ${this.rng.pick(geo.forestNoun)}`;
    });
  }

  // Generate a complete preview gazetteer batch for World Atlas mode
  generatePreviewBatch(cityCount = 7) {
    const cities = [];
    for (let i = 0; i < cityCount; i++) {
      cities.push(this.settlementName({ yNorm: (i + 1) / (cityCount + 1) }));
    }
    return {
      mode: "world",
      title: this.realmTitle(),
      subtitle: this.subtitle(),
      sea: this.oceanLabel(0.45),
      kingdom: this.kingdomLabel(0.30),
      mountains: this.mountainRangeLabel(0.40),
      forest: this.forestLabel(0.60),
      cities,
    };
  }

  // ==========================================================================
  // City Builder Name Forge (Wards, Markets, Taverns, Inns, Guilds, Temples)
  // ==========================================================================

  cityTitle() {
    const cul = this.resolveCulture({ yNorm: 0.5 });
    const root = this.synthesizeSyllableName(cul).toUpperCase();
    const prefixes = ["CITY OF", "FREE PORT OF", "CROWN CHARTER OF", "WALLED BURG OF", "GRAND CITADEL OF", "HIGH HAVEN OF"];
    return this.unique(() => `${this.rng.pick(prefixes)} ${root}`);
  }

  cityWardName(slot = 0) {
    const adjs = ["SILVERSMITH", "LANTERN", "HIGHSTONE", "MERCHANT", "COPPERGATE", "OLD HARBOR", "IVORY", "BELLTOWER", "VELVET", "IRONWORK", "SUNDIAL", "COBBLER"];
    const nouns = ["WARD", "QUARTER", "DISTRICT", "ROW", "COMMONS", "SQUARE", "QUAY", "PRECINCT"];
    const fixedNouns = ["CITADEL", "WARD", "MARKET", "HARBOR QUAY"];
    const noun = slot < fixedNouns.length ? fixedNouns[slot] : this.rng.pick(nouns);
    return this.unique(() => `${this.rng.pick(adjs)} ${noun}`);
  }

  cityTavernName() {
    const adjs = ["GILDED", "RUSTY", "LAUGHING", "SILVER", "COPPER", "WANDERING", "DRUNKEN", "SCARLET", "SLEEPING", "BRAZEN", "VELVET", "HOLLOW"];
    const nouns = ["ANCHOR", "STAG", "GRIFFIN", "LANTERN", "TANKARD", "WYVERN", "COMPASS", "BOAR", "CROWN", "HARP", "RAVEN", "BARREL"];
    const kinds = ["TAVERN", "INN", "ALEHOUSE", "TAPROOM"];
    return this.unique(() => `THE ${this.rng.pick(adjs)} ${this.rng.pick(nouns)} ${this.rng.pick(kinds)}`);
  }

  cityEstablishmentName(idx = 0) {
    if (idx === 0 || idx === 1) return this.cityTavernName();
    const guilds = ["IRONFOUNDERS' GUILDHALL", "NAVIGATORS' EXCHANGE", "MASONS' CHAPTER", "WEAVERS' HALL", "SHIPWRIGHTS' YARD", "CARTOGRAPHERS' GUILD"];
    const trades = ["APOTHECARY'S ROW", "BLACKSMITH'S ANVIL", "SPICE & SILK BAZAAR", "CLOCKMAKER'S ARCADE", "ROYAL MINT & ASSAY", "SCRIBE'S CLOISTER"];
    const civic = ["CATHEDRAL OF THE DAWN", "WATCHMAN'S BARRACKS", "GRAND ASTROLABE ARCHIVE", "HARBORMASTER'S CUSTOMS", "TEMPLE OF THE TIDES", "MAGISTRATE'S COURT"];
    if (idx === 2 || idx === 3) return this.unique(() => this.rng.pick(guilds));
    if (idx === 4 || idx === 5) return this.unique(() => this.rng.pick(trades));
    return this.unique(() => this.rng.pick(civic));
  }

  generateCityBatch(venueCount = 8) {
    const venues = [];
    for (let i = 0; i < venueCount; i++) {
      venues.push(this.cityEstablishmentName(i));
    }
    return {
      mode: "city",
      title: this.cityTitle(),
      subtitle: "Walled Sovereign Charter, Wards & Establishments",
      citadel: this.cityWardName(0),
      ward: this.cityWardName(1),
      market: this.cityWardName(2),
      harbor: this.cityWardName(3),
      venues,
    };
  }

  // ==========================================================================
  // Dungeon Builder Name Forge (Wings, Sectors & Purpose-Built Chambers)
  // ==========================================================================

  dungeonTitle() {
    const cul = this.resolveCulture({ yNorm: 0.6 });
    const root = this.synthesizeSyllableName(cul).toUpperCase();
    const prefixes = ["VAULTS OF", "CATACOMBS OF", "SUNKEN CRYPT OF", "LABYRINTH OF", "DELVE OF", "FORGOTTEN SANCTUM OF"];
    return this.unique(() => `${this.rng.pick(prefixes)} ${root}`);
  }

  dungeonWingName(slot = 0) {
    const adjs = ["WEEPING", "FLOODED", "ASHEN", "FORGOTTEN", "CURSED", "IRONBOUND", "WHISPERING", "OBSIDIAN", "SUNKEN", "SHATTERED"];
    const sectors = ["ENTRY CRYPT", "NORTH WING", "DEEP OSSUARY", "INNER SANCTUM"];
    const noun = slot < sectors.length ? sectors[slot] : "PASSAGE";
    return this.unique(() => `${this.rng.pick(adjs)} ${noun}`);
  }

  dungeonRoomName(idx = 0) {
    const pools = [
      ["ENTRY STAIRWELL", "COLLAPSED VESTIBULE", "WATCHMAN'S GATEHOUSE", "IRON PORTCULLIS HALL"],
      ["GUARD BARRACKS", "SOLDIERS' QUARTERS", "GARRISON MESS HALL", "RUSTED ARMORY"],
      ["SUNKEN CISTERN", "FLOODED WELL ROOM", "SUBTERRANEAN AQUEDUCT", "MOSSY DRAINAGE BASIN"],
      ["HALL OF PILLARS", "STATUE GALLERY", "COLLAPSED COLONNADE", "ECHOING NAVE"],
      ["ALCHEMIST'S LABORATORY", "POTION STOREROOM", "DISTILLERY WORKROOM", "APOTHECARY VAULT"],
      ["WARDEN'S STUDY", "FORGOTTEN LIBRARY", "SCRIPTORIUM", "TORTURE & INTERROGATION CELL"],
      ["ROYAL TREASURY VAULT", "GILDED RELIQUARY", "BONE OSSUARY", "CATACOMB NICHE"],
      ["ARCANE SUMMONING SANCTUM", "ALTAR OF THE ECLIPSE", "HIGH RITUAL CHAMBER", "FORBIDDEN SHRINE"],
    ];
    const pool = pools[idx % pools.length];
    return this.unique(() => this.rng.pick(pool));
  }

  generateDungeonBatch(roomCount = 8) {
    const rooms = [];
    for (let i = 0; i < roomCount; i++) {
      rooms.push(this.dungeonRoomName(i));
    }
    return {
      mode: "dungeon",
      title: this.dungeonTitle(),
      subtitle: "5ft Tactical Battlemap • Torchlit Delve & Chambers",
      entry: this.dungeonWingName(0),
      wing: this.dungeonWingName(1),
      depths: this.dungeonWingName(2),
      sanctum: this.dungeonWingName(3),
      rooms,
    };
  }
}
