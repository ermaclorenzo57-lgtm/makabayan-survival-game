import {inventory} from './inventory.js';
import {materialCount} from './wood-types.js';
import {devSettings} from './dev-settings.js';
import {ITEM_NAMES,renderItemIcon,getItemLore} from './item-icons.js';
import {RECIPES,toolMax,WATER_CAPACITY,CHEST_CAPACITY,CHEST2_CAPACITY,CRAFT_SECONDS,isWeapon,ATTACK_POWER,COMPONENT_BY_ID} from './crafting-rules.js';
import {craftQueue} from './craft-queue.js';
function mountCrafting(){
 const panel=document.getElementById('craft-panel'),toggle=document.getElementById('craft-toggle'),close=document.getElementById('craft-close'),list=document.getElementById('craft-recipes'),status=document.getElementById('craft-status');
 if(!panel||!toggle||!close||!list||!status)return;
 const details=document.getElementById('craft-detail'),filters=document.getElementById('craft-filters');
 let selected=RECIPES[0].id,filter='all';
 const category=id=>isWeapon(id)?'weapons':['axe','pickaxe','hoe','watering_can'].includes(id)?'tools':['chest','chest2','woodbench','campfire','tanning_table','stone_table','bedroll','smelter'].includes(id)?'furniture':'supplies';
 const filterButtons=Object.entries({all:'All',tools:'Tools',weapons:'Weapons',supplies:'Supplies',furniture:'Furniture'}).map(([key,label])=>{const el=document.createElement('button');el.type='button';el.textContent=label;el.addEventListener('click',()=>{filter=key;if(filter!=='all'&&category(selected)!==filter)selected=RECIPES.find(r=>category(r.id)===filter).id;refresh();});filters.append(el);return {key,el};});
 const rows=RECIPES.map(recipe=>{
  const card=document.createElement('article');card.className='recipe-card';
  const icon=document.createElement('div');icon.className='recipe-icon';renderItemIcon(icon,recipe.id);
  const heading=document.createElement('h3');heading.textContent=ITEM_NAMES[recipe.id];
  const durability=document.createElement('p');durability.className='recipe-meta';durability.textContent=Object.hasOwn(COMPONENT_BY_ID,recipe.id)?'Artisan component • used in advanced recipes':isWeapon(recipe.id)?'Game power: '+ATTACK_POWER[recipe.id]+' • Durability: '+toolMax(recipe.id):recipe.id==='rope'?'Refined material • woven from fiber':recipe.id==='smelter'?'Refines ore into ingots':recipe.id==='bedroll'?'Rest furniture • place on floor or dry ground':recipe.id==='stone_table'?'Refines Rock into Cut Stone':recipe.id==='water_pouch'?'Empty container • fill at woodland spring':recipe.id==='campfire'?'Cook venison or make charcoal':recipe.id==='tanning_table'?'Refine hide into leather strips':recipe.id==='woodbench'?'Processes Wood into Planks • place on floor':recipe.id==='chest2'?'Storage: '+CHEST2_CAPACITY+' slots • reinforced storage':recipe.id==='chest'?'Storage: '+CHEST_CAPACITY+' slots • place in Build Mode':recipe.id==='watering_can'?'Capacity: '+WATER_CAPACITY+' tiles • craft empty':'Durability: '+toolMax(recipe.id)+' / '+toolMax(recipe.id);
  const lore=document.createElement('p');lore.className='recipe-lore';lore.textContent=getItemLore(recipe.id).description;
  const ingredients=document.createElement('div');ingredients.className='recipe-ingredients';
  const requirements=Object.entries(recipe.ingredients).map(([id,count])=>{
   const entry=document.createElement('div'),art=document.createElement('span'),label=document.createElement('span');art.className='ingredient-icon';renderItemIcon(art,id);entry.append(art,label);ingredients.append(entry);return {id,count,entry,label};
  });
  const button=document.createElement('button');button.type='button';button.className='craft-action';button.textContent='Craft';
  button.addEventListener('click',()=>{const result=craftQueue.start(recipe.id);if(result==='crafted')document.dispatchEvent(new CustomEvent('game-audio',{detail:'craft'}));status.textContent=result==='crafted'?ITEM_NAMES[recipe.id]+' crafted.':result==='started'?'Crafting '+ITEM_NAMES[recipe.id]+'…':result==='full'?'Not enough backpack space.':result==='busy'?'Finish current craft first.':result==='locked'?'Recipe locked until materials exist.':'Not enough materials.';refresh();});
  const timing=document.createElement('p');timing.className='recipe-meta';timing.textContent=recipe.developerOnly?'Materials not available yet • Test only':CRAFT_SECONDS[recipe.id]+'s craft time';card.append(icon,heading,durability,lore,ingredients,timing,button);details.append(card);
  const tile=document.createElement('button');tile.type='button';tile.className='recipe-tile';tile.title=ITEM_NAMES[recipe.id];
  const art=document.createElement('span');art.className='recipe-tile-icon';renderItemIcon(art,recipe.id);
  const name=document.createElement('span');name.className='recipe-tile-name';name.textContent=ITEM_NAMES[recipe.id];const state=document.createElement('span');state.className='recipe-tile-state';tile.append(art,name,state);list.append(tile);
  tile.addEventListener('click',()=>{selected=recipe.id;status.textContent='';refresh();});return {recipe,requirements,button,card,tile,state};
 });
 function refresh(slots=inventory.snapshot()){
  for(const {key,el} of filterButtons)el.setAttribute('aria-pressed',String(filter===key));
  for(const {recipe,requirements,button,card,tile,state:tileState} of rows){
   card.hidden=recipe.id!==selected;tile.hidden=filter!=='all'&&category(recipe.id)!==filter;tile.setAttribute('aria-pressed',String(recipe.id===selected));
   for(const {id,count,entry,label} of requirements){const n=materialCount(slots,id);label.textContent=ITEM_NAMES[id]+' '+n+'/'+count;entry.dataset.ready=String(devSettings.freeCraft||n>=count);}
   const state=craftQueue.status(recipe.id);tile.dataset.state=state;tileState.textContent=recipe.developerOnly&&!devSettings.freeCraft?'Locked':state==='crafted'?'Ready':state==='busy'?'Busy':state==='full'?'Full':'Materials';tile.setAttribute('aria-label',ITEM_NAMES[recipe.id]+' — '+tileState.textContent);button.disabled=state!=='crafted';button.textContent=state==='busy'?'Crafting in progress':state==='full'?'Backpack full':state==='locked'?'Locked — materials unavailable':state==='missing_materials'?'Missing materials':devSettings.freeCraft?'Craft free • instant':'Craft • '+CRAFT_SECONDS[recipe.id]+'s';
  }
 }
 const progress=document.getElementById('craft-job'),bar=document.getElementById('craft-job-progress'),label=document.getElementById('craft-job-label'),hud=document.getElementById('craft-hud');
 function updateProgress(){const job=craftQueue.snapshot();progress.hidden=!job;hud.hidden=!job;if(!job)return;const remaining=Math.max(0,job.finishAt-Date.now()),duration=job.finishAt-job.startedAt;bar.value=Math.max(0,Math.min(1,1-remaining/duration));label.textContent=ITEM_NAMES[job.id]+' • '+(remaining?Math.ceil(remaining/1000)+'s remaining':'Finished — free backpack space');hud.textContent='Crafting: '+label.textContent;}
 inventory.subscribe(refresh);document.addEventListener('dev-settings-change',()=>refresh());craftQueue.subscribe(()=>{refresh();updateProgress();});
 document.addEventListener('craft-tick',e=>{if(e.detail&&e.detail!=='full'){status.textContent=ITEM_NAMES[e.detail]+' crafted.';refresh();}updateProgress();});
 function open(){if(panel.open||document.getElementById('bag-panel')?.open||(document.getElementById('chest-panel')?.open||(document.getElementById('bench-panel')?.open||document.getElementById('station-panel')?.open)))return;status.textContent='';panel.showModal();toggle.setAttribute('aria-expanded','true');document.dispatchEvent(new Event('crafting-open'));}
 function shut(){if(panel.open)panel.close();}
 toggle.addEventListener('click',open);close.addEventListener('click',shut);
 panel.addEventListener('close',()=>{toggle.setAttribute('aria-expanded','false');toggle.focus();});
 document.addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key.toLowerCase()==='c'&&!document.getElementById('bag-panel')?.open){e.preventDefault();panel.open?shut():open();}});
}
if(typeof document!=='undefined')mountCrafting();
