import {inventory} from './inventory.js';
import {ITEM_NAMES,renderItemIcon} from './item-icons.js';
import {toolMax,WATER_CAPACITY,CHEST2_CAPACITY} from './crafting-rules.js';
export function mountChestUI(onChange){
 const panel=document.getElementById('chest-panel'),status=document.getElementById('chest-status'),close=document.getElementById('chest-close');
 let active=null,drag=null,suppress=false;
 const ghost=document.createElement('div');ghost.className='bag-drag-ghost';ghost.hidden=true;panel.append(ghost);
 function makeCells(id,size,side){
  const grid=document.getElementById(id);
  return Array.from({length:size},(_,index)=>{
   const button=document.createElement('button');button.type='button';button.className='bag-slot';button.dataset.storageSide=side;button.dataset.storageIndex=String(index);const art=document.createElement('span');art.className='slot-resource';const name=document.createElement('span');name.className='slot-name';const qty=document.createElement('span');qty.className='slot-quantity';button.append(art,name,qty);grid.append(button);
   button.addEventListener('pointerdown',e=>{if(!active||active.loot&&side==='bag'||e.button!==0||!(side==='bag'?inventory:active.storage).snapshot()[index])return;suppress=false;drag={id:e.pointerId,side,index,x:e.clientX,y:e.clientY,started:false,button};button.setPointerCapture(e.pointerId);});
   button.addEventListener('click',()=>{if(suppress){suppress=false;return;}if(!active||active.loot&&side==='bag')return;const source=side==='bag'?inventory:active.storage,target=side==='bag'?active.storage:inventory,item=source.snapshot()[index];if(!item)return;if(source.transferTo(index,target)){status.textContent=(side==='bag'?'Stored ':'Took ')+item.count+' × '+item.name;render();onChange();}else status.textContent=side==='bag'?'Chest full — stack unchanged':'Backpack full — stack unchanged';});
   return {button,art,name,qty};
  });
 }
 const bag=makeCells('chest-bag-grid',inventory.capacity,'bag'),store=makeCells('chest-grid',CHEST2_CAPACITY,'chest');
 function paint(cells,slots,verb){cells.forEach(({button,art,name,qty},i)=>{const item=slots[i];button.hidden=i>=slots.length;button.disabled=i>=slots.length;button.classList.toggle('occupied',!!item);renderItemIcon(art,item?.id);name.textContent=item?.name||'';qty.textContent=item?(item.id==='watering_can'?item.water+'/'+WATER_CAPACITY:toolMax(item.id)?item.durability+'/'+toolMax(item.id):String(item.count)):'';button.title=item?verb+' '+item.name+' × '+item.count:'Empty slot';button.setAttribute('aria-label',button.title);});}
 function render(){if(!active)return;paint(bag,inventory.snapshot(),'Store');paint(store,active.storage.snapshot(),'Take');document.getElementById('chest-count').textContent=active.storage.snapshot().filter(Boolean).length+'/'+active.storage.capacity;document.getElementById('chest-title').textContent=active.title||ITEM_NAMES[active.level===2?'chest2':'chest'];document.getElementById('chest-put-all').disabled=!!active.loot;}
 function targetAt(e){const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-storage-side]');return el&&panel.contains(el)?el:null;}
 function endDrag(e,cancel=false){if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;ghost.hidden=true;panel.querySelectorAll('.drag-source,.drag-target').forEach(el=>el.classList.remove('drag-source','drag-target'));if(!d.started)return;suppress=true;const dest=cancel?null:targetAt(e);if(!dest||!active)return;const targetSide=dest.dataset.storageSide,index=Number(dest.dataset.storageIndex),source=d.side==='bag'?inventory:active.storage,target=targetSide==='bag'?inventory:active.storage;const ok=source===target?source.move(d.index,index):source.transferInto(d.index,target,index);status.textContent=ok?'Item moved':'Cannot move to that slot';render();if(ok)onChange();}
 panel.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;if(!drag.started&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;if(!drag.started){drag.started=true;renderItemIcon(ghost,(drag.side==='bag'?inventory:active.storage).snapshot()[drag.index]?.id);ghost.hidden=false;drag.button.classList.add('drag-source');}e.preventDefault();ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';const dest=targetAt(e);panel.querySelectorAll('[data-storage-side]').forEach(b=>b.classList.toggle('drag-target',b===dest&&b!==drag.button));});
 panel.addEventListener('pointerup',e=>endDrag(e));panel.addEventListener('pointercancel',e=>endDrag(e,true));panel.addEventListener('lostpointercapture',e=>endDrag(e,true));
 function bulk(from,to,verb){const {moved,remaining}=from.transferAll(to);status.textContent=moved?verb+' '+moved+' item'+(moved===1?'':'s')+(remaining?' • '+remaining+' left (storage full)':' • All transferred'):remaining?'No room — items unchanged':'Nothing to transfer';render();onChange();}
 document.getElementById('chest-put-all').addEventListener('click',()=>{if(active&&!active.loot)bulk(inventory,active.storage,'Stored');});
 document.getElementById('chest-take-all').addEventListener('click',()=>{if(active)bulk(active.storage,inventory,'Took');});
 document.getElementById('chest-sort').addEventListener('click',()=>{if(active){active.storage.sort();status.textContent='Chest sorted';render();onChange();}});
 document.getElementById('chest-bag-sort').addEventListener('click',()=>{if(active){inventory.sort();status.textContent='Backpack sorted';render();onChange();}});
 inventory.subscribe(()=>{if(active)render();});
 close.addEventListener('click',()=>panel.close());panel.addEventListener('close',()=>{if(drag)endDrag({pointerId:drag.id},true);active=null;suppress=false;onChange();});
 return {open(chest){if(!chest||panel.open)return;active=chest;status.textContent=active.loot?'Take items only. Loot resets with the zone.':'Drag items between slots or tap to transfer.';render();panel.showModal();}};
}
