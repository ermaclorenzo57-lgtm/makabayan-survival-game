// Runtime skin for the exact static owner deer GLB (source +X forward, +Z up).
// Coordinates are in the mesh accessor space, before the common GLB node transform.
// No mutation of resource state, original asset, UVs, textures or placement.
export const DEER_LEGS=Object.freeze([
 {name:'front_near',hip:[4.05,.18,6.6],knee:[3.94,.18,3.55],ankle:[4.23,.18,.83],foot:[4.62,.18,.10],walk:0,run:0},
 {name:'front_far',hip:[3.60,-1.57,6.55],knee:[3.04,-1.57,3.35],ankle:[3.12,-1.57,.82],foot:[3.48,-1.57,.10],walk:.5,run:.14},
 {name:'hind_near',hip:[-4.08,.64,6.8],knee:[-3.24,.64,4.2],ankle:[-3.94,.64,2.32],foot:[-3.17,.64,.10],walk:.25,run:.48},
 {name:'hind_far',hip:[-4.2,-1.13,6.6],knee:[-4.62,-1.13,4.5],ankle:[-5.55,-1.13,2.43],foot:[-5.48,-1.13,.10],walk:.75,run:.62}
]);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const wrap=x=>x-Math.floor(x);
const angle=(x,z)=>Math.atan2(x,-z);
const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const BODY=0,NECK=1,HEAD=2;
const first=i=>3+i*3;
// Soft skinning weights derived from the four distinct lower-leg clusters in the source.
// The lowest vertices belong to their own limb; blend joints over a short band and
// blend upper legs into the chest/pelvis instead of cutting the mesh into pieces.
export function deerWeights(x,y,z,part='skin'){
 const weights=new Map(),add=(i,w)=>{if(w>0)weights.set(i,(weights.get(i)||0)+w);};
 if(part==='wood'||part==='fletch'){add(BODY,1);}
 else if(part==='thorn'||part==='fang'){add(HEAD,1);}
 else if(z>7.0&&x>2.0){
  const neck=smooth(2.1,4.35,x)*smooth(7.0,9.6,z);
  const head=smooth(9.7,11.6,z)*smooth(4.2,6.1,x);
  add(HEAD,head);add(NECK,neck*(1-head));add(BODY,(1-neck)*(1-head));
 }else if(part==='skin'&&z<7.25&&Math.abs(x)>1.7){
  let best=0,score=Infinity;
  for(let i=0;i<DEER_LEGS.length;i++){
   const l=DEER_LEGS[i];const segment=z<l.ankle[2]?[l.foot,l.ankle]:z<l.knee[2]?[l.ankle,l.knee]:[l.knee,l.hip];
   const [a,b]=segment,t=clamp((z-a[2])/(b[2]-a[2]),0,1),cx=mix(a[0],b[0],t),cy=mix(a[1],b[1],t);
   const d=(x-cx)**2+(y-cy)**2*1.65;
   if(d<score){score=d;best=i;}
  }
  const l=DEER_LEGS[best],i=first(best),leg=(1-smooth(5.1,7.15,z))*smooth(1.75,2.75,Math.abs(x));
  const lower=1-smooth(l.knee[2]-.52,l.knee[2]+.52,z),hoof=1-smooth(l.ankle[2]-.36,l.ankle[2]+.36,z);
  add(BODY,1-leg);add(i,leg*(1-lower));add(i+1,leg*lower*(1-hoof));add(i+2,leg*lower*hoof);
 }else add(BODY,1);
 const sorted=[...weights].sort((a,b)=>b[1]-a[1]).slice(0,4),total=sorted.reduce((s,p)=>s+p[1],0);
 const indices=[0,0,0,0],values=[0,0,0,0];sorted.forEach(([i,w],j)=>{indices[j]=i;values[j]=w/total;});return {indices,values};
}
// Analytic sagittal two-link IK; the distal joint counter-rotates to keep the
// hoof/shank in its authored orientation on the ground, and flexes in swing.
export function solveDeerLeg(l,x,z,pitch=0){
 const hx=l.hip[0],hz=l.hip[2],kx=l.knee[0],kz=l.knee[2],ax=l.ankle[0],az=l.ankle[2];
 const a=Math.hypot(kx-hx,kz-hz),b=Math.hypot(ax-kx,az-kz);
 const r1=angle(kx-hx,kz-hz),r2=angle(ax-kx,az-kz),bend=Math.sign(delta(r2,r1))||1;
 const dx=x-hx,dz=z-hz,d=clamp(Math.hypot(dx,dz),Math.abs(a-b)+.0001,a+b-.0001),heading=angle(dx,dz);
 const t1=heading-bend*Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1));
 const tx=hx+Math.sin(heading)*d,tz=hz-Math.cos(heading)*d;
 const jx=hx+Math.sin(t1)*a,jz=hz-Math.cos(t1)*a,t2=angle(tx-jx,tz-jz);
 const upper=-delta(t1,r1),lower=-delta(delta(t2,t1),delta(r2,r1));
 return {upper,lower,hoof:-upper-lower+pitch,x:tx,z:tz};
}
// Distance-driven gait. Walk is a four-beat sequence, fast gait uses
// staggered front/rear pairs. Stance sweep follows displacement rather than
// a global clock; shorter run stance leaves room for folded swing.
export function deerFootSample(l,phase,speed,run,scale){
 const frequency=mix(1.45,4.2,run),duty=mix(.69,.36,run);
 const p=wrap(phase+mix(l.walk,l.run,run)),span=Math.min(mix(.28,.52,run),Math.max(0,speed)*duty/frequency)/Math.max(.001,scale);
 if(p<duty)return {x:l.ankle[0]+span*(.5-p/duty),lift:0,pitch:0,stance:true};
 const u=(p-duty)/(1-duty),s=u*u*(3-2*u),lift=Math.sin(Math.PI*u)*mix(.10,.29,run)/Math.max(.001,scale);
 return {x:l.ankle[0]+span*(s-.5),lift,pitch:Math.sin(Math.PI*u)*mix(.22,.72,run),stance:false};
}
const cachedGeometry=new WeakMap();
function skinnedGeometry(T,mesh){
 let geo=cachedGeometry.get(mesh.geometry);if(geo)return geo;
 geo=mesh.geometry.clone();if(!geo.getAttribute('normal'))geo.computeVertexNormals();
 const p=geo.getAttribute('position'),indices=new Uint16Array(p.count*4),weights=new Float32Array(p.count*4);
 for(let i=0;i<p.count;i++){
  const w=deerWeights(p.getX(i),p.getY(i),p.getZ(i),mesh.name);
  indices.set(w.indices,i*4);weights.set(w.values,i*4);
 }
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
 cachedGeometry.set(mesh.geometry,geo);return geo;
}
export function createDeerRig(T,source){
 // This asset has seven direct mesh children with one identical node transform.
 // Fail closed to existing fallback if a later replacement has a different layout.
 const meshes=source.children.filter(o=>o.isMesh);
 if(meshes.length!==7||meshes.length!==source.children.length||!meshes.some(o=>o.name==='skin'))throw Error('Unexpected static deer layout');
 for(const m of meshes)m.updateMatrix();
 if(meshes.some(m=>m.matrix.elements.some((v,i)=>Math.abs(v-meshes[0].matrix.elements[i])>1e-5)))throw Error('Deer mesh transforms differ');
 const root=new T.Group(),space=new T.Group();root.add(space);
 space.position.copy(meshes[0].position);space.quaternion.copy(meshes[0].quaternion);space.scale.copy(meshes[0].scale);
 const bones=[];
 function joint(name,absolute,parent=null,parentPoint=[0,0,0]){
  const bone=new T.Bone();bone.name=name;bone.position.set(...absolute.map((x,i)=>x-parentPoint[i]));(parent||space).add(bone);bones.push(bone);return bone;
 }
 const body=joint('deer_body',[0,0,0]),np=[3.55,-.8,8.35],hp=[5.75,-1.35,11.45];
 const neck=joint('deer_neck',np,body),head=joint('deer_head',hp,neck,np);
 const limbs=DEER_LEGS.map(l=>{const upper=joint(l.name+'_upper',l.hip,body),lower=joint(l.name+'_lower',l.knee,upper,l.hip),hoof=joint(l.name+'_distal',l.ankle,lower,l.knee);return {l,upper,lower,hoof};});
 const skins=meshes.map(m=>{const skin=new T.SkinnedMesh(skinnedGeometry(T,m),m.material);skin.name=m.name;skin.castShadow=true;skin.receiveShadow=true;skin.frustumCulled=false;space.add(skin);return skin;});
 root.updateMatrixWorld(true);const skeleton=new T.Skeleton(bones);skeleton.calculateInverses();
 for(const m of skins)m.bind(skeleton,m.matrixWorld);
 let phase=0,move=0,run=0,filteredSpeed=0,life=0;
 const probe=new T.Vector3(),scaleVec=new T.Vector3();
 return {root,update({dt,speed,fleeing,terrain}){
  if(!(dt>0)||!Number.isFinite(dt))return;dt=Math.min(dt,.05);life+=dt;
  const target=Number.isFinite(speed)?Math.max(0,speed):0,blend=1-Math.exp(-dt*12);
  filteredSpeed=mix(filteredSpeed,target,blend);move=mix(move,target>.05?1:0,blend);run=mix(run,fleeing&&target>.05?1:0,blend);
  phase=wrap(phase+dt*mix(1.45,4.2,run)*clamp(filteredSpeed/mix(.85,5.5,run),0,1.15));
  space.updateWorldMatrix(true,false);space.getWorldScale(scaleVec);const unit=Math.max(.001,Math.abs(scaleVec.x));
  const bob=move*(-mix(.28,.65,run)+Math.cos(phase*Math.PI*4)*mix(.07,.27,run));
  body.position.z=bob+Math.sin(life*2.1)*.025*(1-move);
  neck.rotation.y=Math.sin(life*1.65)*.035*(1-move)+Math.sin(phase*Math.PI*2)*.055*move;
  neck.rotation.z=Math.sin(life*.7)*.045*(1-move);
  head.rotation.y=-neck.rotation.y*.62+Math.sin(life*2.4)*.025*(1-move);head.rotation.z=-neck.rotation.z*.42;
  for(const {l,upper,lower,hoof} of limbs){
   const f=deerFootSample(l,phase,filteredSpeed,run,unit),x=mix(l.ankle[0],f.x,move);
   // Sample the rendered terrain under the planned foot, not just under the torso.
   // The source distal bone extends to the foot, so use its authored offset.
   probe.set(x+l.foot[0]-l.ankle[0],l.foot[1],l.foot[2]);space.localToWorld(probe);
   const slope=typeof terrain==='function'?clamp((terrain(probe.x,probe.z)-probe.y)/unit,-1.2,1.2):0;
   const z=l.ankle[2]+slope+f.lift*move-body.position.z;
   const q=solveDeerLeg(l,x,z,f.pitch*move);
   upper.rotation.y=q.upper;lower.rotation.y=q.lower;hoof.rotation.y=q.hoof;
  }
 }};
}
