import {WOODBENCH_CAPACITY,PLANK_SECONDS} from './crafting-rules.js';
import {ITEM_NAMES} from './item-icons.js';
export function createWoodbench(now=()=>Date.now()){
 let input=0,output=0,finishAt=null;
 const duration=PLANK_SECONDS*1000;
 function start(t){if(finishAt===null&&input>0&&output<WOODBENCH_CAPACITY)finishAt=t+duration;}
 function tick(t=now()){let changed=false;while(finishAt!==null&&t>=finishAt&&input>0&&output<WOODBENCH_CAPACITY){const completed=finishAt;input--;output++;finishAt=null;start(completed);changed=true;}return changed;}
 function snapshot(){return {input,output,finishAt};}
 return {snapshot,tick,
  deposit(bag,index){tick();const item=bag.snapshot()[index];if(item?.id!=='wood')return 0;const count=Math.min(item.count,WOODBENCH_CAPACITY-input);if(count<1||!bag.setSlot(index,item.count===count?null:{...item,count:item.count-count}))return 0;input+=count;start(now());return count;},
  withdraw(bag,kind){tick();const id=kind==='input'?'wood':kind==='output'?'plank':null;if(!id)return 0;const qty=kind==='input'?input:output,space=bag.snapshot().reduce((n,s)=>n+(s===null?20:s.id===id?Math.max(0,20-s.count):0),0),count=Math.min(qty,space);if(!count||!bag.addItem({id,name:ITEM_NAMES[id],count}))return 0;if(kind==='input'){input-=count;if(!input)finishAt=null;}else output-=count;start(now());return count;},
  restore(s){if(!validBenchState(s))return false;input=s.input;output=s.output;finishAt=s.finishAt;return true;},
  empty(){return input===0&&output===0;}
 };
}
export function validBenchState(s){return !!s&&Number.isInteger(s.input)&&s.input>=0&&s.input<=WOODBENCH_CAPACITY&&Number.isInteger(s.output)&&s.output>=0&&s.output<=WOODBENCH_CAPACITY&&(s.finishAt===null?(s.input===0||s.output===WOODBENCH_CAPACITY):(Number.isFinite(s.finishAt)&&s.finishAt>=0&&s.finishAt<=8.64e15&&s.input>0&&s.output<WOODBENCH_CAPACITY));}
