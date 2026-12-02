// Abstract fictional character stats, not human nutrition guidance.
export const FOOD_EFFECTS=Object.freeze({berries:{hunger:8,thirst:4},cooked_meat:{hunger:30,thirst:0}});
export const NEED_RATES=Object.freeze({hunger:100/1200,thirst:100/900});
export const BERRY_REGROW_SECONDS=180;
export function validNeeds(s){return !!s&&['hunger','thirst'].every(k=>Number.isFinite(s[k])&&s[k]>=0&&s[k]<=100)&&Number.isFinite(s.elapsed)&&s.elapsed>=0&&s.elapsed<=1e12;}
export function createNeeds(saved){
 let state=validNeeds(saved)?{...saved}:{hunger:100,thirst:100,elapsed:0};
 const clamp=v=>Math.max(0,Math.min(100,v));
 const snapshot=()=>({...state});
 function advance(dt){if(!Number.isFinite(dt)||dt<=0)return;const delta=Math.min(.1,dt);state.elapsed+=delta;for(const k of ['hunger','thirst'])state[k]=clamp(state[k]-NEED_RATES[k]*delta);}
 function use(bag,index){
  const item=bag.snapshot()[index];if(!item)return 'Select a consumable';
  const effect=item.id==='water_pouch_full'?{hunger:0,thirst:35}:FOOD_EFFECTS[item.id];if(!effect)return 'Not edible — cook raw venison first';
  if(!Object.keys(effect).some(k=>effect[k]>0&&state[k]<99.999))return 'Already satisfied';
  const replacement=item.id==='water_pouch_full'?{id:'water_pouch',count:1}:null;
  if(!bag.exchangeOne(index,item.id,replacement))return 'Need backpack space for empty waterskin';
  for(const k of ['hunger','thirst'])state[k]=clamp(state[k]+effect[k]);return 'Used';
 }
 function fill(bag,index,nearSpring){if(!nearSpring)return 'Visit the woodland spring beside the pond';if(!bag.exchangeOne(index,'water_pouch',{id:'water_pouch_full',count:1}))return 'Need an empty waterskin and backpack space';return 'Filled';}
 function drink(nearSpring){if(!nearSpring)return 'Visit the woodland spring beside the pond';if(state.thirst>=99.999)return 'Already satisfied';state.thirst=clamp(state.thirst+35);return 'Used';}
 return {snapshot,advance,use,fill,drink,speed(){return state.hunger<=0||state.thirst<=0?.8:1;}};
}
