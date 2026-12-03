// Fictional character movement in world units. No root-motion displacement.
export const MOVE_SPEED=Object.freeze({run:4.3,walk:1.4,crouch:.9});
export const CLIP_SPEED=Object.freeze({run:2.8,walk:1.4,walk_backward:1.25,strafe_left:1.25,strafe_right:1.25,crouch_walk:.9});
export function directionClip(dx,dz,yaw){
 const forward=dx*Math.sin(yaw)+dz*Math.cos(yaw),right=dx*Math.cos(yaw)-dz*Math.sin(yaw);
 if(Math.abs(right)>Math.abs(forward))return right>0?'strafe_right':'strafe_left';
 return forward<0?'walk_backward':'walk';
}
export function travelSpeed(mode,locked,multiplier=1){
 return MOVE_SPEED[mode==='crouch'?'crouch':locked||mode==='walk'?'walk':'run']*multiplier;
}
export function motionClip({speed,dx=0,dz=0,yaw=0,mode='run',locked=false,turn=0}){
 if(speed>.12){
  if(mode==='crouch')return 'crouch_walk';
  if(locked)return directionClip(dx,dz,yaw);
  return mode==='walk'?'walk':speed>2?'run':'walk';
 }
 if(turn&&mode!=='crouch')return turn>0?'turn_right':'turn_left';
 if(mode==='crouch')return 'crouch_idle';
 return null;
}
export function clipRate(clip,speed){return Object.hasOwn(CLIP_SPEED,clip)?Math.max(.25,Math.min(2.2,speed/CLIP_SPEED[clip])):1;}
