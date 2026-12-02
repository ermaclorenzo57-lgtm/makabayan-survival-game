// Inventory state and HUD. Gathering and persistence are intentionally separate.
export function createInventory(){
  const capacity=16, slots=Array(capacity).fill(null), listeners=new Set();
  const validIndex=index=>Number.isInteger(index)&&index>=0&&index<capacity;
  const snapshot=()=>slots.map(item=>item?{...item}:null);
  const notify=()=>{for(const listener of listeners)listener(snapshot());};
  return {
    capacity,
    snapshot,
    setSlot(index,item){
      if(!validIndex(index))return false;
      if(item!==null&&(!item||typeof item.id!=='string'||!item.id.trim()||typeof item.name!=='string'||!item.name.trim()||!Number.isSafeInteger(item.count)||item.count<1))return false;
      slots[index]=item===null?null:{id:item.id,name:item.name,count:item.count};
      notify();return true;
    },
    subscribe(listener){listeners.add(listener);listener(snapshot());return()=>listeners.delete(listener);}
  };
}

function mountInventory(inventory){
  const button=document.getElementById('bag-toggle'), panel=document.getElementById('bag-panel'), grid=document.getElementById('bag-grid'), count=document.getElementById('bag-count');
  if(!button||!panel||!grid||!count)return;
  const cells=Array.from({length:inventory.capacity},(_,index)=>{
    const cell=document.createElement('div');cell.className='bag-slot';cell.setAttribute('role','listitem');cell.setAttribute('aria-label','Slot '+(index+1)+': empty');
    const label=document.createElement('span');label.className='slot-number';label.textContent=String(index+1);
    const name=document.createElement('span');name.className='slot-name';
    const quantity=document.createElement('span');quantity.className='slot-quantity';
    cell.append(label,name,quantity);grid.append(cell);return {cell,name,quantity};
  });
  inventory.subscribe(slots=>{
    count.textContent=slots.filter(Boolean).length+' / '+inventory.capacity;
    slots.forEach((item,index)=>{
      const {cell,name,quantity}=cells[index];
      cell.classList.toggle('occupied',Boolean(item));
      cell.setAttribute('aria-label','Slot '+(index+1)+': '+(item?item.name+', '+item.count:'empty'));
      cell.title=item?item.name+' × '+item.count:'Empty slot '+(index+1);
      name.textContent=item?item.name:'';
      quantity.textContent=item&&item.count>1?String(item.count):'';
    });
  });
  const open=value=>{panel.hidden=!value;button.setAttribute('aria-expanded',String(value));};
  button.addEventListener('click',()=>open(panel.hidden));
  document.addEventListener('keydown',event=>{
    if(event.repeat||event.ctrlKey||event.altKey||event.metaKey||event.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName||''))return;
    if(event.key.toLowerCase()==='b'){event.preventDefault();open(panel.hidden);}
    else if(event.key==='Escape'&&!panel.hidden){open(false);}
  });
}

export const inventory=createInventory();
if(typeof document!=='undefined')mountInventory(inventory);
