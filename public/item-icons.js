// Original Makabayan resource illustrations. Keep stable gameplay IDs independent of display names.
export const ITEM_ICONS=Object.freeze({
  "axe": "./assets/items/axe.svg",
  "pickaxe": "./assets/items/pickaxe.svg",
  "wood": "./assets/items/wood.svg",
  "stone": "./assets/items/stone.svg",
  "rock": "./assets/items/rock.svg",
  "berries": "./assets/items/berries.svg"
});
export const ITEM_NAMES=Object.freeze({axe:'Hatchet',pickaxe:'Pickaxe',wood:'Wood',stone:'Stone',rock:'Rock',berries:'Berries'});
// Original in-world lore; descriptive flavor is separate from implemented mechanics.
export const ITEM_LORE=Object.freeze({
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
  "wood": {
    "category": "Resource",
    "description": "Weathered timber from a forest that has outlived its settlements. Even when the mist swallows the road, its grain remembers the warmth of a home.",
    "use": "Collected from trees and fallen logs."
  },
  "stone": {
    "category": "Resource",
    "description": "A small fragment worn smooth by rain and countless silent seasons. The old villagers left stones along their paths, hoping the fog would never erase the way home.",
    "use": "Picked up from the ground."
  },
  "rock": {
    "category": "Resource",
    "description": "A heavy fragment torn from the ancient bones of the hills. Its cold, fractured surface holds the silence of a world long buried.",
    "use": "Obtained by mining boulders."
  },
  "berries": {
    "category": "Wild food",
    "description": "Crimson fruit that ripens beneath the shadow of the woodland. In a land where even dawn seems reluctant to arrive, its color is a fragile reminder of life.",
    "use": "Gathered from berry bushes. Eating is not yet available."
  }
});
export function getItemLore(id){return Object.hasOwn(ITEM_LORE,id)?ITEM_LORE[id]:null;}
export function renderItemIcon(element,id){
 const src=Object.hasOwn(ITEM_ICONS,id)?ITEM_ICONS[id]:null;
 if(element.dataset.iconId===String(id||''))return;
 element.dataset.iconId=String(id||'');
 element.replaceChildren();
 if(!src)return;
 const img=document.createElement('img');img.src=src;img.alt='';img.draggable=false;element.append(img);
}
