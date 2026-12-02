// Original Makabayan resource illustrations. Keep stable gameplay IDs independent of display names.
export const ITEM_ICONS=Object.freeze({
  "axe": "./assets/items/axe.svg",
  "pickaxe": "./assets/items/pickaxe.svg",
  "wood": "./assets/items/wood.svg",
  "stone": "./assets/items/stone.svg",
  "rock": "./assets/items/rock.svg",
  "berries": "./assets/items/berries.svg"
});
export const ITEM_NAMES=Object.freeze({axe:'Wooden Axe',pickaxe:'Wooden Pickaxe',wood:'Wood',stone:'Stone',rock:'Rock',berries:'Berries'});
export function renderItemIcon(element,id){
 const src=Object.hasOwn(ITEM_ICONS,id)?ITEM_ICONS[id]:null;
 if(element.dataset.iconId===String(id||''))return;
 element.dataset.iconId=String(id||'');
 element.replaceChildren();
 if(!src)return;
 const img=document.createElement('img');img.src=src;img.alt='';img.draggable=false;element.append(img);
}
