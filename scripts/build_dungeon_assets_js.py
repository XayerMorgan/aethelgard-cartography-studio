from pathlib import Path
from PIL import Image
import json

META = {
    "dgn_brazier_iron": ("Iron Fire Brazier", "fire brazier light flame iron"),
    "dgn_candelabra_gold": ("Gilded Candelabra", "candle light gold gothic"),
    "dgn_torch_sconce": ("Wall Torch Sconce", "torch fire light wall sconce"),
    "dgn_lantern_hanging": ("Brass Hooded Lantern", "lantern light brass lamp"),
    "dgn_brazier_green": ("Eldritch Green Brazier", "brazier green magic necromancy fire"),
    "dgn_crystal_blue": ("Sapphire Arcane Crystal", "crystal blue magic gem cavern"),
    "dgn_crystal_crimson": ("Blood-Quartz Crystal", "crystal red crimson magic cavern"),
    "dgn_firepit_camp": ("Dungeon Campfire Pit", "campfire fire pit logs coals"),
    "dgn_door_oak": ("Iron-Studded Oak Door", "door wood oak gate entrance"),
    "dgn_door_iron": ("Steel Vault Door", "door iron steel vault locked"),
    "dgn_portcullis_gate": ("Iron Portcullis Gate", "portcullis gate iron bars"),
    "dgn_portal_arcane": ("Arcane Dimensional Portal", "portal magic violet runes gate"),
    "dgn_stairs_spiral": ("Stone Spiral Staircase", "stairs spiral steps descend"),
    "dgn_stairs_grand": ("Grand Marble Staircase", "stairs marble temple grand"),
    "dgn_ladder_wood": ("Shaft Wooden Ladder", "ladder wood pit shaft climb"),
    "dgn_trapdoor_iron": ("Iron-Banded Trapdoor", "trapdoor floor hatch secret"),
    "dgn_altar_blood": ("Basalt Blood Altar", "altar blood sacrifice dark ritual"),
    "dgn_shrine_goddess": ("Marble Sunburst Shrine", "shrine temple basin holy water"),
    "dgn_lectern_tome": ("Brass Spellbook Lectern", "lectern book tome magic study"),
    "dgn_idol_demon": ("Obsidian Demon Idol", "idol demon statue ruby evil"),
    "dgn_sarcophagus_king": ("Royal Knight Sarcophagus", "sarcophagus tomb crypt king"),
    "dgn_coffin_open": ("Open Vampire Coffin", "coffin crypt undead vampire"),
    "dgn_urn_canopic": ("Gilded Funerary Urn", "urn vase crypt tomb gold"),
    "dgn_bone_pile": ("Scattered Skeleton Bones", "bones skull skeleton crypt remains"),
    "dgn_statue_knight": ("Paladin Knight Statue", "statue knight armor sword"),
    "dgn_statue_gargoyle": ("Winged Gargoyle Statue", "statue gargoyle monster stone"),
    "dgn_statue_dragon": ("Jade Dragon Monument", "statue dragon monument jade"),
    "dgn_obelisk_runic": ("Cyan Runic Obelisk", "obelisk runes monolith magic"),
    "dgn_trap_spikes": ("Spiked Floor Pit Trap", "trap spikes pit hazard"),
    "dgn_trap_bear": ("Steel Bear Trap", "trap bear jaws hazard"),
    "dgn_trap_pressure": ("Stone Pressure Plate", "trap pressure plate trigger"),
    "dgn_trap_pendulum": ("Pendulum Scythe Trap", "trap blade scythe pendulum hazard"),
    "dgn_pit_chasm": ("Bottomless Chasm Fissure", "chasm pit crack fissure cavern"),
    "dgn_lava_pool": ("Molten Magma Pool", "lava magma fire pool hazard"),
    "dgn_acid_pool": ("Toxic Bubbling Acid Pool", "acid poison green pool hazard"),
    "dgn_cobweb_giant": ("Giant Corner Spiderweb", "cobweb spider web corner"),
    "dgn_chest_gold": ("Open Gold Treasure Chest", "chest treasure gold gems loot"),
    "dgn_chest_locked": ("Locked Brass Chest", "chest locked padlock treasure"),
    "dgn_hoard_coins": ("Dragon Gold Coin Hoard", "hoard gold coins crown treasure"),
    "dgn_mimic_chest": ("Snarling Mimic Chest", "mimic monster chest trap teeth"),
    "dgn_alchemy_table": ("Alchemist Workbench", "alchemy table potions lab flasks"),
    "dgn_cauldron_bubbling": ("Bubbling Witch Cauldron", "cauldron potion brew magic"),
    "dgn_bookshelf_arcane": ("Arcane Library Bookcase", "bookshelf library books grimoire"),
    "dgn_orrery_brass": ("Brass Celestial Orrery", "orrery astrolabe brass astronomy"),
    "dgn_rune_pentagram": ("Crimson Ritual Pentagram", "pentagram rune circle ritual magic"),
    "dgn_magic_mirror": ("Arcane Scrying Mirror", "mirror magic scrying silver"),
    "dgn_crystal_ball": ("Divination Crystal Orb", "crystal ball orb fortune magic"),
    "dgn_scroll_rack": ("Scriptorium Scroll Rack", "scroll rack library parchment"),
    "dgn_cage_iron": ("Hanging Iron Gibbet Cage", "cage prison iron torture"),
    "dgn_stocks_wood": ("Timber Pillory Stocks", "stocks prison torture wood"),
    "dgn_iron_maiden": ("Spiked Iron Maiden", "iron maiden torture prison"),
    "dgn_chains_shackles": ("Iron Wall Shackles", "chains shackles prison manacles"),
    "dgn_weapon_rack": ("Armory Weapon Rack", "weapon rack swords armory"),
    "dgn_armor_stand": ("Plate Knight Armor Stand", "armor stand knight armory"),
    "dgn_target_dummy": ("Archery Target Dummy", "dummy archery barracks training"),
    "dgn_bunk_bed": ("Guard Barracks Bunk Bed", "bed bunk barracks guard"),
    "dgn_table_feast": ("Oak Banquet Feast Table", "table banquet feast hall food"),
    "dgn_throne_iron": ("Gothic Iron King Throne", "throne king chair royal"),
    "dgn_bar_counter": ("Timber Tavern Bar Counter", "bar tavern counter ale kegs"),
    "dgn_hearth_fireplace": ("Roaring Stone Fireplace", "fireplace hearth fire warm"),
    "dgn_barrels_cluster": ("Oak Ale Barrels Cluster", "barrels kegs storage wine"),
    "dgn_crates_supply": ("Stacked Supply Crates", "crates boxes storage cargo"),
    "dgn_sacks_grain": ("Burlap Grain Sacks", "sacks grain flour storage"),
    "dgn_minecart_ore": ("Silver Ore Minecart", "minecart rails ore mining"),
    "dgn_fountain_stone": ("Turquoise Stone Fountain", "fountain water courtyard"),
    "dgn_well_dungeon": ("Mossy Cobblestone Well", "well water rope cavern"),
    "dgn_sewer_grate": ("Iron Sewer Drain Grate", "sewer grate drain water"),
    "dgn_bridge_plank": ("Weathered Plank Bridge", "bridge wood plank chasm"),
    "dgn_mushroom_glow": ("Glowing Underdark Fungi", "mushroom glow cyan underdark"),
    "dgn_mushroom_red": ("Giant Red Toadstools", "mushroom toadstool red cavern"),
    "dgn_stalagmite_rock": ("Cavern Limestone Stalagmites", "stalagmite rock cave stone"),
    "dgn_moss_vines": ("Creeping Moss & Roots", "moss vines roots cavern"),
    "dgn_anvil_hammer": ("Blacksmith Iron Anvil", "anvil hammer smithy forge"),
    "dgn_forge_furnace": ("Dwarven Smelter Forge", "forge furnace bellows smithy"),
    "dgn_grindstone": ("Sandstone Grindstone Wheel", "grindstone wheel smithy"),
    "dgn_workbench_carp": ("Carpenter Workbench", "workbench tools craft workshop"),
    "dgn_desk_wizard": ("Wizard Mahogany Study Desk", "desk wizard study map quill"),
    "dgn_bed_royal": ("Royal Four-Poster Bed", "bed royal canopy noble"),
    "dgn_rug_ornate": ("Crimson Persian Floor Rug", "rug carpet ornate royal"),
    "dgn_wardrobe_oak": ("Carved Oak Wardrobe", "wardrobe cabinet armoire furniture"),
    "dgn_pillar_broken": ("Shattered Marble Column", "pillar broken column ruin"),
    "dgn_rubble_pile": ("Collapsed Masonry Rubble", "rubble debris stones ruin"),
    "dgn_archway_ruined": ("Ruined Gothic Archway", "archway ruin stone gothic"),
    "dgn_mosaic_floor": ("Zodiac Lapis Floor Mosaic", "mosaic floor tile zodiac gold"),
    "dgn_lever_floor": ("Iron Floor Switch Lever", "lever switch mechanism trap"),
    "dgn_gears_brass": ("Dwarven Clockwork Gears", "gears brass clockwork mechanism"),
    "dgn_winch_chain": ("Drawbridge Chain Winch", "winch chain windlass gate"),
    "dgn_bell_bronze": ("Bronze Sanctuary Bell", "bell bronze temple"),
    "dgn_egg_clutch": ("Glowing Dragon Egg Clutch", "dragon eggs nest lair monster"),
    "dgn_spider_cocoon": ("Silk Spider Cocoons", "spider cocoon web monster lair"),
    "dgn_tentacle_pit": ("Flooded Kraken Tentacle Pit", "kraken tentacle pit water monster"),
    "dgn_skeleton_throne": ("Necromancer Bone Throne", "throne bone skull necromancer"),
    "dgn_bedroll_camp": ("Adventurer Camp Bedroll", "bedroll camp backpack explorer"),
    "dgn_tent_underground": ("Cavern Expedition Tent", "tent camp expedition cavern"),
    "dgn_banner_war": ("Tattered Heraldic Banner", "banner tapestry flag war"),
    "dgn_cart_supply": ("Broken Supply Handcart", "cart wagon broken cargo"),
    "dgn_pedestal_crown": ("Royal Crown Display Pedestal", "crown pedestal relic treasure"),
    "dgn_sword_stone": ("Sword in the Stone", "sword stone relic legendary"),
    "dgn_reliquary_case": ("Golden Chalice Reliquary", "reliquary chalice relic glass"),
    "dgn_vault_safe": ("Dwarven Steel Vault Safe", "safe vault strongbox treasure"),
}

root = Path(__file__).resolve().parent.parent
sp_dir = root / "assets" / "sprites"
lines = [
    "/* Auto-generated 100 Unique Nano-Banana Dungeon Assets (320px Retina Alpha PNGs) */",
    "export const DUNGEON_100_ASSETS = {",
]
for k, (label, tags) in META.items():
    p = sp_dir / f"{k}.png"
    with Image.open(p) as im:
        iw, ih = im.size
    scale = 114.0 / max(iw, ih)
    bw = max(46, round(iw * scale))
    bh = max(46, round(ih * scale))
    lines.append(
        f'  {k}: {{ label: {json.dumps(label)}, src: "./assets/sprites/{k}.png", w: {bw}, h: {bh}, tags: {json.dumps("painted dungeon " + tags)} }},'
    )
lines.append("};")
out_path = root / "js" / "dungeon_assets.js"
out_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
print(f"Wrote {out_path} with {len(META)} unique dungeon sprites")
