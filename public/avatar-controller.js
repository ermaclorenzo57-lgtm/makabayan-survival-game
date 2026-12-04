import * as T from 'three';
import {PROP_EVENTS,propAt,visualPropId,isHeldResource} from './avatar-events.js';
import {motionClip,clipRate} from './locomotion.js';
// Visual state only: inventory, world actions and saves remain authoritative.
export function createAvatarController(model,clips,props){
 const mixer=new T.AnimationMixer(model),actions=new Map(clips.map(c=>[c.name,mixer.clipAction(c)])),grip=model.getObjectByName('Grip_R');
 const fading=new Map();let active=null,name='',once=false,remaining=0,override=null,prop=null,shownSource=null,lastHeld,shot=null;
 function play(next,oneShot=false){
  const action=actions.get(next);if(!action)return false;
  if(active===action&&once===oneShot&&!oneShot)return true;
  if(active&&active!==action){active.fadeOut(.12);fading.set(active,.12);}
  fading.delete(action);action.stopFading();action.reset().setEffectiveWeight(1).setEffectiveTimeScale(1);
  action.setLoop(oneShot?T.LoopOnce:T.LoopRepeat,oneShot?1:Infinity);action.clampWhenFinished=oneShot;
  action.fadeIn(.12).play();active=action;name=next;once=oneShot;return true;
 }
 function show(id){
  const source=props[visualPropId(id)]||null;
  // Compare the loaded source, not just the requested ID, so asynchronous arrivals attach.
  if(shownSource===source)return;
  if(prop&&grip)grip.remove(prop);shownSource=source;prop=null;
  if(grip&&source){prop=source.clone(true);grip.add(prop);}
 }
 function finishContact(){if(shot?.onContact&&!shot.contacted){shot.contacted=true;shot.onContact();}}
 function trigger(clip,item=null,options={}){
  if(remaining>0||!play(clip,true))return false;
  remaining=actions.get(clip).getClip().duration;override=item;
  shot={clip,time:0,item,previous:options.previous??null,onContact:options.onContact,onCue:options.onCue,contacted:false,cued:false};
  show(propAt(clip,0,item,shot.previous));return true;
 }
 function cancel(){finishContact();remaining=0;override=null;shot=null;}
 function tickFades(dt){for(const [action,time] of fading){if(action===active){fading.delete(action);continue;}if(time<=dt){action.stop();fading.delete(action);}else fading.set(action,time-dt);}}
 return {trigger,cancel,get busy(){return remaining>0;},get equipping(){return remaining>0&&['equip','unequip','switch_item'].includes(shot?.clip);},get name(){return name;},
 update(dt,speed,held,exhausted,crafting=false,motion={}){
  if(!Number.isFinite(dt)||dt<=0)return;
  if(motion.rest&& !motion.defeated){const clip=motion.rest==='sleep'?'sleep':motion.rest==='wake'?'wake_up':'sit';if(name!==clip){cancel();if(!play(clip,clip!=='sleep'))play('idle');}show(null);lastHeld=held||null;mixer.update(dt);tickFades(dt);return;}
  if(motion.defeated){if(name!=='defeat'){cancel();if(!play('defeat',true))play('idle');}show(null);lastHeld=held||null;mixer.update(dt);tickFades(dt);return;}
  held=held||null;const changed=lastHeld!==undefined&&held!==lastHeld,previous=lastHeld;lastHeld=held;
  const moving=speed>.12,turning=Boolean(motion.turn),movement=motionClip({...motion,speed});
  if(moving||turning)cancel();
  if(!moving&&!turning&&!crafting&&changed&&!remaining)trigger(held?(previous?'switch_item':'equip'):'unequip',held,{previous});
  if(remaining>0){show(propAt(shot.clip,shot.time,shot.item,shot.previous));}
  else{
   const next=(moving||turning)?movement||'idle':crafting?'craft':movement|| (motion.preview==='unarmed_idle'||motion.preview==='defend_idle'?motion.preview:exhausted?'exhausted_idle':held==='axe'?'hold_hatchet':held==='pickaxe'?'hold_pickaxe':isHeldResource(held)?'hold_resource':'idle');
   if(!play(next))play('idle');
   if(active)active.setEffectiveTimeScale(moving?clipRate(name,speed):1);
   show(!moving&&(crafting||motion.preview)?null:held);
  }
  mixer.update(dt);
  if(remaining>0){shot.time+=dt;remaining=Math.max(0,remaining-dt);const event=PROP_EVENTS[shot.clip]?.contact;if(event!==undefined&&shot.time>=event){if(!shot.cued){shot.cued=true;shot.onCue?.();}finishContact();}show(propAt(shot.clip,shot.time,shot.item,shot.previous));if(remaining<1e-6)cancel();}
  tickFades(dt);
 }};
}
