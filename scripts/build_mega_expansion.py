"""
Extracts all 28 3x3 Nano-Banana sheets (252 unique painted objects across 16 categories)
into assets/sprites/ and generates js/mega_expansion_assets.js with exact aspect ratios.
"""
from pathlib import Path
import json
from PIL import Image
from extract_sheet_3x3 import clean_cell

BRAIN = Path(r"C:\Users\jrrho\.gemini\antigravity\brain\dfd5208a-fa91-4be0-a344-72c581b92040")
ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "assets" / "sprites"
OUT_DIR.mkdir(parents=True, exist_ok=True)

SHEETS = [
    # MOUNTAINS (18 new)
    ("fantasy_mountain_icons_3x3_1797132899471.jpg", "mountains", [
        ("mtn_twin_alpine", "Twin Snow Alpine Peaks", "mountain snow alpine twin peak"),
        ("mtn_basalt_fangs", "Jagged Basalt Fangs", "mountain basalt dark jagged fang"),
        ("mtn_karst_spires", "Misty Karst Spires", "mountain karst limestone spire misty"),
        ("mtn_volcanic_caldera", "Smoking Volcanic Caldera", "mountain volcano lava smoke caldera"),
        ("mtn_granite_waterfall", "Granite Cliff Waterfall", "mountain waterfall cliff granite cascade"),
        ("mtn_fortified_pass", "Fortified Mountain Pass", "mountain pass fortress gate ridge"),
        ("mtn_andean_ridge", "Terraced Emerald Ridge", "mountain terraced emerald green ridge"),
        ("mtn_glacial_massif", "Glacial Ice Massif", "mountain glacier ice snow massif"),
        ("mtn_sandstone_range", "Red Sandstone Range", "mountain red sandstone desert range"),
    ]),
    ("mountain_map_icons_3x3_1797132952177.jpg", "mountains", [
        ("mtn_granite_dome", "Mossy Granite Dome", "mountain granite dome mossy"),
        ("mtn_dragon_tooth", "Icy Dragon-Tooth Peaks", "mountain ice serrated dragon tooth"),
        ("mtn_highland_valley", "Emerald Highland Pass", "mountain highland emerald valley pass"),
        ("mtn_dwarven_face", "Dwarven Carved Cliff Face", "mountain dwarven face carving cliff"),
        ("mtn_obsidian_needle", "Obsidian Volcanic Spire", "mountain obsidian needle volcanic dark"),
        ("mtn_ochre_escarpment", "Ochre Canyon Escarpment", "mountain ochre canyon cliff layered"),
        ("mtn_glacial_tarn", "Alpine Glacial Tarn Lake", "mountain lake tarn alpine turquoise"),
        ("mtn_coastal_headland", "Coastal Sea-Cliff Headland", "mountain cliff sea headland coast"),
        ("mtn_sacred_cloudpeak", "Cloud-Shrouded Sacred Peak", "mountain cloud sacred misty peak"),
    ]),
    # HILLS & DESERTS (18 new)
    ("fantasy_map_terrain_icons_3x3_1797132898737.jpg", "hills", [
        ("hil_emerald_downs", "Rolling Emerald Hills", "hills green rolling meadow downs"),
        ("hil_chalk_cliffs", "White Chalk Sea Bluffs", "hills chalk white coastal cliffs"),
        ("hil_sandstone_arch", "Red Sandstone Desert Arch", "hills desert arch sandstone red"),
        ("hil_desert_hoodoos", "Desert Hoodoo Spires", "hills desert hoodoo rock spires"),
        ("hil_barrow_stones", "Ancient Burial Barrows", "hills barrow tomb stones mound"),
        ("hil_crescent_dunes", "Golden Crescent Dunes", "hills desert sand dunes golden"),
        ("hil_salt_flats", "Cracked Desert Salt Flats", "hills desert salt flats basin"),
        ("hil_badland_gorge", "Rocky Badland Gorge", "hills canyon badland gorge"),
        ("hil_meteor_crater", "Misty Meteor Impact Crater", "hills crater meteor hollow"),
    ]),
    ("fantasy_terrain_spritesheet_3x3_1797132953007.jpg", "hills", [
        ("hil_granite_tor", "Moorland Granite Tor", "hills granite tor moorland rock"),
        ("hil_terraced_knolls", "Terraced Hillside Knolls", "hills terraced green farm knolls"),
        ("hil_desert_wadi", "Cracked Desert Wadi", "hills desert wadi dry riverbed"),
        ("hil_dune_oasis", "Windswept Dune Oasis", "hills desert dune oasis water"),
        ("hil_clay_badlands", "Eroded Clay Badlands", "hills badlands clay red purple"),
        ("hil_acacia_savannah", "Golden Acacia Savannah", "hills savannah golden acacia"),
        ("hil_limestone_cenote", "Blue Limestone Cenote", "hills cenote sinkhole blue water"),
        ("hil_slate_scree", "Rocky Slate Scree Slope", "hills scree foothills slate"),
        ("hil_heather_hills", "Mossy Heather Highlands", "hills heather highland mossy"),
    ]),
    # FORESTS & FLORA (18 new)
    ("fantasy_forest_spritesheet_3x3_1797132898716.jpg", "forests", [
        ("for_redwood_grove", "Giant Ancient Redwoods", "forest redwood giant pine grove"),
        ("for_cherry_blossom", "Cherry Blossom Grove", "forest cherry blossom pink sakura"),
        ("for_bamboo_thicket", "Emerald Bamboo Thicket", "forest bamboo green eastern thicket"),
        ("for_tropical_jungle", "Tropical Jungle Canopy", "forest jungle tropical palm fern"),
        ("for_mangrove_swamp", "Coastal Mangrove Swamp", "forest mangrove swamp coastal water"),
        ("for_weeping_willow", "Weeping Willow Pond", "forest willow pond weeping trees"),
        ("for_fey_enchanted", "Luminous Fey Grove", "forest fey enchanted glowing blue"),
        ("for_giant_mushrooms", "Giant Mushroom Forest", "forest mushroom giant fantasy"),
        ("for_winter_spruce", "Frosted Winter Spruce", "forest snow winter spruce pine"),
    ]),
    ("fantasy_flora_spritesheet_1797132923472.jpg", "forests", [
        ("for_olive_grove", "Mediterranean Olive Grove", "forest olive mediterranean trees"),
        ("for_tuscan_cypress", "Slender Cypress Cluster", "forest cypress tuscan tall trees"),
        ("for_lavender_meadow", "Highland Lavender Meadow", "forest lavender purple meadow"),
        ("for_autumn_maple", "Scarlet Autumn Maples", "forest autumn maple red gold"),
        ("for_white_birch", "White Birch Tree Grove", "forest birch white bark grove"),
        ("for_volcanic_deadwood", "Volcanic Ash Deadwood", "forest deadwood burnt volcanic ash"),
        ("for_saguaro_cactus", "Flowering Saguaro Cacti", "forest cactus desert saguaro"),
        ("for_cattail_marsh", "Cattail Marsh & Lilypads", "forest marsh cattail reeds swamp"),
        ("for_mossy_glade", "Mossy Fern Wildflower Glade", "forest glade fern wildflower"),
    ]),
    # CITIES & CASTLES (18 new)
    ("fantasy_atlas_settlements_3x3_1797132899746.jpg", "settlements", [
        ("cty_walled_metropolis", "Walled Capital Metropolis", "city capital walled metropolis"),
        ("cty_desert_kasbah", "Desert Kasbah Fortress", "city desert kasbah domes fortress"),
        ("cty_elven_treecity", "Elven Silver Tree-City", "city elven tree silver canopy"),
        ("cty_nordic_fjord", "Nordic Fjord Timber Town", "city nordic fjord palisade timber"),
        ("cty_roman_marble", "Classical Marble City", "city roman marble amphitheater"),
        ("cty_cliff_abbey", "Cliffside Mountain Abbey", "city abbey monastery cliff tower"),
        ("cty_island_castle", "River-Island Castle", "city castle island drawbridge river"),
        ("cty_wizard_academy", "Arcane Wizard Citadel", "city wizard academy blue spire"),
        ("cty_harbor_port", "Coastal Harbor Port Town", "city harbor port piers coastal"),
    ]),
    ("fantasy_map_icons_3x3_1797132927751.jpg", "settlements", [
        ("cty_star_fort", "Renaissance Star-Fort", "city fortress star fort bastion"),
        ("cty_gothic_cathedral", "Gothic Stone Cathedral", "city cathedral gothic spire church"),
        ("cty_eastern_palace", "Imperial Pagoda Palace", "city pagoda eastern imperial palace"),
        ("cty_med_villa_town", "Hillside Coastal Villas", "city mediterranean coastal villa"),
        ("cty_dwarven_stronghold", "Dwarven Mountain Hold", "city dwarven stronghold stone"),
        ("cty_shire_burrows", "Halfling Hillside Burrows", "city shire halfling burrows village"),
        ("cty_canal_city", "Marble Canal City", "city canal venice bridges marble"),
        ("cty_oasis_bazaar", "Desert Oasis Bazaar", "city desert oasis caravan bazaar"),
        ("cty_stilt_village", "Swamp Stilt-House Village", "city swamp stilt fishing village"),
    ]),
    # RUINS & MEGALITHS (18 new)
    ("fantasy_ruins_spritesheet_3x3_1797132902068.jpg", "ruins", [
        ("rui_colossus_head", "Fallen Colossus Statue", "ruin colossus statue head giant"),
        ("rui_roman_aqueduct", "Crumbling Stone Aqueduct", "ruin aqueduct roman arches"),
        ("rui_jungle_ziggurat", "Overgrown Jungle Ziggurat", "ruin ziggurat pyramid jungle"),
        ("rui_shattered_tower", "Shattered Wizard Tower", "ruin wizard tower broken"),
        ("rui_titan_sword", "Buried Colossal Titan Sword", "ruin sword titan giant relic"),
        ("rui_coastal_lighthouse", "Ruined Ivy Lighthouse", "ruin lighthouse ivy coastal"),
        ("rui_ribcage_arch", "Giant Ribcage Bone Arch", "ruin bones ribcage arch giant"),
        ("rui_desert_sphinx", "Weathered Desert Sphinx", "ruin sphinx desert sandstone"),
        ("rui_stone_amphitheater", "Cracked Stone Amphitheater", "ruin amphitheater arena stone"),
    ]),
    ("fantasy_ruins_spritesheet_3x3_1797132950634.jpg", "ruins", [
        ("rui_gothic_abbey", "Overgrown Gothic Abbey", "ruin abbey gothic arches"),
        ("rui_sunken_columns", "Sunken Marsh Columns", "ruin marble columns marsh"),
        ("rui_bronze_sundial", "Ancient Bronze Sundial", "ruin sundial astronomy plaza"),
        ("rui_collapsed_bridge", "Collapsed Castle Bridge", "ruin bridge chasm broken"),
        ("rui_celtic_ringfort", "Celtic Stone Ringfort", "ruin ringfort celtic stone"),
        ("rui_buried_pyramid", "Buried Desert Pyramid", "ruin pyramid dunes desert"),
        ("rui_obsidian_circle", "Cracked Obsidian Altar", "ruin obsidian altar circle"),
        ("rui_watchtower_stump", "Mossy Watchtower Stump", "ruin watchtower stump hill"),
        ("rui_giant_warhorn", "Shattered Bronze War-Horn", "ruin warhorn bronze giant relic"),
    ]),
    # NAUTICAL & SEA (18 new)
    ("fantasy_naval_map_icons_sheet_1797132902572.jpg", "nautical", [
        ("nau_elven_swanship", "Elven Swan-Prow Ship", "nautical ship elven swan white"),
        ("nau_ghost_galleon", "Spectral Ghost Galleon", "nautical ship ghost undead spectral"),
        ("nau_ironclad_steam", "Dwarven Ironclad Steamship", "nautical ship ironclad steam dwarven"),
        ("nau_pirate_brig", "Black-Sailed Pirate Brig", "nautical ship pirate black sails"),
        ("nau_kraken_tentacles", "Rising Kraken Tentacles", "nautical kraken monster tentacles"),
        ("nau_sea_turtle", "Colossal Island Sea Turtle", "nautical turtle island monster"),
        ("nau_blue_leviathan", "Breaching Whale Leviathan", "nautical whale leviathan ocean"),
        ("nau_shipwreck_reef", "Shipwreck Coral Reef", "nautical shipwreck reef hazard"),
        ("nau_arctic_iceberg", "Floating Arctic Iceberg", "nautical iceberg ice arctic"),
    ]),
    ("maritime_fantasy_atlas_sprites_1797132922655.jpg", "nautical", [
        ("nau_outrigger_canoe", "Outrigger Voyaging Canoe", "nautical canoe outrigger island"),
        ("nau_eastern_junk", "Red-Sailed Eastern Junk", "nautical ship junk eastern"),
        ("nau_roman_trireme", "Classical Bronze Trireme", "nautical ship trireme galley roman"),
        ("nau_sea_fortress", "Floating Wooden Sea-Fort", "nautical fortress platform harbor"),
        ("nau_siren_seastack", "Rocky Siren Sea-Stack", "nautical siren rocks island"),
        ("nau_sea_hydra", "Emerald Ocean Sea Hydra", "nautical hydra monster sea"),
        ("nau_bell_buoy", "Brass Nautical Bell-Buoy", "nautical buoy brass bell"),
        ("nau_fishing_trawler", "Coastal Fishing Trawler", "nautical boat fishing trawler"),
        ("nau_narwhal_pod", "Spouting Narwhal Pod", "nautical narwhal whale arctic"),
    ]),
    # TOP-DOWN CITY & VILLAGE (18 new)
    ("fantasy_city_icons_3x3_sheet_1797132911337.jpg", "topdown", [
        ("td_tavern_inn", "Half-Timbered Tavern Roof", "topdown city tavern inn roof"),
        ("td_cathedral_roof", "Stone Cathedral Basilica", "topdown city cathedral church roof"),
        ("td_timber_windmill", "Canvas-Sail Windmill", "topdown city windmill sails"),
        ("td_river_watermill", "Riverside Stone Watermill", "topdown city watermill wheel"),
        ("td_market_stalls", "Medieval Market Stalls", "topdown city market stalls tents"),
        ("td_harbor_warehouse", "Harbor Crane Warehouse", "topdown city warehouse harbor dock"),
        ("td_city_gatehouse", "Twin-Tower City Gatehouse", "topdown city gatehouse wall fort"),
        ("td_plaza_fountain", "Cobblestone Plaza Fountain", "topdown city fountain plaza"),
        ("td_terraced_houses", "Terraced Townhouses Row", "topdown city houses row street"),
    ]),
    ("fantasy_city_map_icons_3x3_1797132958159.jpg", "topdown", [
        ("td_blacksmith_forge", "Blacksmith Forge Building", "topdown city blacksmith forge roof"),
        ("td_guildhall_court", "Walled Guildhall Courtyard", "topdown city guildhall courtyard"),
        ("td_harbor_pier", "Wooden Pier & Rowboat", "topdown city pier dock boat"),
        ("td_canal_bridge", "Stone Arched Canal Bridge", "topdown city bridge canal"),
        ("td_jousting_arena", "Tournament Jousting Arena", "topdown city arena tournament"),
        ("td_noble_garden", "Walled Noble Hedge Garden", "topdown city garden estate"),
        ("td_city_stables", "City Stables & Paddock", "topdown city stables horses"),
        ("td_wall_turret", "Curtain-Wall Corner Turret", "topdown city wall turret bastion"),
        ("td_peasant_farm", "Thatched Peasant Farmhouse", "topdown city farmhouse cottage plot"),
    ]),
    # NEW CATEGORY: RURAL, FARMS & INFRASTRUCTURE (18 new)
    ("fantasy_map_icons_rural_3x3_1797132899645.jpg", "rural", [
        ("rur_wheat_fields", "Golden Wheat Farm Fields", "rural farm wheat fields crop"),
        ("rur_hillside_vineyard", "Terraced Hillside Vineyard", "rural vineyard wine terrace"),
        ("rur_timber_barn", "Red-Roofed Timber Barn", "rural barn haystacks farm"),
        ("rur_sheep_pasture", "Fenced Sheep Pasture", "rural sheep pasture meadow"),
        ("rur_apple_orchard", "Blooming Apple Orchard", "rural orchard apple trees"),
        ("rur_covered_bridge", "Covered Wooden Bridge", "rural bridge covered river"),
        ("rur_rope_bridge", "Chasm Rope Suspension Bridge", "rural bridge rope chasm"),
        ("rur_signpost", "Crossroads Timber Signpost", "rural signpost crossroads road"),
        ("rur_stone_quarry", "Terraced Stone Quarry", "rural quarry stone crane"),
    ]),
    ("fantasy_atlas_icons_3x3_1797132954496.jpg", "rural", [
        ("rur_mine_entrance", "Hillside Mining Tunnel", "rural mine tunnel ore cart"),
        ("rur_logging_camp", "Woodland Logging Camp", "rural logging timber sawpit"),
        ("rur_tollgate_bridge", "River Tollgate Arch Bridge", "rural tollgate bridge road"),
        ("rur_coaching_inn", "Roadside Coaching Inn", "rural inn tavern roadside"),
        ("rur_rice_paddies", "Terraced Rice Paddies", "rural rice paddy terrace farm"),
        ("rur_salt_pans", "Coastal Salt-Pan Pools", "rural salt pan coastal"),
        ("rur_dairy_pasture", "Fenced Dairy Cow Pasture", "rural cows pasture farm"),
        ("rur_dovecote_apiary", "Stone Dovecote & Apiary", "rural dovecote beehives farm"),
        ("rur_river_ferry", "Riverbank Ferry Raft Dock", "rural ferry raft dock river"),
    ]),
    # NEW CATEGORY: MILITARY, CAMPS & SIEGE (18 new)
    ("medieval_siege_military_sprite_sheet_1797132901280.jpg", "military", [
        ("mil_soldier_tents", "Medieval Soldier Tent Camp", "military camp tents army"),
        ("mil_palisade_fort", "Timber Palisade Fort", "military fort palisade log"),
        ("mil_trebuchet", "Counterweight Trebuchet", "military siege trebuchet engine"),
        ("mil_catapult", "Wheeled Stone Catapult", "military siege catapult onager"),
        ("mil_siege_tower", "Wheeled Timber Siege Tower", "military siege tower assault"),
        ("mil_battering_ram", "Roofed Iron Battering Ram", "military siege battering ram"),
        ("mil_cannon_battery", "Bronze Field Cannon Battery", "military cannon artillery siege"),
        ("mil_supply_wagon", "Military Supply Caravan", "military wagon caravan supply"),
        ("mil_barricade", "Spiked Timber Barricade", "military barricade chevaux defense"),
    ]),
    ("fantasy_military_map_icons_3x3_1797132950969.jpg", "military", [
        ("mil_command_pavilion", "Royal Commander Pavilion", "military pavilion command tent"),
        ("mil_border_watchtower", "Border Guard Watchtower", "military watchtower outpost"),
        ("mil_campfire_bivouac", "Campfire Bivouac & Pikes", "military camp bivouac fire"),
        ("mil_cavalry_outpost", "Cavalry Lancers Outpost", "military cavalry horses banner"),
        ("mil_signal_beacon", "Blazing Signal Beacon Tower", "military beacon fire signal"),
        ("mil_field_forge", "Mobile Field Forge Tent", "military forge blacksmith camp"),
        ("mil_battlefield_debris", "Shattered Battlefield Wreckage", "military battlefield ruins debris"),
        ("mil_stockade_gate", "Timber Stockade Gatehouse", "military stockade gate fort"),
        ("mil_ballista", "Wheeled Scorpion Ballista", "military siege ballista crossbow"),
    ]),
    # NEW CATEGORY: MAGIC, SHRINES & ARCANE (18 new)
    ("fantasy_map_icons_3x3_1797132925491.jpg", "magic", [
        ("mag_floating_island", "Floating Crystal Sky-Island", "magic floating island waterfall"),
        ("mag_leyline_nexus", "Turquoise Ley-Line Nexus", "magic leyline nexus ring"),
        ("mag_fire_vortex", "Elemental Magma Vortex", "magic vortex fire elemental portal"),
        ("mag_frost_spire", "Crystalline Frost Spire", "magic frost ice crystal spire"),
        ("mag_world_tree", "Golden Druidic World-Tree", "magic world tree golden druid"),
        ("mag_observatory", "Celestial Brass Observatory", "magic observatory dome astronomy"),
        ("mag_moonwell", "Silver Forest Moonwell", "magic moonwell silver basin"),
        ("mag_planar_rift", "Violet Planar Rift Tear", "magic rift planar violet portal"),
        ("mag_sun_shrine", "Gilded Sacred Sun-Shrine", "magic shrine temple sun gold"),
    ]),
    ("fantasy_atlas_icons_3x3_grid_1797132952497.jpg", "magic", [
        ("mag_obelisk_ring", "Floating Runic Obelisk Ring", "magic obelisk ring cyan runes"),
        ("mag_hourglass_arch", "Celestial Hourglass Portal", "magic hourglass portal gold"),
        ("mag_alchemical_dome", "Alchemical Glass Conservatory", "magic alchemy conservatory dome"),
        ("mag_soul_well", "Necromantic Purple Soul-Well", "magic necromancy soul well cursed"),
        ("mag_floating_meteor", "Crystal Floating Meteor", "magic meteor crystal floating"),
        ("mag_druid_waterfall", "Marble Druid Waterfall Shrine", "magic druid waterfall sanctuary"),
        ("mag_solar_flame", "Eternal Solar Flame Plinth", "magic flame solar fire shrine"),
        ("mag_teleport_circle", "Arcane Teleportation Circle", "magic teleport circle blue runes"),
        ("mag_shadow_gate", "Shadowfell Thorn Gate", "magic shadow thorn gate dark"),
    ]),
    # NEW CATEGORY: ARCTIC, TUNDRA & VOLCANIC (18 new)
    ("arctic_volcanic_atlas_sprites_3x3_1797132927737.jpg", "arctic", [
        ("arc_glacier_wall", "Sheer Arctic Glacier Wall", "arctic glacier ice wall blue"),
        ("arc_frozen_ship", "Ice-Locked Shipwreck", "arctic ship frozen ice wreck"),
        ("arc_igloo_village", "Snow-Brick Igloo Village", "arctic igloo snow tundra village"),
        ("arc_frozen_waterfall", "Frozen Icicle Waterfall", "arctic waterfall frozen icicle"),
        ("arc_mammoth_bones", "Snowbound Mammoth Bones", "arctic mammoth bones tundra"),
        ("arc_geyser_spring", "Steaming Geothermal Geyser", "arctic volcanic geyser hot spring"),
        ("arc_lava_river", "Molten Obsidian Lava Rift", "volcanic lava river molten"),
        ("arc_sulfur_vents", "Smoking Sulfur Fumaroles", "volcanic fumarole sulfur smoke"),
        ("arc_basalt_columns", "Hexagonal Basalt Columns", "volcanic basalt columns rock"),
    ]),
    ("arctic_volcanic_atlas_icons_3x3_1797132950161.jpg", "arctic", [
        ("arc_pack_ice", "Cracked Arctic Pack-Ice", "arctic pack ice floe frozen"),
        ("arc_dogsled_camp", "Northern Dog-Sled Camp", "arctic dogsled camp snow"),
        ("arc_ice_cave", "Glacier Ice-Crystal Cave", "arctic ice cave crystal glacier"),
        ("arc_aurora_fortress", "Aurora Crystal Ice Fortress", "arctic fortress aurora crystal ice"),
        ("arc_brimstone_crater", "Bubbling Brimstone Crater", "volcanic brimstone mud crater"),
        ("arc_obsidian_spires", "Obsidian Glass Spire Field", "volcanic obsidian spires black"),
        ("arc_ash_wasteland", "Volcanic Ash Wasteland", "volcanic ash desert wasteland"),
        ("arc_lava_waterfall", "Glowing Lava Waterfall", "volcanic lava waterfall basalt"),
        ("arc_hot_spring", "Mountain Hot-Spring Pool", "arctic volcanic hot spring steam"),
    ]),
    # NEW CATEGORY: TAVERN, INN & SHOP INTERIORS (18 new)
    ("interior_props_3x3_sheet_ortho_1797132944719.jpg", "tavern", [
        ("tav_round_table", "Oak Tavern Table & Stools", "tavern table stools ale interior"),
        ("tav_crimson_booth", "Crimson Leather Dining Booth", "tavern booth dining seat interior"),
        ("tav_bread_oven", "Glowing Brick Bread Oven", "tavern bakery oven fire interior"),
        ("tav_apothecary_bar", "Apothecary Potion Counter", "tavern shop apothecary potions"),
        ("tav_tailor_table", "Tailor Silk & Wool Table", "tavern shop tailor fabric"),
        ("tav_bakery_rack", "Bakery Bread & Pie Rack", "tavern shop bakery bread"),
        ("tav_inn_bed", "Innkeeper Patchwork Bed", "tavern inn bed quilt room"),
        ("tav_bard_stage", "Tavern Bard Lute Stage", "tavern stage bard lute music"),
        ("tav_wheel_chandelier", "Iron Candle Wheel Chandelier", "tavern chandelier candles light"),
    ]),
    ("fantasy_interior_props_3x3_grid_fixed_1797132978401.jpg", "tavern", [
        ("tav_merchant_counter", "Merchant Scale & Ledger Counter", "tavern shop merchant counter gold"),
        ("tav_wine_rack", "Cellar Wine Bottle Rack", "tavern wine rack cellar bottles"),
        ("tav_butcher_block", "Kitchen Butcher Block Table", "tavern kitchen butcher cleaver"),
        ("tav_braided_rug", "Woven Braided Cottage Rug", "tavern rug braided cottage floor"),
        ("tav_grand_stairs", "Carpeted Grand Staircase", "tavern stairs carpet grand interior"),
        ("tav_copper_hearth", "Kitchen Copper-Pot Hearth", "tavern hearth kitchen pot fire"),
        ("tav_jeweler_case", "Jeweler Velvet Display Case", "tavern shop jeweler rings gems"),
        ("tav_stable_stall", "Wooden Stable Hay Stall", "tavern stable horse hay stall"),
        ("tav_pantry_stack", "Cheese & Sausage Pantry", "tavern pantry crates cheese food"),
    ]),
    # NEW CATEGORY: CAVERNS & UNDERDARK (9 new)
    ("cavern_props_spritesheet_final_1797133066156.jpg", "caverns", [
        ("cav_water_pool", "Subterranean Water Pool", "cavern pool underground water"),
        ("cav_amethyst_cluster", "Glowing Amethyst Crystals", "cavern crystal amethyst purple"),
        ("cav_rock_bridge", "Natural Jagged Rock Bridge", "cavern bridge rock arch"),
        ("cav_stalactites", "Sharp Cavern Stalactites", "cavern stalactites boulders rock"),
        ("cav_emerald_moss", "Bioluminescent Emerald Moss", "cavern moss glowing green"),
        ("cav_spider_nest", "Giant Spider Egg Nest", "cavern spider nest eggs web"),
        ("cav_waterfall_pool", "Subterranean Plunge Waterfall", "cavern waterfall underground pool"),
        ("cav_collapsed_mine", "Collapsed Mine Tunnel", "cavern mine tunnel timber"),
        ("cav_fairy_ring", "Glowing Underdark Fairy Ring", "cavern mushroom fairy ring blue"),
    ]),
    # ORNAMENTS & HERALDRY (9 new)
    ("fantasy_map_ornaments_3x3_sheet_1797132923059.jpg", "ornaments", [
        ("orn_ribbon_banner", "Scrolled Parchment Banner", "ornament banner ribbon cartouche"),
        ("orn_wax_seal", "Crimson Royal Wax Seal", "ornament wax seal royal crimson"),
        ("orn_crossed_halberds", "Crossed Halberds Crest", "ornament halberds axe crest"),
        ("orn_imperial_crown", "Jeweled Imperial Crown", "ornament crown gold royal"),
        ("orn_laurel_wreath", "Roman Golden Laurel Wreath", "ornament laurel wreath gold"),
        ("orn_brass_hourglass", "Antique Brass Hourglass", "ornament hourglass brass time"),
        ("orn_brass_astrolabe", "Navigator Brass Astrolabe", "ornament astrolabe compass brass"),
        ("orn_wind_cherub", "Renaissance Wind-Head", "ornament wind cherub cloud sea"),
        ("orn_corner_flourish", "Baroque Gold Corner Flourish", "ornament corner frame flourish"),
    ]),
    # FACTIONS, MONSTERS & WILDLIFE (18 new)
    ("fantasy_atlas_creature_sprites_3x3_1797132921070.jpg", "factions", [
        ("fac_red_dragon", "Crimson Peak Dragon", "faction monster dragon red fire"),
        ("fac_frost_wyrm", "Ice-Crag Frost Wyrm", "faction monster dragon frost ice"),
        ("fac_swamp_hydra", "Three-Headed Swamp Hydra", "faction monster hydra swamp"),
        ("fac_golden_griffon", "Cliffside Golden Griffon", "faction monster griffon eyrie"),
        ("fac_orc_warcamp", "Spiked Orc War-Camp", "faction orc camp fortress banner"),
        ("fac_undead_necropolis", "Undead Gothic Necropolis", "faction undead necropolis mausoleum"),
        ("fac_blazing_phoenix", "Blazing Volcanic Phoenix", "faction monster phoenix fire"),
        ("fac_royal_elk", "Grazing Royal Forest Elk", "faction wildlife elk deer forest"),
        ("fac_timber_wolves", "Northern Timber Wolf Pack", "faction wildlife wolves snow"),
    ]),
    ("fantasy_map_icons_3x3_sheet_v2_1797132969329.jpg", "factions", [
        ("fac_woolly_mammoths", "Tundra Woolly Mammoths", "faction wildlife mammoth tundra"),
        ("fac_emerald_wyvern", "Emerald Spire Wyvern", "faction monster wyvern dragon"),
        ("fac_goblin_totem", "Goblin Cliffside Totem Camp", "faction goblin camp totem"),
        ("fac_mountain_titan", "Colossal Mountain Giant", "faction monster giant titan"),
        ("fac_desert_lions", "Golden Desert Lions", "faction wildlife lions desert"),
        ("fac_arachnid_cave", "Forest Giant Arachnid Lair", "faction monster spider cave"),
        ("fac_giant_roc", "Soaring Golden Roc Nest", "faction monster roc bird"),
        ("fac_highland_bear", "Wild Highland River Bear", "faction wildlife bear river"),
        ("fac_basilisk_lair", "Petrified Basilisk Lair", "faction monster basilisk cave"),
    ]),
]

lines = [
    "/* Auto-generated 252 Unique Nano-Banana Expansion Assets across 16 Categories */",
    "export const MEGA_EXPANSION_ASSETS = {",
]

total = 0
for filename, cat, items in SHEETS:
    src = BRAIN / filename
    img = Image.open(src).convert("RGBA")
    w, h = img.size
    cw, ch = w / 3.0, h / 3.0
    for idx, (key, label, tags) in enumerate(items):
        r, c = divmod(idx, 3)
        cell = img.crop((int(round(c * cw)), int(round(r * ch)), int(round((c + 1) * cw)), int(round((r + 1) * ch))))
        cleaned = clean_cell(cell, max_dim=300)
        dst = OUT_DIR / f"{key}.png"
        cleaned.save(dst, "PNG", optimize=True)
        iw, ih = cleaned.size
        base_target = 132.0 if cat in ("mountains", "settlements", "ruins", "nautical", "magic", "arctic", "factions") else 116.0
        sc = base_target / max(iw, ih)
        bw = max(48, round(iw * sc))
        bh = max(48, round(ih * sc))
        lines.append(
            f'  {key}: {{ category: {json.dumps(cat)}, label: {json.dumps(label)}, src: "./assets/sprites/{key}.png", w: {bw}, h: {bh}, tags: {json.dumps("painted " + cat + " " + tags)} }},'
        )
        total += 1
    print(f"Extracted 9 sprites from {filename} -> [{cat}]")

lines.append("};")
out_js = ROOT / "js" / "mega_expansion_assets.js"
out_js.write_text("\n".join(lines) + "\n", encoding="utf-8")
print(f"DONE! Extracted {total} unique sprites -> {out_js}")
