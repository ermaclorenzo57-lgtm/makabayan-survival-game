// Game balance only: these are virtual recipes, not real-world manufacturing instructions.
export const TOOL_DURABILITY=Object.freeze({axe:30,pickaxe:30,hoe:40,spear:24});
export const RECIPES=Object.freeze([
 Object.freeze({id:'axe',ingredients:Object.freeze({wood:3,rock:2})}),
 Object.freeze({id:'pickaxe',ingredients:Object.freeze({wood:3,rock:2})}),
 Object.freeze({id:'hoe',ingredients:Object.freeze({wood:3,rock:2})}),
 Object.freeze({id:'watering_can',ingredients:Object.freeze({wood:4,rock:2})}),
 Object.freeze({id:'chest',ingredients:Object.freeze({plank:4,nails:3,hinge:1,leather_strips:2})}),
 Object.freeze({id:'chest2',ingredients:Object.freeze({plank:8,nails:5,hinge:2,bolts:3,chain:1,leather:2,iron_ingot:2})}),
 Object.freeze({id:'woodbench',ingredients:Object.freeze({wood:8,rock:4})}),
 Object.freeze({id:'water_pouch',ingredients:Object.freeze({ragged_fabric:2,resin:1})}),
 Object.freeze({id:'campfire',ingredients:Object.freeze({wood:4,rock:3})}),
 Object.freeze({id:'tanning_table',ingredients:Object.freeze({wood:6,plank:2,ragged_fabric:1})}),
 Object.freeze({id:'stone_table',ingredients:Object.freeze({wood:6,rock:5,plank:2})}),
 Object.freeze({id:'bedroll',ingredients:Object.freeze({wood:2,ragged_fabric:2,rope:1})}),
 Object.freeze({id:'rope',ingredients:Object.freeze({fiber:2})}),
 Object.freeze({id:'smelter',ingredients:Object.freeze({rock:6,cut_stone:3,plank:2})}),
 Object.freeze({id:'spear',ingredients:Object.freeze({wood:3})})
]);
export function toolMax(id){return Object.hasOwn(TOOL_DURABILITY,id)?TOOL_DURABILITY[id]:0;}

export const WATER_CAPACITY=6;

export const CHEST_CAPACITY=12,CHEST2_CAPACITY=24;
export function chestCapacity(level){return level===2?CHEST2_CAPACITY:CHEST_CAPACITY;}

export const CRAFT_SECONDS=Object.freeze({axe:3,pickaxe:4,hoe:4,watering_can:6,chest:8,chest2:12,woodbench:10,water_pouch:5,campfire:6,tanning_table:10,stone_table:10,bedroll:6,rope:4,smelter:14,spear:5});

export const WOODBENCH_CAPACITY=20,PLANK_SECONDS=10;

// Fictional encounter balance, not physical weapon measurements.
export const ATTACK_POWER=Object.freeze({fist:1,spear:2});
export const DEER_HEALTH=4;
