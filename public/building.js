import {tileAt} from './farming.js';
import {createInventory} from './inventory.js';
import {chestCapacity} from './crafting-rules.js';
import {createWoodbench} from './woodbench.js';
export const BUILD_RECIPES=Object.freeze({floor:{wood:2},wall:{wood:2},door:{wood:3},window:{wood:2,rock:1},chest:{chest:1},chest2:{chest2:1},woodbench:{woodbench:1}});
export function edgeAt(t,side){const s=((side%4)+4)%4,axis=s%2===0?'x':'z',x=t.x+(s===1?1:0),z=t.z+(s===2?1:0);return {x,z,axis,key:axis+':'+x+','+z};}
export function edgeDistance(x,z,e){const a=e.axis==='x'?x-e.x:z-e.z,b=e.axis==='x'?z-e.z:x-e.x;return Math.hypot(a-Math.max(0,Math.min(1,a)),b);}
export function createBuilding(){
 const floors=new Map(),edges=new Map(),chests=new Map(),benches=new Map();
 function support(e){return e.axis==='x'?(floors.has(tileAt(e.x,e.z).key)||floors.has(tileAt(e.x,e.z-1).key)):(floors.has(tileAt(e.x,e.z).key)||floors.has(tileAt(e.x-1,e.z).key));}
 function validate(type,t,side,clear,player){
  if(!Object.hasOwn(BUILD_RECIPES,type))return 'Unknown structure';
  if(type==='floor'){if(floors.has(t.key))return 'Floor already exists';return clear(t)?'':'Need clear ground';}
  if(type==='chest'||type==='chest2'||type==='woodbench'){if(!floors.has(t.key))return 'Build a floor first';if(chests.has(t.key)||benches.has(t.key))return 'Furniture already exists';if(player&&Math.abs(player.x-t.x-.5)<.65&&Math.abs(player.z-t.z-.5)<.56)return 'Move away from furniture tile';return '';}
  const e=edgeAt(t,side);if(!support(e))return 'Build a floor first';
  if(edges.has(e.key)&&!edges.get(e.key).ruined)return 'Edge occupied';
  if(player&&edgeDistance(player.x,player.z,e)<.27)return 'Move away from edge';
  return '';
 }
 function seed(type,t,side=0,ruined=false){if(type==='woodbench'){const p={...t,key:'woodbench:'+t.key,type,level:1,processor:createWoodbench()};benches.set(t.key,p);return p;}if(type==='chest'||type==='chest2'){const level=type==='chest2'?2:1;const p={...t,key:'chest:'+t.key,type:'chest',level,storage:createInventory(chestCapacity(level))};chests.set(t.key,p);return p;}const p=type==='floor'?{...t,type,level:1}:{...edgeAt(t,side),type,level:1,ruined,open:false};(type==='floor'?floors:edges).set(p.key,p);return p;}
 function pieceAt(key){return floors.get(key)||edges.get(key)||(typeof key==='string'&&key.startsWith('chest:')?chests.get(key.slice(6)):null)||(typeof key==='string'&&key.startsWith('woodbench:')?benches.get(key.slice(10)):null)||null;}
 function destroyError(key){const p=pieceAt(key);if(!p)return 'Select a structure';if(p.type==='chest'&&p.storage.snapshot().some(Boolean))return 'Empty chest before destroying';if(p.type==='woodbench'&&!p.processor.empty())return 'Empty bench before destroying';if(p.type==='floor'){if(benches.has(p.key))return 'Remove woodworking bench first';if(chests.has(p.key))return 'Remove chest first';for(let s=0;s<4;s++){const e=edges.get(edgeAt(p,s).key);if(!e)continue;const other=tileAt(p.x+[0,1,0,-1][s],p.z+[-1,0,1,0][s]);if(!floors.has(other.key))return 'Remove unsupported wall, door or window first';}}return '';}
 return {floors,edges,chests,benches,validate,seed,pieceAt,destroyError,
  destroy(key){const error=destroyError(key);if(error)return {error};const p=pieceAt(key);if(p.type==='woodbench')benches.delete(tileAt(p.x,p.z).key);else if(p.type==='chest')chests.delete(tileAt(p.x,p.z).key);else (p.type==='floor'?floors:edges).delete(key);return {piece:p};},
  nearBench(p,r=1.35){let best=null,d=r;for(const c of benches.values()){const n=Math.hypot(c.x+.5-p.x,c.z+.5-p.z);if(n<d){d=n;best=c;}}return best;},
  nearChest(p,r=1.35){let best=null,d=r;for(const c of chests.values()){const n=Math.hypot(c.x+.5-p.x,c.z+.5-p.z);if(n<d){d=n;best=c;}}return best;},
  place(type,t,side,clear,player,inventory,free=false){
  const error=validate(type,t,side,clear,player);if(error)return {error};if(!free&&!inventory.spend(BUILD_RECIPES[type]))return {error:'Not enough materials'};return {piece:seed(type,t,side)};
 },blocked(x,z,r){for(const c of benches.values()){const dx=Math.max(0,Math.abs(x-c.x-.5)-.45),dz=Math.max(0,Math.abs(z-c.z-.5)-.28);if(Math.hypot(dx,dz)<r)return true;}for(const c of chests.values()){const dx=Math.max(0,Math.abs(x-c.x-.5)-.39),dz=Math.max(0,Math.abs(z-c.z-.5)-.24);if(Math.hypot(dx,dz)<r)return true;}for(const e of edges.values()){if(e.type==='door'&&e.open)continue;if(edgeDistance(x,z,e)<r+.065)return true;}return false;},
 nearDoor(p,r=1.25){let best=null,d=r;for(const e of edges.values()){if(e.type!=='door'||e.ruined)continue;const n=edgeDistance(p.x,p.z,e);if(n<d){d=n;best=e;}}return best;}
 };
}

// Pick nearest valid tile/edge, preferring the requested orientation when tied.
export function nearestBuildTarget(building,type,origin,side,clear,player,half=18){
 let best=null,score=Infinity;for(let z=-half;z<half;z++)for(let x=-half;x<half;x++){const t=tileAt(x,z),d=(x-origin.x)**2+(z-origin.z)**2;if(d>score)continue;for(const s of (['floor','chest','chest2','woodbench'].includes(type))?[0]:[side,(side+1)%4,(side+2)%4,(side+3)%4]){if(building.validate(type,t,s,clear,player))continue;const v=d+(s===side?0:.01);if(v<score){best={tile:t,side:s};score=v;}}}return best;
}
export function overviewZoom(aspect,half=18){return Math.max(half*1.12,half*Math.SQRT2*1.12/Math.max(.2,aspect));}
