import {ITEM_NAMES,renderItemIcon,getItemLore} from './item-icons.js';
// Inventory state and HUD. Gathering and persistence are intentionally separate.
export function createInventory(){
  const capacity=16, slots=Array(capacity).fill(null), listeners=new Set();
  const validIndex=index=>Number.isInteger(index)&&index>=0&&index<capacity;
  const validItem=item=>item&&typeof item.id==='string'&&item.id.trim()&&typeof item.name==='string'&&item.name.trim()&&Number.isSafeInteger(item.count)&&item.count>0;
  const snapshot=()=>slots.map(item=>item?{...item}:null);
  const notify=()=>{for(const listener of listeners)listener(snapshot());};
  return {
    capacity,snapshot,
    setSlot(index,item){
      if(!validIndex(index)||item!==null&&!validItem(item))return false;
      slots[index]=item===null?null:{id:item.id,name:item.name,count:item.count};
      notify();return true;
    },
    addItem(item,maxStack=20){
      if(!validItem(item)||!Number.isSafeInteger(maxStack)||maxStack<1)return false;
      const next=snapshot();
      let remaining=item.count;
      for(const slot of next){
        if(!remaining)break;
        if(slot?.id!==item.id||slot.count>=maxStack)continue;
        const amount=Math.min(remaining,maxStack-slot.count);slot.count+=amount;remaining-=amount;
      }
      for(let i=0;i<capacity&&remaining;i++){
        if(next[i]!==null)continue;
        const amount=Math.min(remaining,maxStack);next[i]={id:item.id,name:item.name,count:amount};remaining-=amount;
      }
      if(remaining)return false;
      for(let i=0;i<capacity;i++)slots[i]=next[i];
      notify();return true;
    },
    subscribe(listener){listeners.add(listener);listener(snapshot());return()=>listeners.delete(listener);}
  };
}

function mountInventory(inventory){
  const button=document.getElementById('bag-toggle'),panel=document.getElementById('bag-panel'),grid=document.getElementById('bag-grid'),close=document.getElementById('bag-close'),title=document.getElementById('bag-item-title'),info=document.getElementById('bag-item-info');
  const lorePanel=document.getElementById('bag-lore'),category=document.getElementById('bag-item-category'),description=document.getElementById('bag-item-lore'),use=document.getElementById('bag-item-use');
  if(!button||!panel||!grid||!close||!title||!info||!lorePanel||!category||!description||!use)return;
  let selected=-1,slots=inventory.snapshot();
  const cells=Array.from({length:inventory.capacity},(_,index)=>{
    const cell=document.createElement('button');cell.type='button';cell.className='bag-slot';cell.setAttribute('aria-pressed','false');
    const name=document.createElement('span');name.className='slot-name';
    const icon=document.createElement('span');icon.className='slot-resource';icon.setAttribute('aria-hidden','true');
    const quantity=document.createElement('span');quantity.className='slot-quantity';
    cell.append(icon,name,quantity);grid.append(cell);
    cell.addEventListener('click',()=>{selected=index;render();});
    return {cell,name,quantity,icon};
  });
  function render(){
    slots.forEach((item,index)=>{
      const {cell,name,quantity,icon}=cells[index];
      icon.hidden=!item;
      renderItemIcon(icon,item?.id);
      cell.classList.toggle('occupied',Boolean(item));
      cell.setAttribute('aria-pressed',String(selected===index));
      cell.setAttribute('aria-label','Slot '+(index+1)+': '+(item?item.name+', '+item.count:'empty'));
      cell.title=item?item.name+' × '+item.count:'Empty slot';
      name.textContent=item?item.name:'';
      quantity.textContent=item&&item.count>1?String(item.count):'';
    });
    const item=slots[selected];
    const detailIcon=document.getElementById('bag-detail-icon');
    if(detailIcon){renderItemIcon(detailIcon,item?.id);detailIcon.hidden=!item;}
    const hold=document.getElementById('bag-hold');hold.disabled=!item;hold.textContent=item&&heldId===item.id?'Unequip':'Hold item';
    title.textContent=selected<0?'No item selected':item?item.name:'Empty slot';
    info.textContent=selected<0?'Select a backpack slot to inspect its contents.':item?'Quantity: '+item.count:'This slot is available for gathered items.';
    const lore=item?getItemLore(item.id):null;
    lorePanel.hidden=!lore;
    category.textContent=lore?.category||'';
    description.textContent=lore?.description||'';
    use.textContent=lore?.use||'';
  }
  inventory.subscribe(next=>{slots=next;render();});
  document.getElementById('bag-hold').addEventListener('click',()=>{const item=slots[selected];if(item)holdItem(heldId===item.id?null:item.id);});
  document.addEventListener('held-item-change',render);
  function open(){
    if(panel.open)return;
    selected=-1;render();panel.showModal();button.setAttribute('aria-expanded','true');
    document.dispatchEvent(new Event('inventory-open'));
  }
  function shut(){if(panel.open)panel.close();}
  button.addEventListener('click',open);
  close.addEventListener('click',shut);
  panel.addEventListener('close',()=>{button.setAttribute('aria-expanded','false');button.focus();});
  panel.addEventListener('click',event=>{
    if(event.target!==panel)return;
    const r=panel.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)shut();
  });
  document.addEventListener('keydown',event=>{
    if(event.repeat||event.ctrlKey||event.altKey||event.metaKey||event.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName||''))return;
    if(event.key.toLowerCase()==='b'){event.preventDefault();panel.open?shut():open();}
    else if(event.key==='Escape'&&panel.open){event.preventDefault();shut();}
  });
}

export const inventory=createInventory();
let heldId=null;
export function holdItem(id){
 const item=inventory.snapshot().find(i=>i?.id===id);
 heldId=item?.id||null;
 if(typeof document!=='undefined'){
  const slot=document.getElementById('held-item');
  if(slot){renderItemIcon(slot.querySelector('.held-icon'),item?.id);slot.querySelector('.held-name').textContent=item?.name||'Empty hand';slot.classList.toggle('is-empty',!item);slot.setAttribute('aria-label',item?'Held item: '+item.name+'; open inventory':'Empty hand; open inventory');}
  document.dispatchEvent(new Event('held-item-change'));
 }
}
inventory.setSlot(0,{id:'axe',name:ITEM_NAMES.axe,count:1});
inventory.setSlot(1,{id:'pickaxe',name:ITEM_NAMES.pickaxe,count:1});
if(typeof document!=='undefined'){
 mountInventory(inventory);holdItem(null);
 document.getElementById('held-item').addEventListener('click',()=>document.getElementById('bag-toggle').click());
}
