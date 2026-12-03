// Original Makabayan resource illustrations. Keep stable gameplay IDs independent of display names.
export const ITEM_ICONS=Object.freeze({
  "lantern_heart": "./assets/items/lantern_heart.svg",
  "wayfarer_seal": "./assets/items/wayfarer_seal.svg",
  "caravan_wheel": "./assets/items/caravan_wheel.svg",
  "caravan_axle": "./assets/items/caravan_axle.svg",
  "caravan_harness": "./assets/items/caravan_harness.svg",
  "guild_salvage_kit": "./assets/items/guild_salvage_kit.svg",
  "runewoven_binding": "./assets/items/runewoven_binding.svg",
  "astral_core": "./assets/items/astral_core.svg",
  "axe": "./assets/items/axe.svg",
  "pickaxe": "./assets/items/pickaxe.svg",
  "hoe": "./assets/items/hoe.svg",
  "watering_can": "./assets/items/watering_can.svg",
  "chest": "./assets/items/chest.svg",
  "chest2": "./assets/items/chest2.svg",
  "woodbench": "./assets/items/woodbench.svg",
  "plank": "./assets/items/plank.svg",
  "water_pouch": "./assets/items/water_pouch.svg",
  "water_pouch_full": "./assets/items/water_pouch_full.svg",
  "ragged_fabric": "./assets/items/ragged_fabric.svg",
  "raw_meat": "./assets/items/raw_meat.svg",
  "cooked_meat": "./assets/items/cooked_meat.svg",
  "coal": "./assets/items/coal.svg",
  "campfire": "./assets/items/campfire.svg",
  "animal_hide": "./assets/items/animal_hide.svg",
  "tanning_table": "./assets/items/tanning_table.svg",
  "leather_strips": "./assets/items/leather_strips.svg",
  "stone_table": "./assets/items/stone_table.svg",
  "bedroll": "./assets/items/bedroll.svg",
  "cut_stone": "./assets/items/cut_stone.svg",
  "spear": "./assets/items/spear.svg",
  "wispwood_wand": "./assets/items/wispwood_wand.svg",
  "ashen_oathblade": "./assets/items/ashen_oathblade.svg",
  "runebound_maul": "./assets/items/runebound_maul.svg",
  "moonveil_scepter": "./assets/items/moonveil_scepter.svg",
  "frostglass_relic": "./assets/items/frostglass_relic.svg",
  "wisp_sigil": "./assets/items/wisp_sigil.svg",
  "ember_mark": "./assets/items/ember_mark.svg",
  "moonshard": "./assets/items/moonshard.svg",
  "wood": "./assets/items/wood.svg",
  "rock": "./assets/items/rock.svg",
  "berries": "./assets/items/berries.svg",
  "fiber": "./assets/items/fiber.svg",
  "resin": "./assets/items/resin.svg",
  "rope": "./assets/items/rope.svg",
  "copper_ore": "./assets/items/copper_ore.svg",
  "iron_ore": "./assets/items/iron_ore.svg",
  "copper_ingot": "./assets/items/copper_ingot.svg",
  "iron_ingot": "./assets/items/iron_ingot.svg",
  "leather": "./assets/items/leather.svg",
  "smelter": "./assets/items/smelter.svg",
  "nails": "./assets/items/nails.svg",
  "bolts": "./assets/items/bolts.svg",
  "spring": "./assets/items/spring.svg",
  "chain": "./assets/items/chain.svg",
  "hinge": "./assets/items/hinge.svg",
  "ham": "./assets/items/ham.svg",
  "seeds": "./assets/items/seeds.svg",
  "duskroot": "./assets/items/duskroot.svg"
});
export const ITEM_NAMES=Object.freeze({caravan_wheel:"Reinforced Caravan Wheel",caravan_axle:"Tempered Axle Core",caravan_harness:"Warhide Harness",lantern_heart:"Lantern Heart",wayfarer_seal:"Wayfarer Sigil",guild_salvage_kit:"Guild Salvage Kit",runewoven_binding:"Runewoven Binding",astral_core:"Astral Core",axe:'Hatchet',pickaxe:'Pickaxe',hoe:'Hoe',watering_can:'Watering Can',chest:'Medieval Chest Lv. 1',chest2:'Medieval Chest Lv. 2',woodbench:'Woodworking Bench',plank:'Wooden Plank',water_pouch:"Wanderer's Waterskin",water_pouch_full:"Filled Waterskin",ragged_fabric:"Tattered Linen",raw_meat:"Raw Venison",cooked_meat:"Roasted Venison",coal:"Charcoal",campfire:"Ember Hearth",animal_hide:"Rough Hide",tanning_table:"Tanner's Workbench",leather_strips:"Leather Strips",stone_table:"Mason's Table",bedroll:"Wanderer's Bedroll",cut_stone:"Cut Stone",spear:"Thornwood Spear",wispwood_wand:"Wispwood Wand",ashen_oathblade:"Ashen Oathblade",runebound_maul:"Runebound Maul",moonveil_scepter:"Moonveil Scepter",frostglass_relic:"Frostglass Relic",wisp_sigil:"Wisp Sigil",ember_mark:"Ember Mark",moonshard:"Moonshard",wood:'Wood',rock:'Rock',berries:'Berries',fiber:"Mistwoven Fiber",resin:"Amber Resin",rope:"Twisted Rope",copper_ore:"Copper Ore",iron_ore:"Iron Ore",copper_ingot:"Copper Ingot",iron_ingot:"Iron Ingot",leather:"Cured Leather",smelter:"Ashstone Smelter",nails:"Iron Nails",bolts:"Forged Bolts",spring:"Coil Spring",chain:"Iron Chain",hinge:"Iron Hinges",ham:"Smoked Ham",seeds:"Seeds",duskroot:"Duskroot Carrot"});
// Original in-world lore; descriptive flavor is separate from implemented mechanics.
export const ITEM_LORE=Object.freeze({
"lantern_heart":{category:"Rare caravan part",description:"An enchanted lantern relic, planned as the Collapsed Watchtower completion reward.",use:"Deposit during caravan mobility restoration. Not obtainable until the red region opens."},
"wayfarer_seal":{category:"Guardian reward",description:"An ancient travel blessing, planned as the Road Warden reward in Demon Tomb.",use:"Final caravan attunement. Not obtainable until the violet region opens."},
"caravan_wheel":{"category":"Rare caravan part","description":"A future reward from the Bandit Road Camp in Ashenwood Wilds; previously obtained wheels remain valid.","use":"Deposit into the Wayfarer Caravan restoration project."},
"caravan_axle":{"category":"Rare caravan part","description":"A future reward from the Iron Gravekeeper at Forsaken Forge; previously obtained cores remain valid.","use":"Deposit into the Wayfarer Caravan restoration project."},
"caravan_harness":{"category":"Rare caravan part","description":"A future reward from the Wildwood Guardian at Beast Den; previously obtained harnesses remain valid.","use":"Deposit into the Wayfarer Caravan restoration project."},
"guild_salvage_kit":{"category":"Artisan component","description":"A bundled trade supply accepted by the old artisan guild. Used for reinforced storage and enchanted equipment exchanges.","use":"Create in Supplies crafting; spend in game recipes."},
"runewoven_binding":{"category":"Artisan component","description":"An enchanted artisan supply used by shrine keepers and traders. A reusable recipe component, not wearable equipment.","use":"Create in Supplies crafting; spend in game recipes."},
"astral_core":{"category":"Artisan component","description":"A fictional relic of the old guild, redeemed from salvaged supplies and a woodland sigil. Used in higher-tier enchantment exchanges.","use":"Create in Supplies crafting; spend in game recipes."},
"wispwood_wand":{"category":"Enchanted equipment","description":"A faintly luminous focus from the mistwood shrines.","use":"Equip as fictional game gear. Individual durability."},
"ashen_oathblade":{"category":"Enchanted equipment","description":"A spectral blade shaped by the forgotten oaths of Ashenwood.","use":"Equip as fictional game gear. Individual durability."},
"runebound_maul":{"category":"Enchanted equipment","description":"A floating rune-stone relic crowned with ancient glyphs.","use":"Equip as fictional game gear. Individual durability."},
"moonveil_scepter":{"category":"Enchanted equipment","description":"A silver-blue focus carrying a sliver of the moonlit veil.","use":"Equip as fictional game gear. Individual durability."},
"frostglass_relic":{"category":"Enchanted equipment","description":"A crystalline relic preserved in the magic of the northern kingdom.","use":"Equip as fictional game gear. Individual durability."},
"wisp_sigil":{"category":"Arcane material","description":"An enchanted woodland token found in Mossveil and Greycrag supply chests.","use":"Spend in the fantasy crafting menu."},
"ember_mark":{"category":"Arcane material","description":"A warm arcane emblem salvaged from expedition supply chests.","use":"Spend in the fantasy crafting menu."},
"moonshard":{"category":"Arcane material","description":"A rare crystalline token found in Greycrag supply chests.","use":"Spend in the fantasy crafting menu."},
  duskroot:{category:'Cultivated food',description:'A copper-orange root with dusky green leaves, cultivated by the forgotten woodland households.',use:'Harvest from mature watered soil. Eat to restore 16 character hunger, 3 thirst and 4 health.'},
nails:{"category":"Salvaged fastener","description":"Weathered iron pins recovered from old coffers.","use":"Expedition chests; medieval storage recipes."},
bolts:{"category":"Salvaged fastener","description":"Heavy threaded fittings from forgotten mechanisms.","use":"Expedition chests; reinforced storage."},
spring:{"category":"Mechanical salvage","description":"A rare coiled fitting from an ancient mechanism.","use":"Expedition chests; reserved for future repairs."},
chain:{"category":"Mechanical salvage","description":"Short lengths of dark interlocked iron.","use":"Expedition chests; reinforced storage."},
hinge:{"category":"Salvaged fastener","description":"Worn fittings from abandoned coffers.","use":"Expedition chests; both chest recipes."},
ham:{"category":"Prepared food","description":"A preserved portion of smoked meat wrapped for travel.","use":"Eat to restore 40 character hunger and 8 health points."},
seeds:{"category":"Farming material","description":"Small brown seeds gathered from woodland reeds.","use":"Equip and plant on tilled soil at home. Water to grow Duskroot Carrots."},
  fiber:{"category":"Raw material","description":"Olive-green and weathered brown reeds from beneath the woodland mist.","use":"Gather by hand at home or in green expeditions; sometimes yields Seeds. Craft Twisted Rope."},
  resin:{"category":"Raw material","description":"Golden droplets hardened on fallen woodland bark.","use":"Gather by hand in green expeditions; used in the waterskin recipe."},
  rope:{"category":"Refined material","description":"Braided strands coiled by the old village weavers.","use":"Craft from Mistwoven Fiber; used in the bedroll recipe."},
  copper_ore:{"category":"Raw mineral","description":"Muted green veins mark this fragment of the hills.","use":"Gather from deposits in Greycrag; refine at the Ashstone Smelter."},
  iron_ore:{"category":"Raw mineral","description":"Dark mineral seams flecked with rust.","use":"Gather from deposits in green expeditions; refine at the Ashstone Smelter."},
  copper_ingot:{"category":"Refined material","description":"A dull copper casting bearing an old settlement seal.","use":"Produced at the smelter; stockpile for future progression."},
  iron_ingot:{"category":"Refined material","description":"A compact gray casting from the ash-darkened workshop.","use":"Produced at the smelter; used in reinforced medieval storage."},
  leather:{"category":"Refined material","description":"A supple sheet finished by the village tanners.","use":"Produced from Leather Strips; used in reinforced medieval storage."},
  smelter:{"category":"Workstation","description":"A soot-darkened workshop from the mountain villages.","use":"Place on clear ground or a floor; refine virtual ores into ingots."},
  "axe": {
    "category": "Gathering tool",
    "description": "A chipped stone head bound to timber from a forgotten village. Every fallen tree buys another night beneath a roof, but the woodland never forgets what is taken.",
    "use": "Used to chop trees. Loses durability on each successful chop; craft a replacement when it breaks."
  },
  "pickaxe": {
    "category": "Gathering tool",
    "description": "A weathered stone pick on a wooden haft, a relic of those who once sought shelter beneath the hills. The earth answers each strike with an echo from somewhere deeper.",
    "use": "Used to mine boulders. Loses durability on each successful mining hit; craft a replacement when it breaks."
  },
  "hoe": {"category":"Farming tool","description":"A humble stone blade carried by those who still believe the earth can give life beneath the mist.","use":"Equip and till clear land. Each new tile costs one durability."},
  "watering_can": {"category":"Farming tool","description":"A weathered vessel of timber and stone, carrying a little of the pond's quiet life into the barren earth.","use":"Equip near the pond to refill six charges. Water tilled soil one tile at a time."},
  "chest": {"category":"Furniture","description":"A weathered timber coffer with dark iron bands. Even the forgotten households kept a small place for the things they could not bear to lose.","use":"Place on a floor in Build Mode. Stores twelve stacks. Craft with 3 planks, 2 Iron Nails, 1 Iron Hinge and 1 Leather Strip."},
  "chest2": {"category":"Furniture","description":"A gilded coffer whose reinforced bands recall the wealthy halls of a vanished age.","use":"Place on a floor in Build Mode. Stores twenty-four stacks. Craft using refined materials and salvaged fittings."},
  "woodbench": {"category":"Workstation","description":"A scarred timber table from the age of forgotten carpenters. Patient hands once shaped shelter here while the mist crept between the trees.","use":"Place on a floor in Build Mode. Processes one Wood into one Wooden Plank every ten seconds."},
  "plank": {"category":"Refined material","description":"A carefully squared board, pale beneath its weathered grain. The forest's rough timber becomes the promise of a sturdier home.","use":"Produced at the Woodworking Bench. Used in chests and advanced workstations."},
  "water_pouch": {"category":"Container","description":"A weathered pouch carried by wanderers through the mist.","use":"Fill at the fictional woodland spring beside the pond. The broken pump cannot refill it yet."},
  "ragged_fabric": {"category":"Material","description":"Frayed canvas left by a vanished caravan.","use":"Salvage from abandoned cloth bundles and the caravan cart."},
  "water_pouch_full": {"category":"Drink","description":"A waterskin filled at the woodland spring.","use":"Drink to restore 35 thirst points; returns an empty waterskin."},
  "raw_meat": {"category":"Food ingredient","description":"A precious provision from the woodland deer.","use":"Cook at an Ember Hearth before eating."},
  "cooked_meat": {"category":"Prepared food","description":"A simple meal from the hearth of a forgotten home.","use":"Eat to restore 30 character hunger and 12 health points."},
  "coal": {"category":"Fuel material","description":"Brittle charcoal left by the embers of old timber.","use":"Produced at an Ember Hearth for future fuel recipes."},
  "campfire": {"category":"Workstation","description":"Weathered stones shelter a small bed of embers.","use":"Place on clear dry ground or a floor. Cook venison or make charcoal."},
  "animal_hide": {"category":"Material","description":"A rough hide from the woodland deer.","use":"Process at the Tanner's Workbench."},
  "tanning_table": {"category":"Workstation","description":"A weathered timber frame once used by the village leatherworkers.","use":"Place on clear dry ground or a floor. Processes Rough Hide into Leather Strips."},
  "leather_strips": {"category":"Refined material","description":"Narrow strips of dark leather, saved for the tools and garments of a new settlement.","use":"Produced at the Tanner's Workbench; reserved for future recipes."},
  "bedroll":{"category":"Rest furniture","description":"A stitched, weathered linen mat with a rolled headrest and woven edging.","use":"Place on dry ground or a floor. Interact to sleep and replenish character health when supplies are sufficient."},
  "stone_table": {"category":"Workstation","description":"A sturdy bench bearing pale chips from the ruins of an old settlement.","use":"Place on suitable dry ground or a floor. Refines Rock into Cut Stone."},
  "cut_stone": {"category":"Refined material","description":"A squared block of ancient gray stone, ready for a stronger settlement.","use":"Produced at the Mason's Table; reserved for future building tiers."},
  "spear": {"category":"Starter equipment","description":"A simple piece of woodland equipment carried by those who venture beyond the hearth.","use":"Equip for fictional woodland encounters. Has individual durability."},
  "wood": {
    "category": "Resource",
    "description": "Weathered timber from a forest that has outlived its settlements. Even when the mist swallows the road, its grain remembers the warmth of a home.",
    "use": "Collected from trees and fallen logs."
  },
  "rock": {
    "category": "Resource",
    "description": "Fragments of the ancient bones of the hills, scattered by rain or freed from the earth. Their cold, fractured surfaces hold the silence of a world long buried.",
    "use": "Picked up from the ground or obtained by mining boulders. Used in starter crafting recipes."
  },
  "berries": {
    "category": "Wild food",
    "description": "Crimson fruit that ripens beneath the shadow of the woodland. In a land where even dawn seems reluctant to arrive, its color is a fragile reminder of life.",
    "use": "Eat to restore 8 character hunger, 4 thirst and 3 health points. Bushes regrow after a short interval."
  }
});
export const ITEM_TIERS=Object.freeze(Object.fromEntries(Object.keys(ITEM_NAMES).map(id=>[id,["chest2","copper_ingot","iron_ingot","spring","moonveil_scepter","frostglass_relic","moonshard","astral_core","caravan_wheel","caravan_axle","caravan_harness","lantern_heart","wayfarer_seal"].includes(id)?3:["nails","bolts","chain","hinge","rope","leather","copper_ore","iron_ore","smelter","plank","cut_stone","leather_strips","coal","woodbench","tanning_table","stone_table","chest","bedroll","water_pouch_full","cooked_meat","ashen_oathblade","runebound_maul","ember_mark","guild_salvage_kit","runewoven_binding"].includes(id)?2:1])));
export const itemTier=id=>ITEM_TIERS[id]||0;
export function getItemLore(id){return Object.hasOwn(ITEM_LORE,id)?ITEM_LORE[id]:null;}
export function renderItemIcon(element,id){
 const src=Object.hasOwn(ITEM_ICONS,id)?ITEM_ICONS[id]:null;
 if(element.dataset.iconId===String(id||''))return;
 element.dataset.iconId=String(id||'');element.dataset.tier=String(itemTier(id));
 element.replaceChildren();
 if(!src)return;
 const img=document.createElement('img');img.src=src;img.alt='';img.draggable=false;element.append(img);
}
