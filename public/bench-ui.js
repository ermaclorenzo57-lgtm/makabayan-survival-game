import {inventory} from './inventory.js';
import {renderItemIcon} from './item-icons.js';
import {isWood} from './wood-types.js';
import {PLANK_SECONDS,WOODBENCH_CAPACITY} from './crafting-rules.js';
export function mountBenchUI(onChange){
 const $=id=>document.getElementById(id),panel=$('bench-panel'),status=$('bench-status');let active=null;
 const cells=Array.from({length:inventory.capacity},(_,i)=>{const b=document.createElement('button'),art=document.createElement('span'),name=document.createElement('span'),qty=document.createElement('span');b.type='button';b.className='bag-slot';art.className='slot-resource';name.className='slot-name';qty.className='slot-quantity';b.append(art,name,qty);$('bench-bag-grid').append(b);b.addEventListener('click',()=>{if(!active)return;const n=active.processor.deposit(inventory,i);status.textContent=n?'Added '+n+' Wood':'Only logs fit, or input is full';render();onChange();});return {b,art,name,qty};});
 function render(){if(!active)return;const s=active.processor.snapshot();const slots=inventory.snapshot();cells.forEach(({b,art,name,qty},i)=>{const it=slots[i];renderItemIcon(art,it?.id);b.disabled=!isWood(it?.id)||s.input>=WOODBENCH_CAPACITY;b.classList.toggle('occupied',!!it);name.textContent=it?.name||'';qty.textContent=it?String(it.count):'';b.setAttribute('aria-label',it?'Deposit '+it.name:'Empty slot');});
 $('bench-input-count').textContent=s.input+'/'+WOODBENCH_CAPACITY;$('bench-output-count').textContent=s.output+'/'+WOODBENCH_CAPACITY;$('bench-return').disabled=!s.input;$('bench-collect').disabled=!s.output;
 const ms=s.finishAt===null?0:Math.max(0,s.finishAt-Date.now());$('bench-progress').value=s.finishAt===null?0:Math.max(0,Math.min(1,1-ms/(PLANK_SECONDS*1000)));$('bench-state').textContent=s.finishAt!==null?'Processing • '+Math.ceil(ms/1000)+'s remaining':s.output===WOODBENCH_CAPACITY?'Output full — collect planks':'Idle — add Wood';
 }
 function withdraw(kind){if(!active)return;const n=active.processor.withdraw(inventory,kind);status.textContent=n?'Collected '+n+(kind==='input'?' Wood':' Wooden Plank'):'No items or backpack full';render();onChange();}
 $('bench-return').addEventListener('click',()=>withdraw('input'));$('bench-collect').addEventListener('click',()=>withdraw('output'));$('bench-close').addEventListener('click',()=>panel.close());panel.addEventListener('close',()=>{active=null;onChange();});
 renderItemIcon($('bench-wood-art'),'wood');renderItemIcon($('bench-plank-art'),'plank');inventory.subscribe(render);
 return {render,open(piece){if(!piece||panel.open)return;active=piece;if(piece.processor.tick())onChange();status.textContent='Tap any log type in your backpack to load the bench.';render();panel.showModal();}};
}
