// Pure math checks for the asset-specific runtime rig.
import {DEER_LEGS,deerWeights,solveDeerLeg,deerFootSample} from '../public/deer-animation.js';
let checks=0;const check=(condition,label)=>{if(!condition)throw Error(label);checks++;};
for(const [i,l] of DEER_LEGS.entries()){
 const neutral=solveDeerLeg(l,l.ankle[0],l.ankle[2]);check(Math.abs(neutral.upper)<.01&&Math.abs(neutral.lower)<.01,l.name+' neutral');
 const weights=deerWeights(...l.foot);check(weights.indices[0]===5+i*3&&weights.values[0]>.95,l.name+' hoof identity');
 for(const [speed,run] of [[0,0],[.85,0],[5.5,1],[2.4,.5]])for(let j=0;j<100;j++){
  const f=deerFootSample(l,j/100,speed,run,.09),q=solveDeerLeg(l,f.x,l.ankle[2]+f.lift,f.pitch);
  check(Object.values(q).every(Number.isFinite)&&Number.isFinite(f.x)&&f.lift>=0,l.name+' finite IK');
  const a=Math.hypot(l.knee[0]-l.hip[0],l.knee[2]-l.hip[2]),b=Math.hypot(l.ankle[0]-l.knee[0],l.ankle[2]-l.knee[2]);check(Math.hypot(q.x-l.hip[0],q.z-l.hip[2])<=a+b+1e-5,'reachable clamp');
  check(Math.abs(q.upper+q.lower+q.hoof-f.pitch)<1e-6,'distal orientation');
 }
}
for(let x=-6;x<=9;x+=.5)for(let y=-4.5;y<=2;y+=.5)for(let z=0;z<=17;z+=.5){
 const w=deerWeights(x,y,z);check(w.indices.every(i=>i>=0&&i<15)&&w.values.every(v=>v>=0&&Number.isFinite(v))&&Math.abs(w.values.reduce((s,v)=>s+v,0)-1)<1e-6,'normalized weights');
}
console.log('Deer rig: '+checks+' math assertions passed');
