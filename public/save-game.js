import {validKnightPosition} from './knight-area.js';
import {validFarmTile} from './farming.js';
import {validCartState} from './caravan.js';
import {ITEM_NAMES} from './item-icons.js';
import {CRAFT_SECONDS,chestCapacity,toolMax} from './crafting-rules.js';
import {validBenchState} from './woodbench.js';
import {isStation,validStationState} from './stations.js';
import {validNeeds} from './survival.js';
import {validateZones,isGreen,freshZone} from './green-zones.js';
export const SAVE_KEY='makabayan-survival:woodland:save',SAVE_VERSION=1;
const int=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const number=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
const coord=(p,edge=false)=>p&&int(p.x,-16,edge?16:15)&&int(p.z,-16,edge?16:15);
const validSavedItem=i=>i===null||(i&&Object.hasOwn(ITEM_NAMES,i.id)&&int(i.count,1,20)&&(i.id==='watering_can'?i.count===1&&int(i.water,0,6):toolMax(i.id)?i.count===1&&int(i.durability,1,toolMax(i.id)):true));
export function validateSave(s){
 if(!s||s.version!==SAVE_VERSION||s.seed!==9327||!Array.isArray(s.inventory)||s.inventory.length!==16||!s.equipment||!Array.isArray(s.equipment.pockets)||s.equipment.pockets.length!==3||!s.player||!number(s.player.x,-18,18)||!number(s.player.z,-18,18)||!number(s.player.rotation,-1e6,1e6)||!number(s.seconds,0,1e12))return false;
 if(!Array.isArray(s.resources)||s.resources.length>100||!Array.isArray(s.floors)||s.floors.length>1024||!Array.isArray(s.edges)||s.edges.length>2200||!Array.isArray(s.farm)||s.farm.length>1024)return false;
 if(!s.inventory.every(validSavedItem))return false;
 if(s.homeRefreshPending!==undefined&&typeof s.homeRefreshPending!=='boolean')return false;
 if(s.frostbiteDiscovered!==undefined&&typeof s.frostbiteDiscovered!=='boolean')return false;
 if(s.caravanProject!==undefined&&!validCartState(s.caravanProject))return false;
 if(s.homeFiber!==undefined&&(!Array.isArray(s.homeFiber)||s.homeFiber.length!==6||!s.homeFiber.every(p=>p===null||p&&number(p.x,-14,14)&&number(p.z,-14,14))))return false;
 if(s.zones!==undefined&&!validateZones(s.zones,validSavedItem))return false;
 if(s.knightPosition!==undefined&&!validKnightPosition(s.knightPosition))return false;
 if(s.activeZone!==undefined&&s.activeZone!=='home'&&s.activeZone!=='knight'&&(!isGreen(s.activeZone)||!s.zones?.[s.activeZone]))return false;
 if(s.needs!==undefined&&!validNeeds(s.needs))return false;
 if(s.berryRegrow!==undefined&&(!s.berryRegrow||typeof s.berryRegrow!=='object'||Array.isArray(s.berryRegrow)||Object.keys(s.berryRegrow).length>8||!Object.entries(s.berryRegrow).every(([k,v])=>/^berry-[1-8]$/.test(k)&&number(v,0,1e12))))return false;
 if(s.craftJob!==undefined&&s.craftJob!==null){const j=s.craftJob;if(!j||!Object.hasOwn(CRAFT_SECONDS,j.id)||!number(j.startedAt,0,8.64e15)||!number(j.finishAt,0,8.64e15)||j.finishAt-j.startedAt!==CRAFT_SECONDS[j.id]*1000)return false;}
 if(s.chests!==undefined){if(!Array.isArray(s.chests)||s.chests.length>1024)return false;const floorKeys=new Set(s.floors.map(t=>t?.x+','+t?.z)),seen=new Set();for(const c of s.chests){if(!coord(c)||(c.rotation!==undefined&&!int(c.rotation,0,3))||c.type!=='chest'||![1,2].includes(c.level)||!floorKeys.has(c.x+','+c.z)||seen.has(c.x+','+c.z)||!Array.isArray(c.contents)||c.contents.length!==chestCapacity(c.level)||!c.contents.every(validSavedItem))return false;seen.add(c.x+','+c.z);}}
 if(s.benches!==undefined){if(!Array.isArray(s.benches)||s.benches.length>1024)return false;const floorKeys=new Set(s.floors.map(t=>t?.x+','+t?.z)),seen=new Set((s.chests||[]).map(t=>t.x+','+t.z));for(const b of s.benches){const key=b?.x+','+b?.z;if(!coord(b)||(b.rotation!==undefined&&!int(b.rotation,0,3))||(b.type!=='woodbench'&&!isStation(b.type))||b.level!==1||(b.type==='woodbench'&&!floorKeys.has(key))||seen.has(key)||!(b.type==='woodbench'?validBenchState(b.state):validStationState(b.type,b.state)))return false;seen.add(key);}}
 if(s.landmarks!==undefined&&(!s.landmarks||!['pump','cart'].every(k=>s.landmarks[k]===null||(s.landmarks[k]&&number(s.landmarks[k].x,-16,16)&&number(s.landmarks[k].z,-16,16)))))return false;
 if(!s.resources.every(r=>r&&typeof r.id==='string'&&r.id.length<80&&int(r.hits,0,5)&&typeof r.ripe==='boolean'&&int(r.quantity,0,5)))return false;
 if(!s.floors.every(t=>coord(t)&&t.type==='floor'&&int(t.level,1,5))||!s.edges.every(e=>coord(e,true)&&['x','z'].includes(e.axis)&&['wall','door','window'].includes(e.type)&&(e.level===1||int(e.level,2,5)&&!e.ruined)&&typeof e.open==='boolean')||!s.farm.every(validFarmTile)||new Set(s.farm.map(t=>t.x+','+t.z)).size!==s.farm.length)return false;
 return true;
}
export function loadSave(storage){try{const raw=storage.getItem(SAVE_KEY);if(raw===null)return {status:'new',data:null};let data;try{data=JSON.parse(raw);}catch{return {status:'invalid',data:null};}return validateSave(data)?{status:'loaded',data}:{status:'invalid',data:null};}catch{return {status:'unavailable',data:null};}}
export function writeSave(storage,state){try{const data={...state,version:SAVE_VERSION,seed:9327};if(!validateSave(data))return false;storage.setItem(SAVE_KEY,JSON.stringify(data));return true;}catch{return false;}}

export function refreshedAreaSave(data,id,newSeed){
 if(!validateSave(data)||!(id==='home'||isGreen(id)))return null;
 if(id==='home')return {...data,homeRefreshPending:true};
 const old=data.zones?.[id],seed=(newSeed>>>0)===old?.seed?((newSeed+1)>>>0):newSeed>>>0;
 return {...data,zones:{...(data.zones||{}),[id]:freshZone(id,seed)}};
}
export const BACKUP_KEY=SAVE_KEY+':pre-reset';
export function resetLocalWorld(storage){try{const raw=storage.getItem(SAVE_KEY);if(raw!==null){storage.setItem(BACKUP_KEY,raw);if(storage.getItem(BACKUP_KEY)!==raw)return false;}storage.removeItem(SAVE_KEY);return storage.getItem(SAVE_KEY)===null;}catch{return false;}}
export function restoreLocalWorld(storage){try{const raw=storage.getItem(BACKUP_KEY);if(!raw||!validateSave(JSON.parse(raw)))return false;storage.setItem(SAVE_KEY,raw);return storage.getItem(SAVE_KEY)===raw;}catch{return false;}}
