import {inventory} from './inventory.js';
import {materialCount} from './wood-types.js';
import {ITEM_NAMES} from './item-icons.js';
import {STATION_RECIPES} from './stations.js';
export function mountStationUI(onChange){
 const $=id=>document.getElementById(id),panel=$('station-panel'),list=$('station-recipes'),status=$('station-status');let active=null;
 function render(){if(!active)return;const s=active.processor.snapshot();$('station-state').textContent=s.job?'Processing '+ITEM_NAMES[s.job.id]+' • '+Math.ceil(Math.max(0,s.job.finishAt-Date.now())/1000)+'s':s.output?'Ready: '+ITEM_NAMES[s.output]:'Idle';$('station-collect').disabled=!s.output;for(const button of list.children){const recipe=STATION_RECIPES[active.type][button.dataset.recipe];button.disabled=!!(s.job||s.output)||!Object.entries(recipe.cost).every(([id,n])=>materialCount(inventory.snapshot(),id)>=n);}}
 $('station-close').addEventListener('click',()=>panel.close());panel.addEventListener('close',()=>{active=null;onChange();});
 $('station-collect').addEventListener('click',()=>{if(active){const collected=active.processor.collect(inventory);status.textContent=collected?'Collected':'Backpack full or no output';if(collected)document.dispatchEvent(new CustomEvent('game-audio',{detail:'craft'}));render();onChange();}});
 inventory.subscribe(render);
 return {render,open(piece){if(panel.open)return;active=piece;$('station-title').textContent=ITEM_NAMES[piece.type];list.replaceChildren();status.textContent='Choose a recipe. Ingredients are paid from your backpack.';for(const [id,recipe] of Object.entries(STATION_RECIPES[piece.type])){const button=document.createElement('button');button.type='button';button.dataset.recipe=id;button.textContent=ITEM_NAMES[id]+' • '+Object.entries(recipe.cost).map(([k,n])=>n+' '+ITEM_NAMES[k]).join(' + ')+' • '+recipe.seconds+'s';button.addEventListener('click',()=>{status.textContent=piece.processor.start(id,inventory);render();onChange();});list.append(button);}piece.processor.tick();render();panel.showModal();}};
}
