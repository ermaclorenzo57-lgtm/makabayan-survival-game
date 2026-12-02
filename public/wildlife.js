// Ambient visits and reactive movement, in game units only.
export function createCrowVisits(rand=Math.random){
 let next=8+rand()*12,visit=null;
 return {update(t){if(visit&&t>=visit.end){next=t+20+rand()*40;visit=null;}if(!visit&&t>=next)visit={start:t,end:t+12+rand()*12,count:1+Math.floor(rand()*4),white:rand()<.22,angle:rand()*Math.PI*2};return visit;}};
}
export function deerStep(n,p,dt,t,allowed){
 const dx=n.x-p.x,dz=n.z-p.z,d=Math.hypot(dx,dz);
 if(d<3.2)n.alertUntil=t+2.5;
 const fleeing=d<4.5&&(n.alertUntil||0)>t;
 const tx=n.origin.x+Math.sin(t*.38+n.phase)*1.3-n.x,tz=n.origin.z+Math.cos(t*.38+n.phase)*1.1-n.z;
 if(!fleeing&&Math.hypot(tx,tz)<.06)return {moving:false,fleeing:false};
 const angle=fleeing?(d>.001?Math.atan2(dx,dz):n.phase):Math.atan2(tx,tz),step=Math.min(.05,Math.max(0,dt))*(fleeing?5.5:.85);
 for(const offset of [0,.45,-.45,.9,-.9,1.35,-1.35,Math.PI/2,-Math.PI/2]){const a=angle+offset,x=n.x+Math.sin(a)*step,z=n.z+Math.cos(a)*step;if(!allowed(x,z)||!allowed((x+n.x)/2,(z+n.z)/2)||fleeing&&Math.hypot(x-p.x,z-p.z)<d-.001)continue;n.x=x;n.z=z;return {moving:true,fleeing,angle:a};}
 return {moving:false,fleeing};
}
