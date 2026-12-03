
import {ITEM_NAMES,ITEM_ICONS} from './item-icons.js';
export const CART_PARTS=Object.freeze([["plank",48,"Woodworking Bench / chests"],["nails",40,"Supply chests"],["bolts",24,"Supply chests"],["spring",10,"Supply chests"],["leather_strips",20,"Tanner's Workbench / chests"],["rope",12,"Supplies crafting / chests"],["iron_ingot",16,"Ashstone Smelter / Greycrag chests"],["chain",8,"Supply chests"],["caravan_wheel",2,"Both green zones"],["caravan_axle",1,"Greycrag chests"],["caravan_harness",1,"Mossveil chests"],["guild_salvage_kit",2,"Supplies crafting"]].map(([id,count,source])=>Object.freeze({id,count,source})));
const required=Object.freeze(Object.fromEntries(CART_PARTS.map(p=>[p.id,p.count])));
export const emptyCart=()=>({deposited:{},completed:false});
export function validCartState(s){
 if(!s||typeof s!=='object'||typeof s.completed!=='boolean'||!s.deposited||typeof s.deposited!=='object'||Array.isArray(s.deposited))return false;
 if(!Object.entries(s.deposited).every(([id,n])=>Object.hasOwn(required,id)&&Number.isInteger(n)&&n>=0&&n<=required[id]))return false;
 return !s.completed||cartReady(s);
}
export function cartReady(s){return CART_PARTS.every(p=>(s.deposited[p.id]||0)===p.count);}
export function cartProgress(s){return {have:CART_PARTS.reduce((n,p)=>n+(s.deposited[p.id]||0),0),total:CART_PARTS.reduce((n,p)=>n+p.count,0),groups:CART_PARTS.filter(p=>(s.deposited[p.id]||0)===p.count).length};}
export function depositCart(s,bag,id,limit=Infinity){
 if(!validCartState(s)||s.completed||!Object.hasOwn(required,id)||!(limit>0))return 0;
 const available=bag.snapshot().reduce((n,i)=>n+(i?.id===id?i.count:0),0),n=Math.min(required[id]-(s.deposited[id]||0),available,Math.floor(limit));
 if(n<1||!bag.spend({[id]:n}))return 0;s.deposited[id]=(s.deposited[id]||0)+n;return n;
}
export function mountCartUI({state,bag,canUse,transaction,onComplete,canSalvage,salvage}){
 const el=id=>document.getElementById('caravan-'+id),panel=el('panel'),grid=el('parts'),status=el('status'),progress=el('progress'),label=el('progress-label'),final=el('finalize'),all=el('deposit-all'),salvageButton=el('salvage'),title=el('title');
 const positions=[[1,1],[1,2],[1,3],[1,4],[2,1],[2,4],[3,1],[3,4],[4,1],[4,2],[4,3],[4,4]];
 const slots=CART_PARTS.map((p,i)=>{const button=document.createElement('button');button.type='button';button.className='caravan-part';button.style.gridRow=positions[i][0];button.style.gridColumn=positions[i][1];const img=document.createElement('img');img.src=ITEM_ICONS[p.id];img.alt='';img.draggable=false;const name=document.createElement('span');name.textContent=ITEM_NAMES[p.id];const counter=document.createElement('strong'),bagCount=document.createElement('small');button.append(img,name,counter,bagCount);grid.append(button);
 button.addEventListener('click',()=>{if(!canUse())return;const result=transaction(()=>depositCart(state,bag,p.id));status.textContent=result===false?'Save unavailable. Deposit cancelled.':result?'Deposited '+result+' '+ITEM_NAMES[p.id]+'.':'No matching supplies to deposit.';refresh();});return {p,button,counter,bagCount};});
 function refresh(){const counts={};for(const i of bag.snapshot())if(i)counts[i.id]=(counts[i.id]||0)+i.count;const v=cartProgress(state);progress.max=v.total;progress.value=v.have;label.textContent=v.groups+'/'+CART_PARTS.length+' requirements complete • '+v.have+'/'+v.total+' units';title.textContent=state.completed?'Restored Wayfarer Caravan':'Ruined Wayfarer Caravan';
 for(const {p,button,counter,bagCount} of slots){const have=state.deposited[p.id]||0,carried=counts[p.id]||0;counter.textContent=have+'/'+p.count;bagCount.textContent=have===p.count?'Complete':'Bag: '+carried;button.dataset.complete=String(have===p.count);button.disabled=state.completed||have===p.count||!carried;button.title=ITEM_NAMES[p.id]+' • '+p.source;button.setAttribute('aria-label',ITEM_NAMES[p.id]+', '+have+' of '+p.count+', backpack '+carried+'. Source: '+p.source);}
 all.disabled=state.completed||!CART_PARTS.some(p=>(state.deposited[p.id]||0)<p.count&&(counts[p.id]||0)>0);salvageButton.hidden=!canSalvage();final.disabled=state.completed||!cartReady(state);final.textContent=state.completed?'Restored • Travel coming later':'Finalize restoration';}
 all.addEventListener('click',()=>{if(!canUse())return;const result=transaction(()=>CART_PARTS.reduce((n,p)=>n+depositCart(state,bag,p.id),0));status.textContent=result===false?'Save unavailable. Deposit cancelled.':result?'Deposited '+result+' supplies.':'No matching supplies.';refresh();});
 final.addEventListener('click',()=>{if(!canUse()||state.completed||!cartReady(state))return;const result=transaction(()=>{state.completed=true;return 1;});if(result===false){status.textContent='Save unavailable. Restoration cancelled.';return;}onComplete();status.textContent='Caravan restored! Transport functionality is reserved for a future update.';refresh();});
 salvageButton.addEventListener('click',()=>{if(!canUse()||!canSalvage())return;status.textContent=salvage();refresh();});
 el('close').addEventListener('click',()=>panel.close());panel.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation();});
 bag.subscribe(()=>{if(panel.open)refresh();});
 return {open(){if(panel.open)return;status.textContent='';refresh();panel.showModal();},refresh};
}
