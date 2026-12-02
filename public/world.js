import * as T from 'three';
import {buildTreeVisuals} from './tree-models.js';
const SIZE=36, HALF=SIZE/2, STEP=.5, WATER=-0.75, SEED=9327;
const BUILD_TILE=1, SPAWN_CLEAR=2.5, SPAWN_X=0, SPAWN_Z=0;
const PLAYER_SCALE=.64, PLAYER_RADIUS=.19, PLAYER_SPEED=4.3, TREE_LIMIT=18; // 36 x 36 one-unit tiles; construction is not implemented yet.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,v)=>{let t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const rand=random(SEED);
function hash(x,z){let h=Math.imul(x,374761393)+Math.imul(z,668265263)+SEED;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295}
function noise(x,z){const ix=Math.floor(x),iz=Math.floor(z),fx=smooth(0,1,x-ix),fz=smooth(0,1,z-iz);return mix(mix(hash(ix,iz),hash(ix+1,iz),fx),mix(hash(ix,iz+1),hash(ix+1,iz+1),fx),fz)}
function fbm(x,z){return noise(x,z)*.58+noise(x*2.07+12,z*2.07-4)*.28+noise(x*4.1-8,z*4.1+7)*.14}
function lake(x,z){return Math.hypot((x-13)/3.1,(z+13)/2.6)+.12*(noise(x*.38,z*.38)-.5)}
function road(x,z){return Math.min(Math.abs(z-(13+Math.sin(x*.18))),Math.abs(x-(-13+Math.sin(z*.18)))+Math.max(0,z-13))}
function clearing(x,z){return Math.hypot(x-SPAWN_X,z-SPAWN_Z)}
function height(x,z){
 if(clearing(x,z)<=SPAWN_CLEAR)return .12;
 let h=(fbm(x*.13,z*.13)-.43)*1.8+(noise(x*.06+1,z*.06)-.5)*.7;
 h=mix(.12,h*.45,smooth(SPAWN_CLEAR,SPAWN_CLEAR+2,clearing(x,z)));
 h=mix(h,-.02,(1-smooth(.5,1.8,road(x,z)))*.48);
 h=Math.max(-.35,h); // Keep dry land above the pond waterline.
 h=mix(-1.7,h,smooth(.65,1.22,lake(x,z)));
 return h;
}
const scene=new T.Scene();scene.background=new T.Color(0x586563);scene.fog=new T.FogExp2(0x586563,.016);
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;document.body.prepend(renderer.domElement);
scene.add(new T.HemisphereLight(0xb2c4d1,0x51463b,1.65));
const sun=new T.DirectionalLight(0xe5d9c1,1.9);sun.position.set(-34,55,-22);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-25;sun.shadow.camera.right=25;sun.shadow.camera.top=25;sun.shadow.camera.bottom=-25;sun.shadow.camera.near=1;sun.shadow.camera.far=120;sun.shadow.normalBias=.035;sun.shadow.bias=-.00015;scene.add(sun,sun.target);
// Damp soil, moss, dead grass and weathered paths blended in world space.
function colorAt(x,z,y){
 const n=fbm(x*.15+4,z*.15),fine=fbm(x*.58-4,z*.58+7);
 const grass=new T.Color(0x3b4832).lerp(new T.Color(0x697052),n);
 const dirt=new T.Color(0x4d4238).lerp(new T.Color(0x82705a),fine);
 const mud=new T.Color(0x3d3932),dead=new T.Color(0x73664b);
 const bare=smooth(.46,.72,fbm(x*.26+18,z*.26-12)+fine*.15);
 grass.lerp(dead,bare*.62).lerp(dirt,bare*.49);
 grass.lerp(dirt,(1-smooth(.38,1.22+noise(x*.48,z*.48)*.55,road(x,z)))*.94);
 grass.lerp(dirt,(1-smooth(.9,SPAWN_CLEAR+1,clearing(x,z)))*(.24+n*.24));
 grass.lerp(mud,(1-smooth(.92,1.34,lake(x,z)))*.95);
 return grass.multiplyScalar(.90+fine*.17);
}
// Seamless micro-detail with periodic noise; shared bump and diffuse grain.
function grainTexture(){
 const c=document.createElement('canvas');c.width=c.height=256;
 const ctx=c.getContext('2d'),img=ctx.createImageData(256,256);
 const wrap=(v,n)=>((v%n)+n)%n;
 function periodic(u,v,n){
  const a=u*n,b=v*n,i=Math.floor(a),j=Math.floor(b),fx=smooth(0,1,a-i),fz=smooth(0,1,b-j);
  const h=(x,z)=>hash(wrap(x,n)+451,wrap(z,n)+711);
  return mix(mix(h(i,j),h(i+1,j),fx),mix(h(i,j+1),h(i+1,j+1),fx),fz);
 }
 for(let z=0;z<256;z++)for(let x=0;x<256;x++){
  const u=x/256,v=z/256,g=periodic(u,v,12)*.38+periodic(u,v,48)*.38+hash(x+900,z+700)*.24;
  const a=Math.round(170+85*g),i=(z*256+x)*4;
  img.data[i]=img.data[i+1]=img.data[i+2]=a;img.data[i+3]=255;
 }
 ctx.putImageData(img,0,0);
 const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(SIZE/3,SIZE/3);tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return tex;
}
const groundGrain=grainTexture();
const groundGeo=new T.PlaneGeometry(SIZE,SIZE,SIZE/STEP,SIZE/STEP);groundGeo.rotateX(-Math.PI/2);
const pos=groundGeo.attributes.position,cols=[];
for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i),y=height(x,z);pos.setY(i,y);const c=colorAt(x,z,y);cols.push(c.r,c.g,c.b)}
groundGeo.setAttribute('color',new T.Float32BufferAttribute(cols,3));groundGeo.computeVertexNormals();
const ground=new T.Mesh(groundGeo,new T.MeshStandardMaterial({vertexColors:true,map:groundGrain,bumpMap:groundGrain,bumpScale:.045,roughness:.94}));ground.receiveShadow=true;scene.add(ground);
 // Decorative terrain beyond the base boundary; not part of the playable map.
 const apronGeo=new T.PlaneGeometry(100,100,100,100);apronGeo.rotateX(-Math.PI/2);
 const ap=apronGeo.attributes.position,ac=[];
 for(let i=0;i<ap.count;i++){const x=ap.getX(i),z=ap.getZ(i),ex=clamp(x,-HALF,HALF),ez=clamp(z,-HALF,HALF),d=Math.max(Math.abs(x),Math.abs(z))-HALF;
 const y=height(ex,ez)+smooth(0,8,d)*(noise(x*.09,z*.09)-.5)*2-.035;ap.setY(i,y);
 const c=colorAt(ex,ez,y).lerp(new T.Color(0x424c37),smooth(0,7,d));ac.push(c.r,c.g,c.b);}
 const ai=apronGeo.index.array,keep=[];for(let i=0;i<ai.length;i+=3){const a=ai[i],b=ai[i+1],c=ai[i+2];const x=(ap.getX(a)+ap.getX(b)+ap.getX(c))/3,z=(ap.getZ(a)+ap.getZ(b)+ap.getZ(c))/3;if(Math.abs(x)>=HALF||Math.abs(z)>=HALF)keep.push(a,b,c)}apronGeo.setIndex(keep);
 apronGeo.setAttribute('color',new T.Float32BufferAttribute(ac,3));apronGeo.computeVertexNormals();
 const apron=new T.Mesh(apronGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));apron.receiveShadow=true;scene.add(apron);

const waterGeo=new T.PlaneGeometry(8,7,1,1);waterGeo.rotateX(-Math.PI/2);const water=new T.Mesh(waterGeo,new T.MeshStandardMaterial({color:0x354e4b,roughness:.32,metalness:.08,transparent:true,opacity:.89}));water.position.set(13,WATER,-13);water.receiveShadow=true;scene.add(water);
const dummy=new T.Object3D(),colliders=[];
function batch(geo,mat,transforms,shadow=true){
 const mesh=new T.InstancedMesh(geo,mat,transforms.length);
 transforms.forEach((p,i)=>{dummy.position.set(p.x,p.y,p.z);dummy.rotation.set(p.rx||0,p.ry||0,p.rz||0);dummy.scale.set(p.sx||1,p.sy||1,p.sz||1);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);if(p.color)mesh.setColorAt(i,new T.Color(p.color))});
 mesh.castShadow=shadow;mesh.receiveShadow=true;mesh.computeBoundingSphere();scene.add(mesh);return mesh;
}
const bark=new T.MeshStandardMaterial({color:0x51473d,roughness:1}),leaves=new T.MeshStandardMaterial({color:0xffffff,roughness:.95,flatShading:false}),stone=new T.MeshStandardMaterial({color:0xffffff,roughness:.94,flatShading:true});
const trunks=[],rocks=[],shrubs=[],grass=[];
const colors=[0x314b2b,0x4d6535,0x435e30,0x58713a,0x3d593a,0x647d45];
const pick=a=>a[Math.floor(rand()*a.length)];
// Stratified, jittered placement guarantees interior coverage without a visible grid.
const candidates=[];const placeRand=random(SEED+41);
for(let iz=0;iz<6;iz++)for(let ix=0;ix<6;ix++)for(let n=0;n<7;n++){
 const x=-HALF+ix*6+.7+placeRand()*4.6,z=-HALF+iz*6+.7+placeRand()*4.6;
 candidates.push({x,z,n,order:placeRand()});
}
candidates.sort((a,b)=>a.n-b.n||a.order-b.order);
for(const {x,z} of candidates){
 if(trunks.length>=TREE_LIMIT)break;
 if(clearing(x,z)<SPAWN_CLEAR+1||road(x,z)<1.3||lake(x,z)<1.32||colliders.some(c=>Math.hypot(x-c.x,z-c.z)<4.3))continue;
 const y=height(x,z),h=2.8+rand()*1.8,w=.14+rand()*.12,ry=rand()*6.28;
 trunks.push({x,y:y+h*.39,z,sx:w,sy:h*.78,sz:w,ry});
 colliders.push({x,z,r:w+.12});
 // Preserve the original ten visual random draws so later resources keep their positions.
 for(let k=0;k<10;k++)rand();
}
const treeVisual=buildTreeVisuals(trunks,SEED);
// A few tapered cylinder profiles, each instanced with actual branch endpoints.
const branchMaterial=new T.MeshStandardMaterial({color:0xffffff,roughness:1,flatShading:true});
const upAxis=new T.Vector3(0,1,0),from=new T.Vector3(),to=new T.Vector3(),axisVec=new T.Vector3();
const taperGroups=[.12,.25,.45,.62,.74,.9];
const grouped=taperGroups.map(()=>[]);
for(const b of treeVisual.wood){
 let best=0;
 for(let j=1;j<taperGroups.length;j++)if(Math.abs(taperGroups[j]-b.tipRatio)<Math.abs(taperGroups[best]-b.tipRatio))best=j;
 grouped[best].push(b);
}
for(let g=0;g<grouped.length;g++){
 const list=grouped[g];if(!list.length)continue;
 const mesh=new T.InstancedMesh(new T.CylinderGeometry(taperGroups[g],1,1,6),branchMaterial,list.length);
 list.forEach((b,i)=>{
  from.fromArray(b.a);to.fromArray(b.b);axisVec.subVectors(to,from);
  const length=axisVec.length();dummy.position.copy(from).addScaledVector(axisVec,.5);
  dummy.quaternion.setFromUnitVectors(upAxis,axisVec.normalize());dummy.scale.set(b.radius,length+.012,b.radius);
  dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,new T.Color(b.color));
 });
 mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();scene.add(mesh);
}
// Pointed, creased leaf geometry (base at origin, tip along +Y).
const leafGeo=new T.BufferGeometry();
leafGeo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.46,.35,0,-.32,.72,0,0,1,0,.32,.72,0,.46,.35,0,0,.48,.14],3));
leafGeo.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);leafGeo.computeVertexNormals();
const leafMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.88,side:T.DoubleSide,flatShading:false});
const leafMesh=new T.InstancedMesh(leafGeo,leafMat,treeVisual.foliage.length);
treeVisual.foliage.forEach((p,i)=>{
 dummy.position.fromArray(p.root);axisVec.fromArray(p.dir).normalize();
 dummy.quaternion.setFromUnitVectors(upAxis,axisVec);dummy.rotateY(p.roll);
 dummy.scale.set(p.width,p.length,p.width);dummy.updateMatrix();
 leafMesh.setMatrixAt(i,dummy.matrix);leafMesh.setColorAt(i,new T.Color(p.color));
});
leafMesh.castShadow=true;leafMesh.receiveShadow=true;leafMesh.computeBoundingSphere();scene.add(leafMesh);
for(let i=0;i<65;i++){
 const x=(rand()-.5)*(SIZE-1.4),z=(rand()-.5)*(SIZE-1.4);if(clearing(x,z)<SPAWN_CLEAR+.6||road(x,z)<1.1||lake(x,z)<1.13||colliders.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+.85))continue;
 const s=.16+rand()*.69,y=height(x,z);
 if(i%3===0){rocks.push({x,y:y+s*.24,z,sx:s,sy:s*(.45+rand()*.5),sz:s*.8,ry:rand()*6.28,color:pick([0x777a70,0x8b8c7d,0x646d68,0x9a9587])});if(s>.7)colliders.push({x,z,r:s*.75})}
 else shrubs.push({x,y:y+s*.35,z,sx:s,sy:s*.55,sz:s*.8,ry:rand()*6.28,color:pick(colors)});
}
batch(new T.IcosahedronGeometry(1,0),stone,rocks);batch(new T.IcosahedronGeometry(1,1),leaves,shrubs,false);
// Berry resources use their own seed so existing tree/rock/grass positions stay unchanged.
const berryBushes=[],berryLeaves=[],berryFruit=[],berryStems=[];
const berryRand=random(SEED+209);
const BERRY_LIMIT=8;
for(let q=0;q<4;q++){
 let placed=0;
 for(let attempt=0;attempt<240&&placed<BERRY_LIMIT/4;attempt++){
  const x=(q&1?1:-1)*(1+berryRand()*(HALF-2.2)),z=(q&2?1:-1)*(1+berryRand()*(HALF-2.2));
  if(clearing(x,z)<SPAWN_CLEAR+1||road(x,z)<1.2||lake(x,z)<1.4||height(x,z)<WATER+.25)continue;
  if(trunks.some(t=>Math.hypot(t.x-x,t.z-z)<1.65)||[...rocks,...shrubs].some(t=>Math.hypot(t.x-x,t.z-z)<t.sx+.65)||berryBushes.some(t=>Math.hypot(t.x-x,t.z-z)<3.4))continue;
  const y=height(x,z),scale=.82+berryRand()*.28,rotation=berryRand()*Math.PI*2;
  const node={id:'berry-'+(berryBushes.length+1),type:'berry_bush',x,y,z,scale,ripe:true,quantity:3};
  berryBushes.push(node);placed++;
  // Low multi-stem silhouette, layered foliage, and visible clusters of red berries.
  for(let j=0;j<5;j++){
   const a=rotation+j*Math.PI*2/5,dx=Math.cos(a),dz=Math.sin(a);
   const bx=x+dx*.22*scale,bz=z+dz*.22*scale,by=y+(.35+berryRand()*.09)*scale;
   berryStems.push({x:x+dx*.10*scale,y:y+.18*scale,z:z+dz*.10*scale,sx:.024*scale,sy:.39*scale,sz:.024*scale,rz:-dx*.35,rx:dz*.35});
   berryLeaves.push({x:bx,y:by,z:bz,sx:.29*scale,sy:.23*scale,sz:.26*scale,ry:a,color:[0x37572d,0x54763a,0x648446,0x466b34,0x78944c][j]});
   for(let k=0;k<3;k++){
    const off=(k-1)*.076*scale,radius=(.055+berryRand()*.017)*scale;
    berryFruit.push({x:bx+dx*.21*scale-dz*off,y:by+(.10+berryRand()*.07)*scale,z:bz+dz*.21*scale+dx*off,sx:radius,sy:radius,sz:radius,ry:berryRand()*6.28,color:[0x9d2333,0xc13b40,0xe05246][k]});
   }
  }
  berryLeaves.push({x,y:y+.53*scale,z,sx:.27*scale,sy:.19*scale,sz:.27*scale,ry:rotation,color:0x688b41});
 }
}
// Four silhouettes and muted fruit palettes; the underlying resource ID and yield are unchanged.
const BERRY_VARIANTS=[
 {name:'compact',wide:.86,high:1.03,leaf:[0x48633a,0x607b45,0x77904f],fruit:[0x9e2938,0xba4149,0xd75952]},
 {name:'spreading',wide:1.22,high:.77,leaf:[0x3c5734,0x527044,0x6b884c],fruit:[0x832438,0xa63346,0xc64b50]},
 {name:'upright',wide:.78,high:1.23,leaf:[0x425b34,0x587343,0x6d8650],fruit:[0x9c3d31,0xbc4c36,0xd86845]},
 {name:'irregular',wide:1.03,high:.94,leaf:[0x394f31,0x526b3b,0x70834a],fruit:[0x672939,0x8e3548,0xb54854]}
];
const berryDetail=[];
for(let i=0;i<berryBushes.length;i++){
 const n=berryBushes[i],v=BERRY_VARIANTS[i%4];n.variant=v.name;
 const angle=hash(i+71,31)*Math.PI*2,dx=Math.cos(angle),dz=Math.sin(angle);
 const transform=(p,k)=>{
  const offset=v.name==='irregular'?Math.sin(k*1.9+i)*.095*n.scale:0;
  p.x=n.x+(p.x-n.x)*v.wide+dx*offset;p.z=n.z+(p.z-n.z)*v.wide+dz*offset;
  p.y=n.y+(p.y-n.y)*v.high;
 };
 for(let k=0;k<5;k++){const p=berryStems[i*5+k];transform(p,k);p.sy*=v.high;}
 for(let k=0;k<6;k++){const p=berryLeaves[i*6+k];transform(p,k);p.sx*=v.wide;p.sz*=v.wide;p.sy*=v.high;
  if(v.name==='irregular')p.sy*=k%2?.7:1.13;
  p.color=v.leaf[(i+k)%3];
  // Extra small, flattened leaf clusters break up the spherical shapes.
  for(let j=0;j<2;j++){const a=p.ry+j*2.2+i,scale=n.scale;
   berryDetail.push({x:p.x+Math.cos(a)*p.sx*.72,y:p.y+p.sy*.52,z:p.z+Math.sin(a)*p.sz*.72,sx:.12*scale,sy:.035*scale,sz:.065*scale,ry:a,rx:.38,rz:.25,color:v.leaf[(k+j+1)%3]});
  }
 }
 for(let k=0;k<15;k++){const p=berryFruit[i*15+k];transform(p,Math.floor(k/3));p.color=v.fruit[k%3];}
}
batch(new T.IcosahedronGeometry(1,0),leaves,berryDetail,false);
batch(new T.CylinderGeometry(.65,1,1,5),bark,berryStems,false);
batch(new T.IcosahedronGeometry(1,1),leaves,berryLeaves,false);
batch(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:.55}),berryFruit,false);

const bladeGeo=new T.BufferGeometry();bladeGeo.setAttribute('position',new T.Float32BufferAttribute([-.11,0,0,.11,0,0,.025,.55,.06,0,0,-.11,0,0,.11,.06,.45,.025],3));bladeGeo.computeVertexNormals();
for(let i=0;i<1250;i++){const x=(rand()-.5)*(SIZE-1),z=(rand()-.5)*(SIZE-1);if(road(x,z)<.8||lake(x,z)<1.13||clearing(x,z)<SPAWN_CLEAR||rand()>fbm(x*.15,z*.15)+.18)continue;const s=.25+rand()*.75;grass.push({x,y:height(x,z)-.04,z,sx:s,sy:s,sz:s,ry:rand()*6.28,color:pick([0x586343,0x414d36,0x697353,0x354733])})}
batch(bladeGeo,new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:1}),grass,false);
// Sparse ground litter, independent from resource generation and collision.
const litter=[],gravel=[],detailRand=random(SEED+851);
for(let i=0;i<430;i++){
 const x=(detailRand()-.5)*(SIZE-1),z=(detailRand()-.5)*(SIZE-1);
 if(lake(x,z)<1.25||clearing(x,z)<1.3||height(x,z)<WATER+.25)continue;
 const y=height(x,z),a=detailRand()*6.28,sz=.035+detailRand()*.08;
 if(i%4===0)gravel.push({x,y:y+.018,z,sx:sz,sy:sz*.34,sz:sz*.75,ry:a,color:[0x615d54,0x80766a,0x4a4b45][i%3]});
 else if(road(x,z)>.55)litter.push({x,y:y+.024,z,sx:sz*1.4,sy:.012,sz:sz*.5,ry:a,color:[0x65513d,0x867052,0x544a35,0x5c6043][i%4]});
}
batch(new T.IcosahedronGeometry(1,0),stone,gravel,false);
batch(new T.IcosahedronGeometry(1,0),leaves,litter,false);
const player=new T.Group();scene.add(player);
const body=new T.Mesh(new T.CapsuleGeometry(.29,.70,4,8),new T.MeshStandardMaterial({color:0x9a805b,roughness:.8}));body.position.y=.8;body.castShadow=true;player.add(body);
const head=new T.Mesh(new T.SphereGeometry(.23,12,8),new T.MeshStandardMaterial({color:0xb89573}));head.position.y=1.53;head.castShadow=true;player.add(head);
const pack=new T.Mesh(new T.BoxGeometry(.38,.51,.24),new T.MeshStandardMaterial({color:0x4c5941}));pack.position.set(0,.88,-.27);pack.castShadow=true;player.add(pack);
const ring=new T.Mesh(new T.RingGeometry(.53,.57,32),new T.MeshBasicMaterial({color:0xd7ddad,transparent:true,opacity:.6,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.035;player.add(ring);
player.scale.setScalar(PLAYER_SCALE);
player.position.set(SPAWN_X,height(SPAWN_X,SPAWN_Z),SPAWN_Z);
let zoom=10.5, high=true;
const camera=new T.OrthographicCamera(-20,20,15,-15,.1,240);const offset=new T.Vector3(26,32,26);
function resize(){renderer.setSize(innerWidth,innerHeight);const a=innerWidth/innerHeight;camera.left=-zoom*a;camera.right=zoom*a;camera.top=zoom;camera.bottom=-zoom;camera.updateProjectionMatrix()}
resize();addEventListener('resize',resize);
function adjust(n){zoom=clamp(zoom+n,5,17);resize()}
document.getElementById('plus').onclick=()=>adjust(-2);document.getElementById('minus').onclick=()=>adjust(2);
renderer.domElement.addEventListener('wheel',e=>{e.preventDefault();adjust(Math.sign(e.deltaY)*1.4)},{passive:false});
document.getElementById('quality').onclick=()=>{high=!high;renderer.shadowMap.enabled=high;renderer.setPixelRatio(high?Math.min(devicePixelRatio,1.5):1);renderer.setSize(innerWidth,innerHeight);ground.material.needsUpdate=true;scene.traverse(o=>{if(o.material)o.material.needsUpdate=true});document.getElementById('quality').textContent='Quality: '+(high?'High':'Low')};
const keys=new Set();
const allowed=['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright'];
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(allowed.includes(k)){e.preventDefault();keys.add(k)}});addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>keys.clear());
document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(k)});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>keys.delete(k))});
function openAt(x,z){return Math.abs(x)<=HALF-PLAYER_RADIUS&&Math.abs(z)<=HALF-PLAYER_RADIUS&&height(x,z)>WATER+.13&&!colliders.some(c=>(x-c.x)**2+(z-c.z)**2<(c.r+PLAYER_RADIUS)**2)}
const map=document.getElementById('map'),ctx=map.getContext('2d'),base=document.createElement('canvas');base.width=base.height=160;const bc=base.getContext('2d');
const MAP_PIX=base.width, MAP_SCALE=MAP_PIX/SIZE;
const mapCoord=v=>(v+HALF)*MAP_SCALE;
for(let z=0;z<MAP_PIX;z++)for(let x=0;x<MAP_PIX;x++){const wx=(x+.5)/MAP_SCALE-HALF,wz=(z+.5)/MAP_SCALE-HALF,y=height(wx,wz);bc.fillStyle=y<WATER?'#48635f':('#'+colorAt(wx,wz,y).getHexString());bc.fillRect(x,z,1,1)}
bc.fillStyle='#30452d';for(const t of trunks){bc.beginPath();bc.arc(mapCoord(t.x),mapCoord(t.z),1.4,0,Math.PI*2);bc.fill()}
bc.fillStyle='#cf6561';for(const t of berryBushes){bc.beginPath();bc.arc(mapCoord(t.x),mapCoord(t.z),1.6,0,Math.PI*2);bc.fill()}
const info=document.getElementById('info'),clock=new T.Clock(),focus=player.position.clone(),dir=new T.Vector3(),desired=new T.Vector3();
camera.position.copy(focus).add(offset);camera.lookAt(focus);let lastHUD=0;
function frame(){requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.05);const right=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),forward=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0);
 dir.set(right-forward,0,-right-forward);if(dir.lengthSq()){dir.normalize();const dx=dir.x*PLAYER_SPEED*dt,dz=dir.z*PLAYER_SPEED*dt;const p=player.position;if(openAt(p.x+dx,p.z))p.x+=dx;if(openAt(p.x,p.z+dz))p.z+=dz;p.y=height(p.x,p.z);const angle=Math.atan2(dir.x,dir.z);player.rotation.y+=Math.atan2(Math.sin(angle-player.rotation.y),Math.cos(angle-player.rotation.y))*Math.min(1,dt*15)}
 focus.lerp(player.position,1-Math.exp(-dt*8));desired.copy(focus).add(offset);camera.position.copy(desired);camera.lookAt(focus);
 sun.target.position.set(focus.x,0,focus.z);sun.position.set(focus.x-34,55,focus.z-22);
 renderer.render(scene,camera);
 if(clock.elapsedTime-lastHUD>.13){lastHUD=clock.elapsedTime;const p=player.position;ctx.drawImage(base,0,0);ctx.beginPath();ctx.arc(mapCoord(p.x),mapCoord(p.z),3,0,Math.PI*2);ctx.fillStyle='#fff3b5';ctx.fill();ctx.strokeStyle='#27382c';ctx.stroke();const area=clearing(p.x,p.z)<=SPAWN_CLEAR?'Home spawn':lake(p.x,p.z)<1.65?'Woodland pond':road(p.x,p.z)<1.5?'Forest trail':'Home woodland';info.textContent=area+' • 36 × 36 • '+Math.round(p.x)+', '+Math.round(p.z)}
}
frame();
