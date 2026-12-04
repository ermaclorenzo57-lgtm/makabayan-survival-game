import {tileAt} from './farming.js';
import {createInventory} from './inventory.js';
import {chestCapacity} from './crafting-rules.js';
import {createWoodbench} from './woodbench.js';
import {createStation,isStation} from './stations.js';
export const BUILD_RECIPES=Object.freeze({floor:{wood:2},wall:{wood:2},door:{wood:3},window:{wood:2,rock:1},chest:{chest:1},chest2:{chest2:1},woodbench:{woodbench:1},campfire:{campfire:1},tanning_table:{tanning_table:1},stone_table:{stone_table:1},bedroll:{bedroll:1},smelter:{smelter:1}});
export const WALL_UPGRADE_COST=Object.freeze({plank:3,nails:2,rope:1});
export const WALL_NAMES=Object.freeze({1:'Roughwood Wall',2:'Timberguard Wall',3:'Stoneguard Wall',4:'Ironguard Wall',5:'Arcane Basaltguard Wall'});
export const MAX_WALL_LEVEL=5;
export const DOOR_NAMES=Object.freeze(Object.fromEntries(Object.entries(WALL_NAMES).map(([k,v])=>[k,v.replace('Wall','Door')])));
export const WINDOW_NAMES=Object.freeze(Object.fromEntries(Object.entries(WALL_NAMES).map(([k,v])=>[k,v.replace('Wall','Window')])));
export const DOOR_UPGRADES=Object.freeze({1:Object.freeze({plank:3,nails:2,hinge:1}),2:Object.freeze({cut_stone:5,plank:3,nails:3,hinge:1}),3:Object.freeze({cut_stone:6,iron_ingot:5,bolts:4,hinge:2}),4:null});
export const WINDOW_UPGRADES=Object.freeze({1:Object.freeze({plank:3,nails:2}),2:Object.freeze({cut_stone:5,plank:2,nails:3}),3:Object.freeze({cut_stone:6,iron_ingot:4,bolts:3}),4:null});
export const EDGE_NAMES=Object.freeze({wall:WALL_NAMES,door:DOOR_NAMES,window:WINDOW_NAMES});
export function edgeUpgradeCost(type,level){return ({wall:WALL_UPGRADES,door:DOOR_UPGRADES,window:WINDOW_UPGRADES})[type]?.[level]??null;}
export const FLOOR_NAMES=Object.freeze({1:'Roughwood Floor',2:'Timberguard Floor',3:'Stoneguard Floor',4:'Ironguard Floor',5:'Arcane Basaltguard Floor'});
export const MAX_FLOOR_LEVEL=5;
export const FLOOR_UPGRADES=Object.freeze({1:Object.freeze({plank:3,nails:2}),2:Object.freeze({cut_stone:4,plank:2,nails:2}),3:Object.freeze({cut_stone:6,iron_ingot:3,bolts:2}),4:null});
export const WALL_UPGRADES=Object.freeze({1:WALL_UPGRADE_COST,2:Object.freeze({cut_stone:6,plank:3,nails:4}),3:Object.freeze({cut_stone:8,iron_ingot:5,bolts:4,nails:6}),4:null});
export function edgeAt(t,side){const s=((side%4)+4)%4,axis=s%2===0?'x':'z',x=t.x+(s===1?1:0),z=t.z+(s===2?1:0);return {x,z,axis,key:axis+':'+x+','+z};}
export function edgeDistance(x,z,e){const a=e.axis==='x'?x-e.x:z-e.z,b=e.axis==='x'?z-e.z:x-e.x;return Math.hypot(a-Math.max(0,Math.min(1,a)),b);}
export const isFurniture=type=>['chest','chest2','woodbench'].includes(type)||isStation(type);
export const groundSupported=type=>isStation(type);
export const furnitureRotation=n=>Number.isInteger(n)?((n%4)+4)%4:0;
export function furnitureFootprint(type,rotation){const dims=type==='bedroll'?[.31,.48]:type==='smelter'?[.41,.39]:type==='campfire'?[.36,.36]:type==='woodbench'||type==='tanning_table'||type==='stone_table'?[.45,.28]:[.39,.24];return furnitureRotation(rotation)%2?[dims[1],dims[0]]:dims;}
function furnitureHits(type,rotation,t,x,z,r){const [hx,hz]=furnitureFootprint(type,rotation);return Math.hypot(Math.max(0,Math.abs(x-t.x-.5)-hx),Math.max(0,Math.abs(z-t.z-.5)-hz))<r;}
export function createBuilding(){
 const floors=new Map(),edges=new Map(),chests=new Map(),benches=new Map();
 function support(e){return e.axis==='x'?(floors.has(tileAt(e.x,e.z).key)||floors.has(tileAt(e.x,e.z-1).key)):(floors.has(tileAt(e.x,e.z).key)||floors.has(tileAt(e.x-1,e.z).key));}
 function furnitureError(type,t,rotation,player,ignore=null,clear=()=>false){
  if(!t||!Number.isInteger(t.x)||!Number.isInteger(t.z)||t.key!==t.x+','+t.z||t.x< -16||t.x>15||t.z< -16||t.z>15)return 'Outside buildable area';
  if(!floors.has(t.key)){if(!groundSupported(type))return 'Build a floor first';if(!clear(t))return 'Need clear dry ground';}
  const occupied=chests.get(t.key)||benches.get(t.key);if(occupied&&occupied!==ignore)return 'Furniture already exists';
  if(player&&furnitureHits(type,rotation,t,player.x,player.z,.24))return 'Move away from furniture tile';
  return '';
 }
 function validate(type,t,side,clear,player){
  if(!Object.hasOwn(BUILD_RECIPES,type))return 'Unknown structure';
  if(type==='floor'){if(floors.has(t.key))return 'Floor already exists';if(benches.has(t.key)||chests.has(t.key))return 'Move furniture first';return clear(t)?'':'Need clear ground';}
  if(isFurniture(type))return furnitureError(type,t,side,player,null,clear);
  const e=edgeAt(t,side);if(!support(e))return 'Build a floor first';
  if(edges.has(e.key)&&!edges.get(e.key).ruined)return 'Edge occupied';
  if(player&&edgeDistance(player.x,player.z,e)<.27)return 'Move away from edge';
  return '';
 }
 function upgradeError(key,player,free=false){const e=edges.get(key);if(!e||!Object.hasOwn(EDGE_NAMES,e.type))return 'Select a wall, door or window';if(e.ruined)return 'Rebuild the ruined structure first';if(!Number.isInteger(e.level)||e.level<1||e.level>=MAX_WALL_LEVEL)return 'Maximum structure level';if(!support(e))return 'Build a floor first';if(player&&edgeDistance(player.x,player.z,e)<.27)return 'Move away from structure';if(!free&&!edgeUpgradeCost(e.type,e.level))return 'Endgame materials unavailable · Free Build only';return '';}
 function floorUpgradeError(key,free=false){const p=floors.get(key);if(!p||p.type!=='floor')return 'Select a floor';if(!Number.isInteger(p.level)||p.level<1||p.level>=MAX_FLOOR_LEVEL)return 'Maximum floor level';if(!free&&!FLOOR_UPGRADES[p.level])return 'Endgame materials unavailable · Free Build only';return '';}
 function upgradeFloor(key,inventory,free=false){const error=floorUpgradeError(key,free);if(error)return {error};const piece=floors.get(key);if(!free&&!inventory.spend(FLOOR_UPGRADES[piece.level]))return {error:'Not enough materials'};piece.level++;return {piece};}
 function upgradeWall(key,player,inventory,free=false){const error=upgradeError(key,player,free);if(error)return {error};const piece=edges.get(key),cost=edgeUpgradeCost(piece.type,piece.level);if(!free&&!inventory.spend(cost))return {error:'Not enough materials'};piece.level++;return {piece};}
 function seed(type,t,side=0,ruined=false){if(type==='woodbench'||isStation(type)){const p={...t,key:type+':'+t.key,type,level:1,rotation:furnitureRotation(side),processor:type==='woodbench'?createWoodbench():createStation(type)};benches.set(t.key,p);return p;}if(type==='chest'||type==='chest2'){const level=type==='chest2'?2:1;const p={...t,key:'chest:'+t.key,type:'chest',level,rotation:furnitureRotation(side),storage:createInventory(chestCapacity(level))};chests.set(t.key,p);return p;}const p=type==='floor'?{...t,type,level:1}:{...edgeAt(t,side),type,level:1,ruined,open:false};(type==='floor'?floors:edges).set(p.key,p);return p;}
 function pieceAt(key){return floors.get(key)||edges.get(key)||(typeof key==='string'&&key.startsWith('chest:')?chests.get(key.slice(6)):null)||(typeof key==='string'&&key.includes(':')?(()=>{const p=benches.get(key.slice(key.indexOf(':')+1));return p?.key===key?p:null;})():null)||null;}
 function destroyError(key){const p=pieceAt(key);if(!p)return 'Select a structure';if(p.type==='chest'&&p.storage.snapshot().some(Boolean))return 'Empty chest before destroying';if(p.processor&&!p.processor.empty())return 'Collect workstation materials first';if(p.type==='floor'){if(benches.has(p.key))return 'Move or remove workstation first';if(chests.has(p.key))return 'Remove chest first';for(let s=0;s<4;s++){const e=edges.get(edgeAt(p,s).key);if(!e)continue;const other=tileAt(p.x+[0,1,0,-1][s],p.z+[-1,0,1,0][s]);if(!floors.has(other.key))return 'Remove unsupported wall, door or window first';}}return '';}
 function moveError(key,t,rotation,player,clear=()=>false){const p=pieceAt(key);if(!p||!isFurniture(p.type))return 'Select furniture or workstation';return furnitureError(p.type,t,rotation,player,p,clear);}
 return {floors,edges,chests,benches,validate,seed,pieceAt,destroyError,moveError,upgradeError,upgradeWall,floorUpgradeError,upgradeFloor,
  moveFurniture(key,t,rotation,player,clear=()=>false){
   const error=moveError(key,t,rotation,player,clear);if(error)return {error};
   const p=pieceAt(key),oldKey=p.key,map=p.type==='chest'?chests:benches;
   map.delete(tileAt(p.x,p.z).key);p.x=t.x;p.z=t.z;p.key=p.type+':'+t.key;p.rotation=furnitureRotation(rotation);map.set(t.key,p);
   return {piece:p,oldKey};
  },
  destroy(key){const error=destroyError(key);if(error)return {error};const p=pieceAt(key);if(p.processor)benches.delete(tileAt(p.x,p.z).key);else if(p.type==='chest')chests.delete(tileAt(p.x,p.z).key);else (p.type==='floor'?floors:edges).delete(key);return {piece:p};},
  nearRest(p,r=1.35){let best=null,d=r;for(const c of benches.values()){if(c.type!=='bedroll')continue;const n=Math.hypot(c.x+.5-p.x,c.z+.5-p.z);if(n<d){d=n;best=c;}}return best;},
  nearBench(p,r=1.35){let best=null,d=r;for(const c of benches.values()){if(c.type==='bedroll')continue;const n=Math.hypot(c.x+.5-p.x,c.z+.5-p.z);if(n<d){d=n;best=c;}}return best;},
  nearChest(p,r=1.35){let best=null,d=r;for(const c of chests.values()){const n=Math.hypot(c.x+.5-p.x,c.z+.5-p.z);if(n<d){d=n;best=c;}}return best;},
  place(type,t,side,clear,player,inventory,free=false){
  const error=validate(type,t,side,clear,player);if(error)return {error};if(!free&&!inventory.spend(BUILD_RECIPES[type]))return {error:'Not enough materials'};return {piece:seed(type,t,side)};
 },blocked(x,z,r,ignoreDoorKey=null){for(const c of benches.values())if(furnitureHits(c.type,c.rotation,c,x,z,r))return true;for(const c of chests.values())if(furnitureHits(c.type,c.rotation,c,x,z,r))return true;for(const e of edges.values()){if(e.type==='door'&&!e.ruined&&(e.open||e.key===ignoreDoorKey))continue;if(edgeDistance(x,z,e)<r+.065)return true;}return false;},
 nearDoor(p,r=1.25){let best=null,d=r;for(const e of edges.values()){if(e.type!=='door'||e.ruined)continue;const n=edgeDistance(p.x,p.z,e);if(n<d){d=n;best=e;}}return best;}
 };
}

// Pick nearest valid tile/edge, preferring the requested orientation when tied.
export function nearestBuildTarget(building,type,origin,side,clear,player,half=18){
 let best=null,score=Infinity;for(let z=-half;z<half;z++)for(let x=-half;x<half;x++){const t=tileAt(x,z),d=(x-origin.x)**2+(z-origin.z)**2;if(d>score)continue;for(const s of (type==='floor')?[0]:isFurniture(type)?[furnitureRotation(side)]:[side,(side+1)%4,(side+2)%4,(side+3)%4]){if(building.validate(type,t,s,clear,player))continue;const v=d+(s===side?0:.01);if(v<score){best={tile:t,side:s};score=v;}}}return best;
}
export function overviewZoom(aspect,half=18){return Math.max(half*1.12,half*Math.SQRT2*1.12/Math.max(.2,aspect));}
