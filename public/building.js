import {tileAt} from './farming.js';
export const BUILD_RECIPES=Object.freeze({floor:{wood:2},wall:{wood:2},door:{wood:3},window:{wood:2,rock:1}});
export function edgeAt(t,side){const s=((side%4)+4)%4,axis=s%2===0?'x':'z',x=t.x+(s===1?1:0),z=t.z+(s===2?1:0);return {x,z,axis,key:axis+':'+x+','+z};}
export function edgeDistance(x,z,e){const a=e.axis==='x'?x-e.x:z-e.z,b=e.axis==='x'?z-e.z:x-e.x;return Math.hypot(a-Math.max(0,Math.min(1,a)),b);}
export function createBuilding(){
 const floors=new Map(),edges=new Map();
 function support(e){return e.axis==='x'?(floors.has(tileAt(e.x,e.z).key)||floors.has(tileAt(e.x,e.z-1).key)):(floors.has(tileAt(e.x,e.z).key)||floors.has(tileAt(e.x-1,e.z).key));}
 function validate(type,t,side,clear,player){
  if(!Object.hasOwn(BUILD_RECIPES,type))return 'Unknown structure';
  if(type==='floor'){if(floors.has(t.key))return 'Floor already exists';return clear(t)?'':'Need clear ground';}
  const e=edgeAt(t,side);if(!support(e))return 'Build a floor first';
  if(edges.has(e.key)&&!edges.get(e.key).ruined)return 'Edge occupied';
  if(player&&edgeDistance(player.x,player.z,e)<.27)return 'Move away from edge';
  return '';
 }
 function seed(type,t,side=0,ruined=false){const p=type==='floor'?{...t,type,level:1}:{...edgeAt(t,side),type,level:1,ruined,open:false};(type==='floor'?floors:edges).set(p.key,p);return p;}
 return {floors,edges,validate,seed,place(type,t,side,clear,player,inventory,free=false){
  const error=validate(type,t,side,clear,player);if(error)return {error};if(!free&&!inventory.spend(BUILD_RECIPES[type]))return {error:'Not enough materials'};return {piece:seed(type,t,side)};
 },blocked(x,z,r){for(const e of edges.values()){if(e.type==='door'&&e.open)continue;if(edgeDistance(x,z,e)<r+.065)return true;}return false;},
 nearDoor(p,r=1.25){let best=null,d=r;for(const e of edges.values()){if(e.type!=='door'||e.ruined)continue;const n=edgeDistance(p.x,p.z,e);if(n<d){d=n;best=e;}}return best;}
 };
}

// Pick nearest valid tile/edge, preferring the requested orientation when tied.
export function nearestBuildTarget(building,type,origin,side,clear,player,half=18){
 let best=null,score=Infinity;for(let z=-half;z<half;z++)for(let x=-half;x<half;x++){const t=tileAt(x,z),d=(x-origin.x)**2+(z-origin.z)**2;if(d>score)continue;for(const s of type==='floor'?[0]:[side,(side+1)%4,(side+2)%4,(side+3)%4]){if(building.validate(type,t,s,clear,player))continue;const v=d+(s===side?0:.01);if(v<score){best={tile:t,side:s};score=v;}}}return best;
}
export function overviewZoom(aspect,half=18){return Math.max(half*1.12,half*Math.SQRT2*1.12/Math.max(.2,aspect));}
