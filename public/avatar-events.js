import {isWood} from './wood-types.js';
// Exact visual event seconds extracted from animation.extras.events in
// makabayan_character_v1.0.glb (Git blob 51613fb519b6bc8bb18390a346e1d385b70de2ce).
// No inferred combat events or gameplay transaction timings.
export const PROP_EVENTS=Object.freeze({
 pickup_rock:{attach:.8424,contact:.8424},
 pickup_log:{attach:.909,contact:.909},
 gather_berries:{attach:.7752,contact:.7752},
 chop_tree:{contact:.7345},
 mine_boulder:{contact:.8855},
 equip:{attach:.3854},
 unequip:{detach:.558},
 switch_item:{detach:.4142,attach:.6104},
 eat:{detach:.8544},
 drink:{detach:1.1024}
});
export function propAt(clip,time,item,previous){
 const e=PROP_EVENTS[clip];
 if(!e)return item;
 if(clip==='switch_item')return time<e.detach?previous:time<e.attach?null:item;
 if(clip==='unequip')return time<e.detach?previous:null;
 if(e.attach!==undefined)return time<e.attach?null:item;
 if(e.detach!==undefined)return time<e.detach?item:null;
 return item;
}

// All species currently share the authored generic held-log prop. Inventory IDs never change.
export const visualPropId=id=>isWood(id)?'wood':id;
export const isHeldResource=id=>isWood(id)||id==='berries';
