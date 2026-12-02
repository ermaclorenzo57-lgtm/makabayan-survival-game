import {inventory} from './inventory.js';
import {renderItemIcon} from './item-icons.js';
import {toolMax,WATER_CAPACITY,CHEST_CAPACITY} from './crafting-rules.js';
export function mountChestUI(onChange){
 const panel=document.getElementById('chest-panel'),status=document.getElementById('chest-status'),close=document.getElementById('chest-close');
 let active=null;
 function makeCells(id,size,side){
  const grid=document.getElementById(id);
  return Array.from({length:size},(_,index)=>{
   const button=document.createElement('button');button.type='button';button.className='bag-slot';const art=document.createElement('span');art.className='slot-resource';const name=document.createElement('span');name.className='slot-name';const qty=document.createElement('span');qty.className='slot-quantity';button.append(art,name,qty);grid.append(button);
   button.addEventListener('click',()=>{if(!active)return;const source=side==='bag'?inventory:active.storage,target=side==='bag'?active.storage:inventory,item=source.snapshot()[index];if(!item)return;if(source.transferTo(index,target)){status.textContent=(side==='bag'?'Stored ':'Took ')+item.count+' × '+item.name;render();onChange();}else status.textContent=side==='bag'?'Chest full — stack unchanged':'Backpack full — stack unchanged';});
   return {button,art,name,qty};
  });
 }
 const bag=makeCells('chest-bag-grid',inventory.capacity,'bag'),store=makeCells('chest-grid',CHEST_CAPACITY,'chest');
 function paint(cells,slots,verb){cells.forEach(({button,art,name,qty},i)=>{const item=slots[i];button.disabled=!item;button.classList.toggle('occupied',!!item);renderItemIcon(art,item?.id);name.textContent=item?.name||'';qty.textContent=item?(item.id==='watering_can'?item.water+'/'+WATER_CAPACITY:toolMax(item.id)?item.durability+'/'+toolMax(item.id):String(item.count)):'';button.title=item?verb+' '+item.name+' × '+item.count:'Empty slot';button.setAttribute('aria-label',button.title);});}
 function render(){if(!active)return;paint(bag,inventory.snapshot(),'Store');paint(store,active.storage.snapshot(),'Take');document.getElementById('chest-count').textContent=active.storage.snapshot().filter(Boolean).length+'/'+CHEST_CAPACITY;}
 function bulk(from,to,verb){const {moved,remaining}=from.transferAll(to);status.textContent=moved?verb+' '+moved+' item'+(moved===1?'':'s')+(remaining?' • '+remaining+' left (storage full)':' • All transferred'):remaining?'No room — items unchanged':'Nothing to transfer';render();onChange();}
 document.getElementById('chest-put-all').addEventListener('click',()=>{if(active)bulk(inventory,active.storage,'Stored');});
 document.getElementById('chest-take-all').addEventListener('click',()=>{if(active)bulk(active.storage,inventory,'Took');});
 document.getElementById('chest-sort').addEventListener('click',()=>{if(active){active.storage.sort();status.textContent='Chest sorted';render();onChange();}});
 document.getElementById('chest-bag-sort').addEventListener('click',()=>{if(active){inventory.sort();status.textContent='Backpack sorted';render();onChange();}});
 inventory.subscribe(()=>{if(active)render();});
 close.addEventListener('click',()=>panel.close());panel.addEventListener('close',()=>{active=null;onChange();});
 return {open(chest){if(!chest||panel.open)return;active=chest;status.textContent='Tap a backpack item to store it, or a chest item to take it.';render();panel.showModal();}};
}
