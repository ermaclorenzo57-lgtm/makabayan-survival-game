// Separate tree log stacks; generic wood costs accept all five species and legacy Wood.
export const TREE_WOOD=Object.freeze({"gnarled-oak":"oak_log","skeletal-deadwood":"deadwood_log","crooked-ash":"ash_log","thornwood":"thornwood_log","withered-spire":"spirewood_log"});
export const WOOD_IDS=Object.freeze(['wood',...Object.values(TREE_WOOD)]);
export const LOGS_PER_TREE=3;
export const isWood=id=>WOOD_IDS.includes(id);
export function woodForTree(variant){return Object.hasOwn(TREE_WOOD,variant)?TREE_WOOD[variant]:'wood';}
export function materialMatches(actual,required){return actual===required||(required==='wood'&&isWood(actual));}
export function materialCount(slots,id){return slots.reduce((n,s)=>n+(s&&materialMatches(s.id,id)?s.count:0),0);}
export function treeYieldFromSave(node,saved){return node.type==='tree'&&saved.ripe&&saved.quantity>0?LOGS_PER_TREE:saved.quantity;}
