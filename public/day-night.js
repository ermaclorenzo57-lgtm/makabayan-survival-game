// Pure time/lighting model. One in-game day per 12 real minutes.
export const DAY_SECONDS=720, START_HOUR=8;
const night={sky:0x142331,ambient:0x809bc2,ground:0x333c4b,key:0x9cb9ed,hemi:.67,direct:.28,fog:.034,mist:.48};
const dawn={sky:0x615750,ambient:0xc5b6a1,ground:0x59463b,key:0xffbd82,hemi:1.12,direct:1.15,fog:.026,mist:.85};
const day={sky:0x586563,ambient:0xb2c4d1,ground:0x51463b,key:0xe5d9c1,hemi:1.65,direct:1.9,fog:.016,mist:1};
const dusk={sky:0x594b49,ambient:0xbb9d91,ground:0x514039,key:0xef9d6b,hemi:1.05,direct:1.12,fog:.027,mist:.78};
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
 return {a,b,mix,hemi:lerp('hemi'),direct:lerp('direct'),fog:lerp('fog'),mist:lerp('mist'),x:45*Math.sin(angle),y:elevation,z:-24*Math.cos(angle)};
}
