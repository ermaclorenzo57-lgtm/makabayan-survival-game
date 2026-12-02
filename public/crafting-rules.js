// Game balance only: these are virtual recipes, not real-world manufacturing instructions.
export const TOOL_DURABILITY=Object.freeze({axe:30,pickaxe:30});
export const RECIPES=Object.freeze([
 Object.freeze({id:'axe',ingredients:Object.freeze({wood:3,stone:2})}),
 Object.freeze({id:'pickaxe',ingredients:Object.freeze({wood:3,stone:2})})
]);
export function toolMax(id){return Object.hasOwn(TOOL_DURABILITY,id)?TOOL_DURABILITY[id]:0;}
