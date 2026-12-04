// Pure time/lighting model. One in-game day per 12 real minutes.
export const DAY_SECONDS=720, START_HOUR=8;
const night={sky:0x283b4d,ambient:0xb4c8df,ground:0x777a76,key:0xb5c9e8,hemi:1.30,direct:.92,environment:.19,exposure:1.06,fogNear:96,fogFar:155,mist:.72};
const dawn={sky:0x72645c,ambient:0xc9c7bb,ground:0x766b56,key:0xffcb98,hemi:1.36,direct:1.63,environment:.28,exposure:1.04,fogNear:100,fogFar:160,mist:.88};
const day={sky:0x677a78,ambient:0xbdcdd6,ground:0x615a46,key:0xffe4bd,hemi:1.37,direct:2.15,environment:.34,exposure:1.00,fogNear:104,fogFar:170,mist:1};
const dusk={sky:0x685a57,ambient:0xc4bccc,ground:0x756450,key:0xffba89,hemi:1.36,direct:1.65,environment:.26,exposure:1.04,fogNear:100,fogFar:160,mist:.88};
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
 return {a,b,mix,hemi:lerp('hemi'),direct:lerp('direct'),environment:lerp('environment'),exposure:lerp('exposure'),fogNear:lerp('fogNear'),fogFar:lerp('fogFar'),mist:lerp('mist'),x:45*Math.sin(angle),y:elevation,z:-24*Math.cos(angle)};
}
