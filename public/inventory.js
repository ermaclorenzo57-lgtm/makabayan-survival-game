import {ITEM_NAMES,renderItemIcon,getItemLore,itemTier} from './item-icons.js';
import {toolMax,RECIPES,WATER_CAPACITY,isWeapon,ATTACK_POWER} from './crafting-rules.js';
import {createQuickSlots} from './quick-slots.js';
import {devSettings} from './dev-settings.js';
import {materialMatches} from './wood-types.js';
// Inventory state and HUD. Gathering and persistence are intentionally separate.
export function createInventory(capacity=16){
 const slots=Array(capacity).fill(null),listeners=new Set();
 const validIndex=i=>Number.isInteger(i)&&i>=0&&i<capacity;
 const snapshot=()=>slots.map(i=>i?{...i}:null);
 const valid=i=>i&&typeof i.id==='string'&&i.id.trim()&&typeof i.name==='string'&&i.name.trim()&&Number.isSafeInteger(i.count)&&i.count>0;
 function normalize(i){
  if(!valid(i))return null;
  if(i.id==='watering_can'){const water=i.water??0;if(i.count!==1||!Number.isInteger(water)||water<0||water>WATER_CAPACITY)return null;return {id:i.id,name:i.name,count:1,water};}
  const max=toolMax(i.id);
  if(max){const d=i.durability??max;if(i.count!==1||!Number.isInteger(d)||d<1||d>max)return null;return {id:i.id,name:i.name,count:1,durability:d};}
  return {id:i.id,name:i.name,count:i.count};
 }
 function commit(next,remap=null){for(let i=0;i<capacity;i++)slots[i]=next[i];for(const fn of listeners)fn(snapshot(),remap);}
 function insert(next,item,maxStack=20){
  if(!valid(item)||!Number.isSafeInteger(maxStack)||maxStack<1)return false;
  const max=toolMax(item.id);
  if(max||item.id==='watering_can'){if(item.count!==1)return false;const n=normalize(item),i=next.indexOf(null);if(!n||i<0)return false;next[i]=n;return true;}
  let remaining=item.count;
  for(const slot of next){if(!remaining)break;if(slot?.id!==item.id||slot.count>=maxStack)continue;const n=Math.min(remaining,maxStack-slot.count);slot.count+=n;remaining-=n;}
  for(let i=0;i<capacity&&remaining;i++){if(next[i])continue;const n=Math.min(remaining,maxStack);next[i]={id:item.id,name:item.name,count:n};remaining-=n;}
  return remaining===0;
 }
 function findTool(id,preferred=-1){return toolMax(id)?(validIndex(preferred)&&slots[preferred]?.id===id?preferred:slots.findIndex(i=>i?.id===id&&i.durability>0)):-1;}
 function planCraft(id){
  const recipe=RECIPES.find(r=>r.id===id);if(!recipe)return {status:'invalid'};
  if(recipe.developerOnly&&!devSettings.freeCraft)return {status:'locked'};
  const next=snapshot();
  for(const [material,required] of Object.entries(devSettings.freeCraft?{}:recipe.ingredients)){
   let left=required;for(let i=0;i<capacity&&left;i++){const s=next[i];if(!s||!materialMatches(s.id,material))continue;const n=Math.min(left,s.count);s.count-=n;left-=n;if(!s.count)next[i]=null;}
   if(left)return {status:'missing_materials'};
  }
  if(!insert(next,{id,name:ITEM_NAMES[id],count:1}))return {status:'full'};
  return {status:'crafted',next};
 }
 const stackable=i=>i&&!toolMax(i.id)&&i.id!=='watering_can';
 function move(from,to){
  if(!validIndex(from)||!validIndex(to)||from===to||!slots[from])return false;
  const next=snapshot(),map=Array.from({length:capacity},(_,i)=>i),a=next[from],b=next[to];
  if(stackable(a)&&b?.id===a.id&&b.count<20){const n=Math.min(a.count,20-b.count);b.count+=n;a.count-=n;if(!a.count){next[from]=null;map[from]=to;}}
  else{next[from]=b;next[to]=a;map[from]=to;map[to]=from;}
  commit(next,map);return true;
 }
 function sort(){
  const order=['axe','pickaxe','hoe','watering_can','chest','chest2','woodbench','campfire','tanning_table','stone_table','smelter','bedroll','spear','wispwood_wand','ashen_oathblade','runebound_maul','moonveil_scepter','frostglass_relic','water_pouch','water_pouch_full','wood','oak_log','deadwood_log','ash_log','thornwood_log','spirewood_log','plank','rock','cut_stone','ragged_fabric','coal','animal_hide','leather_strips','leather','fiber','resin','rope','copper_ore','iron_ore','copper_ingot','iron_ingot','nails','bolts','hinge','chain','spring','caravan_wheel','caravan_axle','caravan_harness','lantern_heart','wayfarer_seal','guild_salvage_kit','runewoven_binding','astral_core','wisp_sigil','ember_mark','moonshard','seeds','duskroot','berries','raw_meat','cooked_meat','ham'],rank=id=>{const i=order.indexOf(id);return i<0?order.length:i;};
  const sorted=snapshot().map((item,index)=>({item,index})).filter(e=>e.item).sort((a,b)=>rank(a.item.id)-rank(b.item.id)||a.item.name.localeCompare(b.item.name)||a.index-b.index);
  const next=Array(capacity).fill(null),map=Array(capacity).fill(-1);let cursor=0;
  for(const {item,index} of sorted){let dest=-1;if(stackable(item)&&cursor&&next[cursor-1]?.id===item.id&&next[cursor-1].count<20){const n=Math.min(item.count,20-next[cursor-1].count);next[cursor-1].count+=n;item.count-=n;dest=cursor-1;}if(item.count){dest=cursor;next[cursor++]=item;}map[index]=dest;}
  commit(next,map);return true;
 }
 const api={capacity,snapshot,findTool,move,sort,
  destroySlot(index,expected,count){if(!validIndex(index)||slots[index]?.id!==expected||!Number.isInteger(count)||count<1||count>slots[index].count)return false;const next=snapshot();next[index].count-=count;if(!next[index].count)next[index]=null;commit(next);return true;},
  transferInto(index,target,dest){if(!validIndex(index)||!slots[index]||!target||target===api||!Number.isInteger(dest)||dest<0||dest>=target.capacity)return false;const next=snapshot(),item=next[index],other=target.snapshot()[dest];if(!other){if(!target.setSlot(dest,item))return false;next[index]=null;}else if(stackable(item)&&other.id===item.id){const n=Math.min(item.count,20-other.count);if(n<1)return false;if(!target.setSlot(dest,{...other,count:other.count+n}))return false;item.count-=n;if(!item.count)next[index]=null;}else{return false;}commit(next);return true;},
  transferTo(index,target,limit=Infinity){if(!validIndex(index)||!slots[index]||!target||target===api||!(limit>0))return false;const next=snapshot(),item=next[index],count=Math.min(item.count,Math.floor(limit));if(count<1||!target.addItem({...item,count},20))return false;item.count-=count;if(!item.count)next[index]=null;commit(next);return true;},
  transferAll(target){let moved=0;if(target&&target!==api)for(let index=0;index<capacity;index++){const item=slots[index];if(!item)continue;let count=item.count;if(stackable(item)){const space=target.snapshot().reduce((n,s)=>n+(s===null?20:s.id===item.id?Math.max(0,20-s.count):0),0);count=Math.min(count,space);}if(count>0&&api.transferTo(index,target,count))moved+=count;}return {moved,remaining:slots.reduce((n,i)=>n+(i?.count||0),0)};},
  restore(saved){if(!Array.isArray(saved)||saved.length!==capacity)return false;const next=[];for(const entry of saved){if(entry===null){next.push(null);continue;}if(!entry||!Object.hasOwn(ITEM_NAMES,entry.id)||entry.count>20)return false;const item=normalize({...entry,name:ITEM_NAMES[entry.id]});if(!item)return false;next.push(item);}commit(next);return true;},
  setSlot(i,item){if(!validIndex(i))return false;const n=item===null?null:normalize(item);if(item!==null&&!n)return false;const next=snapshot();next[i]=n;commit(next);return true;},
  exchangeOne(index,expected,replacement=null){if(!validIndex(index)||slots[index]?.id!==expected)return false;const next=snapshot(),item=next[index];item.count--;if(!item.count)next[index]=null;if(replacement&&!insert(next,{id:replacement.id,name:ITEM_NAMES[replacement.id],count:1}))return false;commit(next);return true;},
  addItems(items){const next=snapshot();for(const item of items)if(!insert(next,item,20))return false;commit(next);return true;},
  addItem(item,maxStack=20){const next=snapshot();if(!insert(next,item,maxStack))return false;commit(next);return true;},
  craftStatus(id){return planCraft(id).status;},
  craft(id){const p=planCraft(id);if(p.status==='crafted')commit(p.next);return p.status;},
  spend(materials){const next=snapshot();for(const [id,count] of Object.entries(materials)){if(!Number.isSafeInteger(count)||count<1||toolMax(id)||id==='watering_can')return false;let left=count;for(let i=0;i<capacity&&left;i++){const s=next[i];if(!s||!materialMatches(s.id,id))continue;const n=Math.min(left,s.count);s.count-=n;left-=n;if(!s.count)next[i]=null;}if(left)return false;}commit(next);return true;},
  changeWater(index,refill=false){if(!validIndex(index)||slots[index]?.id!=='watering_can')return false;const next=snapshot(),can=next[index];if(refill){if(can.water===WATER_CAPACITY)return false;can.water=WATER_CAPACITY;}else{if(can.water<1)return false;can.water--;}commit(next);return true;},
  useTool(id,reward=null,preferred=-1){
   const index=findTool(id,preferred);if(index<0)return {status:'missing_tool'};
   const next=snapshot(),tool=next[index];tool.durability--;const broken=tool.durability===0;if(broken)next[index]=null;
   if(reward)for(const item of Array.isArray(reward)?reward:[reward])if(!insert(next,item))return {status:'full'};
   commit(next);return {status:'used',index,broken};
  },
  subscribe(fn){listeners.add(fn);fn(snapshot());return()=>listeners.delete(fn);}
 };return api;
}

function mountInventory(inventory){
  const button=document.getElementById('bag-toggle'),panel=document.getElementById('bag-panel'),grid=document.getElementById('bag-grid'),close=document.getElementById('bag-close'),title=document.getElementById('bag-item-title'),info=document.getElementById('bag-item-info');
  const lorePanel=document.getElementById('bag-lore'),category=document.getElementById('bag-item-category'),description=document.getElementById('bag-item-lore'),use=document.getElementById('bag-item-use');
  if(!button||!panel||!grid||!close||!title||!info||!lorePanel||!category||!description||!use)return;
  let selected=-1,slots=inventory.snapshot(),drag=null,suppressClick=false;
  const handDrop=document.getElementById('bag-hand-drop'),placeItem=document.getElementById('bag-place'),useItem=document.getElementById('bag-consume');
  const placeable=id=>['chest','chest2','woodbench','campfire','tanning_table','stone_table','bedroll','smelter'].includes(id);
  const ghost=document.createElement('div');ghost.className='bag-drag-ghost';ghost.hidden=true;panel.append(ghost);
  const cells=Array.from({length:inventory.capacity},(_,index)=>{
    const cell=document.createElement('button');cell.type='button';cell.className='bag-slot';cell.dataset.bagIndex=String(index);cell.setAttribute('aria-pressed','false');
    const name=document.createElement('span');name.className='slot-name';
    const icon=document.createElement('span');icon.className='slot-resource';icon.setAttribute('aria-hidden','true');
    const quantity=document.createElement('span');quantity.className='slot-quantity';
    const durability=document.createElement('span');durability.className='slot-durability';durability.hidden=true;
    cell.append(icon,name,quantity,durability);grid.append(cell);
    cell.addEventListener('click',()=>{if(suppressClick){suppressClick=false;return;}selected=index;render();});
    cell.addEventListener('pointerdown',e=>{if(e.button!==0||!slots[index])return;suppressClick=false;drag={id:e.pointerId,from:index,x:e.clientX,y:e.clientY,active:false,target:-1,cell};cell.setPointerCapture(e.pointerId);});
    return {cell,name,quantity,icon,durability};
  });
  function render(){
    slots.forEach((item,index)=>{
      const {cell,name,quantity,icon,durability}=cells[index];
      updateDurability(durability,item);
      icon.hidden=!item;
      renderItemIcon(icon,item?.id);
      cell.classList.toggle('occupied',Boolean(item));
      cell.setAttribute('aria-pressed',String(selected===index));
      cell.setAttribute('aria-label','Slot '+(index+1)+': '+(item?item.name+', '+item.count:'empty'));
      cell.title=item?item.name+(item.id==='watering_can'?' • Water '+item.water+'/'+WATER_CAPACITY:toolMax(item.id)?' • '+item.durability+'/'+toolMax(item.id):' × '+item.count):'Empty slot';
      name.textContent=item?item.name:'';
      quantity.textContent=item&&item.count>1?String(item.count):'';
    });
    const active=slots[heldIndex];renderHandArt(handDrop.querySelector('.bag-hand-art'),active);handDrop.querySelector('.bag-hand-label').textContent=active?.name||'Drop item here';handDrop.setAttribute('aria-label',active?'Held '+active.name+'; drop another item to switch':'Hand: drop an item to equip');
    const item=slots[selected];
     document.getElementById('bag-destroy-one').hidden=!item;document.getElementById('bag-destroy-all').hidden=!item||item.count===1;
    const detailIcon=document.getElementById('bag-detail-icon');
    if(detailIcon){renderItemIcon(detailIcon,item?.id);detailIcon.hidden=!item;}
    const hold=document.getElementById('bag-hold');useItem.hidden=!['berries','duskroot','cooked_meat','ham','water_pouch','water_pouch_full'].includes(item?.id);useItem.disabled=useItem.hidden;useItem.textContent=item?.id==='water_pouch'?'Fill waterskin':item?.id==='water_pouch_full'?'Drink':'Eat';placeItem.hidden=!placeable(item?.id);placeItem.disabled=placeItem.hidden;hold.disabled=!item;hold.textContent=item&&heldIndex===selected?'Unequip':'Hold item';
    for(const b of document.querySelectorAll('[data-assign-quick]')){const n=Number(b.dataset.assignQuick),ref=quickSlots.get(n,slots);b.disabled=!item;b.setAttribute('aria-pressed',String(ref?.index===selected));b.textContent=ref?.index===selected?'Clear '+(n+1):heldIndex===selected?'Stow '+(n+1):'Slot '+(n+1);b.title=ref?ref.item.name:'Unassigned';}
    title.textContent=selected<0?'No item selected':item?item.name:'Empty slot';
    info.textContent=selected<0?'Select a backpack slot to inspect its contents.':item?(item.id==='watering_can'?'Water: '+item.water+' / '+WATER_CAPACITY:toolMax(item.id)?(isWeapon(item.id)?'Game power: '+ATTACK_POWER[item.id]+' • ':'')+'Durability: '+item.durability+' / '+toolMax(item.id):'Quantity: '+item.count):'This slot is available for gathered items.';
    const lore=item?getItemLore(item.id):null;
    lorePanel.hidden=!lore;
    category.textContent=lore?lore.category+' • Tier '+itemTier(item?.id):'';
    description.textContent=lore?.description||'';
    use.textContent=lore?.use||'';
  }
  function dropTarget(e){const hit=document.elementFromPoint(e.clientX,e.clientY);if(hit?.closest('#bag-hand-drop')===handDrop)return -2;const el=hit?.closest('[data-bag-index]');return el&&grid.contains(el)?Number(el.dataset.bagIndex):-1;}
  function endDrag(e,cancel=false){if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;ghost.hidden=true;cells.forEach(c=>{c.cell.classList.remove('drag-source','drag-target');});handDrop.classList.remove('drag-target');if(d.active){suppressClick=true;if(!cancel&&d.target===-2&&slots[d.from]){holdSlot(d.from);selected=d.from;render();}else if(!cancel&&d.target>=0&&d.target!==d.from){inventory.move(d.from,d.target);selected=d.target;render();}}}
  panel.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;if(!drag.active&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;if(!drag.active){drag.active=true;renderItemIcon(ghost,slots[drag.from]?.id);ghost.hidden=false;drag.cell.classList.add('drag-source');}e.preventDefault();ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';drag.target=dropTarget(e);handDrop.classList.toggle('drag-target',drag.target===-2);cells.forEach((c,i)=>c.cell.classList.toggle('drag-target',i===drag.target&&i!==drag.from));});
  panel.addEventListener('pointerup',e=>{if(drag?.active)drag.target=dropTarget(e);endDrag(e);});panel.addEventListener('pointercancel',e=>endDrag(e,true));panel.addEventListener('lostpointercapture',e=>endDrag(e,true));
  document.getElementById('bag-sort').addEventListener('click',()=>inventory.sort());
  handDrop.addEventListener('click',()=>{if(suppressClick){suppressClick=false;return;}if(slots[selected])holdSlot(heldIndex===selected?-1:selected);else if(heldIndex>=0)holdSlot(-1);});
  inventory.subscribe((next,remap)=>{if(remap&&selected>=0)selected=remap[selected]??-1;slots=next;render();});
  function requestDestroy(all){
    const index=selected,item=slots[index];if(!item)return;
    const count=all?item.count:1;
    if(!window.confirm('Permanently destroy '+count+' × '+item.name+'? This cannot be undone.'))return;
    if(inventory.destroySlot(index,item.id,count)){document.getElementById('bag-consume-status').textContent='Destroyed '+count+' × '+item.name;document.dispatchEvent(new Event('held-item-change'));document.dispatchEvent(new Event('quick-slots-change'));}
   }
   document.getElementById('bag-destroy-one').addEventListener('click',()=>requestDestroy(false));document.getElementById('bag-destroy-all').addEventListener('click',()=>requestDestroy(true));
   useItem.addEventListener('click',()=>{const item=slots[selected];if(item&&!useItem.hidden)document.dispatchEvent(new CustomEvent('inventory-consume',{detail:{index:selected,id:item.id}}));});
  placeItem.addEventListener('click',()=>{const id=slots[selected]?.id;if(!placeable(id))return;panel.close();document.dispatchEvent(new CustomEvent('inventory-place',{detail:id}));});
  document.getElementById('bag-hold').addEventListener('click',()=>{const item=slots[selected];if(item)holdSlot(heldIndex===selected?-1:selected);});
  document.addEventListener('held-item-change',render);
  document.addEventListener('quick-slots-change',render);
  for(const b of document.querySelectorAll('[data-assign-quick]'))b.addEventListener('click',()=>{if(quickSlots.assign(Number(b.dataset.assignQuick),selected,slots)){if(heldIndex===selected){returnPocket=-1;setHeld(-1);}else{renderQuick();document.dispatchEvent(new Event('quick-slots-change'));}}});
  function open(){
    if(panel.open||document.getElementById('craft-panel')?.open||(document.getElementById('chest-panel')?.open||(document.getElementById('bench-panel')?.open||document.getElementById('station-panel')?.open)))return;
    selected=-1;render();panel.showModal();button.setAttribute('aria-expanded','true');
    document.dispatchEvent(new Event('inventory-open'));
  }
  function shut(){if(panel.open)panel.close();}
  button.addEventListener('click',open);
  close.addEventListener('click',shut);
  panel.addEventListener('close',()=>{if(drag)endDrag({pointerId:drag.id},true);suppressClick=false;button.setAttribute('aria-expanded','false');button.focus();});
  panel.addEventListener('click',event=>{
    if(event.target!==panel)return;
    const r=panel.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)shut();
  });
  document.addEventListener('keydown',event=>{
    if(event.repeat||event.ctrlKey||event.altKey||event.metaKey||event.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName||''))return;
    if(event.key.toLowerCase()==='b'&&!document.getElementById('craft-panel')?.open&&!(document.getElementById('chest-panel')?.open||(document.getElementById('bench-panel')?.open||document.getElementById('station-panel')?.open))){event.preventDefault();panel.open?shut():open();}
    else if(event.key==='Escape'&&panel.open){event.preventDefault();shut();}
  });
}

export const inventory=createInventory();
let heldIndex=-1,heldItemId=null,returnPocket=-1;
const quickSlots=createQuickSlots();
function renderQuick(slots=inventory.snapshot()){
 quickSlots.reconcile(slots);
 if(typeof document==='undefined')return;
 for(const button of document.querySelectorAll('[data-quick]')){
  const n=Number(button.dataset.quick),ref=quickSlots.get(n,slots),item=ref?.item;
  renderItemIcon(button.querySelector('.quick-art'),item?.id);
  updateDurability(button.querySelector('.quick-durability'),item);
  button.querySelector('.quick-count').textContent=item&&item.count>1?String(item.count):'';
  button.setAttribute('aria-pressed','false');
  button.classList.toggle('return-pocket',!item&&heldIndex>=0&&n===returnPocket);
  button.setAttribute('aria-label','Quick slot '+(n+1)+': '+(item?item.name+'; swap into hand':heldIndex>=0?'empty; stow held item':'unassigned; open backpack'));
  button.title=item?'Swap '+item.name+' into hand':heldIndex>=0?'Stow held item here':'Assign an item in the backpack';
 }
}
function activateQuick(n){
 const slots=inventory.snapshot(),ref=quickSlots.get(n,slots);
 if(!ref&&heldIndex<0){if(typeof document!=='undefined')document.getElementById('bag-toggle').click();return;}
 const next=quickSlots.exchange(n,heldIndex,slots);returnPocket=next>=0?n:-1;setHeld(next);
}
export function getHeldSlot(){return heldIndex;}
export function equipmentSnapshot(){return {held:heldIndex,pockets:quickSlots.snapshot(),returnPocket};}
export function restoreEquipment(saved){const slots=inventory.snapshot(),held=Number.isInteger(saved?.held)&&slots[saved.held]?saved.held:-1;quickSlots.restore(saved?.pockets,slots,held);returnPocket=Number.isInteger(saved?.returnPocket)&&saved.returnPocket>=0&&saved.returnPocket<3&&held>=0?saved.returnPocket:-1;setHeld(held);}
function updateDurability(el,item){
 if(!el)return;
 const isCan=item?.id==='watering_can',max=isCan?WATER_CAPACITY:toolMax(item?.id),ratio=max?(isCan?item.water:item.durability)/max:0;
 el.hidden=!max;
 el.style.setProperty('--durability',Math.max(0,Math.min(1,ratio))*100+'%');
 el.dataset.condition=isCan?'water':ratio<=.25?'low':ratio<=.5?'worn':'good';
}
function renderHandArt(art,item){if(item){renderItemIcon(art,item.id);}else if(art.dataset.iconId!=='__fist'){art.dataset.iconId='__fist';art.replaceChildren();const img=document.createElement('img');img.src='./assets/ui/fist.svg';img.alt='';img.draggable=false;art.append(img);}}
function renderHeld(slots=inventory.snapshot()){
 const item=slots[heldIndex];
 if(!item||item.id!==heldItemId){heldIndex=-1;heldItemId=null;returnPocket=-1;}
 const active=slots[heldIndex];
 if(typeof document==='undefined')return;
 const slot=document.getElementById('held-item');
 if(slot){const item=active;const art=slot.querySelector('.held-icon');renderHandArt(art,item);slot.querySelector('.held-name').textContent=item?.name||'';slot.classList.toggle('is-empty',!item);updateDurability(slot.querySelector('.held-durability'),item);slot.querySelector('.held-condition').textContent=item?.id==='watering_can'?item.water+'/'+WATER_CAPACITY+' water':toolMax(item?.id)?item.durability+'/'+toolMax(item.id):'';slot.setAttribute('aria-label',item?'Held item: '+item.name+(item.id==='watering_can'?', water '+item.water+'/'+WATER_CAPACITY:toolMax(item.id)?', durability '+item.durability+'/'+toolMax(item.id):'')+'; unequip':'Fist; open inventory');}
}
function setHeld(index){
 const slots=inventory.snapshot(),item=slots[index];heldIndex=item?index:-1;heldItemId=item?.id??null;
 renderHeld(slots);renderQuick(slots);if(typeof document!=='undefined'){document.dispatchEvent(new Event('held-item-change'));document.dispatchEvent(new Event('quick-slots-change'));}
}
export function holdSlot(index){
 const slots=inventory.snapshot(),next=slots[index]?index:-1;
 if(next===heldIndex)return;
 const pocket=quickSlots.locate(next,slots);
 if(pocket>=0){const incoming=quickSlots.exchange(pocket,heldIndex,slots);returnPocket=pocket;setHeld(incoming);return;}
 if(slots[heldIndex]){
  const preferred=returnPocket>=0&&!quickSlots.get(returnPocket,slots)?returnPocket:quickSlots.vacant();
  if(preferred>=0)quickSlots.assign(preferred,heldIndex,slots);
 }
 returnPocket=-1;setHeld(next);
}
export function holdItem(id){holdSlot(inventory.snapshot().findIndex(i=>i?.id===id));}
inventory.setSlot(0,{id:'axe',name:ITEM_NAMES.axe,count:1});
inventory.setSlot(1,{id:'pickaxe',name:ITEM_NAMES.pickaxe,count:1});
if(typeof document!=='undefined'){
 quickSlots.assign(0,0,inventory.snapshot());quickSlots.assign(1,1,inventory.snapshot());
 inventory.subscribe((slots,remap)=>{if(remap){if(heldIndex>=0)heldIndex=remap[heldIndex]??-1;quickSlots.remap(remap,slots,heldIndex);}renderHeld(slots);renderQuick(slots);});mountInventory(inventory);setHeld(-1);
 document.getElementById('held-item').addEventListener('click',()=>heldIndex>=0?holdSlot(-1):document.getElementById('bag-toggle').click());
 for(const b of document.querySelectorAll('[data-quick]'))b.addEventListener('click',()=>activateQuick(Number(b.dataset.quick)));
 document.addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName||'')||document.getElementById('bag-panel')?.open||document.getElementById('craft-panel')?.open||(document.getElementById('chest-panel')?.open||(document.getElementById('bench-panel')?.open||document.getElementById('station-panel')?.open)))return;if(/^[1-3]$/.test(e.key)){e.preventDefault();activateQuick(Number(e.key)-1);}else if(e.key==='0'){e.preventDefault();holdSlot(-1);}});
}
