import {WOODBENCH_CAPACITY,PLANK_SECONDS} from './crafting-rules.js';
import {ITEM_NAMES} from './item-icons.js';
import {isWood} from './wood-types.js';
export function createWoodbench(now=()=>Date.now()){
 let input=0,output=0,finishAt=null,inputTypes=[];
 const duration=PLANK_SECONDS*1000;
 function start(t){if(finishAt===null&&input>0&&output<WOODBENCH_CAPACITY)finishAt=t+duration;}
 function tick(t=now()){let changed=false;while(finishAt!==null&&t>=finishAt&&input>0&&output<WOODBENCH_CAPACITY){const completed=finishAt;input--;inputTypes.shift();output++;finishAt=null;start(completed);changed=true;}return changed;}
 function snapshot(){return {input,output,finishAt,inputTypes:[...inputTypes]};}
 return {snapshot,tick,
  deposit(bag,index){tick();const item=bag.snapshot()[index];if(!isWood(item?.id))return 0;const count=Math.min(item.count,WOODBENCH_CAPACITY-input);if(count<1||!bag.setSlot(index,item.count===count?null:{...item,count:item.count-count}))return 0;input+=count;for(let i=0;i<count;i++)inputTypes.push(item.id);start(now());return count;},
  withdraw(bag,kind){tick();if(kind==='input'){
   let returned=0;while(inputTypes.length){const id=inputTypes[0];if(!bag.addItem({id,name:ITEM_NAMES[id],count:1}))break;inputTypes.shift();input--;returned++;}
   if(!input)finishAt=null;start(now());return returned;
  }if(kind!=='output')return 0;const id='plank',space=bag.snapshot().reduce((n,s)=>n+(s===null?20:s.id===id?Math.max(0,20-s.count):0),0),count=Math.min(output,space);if(!count||!bag.addItem({id,name:ITEM_NAMES[id],count}))return 0;output-=count;start(now());return count;},
  restore(s){if(!validBenchState(s))return false;input=s.input;output=s.output;finishAt=s.finishAt;inputTypes=s.inputTypes?[...s.inputTypes]:Array(input).fill('wood');return true;},
  empty(){return input===0&&output===0;}
 };
}
export function validBenchState(s){return !!s&&Number.isInteger(s.input)&&s.input>=0&&s.input<=WOODBENCH_CAPACITY&&(s.inputTypes===undefined||(Array.isArray(s.inputTypes)&&s.inputTypes.length===s.input&&s.inputTypes.every(isWood)))&&Number.isInteger(s.output)&&s.output>=0&&s.output<=WOODBENCH_CAPACITY&&(s.finishAt===null?(s.input===0||s.output===WOODBENCH_CAPACITY):(Number.isFinite(s.finishAt)&&s.finishAt>=0&&s.finishAt<=8.64e15&&s.input>0&&s.output<WOODBENCH_CAPACITY));}
