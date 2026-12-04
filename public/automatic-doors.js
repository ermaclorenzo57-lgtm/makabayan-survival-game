// Local-player proximity control for intact construction doors.
export const DOOR_OPEN_DISTANCE=1.5;
export const DOOR_CLOSE_DISTANCE=1.9;
export const DOOR_CLOSE_DELAY=.8;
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
     if(gap<=DOOR_OPEN_DISTANCE){change(door,true);changed=true;}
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
