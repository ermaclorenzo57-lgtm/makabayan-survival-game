import * as T from 'three';
// Visual state only: inventory, world actions and saves remain authoritative.
export function createAvatarController(model,clips,props){
 const mixer=new T.AnimationMixer(model),actions=new Map(clips.map(c=>[c.name,mixer.clipAction(c)])),grip=model.getObjectByName('Grip_R');
 const fading=new Map();let active=null,name='',once=false,remaining=0,override=null,prop=null,shownSource=null,lastHeld;
 function play(next,oneShot=false){
  const action=actions.get(next);if(!action)return false;
  if(active===action&&once===oneShot&&!oneShot)return true;
  if(active&&active!==action){active.fadeOut(.12);fading.set(active,.12);}
  fading.delete(action);action.stopFading();action.reset().setEffectiveWeight(1).setEffectiveTimeScale(1);
  action.setLoop(oneShot?T.LoopOnce:T.LoopRepeat,oneShot?1:Infinity);action.clampWhenFinished=oneShot;
  action.fadeIn(.12).play();active=action;name=next;once=oneShot;return true;
 }
 function show(id){
  const source=props[id]||null;
  // Compare the loaded source, not just the requested ID, so asynchronous arrivals attach.
  if(shownSource===source)return;
  if(prop&&grip)grip.remove(prop);shownSource=source;prop=null;
  if(grip&&source){prop=source.clone(true);grip.add(prop);}
 }
 function trigger(clip,item=null){
  if(remaining>0||!play(clip,true))return false;
  remaining=actions.get(clip).getClip().duration;override=item;return true;
 }
 function cancel(){remaining=0;override=null;}
 return {trigger,cancel,get busy(){return remaining>0;},get name(){return name;},
 update(dt,speed,held,exhausted,crafting=false){
  if(!Number.isFinite(dt)||dt<=0)return;
  held=held||null;const changed=lastHeld!==undefined&&held!==lastHeld,previous=lastHeld;lastHeld=held;
  const moving=speed>.12;
  if(moving)cancel();
  if(!moving&&!crafting&&changed&&!remaining)trigger(held?(previous?'switch_item':'equip'):'unequip',held||previous);
  if(remaining>0){show(override);}
  else{
   const next=moving?(speed>2?'run':'walk'):crafting?'craft':exhausted?'exhausted_idle':held==='axe'?'hold_hatchet':held==='pickaxe'?'hold_pickaxe':['wood','berries'].includes(held)?'hold_resource':'idle';
   if(!play(next))play('idle');
   if(active)active.setEffectiveTimeScale(moving?Math.max(.5,Math.min(2,speed/(next==='run'?2.8:1.4))):1);
   show(crafting&&!moving?null:held);
  }
  mixer.update(dt);
  if(remaining>0){remaining=Math.max(0,remaining-dt);if(remaining<1e-6)remaining=0;}
  for(const [action,time] of fading){if(action===active){fading.delete(action);continue;}if(time<=dt){action.stop();fading.delete(action);}else fading.set(action,time-dt);}
 }};
}
