// All numbers are fictional game balance. Layout and loot use independent seeded streams.
export const GREEN_RESET_MS=600000;
export const GREEN_SIZE=25,LEGACY_GREEN_SIZE=18;
export const GREEN_REVISION=3;
export const MATERIAL_NODES=Object.freeze({forest:{fiber:6,resin:3,iron_ore:1,copper_ore:0},mountains:{fiber:3,resin:1,iron_ore:4,copper_ore:2}});
const LEGACY_ZONES=Object.freeze({"forest":{"name":"Mossveil Forest","trees":9,"boulders":3,"logs":6,"rocks":4,"berries":4,"woodCap":33,"rockCap":16},"mountains":{"name":"Greycrag Mountains","trees":3,"boulders":12,"logs":4,"rocks":8,"berries":2,"woodCap":13,"rockCap":56}});
export const GREEN_ZONES=Object.freeze({"forest":{"name":"Mossveil Forest","trees":18,"boulders":6,"logs":10,"rocks":8,"berries":6,"woodCap":64,"rockCap":32},"mountains":{"name":"Greycrag Mountains","trees":6,"boulders":21,"logs":6,"rocks":12,"berries":4,"woodCap":24,"rockCap":96}});
export function zoneConfigFor(id,revision){return revision>=2?GREEN_ZONES[id]:LEGACY_ZONES[id];}
export const isGreen=id=>Object.hasOwn(GREEN_ZONES,id);
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
export function zoneLayout(id,seed,layoutSize=GREEN_SIZE,revision=GREEN_REVISION){
 const cfg=zoneConfigFor(id,revision),random=rng(seed),cells=[],dense=revision>=2,limit=dense?4:3,spacing=dense?layoutSize/9.4:layoutSize/8;
 for(let z=-limit;z<=limit;z++)for(let x=-limit;x<=limit;x++){if(Math.abs(x)<=1&&Math.abs(z)<=1)continue;cells.push({x:x*spacing+(random()-.5)*.40,z:z*spacing+(random()-.5)*.40});}
 for(let j=cells.length-1;j>0;j--){const k=Math.floor(random()*(j+1));[cells[j],cells[k]]=[cells[k],cells[j]];}
 const take=count=>cells.splice(0,count);
 const result={chests:take(3),trees:take(cfg.trees),boulders:take(cfg.boulders),logs:take(cfg.logs),rocks:take(cfg.rocks),berries:take(cfg.berries)};
 if(revision>=3)for(const [type,n] of Object.entries(MATERIAL_NODES[id]))result[type]=take(n);
 return result;
}
function validZonePosition(z){
 return !!z.player&&['x','z','rotation'].every(k=>Number.isFinite(z.player[k]))&&Math.abs(z.player.x)<=GREEN_SIZE/2&&Math.abs(z.player.z)<=GREEN_SIZE/2&&Math.abs(z.player.rotation)<=1e6&&(z.layoutSize===undefined||[LEGACY_GREEN_SIZE,GREEN_SIZE].includes(z.layoutSize));
}
// Raw wood and rock excluded from loot: per-layout resource ceilings remain exact.
const LEGACY_TABLE={forest:[['berries',1,5,25],['ragged_fabric',1,3,24],['plank',1,3,18],['coal',1,2,11],['animal_hide',1,2,12],['leather_strips',1,2,6],['water_pouch_full',1,1,4]],mountains:[['ragged_fabric',1,3,24],['cut_stone',1,3,22],['coal',1,4,20],['berries',1,4,14],['plank',1,2,10],['leather_strips',1,2,6],['water_pouch_full',1,1,4]]};
const SALVAGE={forest:[['nails',1,3,19],['bolts',1,2,10],['spring',1,1,5],['chain',1,2,9],['hinge',1,2,11],['ham',1,2,15],['rope',1,2,12],['resin',1,2,10],['seeds',1,2,12]],mountains:[['nails',1,4,21],['bolts',1,3,17],['spring',1,1,10],['chain',1,2,13],['hinge',1,2,12],['ham',1,2,14],['rope',1,2,8],['iron_ingot',1,1,5],['seeds',1,2,7]]};
const ARCANE_LOOT=Object.freeze({forest:[['wisp_sigil',1,3,22],['ember_mark',1,1,8]],mountains:[['wisp_sigil',1,2,17],['ember_mark',1,2,15],['moonshard',1,2,12]]});
const ORDER_LOOT=Object.freeze({forest:[['woodland_training_token',1,2,24],['forgotten_relic_fragment',1,2,20]],mountains:[['ironbound_sigil',1,2,22],['oathkeeper_crest',1,2,13],['varkhen_dark_emblem',1,1,6]]});
const TABLE=Object.fromEntries(Object.entries(LEGACY_TABLE).map(([id,rows])=>[id,[...rows.map(r=>r[0]==='leather_strips'?[r[0],1,3,18]:r),...SALVAGE[id],...ARCANE_LOOT[id],...ORDER_LOOT[id]]]));
// UI preview uses the actual weighted table; does not expose a saved chest's rolled contents.
export function zoneLootPreview(id){return isGreen(id)?TABLE[id].map(([item,min,max,weight])=>({id:item,min,max,weight})).sort((a,b)=>b.weight-a.weight):[];}
export function rollLoot(id,seed,index){
 const random=rng((seed^Math.imul(index+1,0x9e3779b9))>>>0),pool=TABLE[id].slice(),result=[];
 const count=3+Math.floor(random()*3);
 for(let j=0;j<count;j++){let r=random()*pool.reduce((sum,p)=>sum+p[3],0),k=0;while(k<pool.length-1&&r>=pool[k][3])r-=pool[k++][3];const [item,min,max]=pool.splice(k,1)[0];result.push({id:item,count:min+Math.floor(random()*(max-min+1))});}
 return result;
}
export function zoneExpired(record,now){return !!record&&record.leftAt!==null&&now-record.leftAt>=GREEN_RESET_MS;}
export function freshZone(id,seed){return {seed:seed>>>0,layoutSize:GREEN_SIZE,revision:GREEN_REVISION,leftAt:null,player:{x:0,z:0,rotation:0},resources:[],berryRegrow:{},chests:Array.from({length:3},(_,j)=>{const slots=rollLoot(id,seed,j);return Array.from({length:12},(_,k)=>slots[k]||null);})};}
export function selectZone(id,record,now,newSeed){return !record||zoneExpired(record,now)?freshZone(id,newSeed===record?.seed?(newSeed+1)>>>0:newSeed):{...record,leftAt:null};}
export function validateZones(zones,validItem){
 if(!zones||typeof zones!=='object'||Array.isArray(zones))return false;
 for(const [id,z] of Object.entries(zones)){
  if(!isGreen(id)||!z||!Number.isInteger(z.seed)||z.seed<0||z.seed>4294967295||!(z.leftAt===null||Number.isFinite(z.leftAt)&&z.leftAt>=0&&z.leftAt<=8.64e15))return false;
  if(!validZonePosition(z)||!(z.revision===undefined||z.revision===1||([2,GREEN_REVISION].includes(z.revision)&&z.layoutSize===GREEN_SIZE)))return false;
  if(!Array.isArray(z.resources)||z.resources.length>72||!z.resources.every(r=>r&&typeof r.id==='string'&&r.id.length<80&&Number.isInteger(r.hits)&&r.hits>=0&&r.hits<=5&&typeof r.ripe==='boolean'&&Number.isInteger(r.quantity)&&r.quantity>=0&&r.quantity<=5)||new Set(z.resources.map(r=>r.id)).size!==z.resources.length)return false;
  if(!Array.isArray(z.chests)||z.chests.length!==3||!z.chests.every(c=>Array.isArray(c)&&c.length===12&&c.every(validItem)))return false;
 }
 return true;
}
