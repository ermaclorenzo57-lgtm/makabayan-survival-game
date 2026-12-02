import {inventory} from './inventory.js';
import {ITEM_NAMES} from './item-icons.js';
import {RECIPES,CRAFT_SECONDS} from './crafting-rules.js';
import {devSettings} from './dev-settings.js';
export function createCraftQueue(bag,now=()=>Date.now()){
 let job=null,busy=false;const listeners=new Set();
 const snapshot=()=>job?{...job}:null;
 const notify=()=>{for(const fn of listeners)fn(snapshot());};
 function status(id){return busy||job?'busy':bag.craftStatus(id);}
 function start(id){
  if(busy||job)return 'busy';
  const recipe=RECIPES.find(r=>r.id===id),seconds=CRAFT_SECONDS[id];if(!recipe||!seconds)return 'invalid';
  const check=bag.craftStatus(id);if(check!=='crafted')return check;
  if(devSettings.freeCraft){const result=bag.craft(id);notify();return result;}
  const started=now();if(!Number.isFinite(started)||started<0)return 'invalid';
  busy=true;try{if(!bag.spend(recipe.ingredients))return 'missing_materials';job={id,startedAt:started,finishAt:started+seconds*1000};}finally{busy=false;}
  notify();return 'started';
 }
 function tick(){
  if(!job||busy||now()<job.finishAt)return null;
  let id;busy=true;try{if(!bag.addItem({id:job.id,name:ITEM_NAMES[job.id],count:1}))return 'full';id=job.id;job=null;}finally{busy=false;}
  notify();return id;
 }
 function restore(saved){if(saved===null||saved===undefined){job=null;notify();return true;}
  if(!Object.hasOwn(CRAFT_SECONDS,saved.id)||!Number.isFinite(saved.startedAt)||!Number.isFinite(saved.finishAt)||saved.startedAt<0||saved.finishAt-saved.startedAt!==CRAFT_SECONDS[saved.id]*1000)return false;
  job={id:saved.id,startedAt:saved.startedAt,finishAt:saved.finishAt};notify();return true;}
 return {snapshot,status,start,tick,restore,subscribe(fn){listeners.add(fn);fn(snapshot());return()=>listeners.delete(fn);}};
}
export const craftQueue=createCraftQueue(inventory);
