import {WATER_CAPACITY} from './crafting-rules.js';
export const tileAt=(x,z)=>({x,z,key:x+','+z});
export function farmTarget(p,rotation){return tileAt(Math.floor(p.x+Math.sin(rotation)*1.05),Math.floor(p.z+Math.cos(rotation)*1.05));}
export function terrainSurface(x,z,height,step=.5){
 const x0=Math.floor(x/step)*step,z0=Math.floor(z/step)*step,u=(x-x0)/step,v=(z-z0)/step;
 const a=height(x0,z0),b=height(x0,z0+step),d=height(x0+step,z0),c=height(x0+step,z0+step);
 return u+v<=1?a+(d-a)*u+(b-a)*v:c+(b-c)*(1-u)+(d-c)*(1-v);
}
export function createFarm(){
 const tiles=new Map();
 function action(item,t,clear,nearWater){
  if(item?.id==='hoe'){if(tiles.has(t.key))return {kind:'blocked',label:'Already tilled'};return clear(t)?{kind:'till',label:'Till soil'}:{kind:'blocked',label:'Need clear land'};}
  if(item?.id==='watering_can'){if(nearWater)return item.water<WATER_CAPACITY?{kind:'refill',label:'Fill watering can'}:{kind:'blocked',label:'Can is full'};
   const tile=tiles.get(t.key);if(!tile)return {kind:'blocked',label:'Need tilled soil'};if(tile.wet)return {kind:'blocked',label:'Already watered'};
   return item.water>0?{kind:'water',label:'Water soil'}:{kind:'blocked',label:'Refill at pond'};
  }return null;
 }
 return {tiles,get:t=>tiles.get(t.key)||null,action,apply(t,index,inventory,clear,nearWater){
  const item=inventory.snapshot()[index],a=action(item,t,clear,nearWater);
  if(a?.kind==='till'){const result=inventory.useTool('hoe',null,index);if(result.status!=='used')return null;const tile={...t,wet:false};tiles.set(t.key,tile);return {tile,broken:result.broken};}
  if(a?.kind==='refill'&&inventory.changeWater(index,true))return {refilled:true};
  if(a?.kind==='water'&&inventory.changeWater(index,false)){const tile=tiles.get(t.key);tile.wet=true;return {tile};}
  return null;
 }};
}
