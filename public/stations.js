import {ITEM_NAMES} from './item-icons.js';
export const STATION_RECIPES=Object.freeze({bedroll:{},campfire:{cooked_meat:{cost:{raw_meat:1,wood:1},seconds:15},coal:{cost:{wood:1},seconds:12}},tanning_table:{leather_strips:{cost:{animal_hide:1},seconds:20},leather:{cost:{leather_strips:2},seconds:18}},stone_table:{cut_stone:{cost:{rock:2},seconds:12}},smelter:{copper_ingot:{cost:{copper_ore:2,coal:1},seconds:25},iron_ingot:{cost:{iron_ore:2,coal:1},seconds:30}}});
export const isStation=type=>Object.hasOwn(STATION_RECIPES,type);
export function validStationState(type,s){const recipes=STATION_RECIPES[type];return !!recipes&&!!s&&(s.job===null||(Object.hasOwn(recipes,s.job?.id)&&Number.isFinite(s.job.finishAt)&&s.job.finishAt>=0&&s.job.finishAt<=8.64e15))&&(s.output===null||Object.hasOwn(recipes,s.output))&&!(s.job&&s.output);}
export function createStation(type,now=()=>Date.now()){
 let job=null,output=null;
 const snapshot=()=>({job:job?{...job}:null,output});
 function tick(){if(job&&now()>=job.finishAt){output=job.id;job=null;return true;}return false;}
 return {snapshot,tick,empty(){return !job&&!output;},restore(s){if(!validStationState(type,s))return false;job=s.job?{...s.job}:null;output=s.output;return true;},
 start(id,bag){tick();if(job||output)return 'Collect current output first';const recipes=STATION_RECIPES[type];if(!Object.hasOwn(recipes,id))return 'Invalid recipe';const recipe=recipes[id];if(!bag.spend(recipe.cost))return 'Missing ingredients';job={id,finishAt:now()+recipe.seconds*1000};return 'Started';},
 collect(bag){tick();if(!output)return false;if(!bag.addItem({id:output,name:ITEM_NAMES[output],count:1}))return false;output=null;return true;}
 };
}
