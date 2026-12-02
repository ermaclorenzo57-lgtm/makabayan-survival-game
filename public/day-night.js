// Pure time/lighting model. One in-game day per 12 real minutes.
export const DAY_SECONDS=720, START_HOUR=8;
const night={sky:0x24364a,ambient:0xb2c6e0,ground:0x6b7480,key:0xb7cdef,hemi:1.28,direct:.88,fogNear:96,fogFar:155,mist:.72};
const dawn={sky:0x615750,ambient:0xc5b6a1,ground:0x6d5a4c,key:0xffbd82,hemi:1.40,direct:1.38,fogNear:100,fogFar:160,mist:.88};
const day={sky:0x586563,ambient:0xb2c4d1,ground:0x51463b,key:0xe5d9c1,hemi:1.65,direct:1.9,fogNear:104,fogFar:170,mist:1};
const dusk={sky:0x594b49,ambient:0xcbb6ac,ground:0x69554b,key:0xefac83,hemi:1.43,direct:1.40,fogNear:100,fogFar:160,mist:.88};
const frames=[[0,night],[4.5,night],[6,dawn],[8,day],[16,day],[18,dusk],[20,night],[24,night]];
export function worldTime(seconds){
 const total=START_HOUR+Math.max(0,Number.isFinite(seconds)?seconds:0)*24/DAY_SECONDS;
 const hour=total%24,day=Math.floor(total/24)+1,minute=Math.floor(hour*60+1e-8)%1440;
 const phase=hour<5||hour>=20?'Night':hour<7?'Dawn':hour<17?'Day':'Dusk';
 return {hour,day,phase,clock:String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0')};
}
export function lightingAt(hour){
 hour=((hour%24)+24)%24;
 let i=0;while(i<frames.length-2&&hour>=frames[i+1][0])i++;
 const [start,a]=frames[i],[end,b]=frames[i+1],t=(hour-start)/(end-start),mix=t*t*(3-2*t);
 const lerp=k=>a[k]+(b[k]-a[k])*mix;
 // Single shadow-casting key light; rotate smoothly instead of adding more shadow passes.
 const angle=(hour-12)*Math.PI/12;
 const elevation=29+27*Math.max(0,Math.cos(angle));
 return {a,b,mix,hemi:lerp('hemi'),direct:lerp('direct'),fogNear:lerp('fogNear'),fogFar:lerp('fogFar'),mist:lerp('mist'),x:45*Math.sin(angle),y:elevation,z:-24*Math.cos(angle)};
}
