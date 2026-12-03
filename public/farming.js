import {WATER_CAPACITY} from './crafting-rules.js';
export const tileAt=(x,z)=>({x,z,key:x+','+z});
export function farmTarget(p,rotation){return tileAt(Math.floor(p.x+Math.sin(rotation)*1.05),Math.floor(p.z+Math.cos(rotation)*1.05));}
// Choose a visible, reachable tile in front of the player. Never target behind them.
export function selectFarmTarget(p,rotation,accept,reachable=()=>true){
 const preferred=farmTarget(p,rotation),fx=Math.sin(rotation),fz=Math.cos(rotation);
 const eligible=t=>{const dx=t.x+.5-p.x,dz=t.z+.5-p.z,d=Math.hypot(dx,dz);return d<=1.8&&dx*fx+dz*fz>=.18&&reachable(t)&&accept(t);};
 if(eligible(preferred))return preferred;
 const candidates=[];for(let z=Math.floor(p.z)-2;z<=Math.floor(p.z)+2;z++)for(let x=Math.floor(p.x)-2;x<=Math.floor(p.x)+2;x++){const t=tileAt(x,z);if(!eligible(t))continue;const dx=x+.5-p.x,dz=z+.5-p.z;candidates.push({t,score:Math.hypot(dx-fx*1.05,dz-fz*1.05)});}
 candidates.sort((a,b)=>a.score-b.score||a.t.z-b.t.z||a.t.x-b.t.x);return candidates[0]?.t||preferred;
}
export function terrainSurface(x,z,height,step=.5){
 const x0=Math.floor(x/step)*step,z0=Math.floor(z/step)*step,u=(x-x0)/step,v=(z-z0)/step;
 const a=height(x0,z0),b=height(x0,z0+step),d=height(x0+step,z0),c=height(x0+step,z0+step);
 return u+v<=1?a+(d-a)*u+(b-a)*v:c+(b-c)*(1-u)+(d-c)*(1-v);
}
// Fictional crop balance. Wall-clock timing persists across travel and reload.
export const CROP_GROW_MS=90000;
export const CROP_YIELD=Object.freeze([{id:'duskroot',name:'Duskroot Carrot',count:2},{id:'seeds',name:'Seeds',count:1}]);
export function validFarmTile(t){
 if(!t||!Number.isInteger(t.x)||!Number.isInteger(t.z)||t.x< -16||t.x>15||t.z< -16||t.z>15||typeof t.wet!=='boolean')return false;
 if(t.crop===undefined||t.crop===null)return true;
 return t.crop?.id==='duskroot'&&(t.crop.startedAt===null?!t.wet:t.wet&&Number.isFinite(t.crop.startedAt)&&t.crop.startedAt>=0&&t.crop.startedAt<=8.64e15-CROP_GROW_MS);
}
export function cropStage(tile,now=Date.now()){
 if(!tile?.crop)return 0;
 if(tile.crop.startedAt===null)return 1;
 const elapsed=Math.max(0,now-tile.crop.startedAt);
 return elapsed>=CROP_GROW_MS?4:elapsed>=CROP_GROW_MS*.66?3:elapsed>=CROP_GROW_MS*.33?2:1;
}
export function createFarm(now=()=>Date.now()){
 const tiles=new Map();
 function action(item,t,clear,nearWater){
  const tile=tiles.get(t.key),stage=cropStage(tile,now());
  if(stage===4)return {kind:'harvest',label:'Harvest Duskroot'};
  if(item?.id==='watering_can'&&nearWater)return item.water<WATER_CAPACITY?{kind:'refill',label:'Fill watering can'}:{kind:'blocked',label:'Can is full'};
  if(item?.id==='hoe'){if(tile)return {kind:'blocked',label:'Already tilled'};return clear(t)?{kind:'till',label:'Till soil'}:{kind:'blocked',label:'Need clear land'};}
  if(item?.id==='seeds'){
   if(!tile)return {kind:'blocked',label:'Need tilled soil'};
   if(!tile.crop)return {kind:'plant',label:'Plant seed'};
  }
  if(item?.id==='watering_can'){
   if(!tile)return {kind:'blocked',label:'Need tilled soil'};
   if(!tile.wet)return item.water>0?{kind:'water',label:tile.crop?'Water crop':'Water soil'}:{kind:'blocked',label:'Refill at pond'};
  }
  if(tile?.crop)return {kind:'blocked',label:tile.crop.startedAt===null?'Crop needs water':'Growing • '+Math.ceil(Math.max(0,CROP_GROW_MS-(now()-tile.crop.startedAt))/1000)+'s'};
  if(item?.id==='watering_can'&&tile?.wet)return {kind:'blocked',label:'Already watered'};
  return null;
 }
 return {tiles,get:t=>tiles.get(t.key)||null,action,restore(t){
  if(!validFarmTile(t))return false;const tile={...tileAt(t.x,t.z),wet:t.wet,crop:t.crop?{...t.crop}:null};tiles.set(tile.key,tile);return tile;
 },apply(t,index,inventory,clear,nearWater){
  const item=inventory.snapshot()[index],a=action(item,t,clear,nearWater),tile=tiles.get(t.key);
  if(a?.kind==='till'){if(item?.id!=='hoe'||!(item.durability>0))return null;const result=inventory.useTool('hoe',null,index);if(result.status!=='used')return null;const created={...t,wet:false,crop:null};tiles.set(t.key,created);return {kind:'till',tile:created,broken:result.broken};}
  if(a?.kind==='refill'&&inventory.changeWater(index,true))return {kind:'refill',refilled:true};
  if(a?.kind==='plant'&&inventory.exchangeOne(index,'seeds')){tile.crop={id:'duskroot',startedAt:tile.wet?now():null};return {kind:'plant',tile};}
  if(a?.kind==='water'&&inventory.changeWater(index,false)){tile.wet=true;if(tile.crop)tile.crop.startedAt=now();return {kind:'water',tile};}
  if(a?.kind==='harvest'){if(!inventory.addItems(CROP_YIELD))return {kind:'full'};tile.crop=null;tile.wet=false;return {kind:'harvest',tile};}
  return null;
 }};
}
