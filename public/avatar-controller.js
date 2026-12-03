import * as T from 'three';
export function createAvatarController(model,clips,props){
 const mixer=new T.AnimationMixer(model),actions=new Map(clips.map(c=>[c.name,mixer.clipAction(c)])),grip=model.getObjectByName('Grip_R');
 let active=null,name='',remaining=0,override=null,shown=null,prop=null;
 function play(next,once=false){const action=actions.get(next);if(!action)return false;if(active===action&&!once)return true;if(active&&active!==action)active.fadeOut(.12);action.reset().setEffectiveWeight(1).setEffectiveTimeScale(1);action.setLoop(once?T.LoopOnce:T.LoopRepeat,once?1:Infinity);action.clampWhenFinished=once;action.fadeIn(.12).play();active=action;name=next;return true;}
 function show(id){if(shown===id)return;if(prop&&grip)grip.remove(prop);shown=id;prop=null;if(grip&&props[id]){prop=props[id].clone(true);grip.add(prop);}}
 return {trigger(clip,item=null){if(!play(clip,true))return;remaining=actions.get(clip).getClip().duration;override=item;},
 update(dt,speed,held,exhausted){if(speed>.12){remaining=0;override=null;}if(remaining>0){remaining=Math.max(0,remaining-dt);show(override??held);}else{override=null;const next=speed>.12?(speed>2?'run':'walk'):exhausted?'exhausted_idle':held==='axe'?'hold_hatchet':held==='pickaxe'?'hold_pickaxe':['wood','berries'].includes(held)?'hold_resource':'idle';play(next);if(speed>.12&&active)active.setEffectiveTimeScale(Math.max(.5,Math.min(2,speed/(next==='run'?2.8:1.4))));show(held);}mixer.update(dt);},get name(){return name;}};
}
