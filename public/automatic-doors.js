// Contact-based opening; proximity is used only for delayed closing.
// Share the same capsule radius as the existing world edge collision.
export const DOOR_CLOSE_DISTANCE=1.9;
export const DOOR_CLOSE_DELAY=.8;
// Select one actual closed-door collision, never a proximity-only or parallel pass.
// An adjacent wall, furniture, terrain, or another door must still block the step.
export function selectPushedDoor({from,to,edges,radius,distance,moving,canPassWithout}){
 if(![from.x,from.z,to.x,to.z,radius].every(Number.isFinite)||radius<=0||Math.hypot(to.x-from.x,to.z-from.z)<1e-8)return null;
 const candidates=[];
 for(const e of edges){
  if(e.type!=='door'||e.ruined||e.open||moving(e.key))continue;
  const before=e.axis==='x'?from.z-e.z:from.x-e.x,after=e.axis==='x'?to.z-e.z:to.x-e.x;
  const along=e.axis==='x'?to.x-e.x:to.z-e.z;
  if(along<=0||along>=1||Math.abs(after)>=Math.abs(before)-1e-8||distance(to.x,to.z,e)>=radius)continue;
  // A movement toward the face, not the adjacent edge endpoint.
  if(distance(from.x,from.z,e)+1e-8<distance(to.x,to.z,e))continue;
  const fraction=Math.max(0,(Math.abs(before)-radius)/Math.abs(before-after));
  candidates.push({e,fraction,center:Math.abs(along-.5)});
 }
 candidates.sort((a,b)=>a.fraction-b.fraction||a.center-b.center||String(a.e.key).localeCompare(String(b.e.key)));
 return candidates.find(({e})=>canPassWithout(e.key))?.e||null;
}
export function createAutomaticDoors(){
 const outside=new Map();
 return {
  forget(key){outside.delete(key);},
  update({dt,position,edges,distance,moving,change}){
   if(!Number.isFinite(dt)||dt<0)return false;
   let changed=false;const live=new Set();
   for(const door of edges){
    if(door.type!=='door'||door.ruined)continue;
    live.add(door.key);
    if(moving(door.key)){outside.delete(door.key);continue;}
    const gap=distance(position.x,position.z,door);
    if(!Number.isFinite(gap)){outside.delete(door.key);continue;}
    if(!door.open){
     outside.delete(door.key);
    }else if(gap>DOOR_CLOSE_DISTANCE){
     const elapsed=(outside.get(door.key)||0)+dt;
     if(elapsed+1e-9>=DOOR_CLOSE_DELAY){outside.delete(door.key);change(door,false);changed=true;}
     else outside.set(door.key,elapsed);
    }else outside.delete(door.key);
   }
   for(const key of outside.keys())if(!live.has(key))outside.delete(key);
   return changed;
  }
 };
}
