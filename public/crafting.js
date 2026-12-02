import {inventory} from './inventory.js';
import {devSettings} from './dev-settings.js';
import {ITEM_NAMES,renderItemIcon,getItemLore} from './item-icons.js';
import {RECIPES,toolMax,WATER_CAPACITY,CHEST_CAPACITY} from './crafting-rules.js';
function mountCrafting(){
 const panel=document.getElementById('craft-panel'),toggle=document.getElementById('craft-toggle'),close=document.getElementById('craft-close'),list=document.getElementById('craft-recipes'),status=document.getElementById('craft-status');
 if(!panel||!toggle||!close||!list||!status)return;
 const rows=RECIPES.map(recipe=>{
  const card=document.createElement('article');card.className='recipe-card';
  const icon=document.createElement('div');icon.className='recipe-icon';renderItemIcon(icon,recipe.id);
  const heading=document.createElement('h3');heading.textContent=ITEM_NAMES[recipe.id];
  const durability=document.createElement('p');durability.className='recipe-meta';durability.textContent=recipe.id==='chest'?'Storage: '+CHEST_CAPACITY+' slots • place in Build Mode':recipe.id==='watering_can'?'Capacity: '+WATER_CAPACITY+' tiles • craft empty':'Durability: '+toolMax(recipe.id)+' / '+toolMax(recipe.id);
  const lore=document.createElement('p');lore.className='recipe-lore';lore.textContent=getItemLore(recipe.id).description;
  const ingredients=document.createElement('div');ingredients.className='recipe-ingredients';
  const requirements=Object.entries(recipe.ingredients).map(([id,count])=>{
   const entry=document.createElement('div'),art=document.createElement('span'),label=document.createElement('span');art.className='ingredient-icon';renderItemIcon(art,id);entry.append(art,label);ingredients.append(entry);return {id,count,entry,label};
  });
  const button=document.createElement('button');button.type='button';button.className='craft-action';button.textContent='Craft';
  button.addEventListener('click',()=>{const result=inventory.craft(recipe.id);status.textContent=result==='crafted'?ITEM_NAMES[recipe.id]+' crafted.':result==='full'?'Not enough backpack space.':'Not enough materials.';});
  card.append(icon,heading,durability,lore,ingredients,button);list.append(card);return {recipe,requirements,button};
 });
 function refresh(slots=inventory.snapshot()){
  for(const {recipe,requirements,button} of rows){
   for(const {id,count,entry,label} of requirements){const n=slots.reduce((sum,s)=>sum+(s?.id===id?s.count:0),0);label.textContent=ITEM_NAMES[id]+' '+n+'/'+count;entry.dataset.ready=String(devSettings.freeCraft||n>=count);}
   const state=inventory.craftStatus(recipe.id);button.disabled=state!=='crafted';button.textContent=state==='full'?'Backpack full':state==='missing_materials'?'Missing materials':devSettings.freeCraft?'Craft free':'Craft';
  }
 }
 inventory.subscribe(refresh);document.addEventListener('dev-settings-change',()=>refresh());
 function open(){if(panel.open||document.getElementById('bag-panel')?.open||document.getElementById('chest-panel')?.open)return;status.textContent='';panel.showModal();toggle.setAttribute('aria-expanded','true');document.dispatchEvent(new Event('crafting-open'));}
 function shut(){if(panel.open)panel.close();}
 toggle.addEventListener('click',open);close.addEventListener('click',shut);
 panel.addEventListener('close',()=>{toggle.setAttribute('aria-expanded','false');toggle.focus();});
 document.addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key.toLowerCase()==='c'&&!document.getElementById('bag-panel')?.open){e.preventDefault();panel.open?shut():open();}});
}
if(typeof document!=='undefined')mountCrafting();
