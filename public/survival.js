// Abstract fictional character stats, not human nutrition guidance.
export const FOOD_EFFECTS=Object.freeze({berries:{hunger:8,thirst:4,health:3},cooked_meat:{hunger:30,thirst:0,health:12},ham:{hunger:40,thirst:0,health:8},duskroot:{hunger:16,thirst:3,health:4}});
export const NEED_RATES=Object.freeze({hunger:100/1200,thirst:100/900});
export const BERRY_REGROW_SECONDS=180;
export const HEALTH_BALANCE=Object.freeze({depletionPerSecond:1,regenerationPerSecond:.4,regenThreshold:35,recoveryHealth:50,recoveryNeeds:35});
export function validNeeds(s){return !!s&&['hunger','thirst'].every(k=>Number.isFinite(s[k])&&s[k]>=0&&s[k]<=100)&&Number.isFinite(s.elapsed)&&s.elapsed>=0&&s.elapsed<=1e12&&(s.health===undefined||Number.isFinite(s.health)&&s.health>=0&&s.health<=100);}
export function createNeeds(saved){
 let state=validNeeds(saved)?{hunger:saved.hunger,thirst:saved.thirst,elapsed:saved.elapsed,health:saved.health??100}:{hunger:100,thirst:100,health:100,elapsed:0};
 const clamp=v=>Math.max(0,Math.min(100,v));
 const snapshot=()=>({...state});
 function advance(dt,rest=null){if(!Number.isFinite(dt)||dt<=0)return;const delta=Math.min(.1,dt);state.elapsed+=delta;if(state.health<=0)return;for(const k of ['hunger','thirst'])state[k]=clamp(state[k]-NEED_RATES[k]*delta);if(state.hunger<=0||state.thirst<=0)state.health=clamp(state.health-HEALTH_BALANCE.depletionPerSecond*delta);else if(state.hunger>=HEALTH_BALANCE.regenThreshold&&state.thirst>=HEALTH_BALANCE.regenThreshold)state.health=clamp(state.health+(rest==='sleep'?2:rest==='sit'?.8:HEALTH_BALANCE.regenerationPerSecond)*delta);}
 function use(bag,index){
  if(state.health<=0)return 'Recover first';
  const item=bag.snapshot()[index];if(!item)return 'Select a consumable';
  const effect=item.id==='water_pouch_full'?{hunger:0,thirst:35,health:0}:FOOD_EFFECTS[item.id];if(!effect)return 'Not edible — cook raw venison first';
  if(!Object.keys(effect).some(k=>effect[k]>0&&state[k]<99.999))return 'Already satisfied';
  const replacement=item.id==='water_pouch_full'?{id:'water_pouch',count:1}:null;
  if(!bag.exchangeOne(index,item.id,replacement))return 'Need backpack space for empty waterskin';
  for(const k of ['hunger','thirst','health'])state[k]=clamp(state[k]+(effect[k]||0));return 'Used';
 }
 function fill(bag,index,nearSpring){if(state.health<=0)return 'Recover first';if(!nearSpring)return 'Visit the woodland spring beside the pond';if(!bag.exchangeOne(index,'water_pouch',{id:'water_pouch_full',count:1}))return 'Need an empty waterskin and backpack space';return 'Filled';}
 function drink(nearSpring){if(state.health<=0)return 'Recover first';if(!nearSpring)return 'Visit the woodland spring beside the pond';if(state.thirst>=99.999)return 'Already satisfied';state.thirst=clamp(state.thirst+35);return 'Used';}
 function recover(){if(state.health>0)return false;state.health=HEALTH_BALANCE.recoveryHealth;state.hunger=Math.max(state.hunger,HEALTH_BALANCE.recoveryNeeds);state.thirst=Math.max(state.thirst,HEALTH_BALANCE.recoveryNeeds);return true;}
 return {snapshot,advance,use,fill,drink,recover,defeated:()=>state.health<=0,speed(){return state.health<=0?0:state.hunger<=0||state.thirst<=0?.8:1;}};
}
