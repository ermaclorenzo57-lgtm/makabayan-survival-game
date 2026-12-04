// Node 22+: node --experimental-default-type=module tests/regression.mjs
import {createInventory} from '../public/inventory.js';
import {ITEM_NAMES,ITEM_ICONS,ITEM_LORE} from '../public/item-icons.js';
import {createQuickSlots} from '../public/quick-slots.js';
import {createCraftQueue} from '../public/craft-queue.js';
import {createFarm,tileAt,CROP_GROW_MS} from '../public/farming.js';
import {createWoodbench} from '../public/woodbench.js';
import {createBuilding} from '../public/building.js';
import {createNeeds} from '../public/survival.js';
import {zoneLayout,freshZone,selectZone,zoneConfigFor,GREEN_RESET_MS,validateZones} from '../public/green-zones.js';
import {validateSave,writeSave,loadSave,refreshedAreaSave,SAVE_KEY,SAVE_VERSION} from '../public/save-game.js';
import {GAME_DIALOGS,gameModalOpen,shortcutBlocked} from '../public/input-guards.js';
import {RECIPES,CRAFT_SECONDS} from '../public/crafting-rules.js';
export function runRegression(){
 let count=0;
 const check=(condition,label)=>{if(!condition)throw Error(label);count++;};
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const item=(id,count=1,extra={})=>({id,name:ITEM_NAMES[id],count,...extra});
 const b=createInventory(2);check(b.addItem(item('wood',39)),'stack insertion');
 const before=b.snapshot();check(!b.addItem(item('wood',2))&&equal(before,b.snapshot()),'failed insertion atomic');
 check(b.addItem(item('wood',1))&&b.snapshot().every(s=>s.count===20),'stack cap');
 const t=createInventory(1);check(b.transferTo(0,t,7)&&t.snapshot()[0].count===7&&b.snapshot()[0].count===13,'partial transfer');
 const other=createInventory(2);other.setSlot(0,item('axe',1,{durability:7}));check(other.transferInto(0,b,0)===false,'occupied incompatible transfer');
 const d=createInventory(2);check(other.transferInto(0,d,1)&&d.snapshot()[1].durability===7,'durability conserved');
 const p=createQuickSlots();p.assign(0,1,d.snapshot());const moved=[d.snapshot()[1],null];p.remap([1,0],moved);check(p.get(0,moved)?.index===0,'quick slot remap');
 const craftBag=createInventory(16),recipe=RECIPES.find(r=>r.id==='hoe');for(const [id,n] of Object.entries(recipe.ingredients))craftBag.addItem(item(id,n));
 let now=1000;const cq=createCraftQueue(craftBag,()=>now);check(cq.start('hoe')==='started'&&cq.start('hoe')==='busy','one paid craft');now+=CRAFT_SECONDS.hoe*1000;check(cq.tick()==='hoe'&&cq.tick()===null&&craftBag.snapshot().filter(x=>x?.id==='hoe').length===1,'craft once');
 const farm=createFarm(()=>now),bag=createInventory(5),tile=tileAt(0,0);bag.setSlot(0,item('hoe',1,{durability:2}));bag.setSlot(1,item('seeds'));bag.setSlot(2,item('watering_can',1,{water:1}));
 check(farm.apply(tile,0,bag,()=>true,false)?.kind==='till'&&bag.snapshot()[0].durability===1,'till wear once');
 check(farm.apply(tile,1,bag,()=>true,false)?.kind==='plant','plant');
 check(farm.apply(tile,2,bag,()=>true,false)?.kind==='water'&&bag.snapshot()[2].water===0,'water once');
 now+=CROP_GROW_MS;check(farm.apply(tile,0,bag,()=>true,false)?.kind==='harvest'&&bag.snapshot().some(x=>x?.id==='duskroot'&&x.count===2),'crop harvest');
 const bench=createWoodbench(()=>now),logs=createInventory(3);logs.addItem(item('oak_log',2));logs.addItem(item('ash_log',1));check(bench.deposit(logs,0)===2&&bench.deposit(logs,1)===1,'mixed log deposit');
 now+=10000;check(bench.tick()&&bench.snapshot().output===1&&equal(bench.snapshot().inputTypes,['oak_log','ash_log']),'bench FIFO');
 check(bench.withdraw(logs,'input')===2&&logs.snapshot().some(x=>x?.id==='ash_log'),'return exact species');
 const building=createBuilding(),buildBag=createInventory(16);check(building.place('floor',tile,0,()=>true,null,buildBag,true).piece.level===1,'floor place');
 const chest=building.place('chest',tile,0,()=>true,null,buildBag,true).piece;chest.storage.addItem(item('wood',2));check(Boolean(building.destroyError(chest.key))&&Boolean(building.destroyError(tile.key)),'nonempty chest and support protection');
 const tile2=tileAt(1,0);building.place('floor',tile2,0,()=>true,null,buildBag,true);check(building.moveFurniture(chest.key,tile2,1,null).piece.storage.snapshot()[0].count===2,'move preserves contents');
 const needs=createNeeds({hunger:50,thirst:50,elapsed:0,health:100}),food=createInventory(1);food.addItem(item('berries'));check(needs.use(food,0)==='Used'&&food.snapshot()[0]===null&&needs.snapshot().hunger===58,'fictional food transaction');
 for(const id of ['forest','mountains']){const z=freshZone(id,123),layout=zoneLayout(id,123),cfg=zoneConfigFor(id,3);check(layout.trees.length*3+layout.logs.length===cfg.woodCap,'wood cap '+id);check(equal(layout,zoneLayout(id,123)),'deterministic '+id);check(validateZones({[id]:z},v=>v===null||Object.hasOwn(ITEM_NAMES,v.id)),'valid zone '+id);check(selectZone(id,{...z,leftAt:0},GREEN_RESET_MS,124).seed===124,'zone refresh '+id);}
 const memory=new Map(),storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)};
 const state={version:SAVE_VERSION,seed:9327,inventory:Array(16).fill(null),equipment:{held:-1,pockets:[null,null,null]},player:{x:0,z:0,rotation:0},seconds:0,resources:[],floors:[],edges:[],farm:[]};
 check(validateSave(state)&&writeSave(storage,state)&&loadSave(storage).status==='loaded','legacy save roundtrip');
 check(refreshedAreaSave(state,'forest',12).zones.forest.seed===12&&refreshedAreaSave(state,'home',12).homeRefreshPending,'individual area refresh');
 storage.setItem(SAVE_KEY,'bad json');check(loadSave(storage).status==='invalid','invalid save recognized');
 const active=new Set(),doc={getElementById:id=>({open:active.has(id)})};for(const id of GAME_DIALOGS){active.add(id);check(gameModalOpen(doc)&&!gameModalOpen(doc,id)&&shortcutBlocked({},doc),'modal guard '+id);active.delete(id);}
 check(!shortcutBlocked({},doc)&&shortcutBlocked({target:{tagName:'SELECT'}},doc)&&shortcutBlocked({ctrlKey:true},doc),'editable shortcut guard');
 check(Object.keys(ITEM_NAMES).every(id=>Object.hasOwn(ITEM_ICONS,id)&&Object.hasOwn(ITEM_LORE,id)),'item registry completeness');
 return count;
}
console.log('Makabayan regression: '+runRegression()+' assertions passed');
