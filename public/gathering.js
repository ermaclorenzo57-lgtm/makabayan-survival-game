import {ATTACK_POWER,DEER_HEALTH,isWeapon} from './crafting-rules.js';
import {LOGS_PER_TREE,woodForTree} from './wood-types.js';
import {ITEM_NAMES} from './item-icons.js';
// Pure gathering logic shared by world interaction and tests.
export function nearestRipeBerry(nodes,position,radius=1.45){
  let nearest=null,best=radius*radius;
  for(const node of nodes){
    if(!node.ripe||node.quantity<1)continue;
    const d=(node.x-position.x)**2+(node.z-position.z)**2;
    if(d<=best){best=d;nearest=node;}
  }
  return nearest;
}

export function gatherBerry(nodes,position,inventory,radius=1.45){
  const node=nearestRipeBerry(nodes,position,radius);
  if(!node)return {status:'out_of_range'};
  const count=node.quantity;
  if(!inventory.addItem({id:'berries',name:'Berries',count},20))return {status:'full'};
  node.ripe=false;node.quantity=0;
  return {status:'picked',node,count};
}

export const RESOURCE_RULES={"tree":{"label":"Chop","id":"wood","name":"Wood","tool":"axe","hits":3},"loose_rock":{"label":"Pick up Rock","id":"rock","name":"Rock","tool":null,"hits":1},"berry_bush":{"label":"Gather","id":"berries","name":"Berries","tool":null,"hits":1},"boulder":{"label":"Mine","id":"rock","name":"Rock","tool":"pickaxe","hits":3},"loose_log":{"label":"Pick up Log","id":"wood","name":"Wood","tool":null,"hits":1},"cloth":{"label":"Salvage linen","id":"ragged_fabric","name":"Tattered Linen","tool":null,"hits":1},"cart":{"label":"Salvage caravan","id":"ragged_fabric","name":"Tattered Linen","tool":null,"hits":1},"deer":{"label":"Attack woodland stag","id":"raw_meat","name":"Raw Venison","tool":null,"hits":DEER_HEALTH}};
Object.assign(RESOURCE_RULES,{fiber:{label:'Gather fiber',id:'fiber',name:'Mistwoven Fiber',tool:null,hits:1},resin:{label:'Gather resin',id:'resin',name:'Amber Resin',tool:null,hits:1},iron_ore:{label:'Mine iron deposit',id:'iron_ore',name:'Iron Ore',tool:'pickaxe',hits:3},copper_ore:{label:'Mine copper deposit',id:'copper_ore',name:'Copper Ore',tool:'pickaxe',hits:3}});
export function resourceDistance(n,p){return n.type==='cart'?Math.hypot(Math.max(0,Math.abs(n.x-p.x)-1.5),Math.max(0,Math.abs(n.z-p.z)-1.5)):Math.hypot(n.x-p.x,n.z-p.z);}
export function nearestResource(nodes,position,radius=1.45){
 let nearest=null,best=radius*radius;
 for(const n of nodes){if(!n.ripe||n.quantity<1||!RESOURCE_RULES[n.type])continue;const d=resourceDistance(n,position)**2;if(d<=best){best=d;nearest=n;}}
 return nearest;
}
export function harvestResource(nodes,position,inventory,radius=1.45,preferredSlot=-1){
 const node=nearestResource(nodes,position,radius);
 if(!node)return {status:'out_of_range'};
 const rule=resourceRule(node);
 if(node.type==='deer'){
  const held=inventory.snapshot()[preferredSlot],id=held?.id||'fist',power=Object.hasOwn(ATTACK_POWER,id)?ATTACK_POWER[id]:0;if(!power)return {status:'wrong_equipment',node,rule};
  const hits=Math.min(DEER_HEALTH,(node.hits||0)+power),finished=hits>=DEER_HEALTH,count=node.quantity,rewards=finished?[{id:'raw_meat',name:'Raw Venison',count},{id:'animal_hide',name:'Rough Hide',count:1}]:null;
  let tool=null;if(isWeapon(id)){tool=inventory.useTool(id,rewards,preferredSlot);if(tool.status!=='used')return {status:tool.status,node,rule};}else if(rewards&&!inventory.addItems(rewards))return {status:'full',node,rule};
  node.hits=hits;if(!finished)return {status:'working',node,rule,hits,tool};node.ripe=false;node.quantity=0;return {status:'picked',node,rule,count,tool};
 }
 const hits=(node.hits||0)+1,finished=hits>=rule.hits,count=node.quantity;
 const reward=finished?{id:rule.id,name:rule.name,count}:null;
 const seedBonus=finished&&node.type==='fiber'&&node.seedReward===true;
 let tool=null;
 if(rule.tool){tool=inventory.useTool(rule.tool,reward,preferredSlot);if(tool.status!=='used')return {status:tool.status,node,rule};}
 else if(reward&&!(seedBonus?inventory.addItems([reward,{id:'seeds',name:'Seeds',count:1}]):inventory.addItem(reward,20)))return {status:'full',node,rule};
 node.hits=hits;
 if(!finished)return {status:'working',node,rule,hits,tool};
 node.ripe=false;node.quantity=0;
 return {status:'picked',node,rule,count,tool,seedBonus};
}
export function findGatherPath(position,nodes,openAt,half=18,step=.5,radius=1.45){
 const live=nodes.filter(n=>n.ripe&&n.quantity>0);
 if(!live.length)return null;
 if(nearestResource(live,position,radius))return [];
 const segment=(a,b)=>{const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.12));for(let i=1;i<=n;i++)if(!openAt(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;return true;};
 const width=Math.round(half*2/step)+1,point=i=>({x:(i%width)*step-half,z:Math.floor(i/width)*step-half});
 const parent=new Int32Array(width*width);parent.fill(-2);const queue=[];
 const sx=Math.round((position.x+half)/step),sz=Math.round((position.z+half)/step);
 for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
  const x=sx+dx,z=sz+dz;if(x<0||z<0||x>=width||z>=width)continue;
  const idx=z*width+x,p=point(idx);if(segment(position,p)){parent[idx]=-1;queue.push(idx);}
 }
 for(let q=0;q<queue.length;q++){
  const idx=queue[q],p=point(idx);
  if(nearestResource(live,p,radius)){const path=[];for(let k=idx;k>=0;k=parent[k])path.push(point(k));return path.reverse();}
  const x=idx%width,z=Math.floor(idx/width);
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=x+dx,nz=z+dz;if(nx<0||nz<0||nx>=width||nz>=width)continue;
   const next=nz*width+nx;if(parent[next]!==-2||!segment(p,point(next)))continue;
   parent[next]=idx;queue.push(next);
  }
 }
 return null;
}

export function assignSizeTiers(nodes,dimension){
 const ordered=[...nodes].sort((a,b)=>a[dimension]-b[dimension]);
 ordered.forEach((node,i)=>{const tier=Math.min(2,Math.floor(i*3/ordered.length));node.sizeTier=['small','medium','large'][tier];node.quantity=node.type==='tree'?LOGS_PER_TREE:3+tier;node.requiredHits=3+tier;});
 return nodes;
}
export function resourceRule(node){const base=RESOURCE_RULES[node.type];if(!base)return null;const id=node.type==='tree'?woodForTree(node.variant):base.id;return {...base,id,name:ITEM_NAMES[id]||base.name,label:node.type==='tree'?'Chop '+(ITEM_NAMES[id]||base.name).replace(/ Log$/,''):base.label,hits:node.requiredHits||base.hits};}
