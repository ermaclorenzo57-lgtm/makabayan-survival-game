import * as T from 'three';
const SIZE=160, HALF=80, STEP=1, WATER=-0.75, SEED=9327;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,v)=>{let t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const rand=random(SEED);
function hash(x,z){let h=Math.imul(x,374761393)+Math.imul(z,668265263)+SEED;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295}
function noise(x,z){const ix=Math.floor(x),iz=Math.floor(z),fx=smooth(0,1,x-ix),fz=smooth(0,1,z-iz);return mix(mix(hash(ix,iz),hash(ix+1,iz),fx),mix(hash(ix,iz+1),hash(ix+1,iz+1),fx),fz)}
function fbm(x,z){return noise(x,z)*.58+noise(x*2.07+12,z*2.07-4)*.28+noise(x*4.1-8,z*4.1+7)*.14}
function lake(x,z){return Math.hypot((x-30)/14,(z+19)/10)+.12*(noise(x*.16,z*.16)-.5)}
function road(x,z){return Math.min(Math.abs(z-(6+4*Math.sin(x*.055)) ),Math.abs(x-(-15+5*Math.sin(z*.07)))+Math.max(0,z-8))}
function clearing(x,z){return Math.hypot(x+3,z-5)}
function height(x,z){
 let h=(fbm(x*.035,z*.035)-.43)*6.8+(noise(x*.011+1,z*.012)-.5)*4;
 h=mix(.12,h,smooth(12,23,clearing(x,z)));
 h=mix(h,-.02,(1-smooth(1.1,4.2,road(x,z)))*.48);
 h=Math.max(-.35,h); // Keep dry land above the pond waterline.
 h=mix(-2.1,h,smooth(.74,1.36,lake(x,z)));
 const border=smooth(65,80,Math.max(Math.abs(x),Math.abs(z)));
 return h+border*1.8;
}
const scene=new T.Scene();scene.background=new T.Color(0xb5c4b8);scene.fog=new T.FogExp2(0xb5c4b8,.007);
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;document.body.prepend(renderer.domElement);
scene.add(new T.HemisphereLight(0xe4ecdf,0x62523c,2.0));
const sun=new T.DirectionalLight(0xffe3b6,2.7);sun.position.set(-34,55,-22);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-42;sun.shadow.camera.right=42;sun.shadow.camera.top=42;sun.shadow.camera.bottom=-42;sun.shadow.camera.near=1;sun.shadow.camera.far=120;sun.shadow.normalBias=.035;sun.shadow.bias=-.00015;scene.add(sun,sun.target);
function colorAt(x,z,y){
 const n=fbm(x*.12+4,z*.12), grass=new T.Color(0x536b3c).lerp(new T.Color(0x829054),n);
 const dirt=new T.Color(0x876d50).lerp(new T.Color(0xb09a73),n);
 const mud=new T.Color(0x6d6350);
 grass.lerp(dirt,(1-smooth(.65,2.5+noise(x*.4,z*.4),road(x,z)))*.88);
 grass.lerp(dirt,(1-smooth(5,15,clearing(x,z)))*(.18+n*.3));
 grass.lerp(mud,1-smooth(.95,1.24,lake(x,z)));
 return grass.multiplyScalar(.89+noise(x*.7,z*.7)*.2);
}
function grainTexture(){
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d'),r=random(33),img=ctx.createImageData(256,256);
 for(let i=0;i<img.data.length;i+=4){let a=180+Math.floor(r()*75);img.data[i]=img.data[i+1]=img.data[i+2]=a;img.data[i+3]=255}
 ctx.putImageData(img,0,0);const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(32,32);tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return tex;
}
const groundGeo=new T.PlaneGeometry(SIZE,SIZE,SIZE/STEP,SIZE/STEP);groundGeo.rotateX(-Math.PI/2);
const pos=groundGeo.attributes.position,cols=[];
for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i),y=height(x,z);pos.setY(i,y);const c=colorAt(x,z,y);cols.push(c.r,c.g,c.b)}
groundGeo.setAttribute('color',new T.Float32BufferAttribute(cols,3));groundGeo.computeVertexNormals();
const ground=new T.Mesh(groundGeo,new T.MeshStandardMaterial({vertexColors:true,map:grainTexture(),roughness:.97}));ground.receiveShadow=true;scene.add(ground);
const waterGeo=new T.PlaneGeometry(35,27,1,1);waterGeo.rotateX(-Math.PI/2);const water=new T.Mesh(waterGeo,new T.MeshStandardMaterial({color:0x427e79,roughness:.24,metalness:.12,transparent:true,opacity:.83}));water.position.set(30,WATER,-19);water.receiveShadow=true;scene.add(water);
const dummy=new T.Object3D(),colliders=[];
function batch(geo,mat,transforms,shadow=true){
 const mesh=new T.InstancedMesh(geo,mat,transforms.length);
 transforms.forEach((p,i)=>{dummy.position.set(p.x,p.y,p.z);dummy.rotation.set(p.rx||0,p.ry||0,p.rz||0);dummy.scale.set(p.sx||1,p.sy||1,p.sz||1);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);if(p.color)mesh.setColorAt(i,new T.Color(p.color))});
 mesh.castShadow=shadow;mesh.receiveShadow=true;mesh.computeBoundingSphere();scene.add(mesh);return mesh;
}
const bark=new T.MeshStandardMaterial({color:0x80664b,roughness:1}),leaves=new T.MeshStandardMaterial({color:0xffffff,roughness:.95,flatShading:false}),stone=new T.MeshStandardMaterial({color:0xffffff,roughness:.94,flatShading:true});
const trunks=[],crowns=[],branches=[],rocks=[],shrubs=[],grass=[];
const colors=[0x314b2b,0x4d6535,0x435e30,0x58713a,0x3d593a,0x647d45];
const pick=a=>a[Math.floor(rand()*a.length)];
for(let i=0;i<1400&&trunks.length<245;i++){
 const x=(rand()-.5)*150,z=(rand()-.5)*150;
 if(clearing(x,z)<18||road(x,z)<4||lake(x,z)<1.32||rand()>.35+fbm(x*.055,z*.055)*.65||colliders.some(c=>Math.hypot(x-c.x,z-c.z)<3.6))continue;
 const y=height(x,z),h=4.4+rand()*5.6,w=.20+rand()*.18,ry=rand()*6.28;
 trunks.push({x,y:y+h*.39,z,sx:w,sy:h*.78,sz:w,ry});
 colliders.push({x,z,r:w+.35});
 for(let k=0;k<3;k++){const a=ry+k*2.1,dx=Math.cos(a),dz=Math.sin(a);
 branches.push({x:x+dx*.7,y:y+h*.62,z:z+dz*.7,sx:w*.5,sy:h*.36,sz:w*.5,rz:-dx*.65,rx:dz*.65});
 crowns.push({x:x+dx*h*.19,y:y+h*(.78+rand()*.11),z:z+dz*h*.19,sx:h*(.23+rand()*.09),sy:h*.23,sz:h*.25,ry:a,color:pick(colors)});
 }
 crowns.push({x,y:y+h,z,sx:h*.32,sy:h*.29,sz:h*.29,ry,color:pick(colors)});
}
batch(new T.CylinderGeometry(.55,1,1,7),bark,trunks);
batch(new T.CylinderGeometry(.45,1,1,6),bark,branches);
batch(new T.IcosahedronGeometry(1,1),leaves,crowns);
for(let i=0;i<340;i++){
 const x=(rand()-.5)*151,z=(rand()-.5)*151;if(clearing(x,z)<10||road(x,z)<2.8||lake(x,z)<1.13)continue;
 const s=.22+rand()*1.15,y=height(x,z);
 if(i%3===0){rocks.push({x,y:y+s*.24,z,sx:s,sy:s*(.45+rand()*.5),sz:s*.8,ry:rand()*6.28,color:pick([0x777a70,0x8b8c7d,0x646d68,0x9a9587])});if(s>.7)colliders.push({x,z,r:s*.75})}
 else shrubs.push({x,y:y+s*.35,z,sx:s,sy:s*.55,sz:s*.8,ry:rand()*6.28,color:pick(colors)});
}
batch(new T.IcosahedronGeometry(1,0),stone,rocks);batch(new T.IcosahedronGeometry(1,1),leaves,shrubs,false);
const bladeGeo=new T.BufferGeometry();bladeGeo.setAttribute('position',new T.Float32BufferAttribute([-.11,0,0,.11,0,0,.025,.55,.06,0,0,-.11,0,0,.11,.06,.45,.025],3));bladeGeo.computeVertexNormals();
for(let i=0;i<11500;i++){const x=(rand()-.5)*154,z=(rand()-.5)*154;if(road(x,z)<1.8||lake(x,z)<1.13||clearing(x,z)<8||rand()>fbm(x*.15,z*.15)+.18)continue;const s=.4+rand()*1.3;grass.push({x,y:height(x,z)-.04,z,sx:s,sy:s,sz:s,ry:rand()*6.28,color:pick([0x70864b,0x60743c,0x879759,0x4f683a])})}
batch(bladeGeo,new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:1}),grass,false);
const player=new T.Group();scene.add(player);
const body=new T.Mesh(new T.CapsuleGeometry(.29,.70,4,8),new T.MeshStandardMaterial({color:0x9a805b,roughness:.8}));body.position.y=.8;body.castShadow=true;player.add(body);
const head=new T.Mesh(new T.SphereGeometry(.23,12,8),new T.MeshStandardMaterial({color:0xb89573}));head.position.y=1.53;head.castShadow=true;player.add(head);
const pack=new T.Mesh(new T.BoxGeometry(.38,.51,.24),new T.MeshStandardMaterial({color:0x4c5941}));pack.position.set(0,.88,-.27);pack.castShadow=true;player.add(pack);
const ring=new T.Mesh(new T.RingGeometry(.53,.57,32),new T.MeshBasicMaterial({color:0xd7ddad,transparent:true,opacity:.6,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.035;player.add(ring);
player.position.set(0,height(0,5),5);
let zoom=15, high=true;
const camera=new T.OrthographicCamera(-20,20,15,-15,.1,240);const offset=new T.Vector3(26,32,26);
function resize(){renderer.setSize(innerWidth,innerHeight);const a=innerWidth/innerHeight;camera.left=-zoom*a;camera.right=zoom*a;camera.top=zoom;camera.bottom=-zoom;camera.updateProjectionMatrix()}
resize();addEventListener('resize',resize);
function adjust(n){zoom=clamp(zoom+n,9,26);resize()}
document.getElementById('plus').onclick=()=>adjust(-2);document.getElementById('minus').onclick=()=>adjust(2);
renderer.domElement.addEventListener('wheel',e=>{e.preventDefault();adjust(Math.sign(e.deltaY)*1.4)},{passive:false});
document.getElementById('quality').onclick=()=>{high=!high;renderer.shadowMap.enabled=high;renderer.setPixelRatio(high?Math.min(devicePixelRatio,1.5):1);renderer.setSize(innerWidth,innerHeight);ground.material.needsUpdate=true;scene.traverse(o=>{if(o.material)o.material.needsUpdate=true});document.getElementById('quality').textContent='Quality: '+(high?'High':'Low')};
const keys=new Set();
const allowed=['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright'];
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(allowed.includes(k)){e.preventDefault();keys.add(k)}});addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>keys.clear());
document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(k)});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>keys.delete(k))});
function openAt(x,z){return Math.abs(x)<76&&Math.abs(z)<76&&height(x,z)>WATER+.13&&!colliders.some(c=>(x-c.x)**2+(z-c.z)**2<(c.r+.28)**2)}
const map=document.getElementById('map'),ctx=map.getContext('2d'),base=document.createElement('canvas');base.width=base.height=160;const bc=base.getContext('2d');
for(let z=0;z<160;z++)for(let x=0;x<160;x++){const wx=x-80,wz=z-80,y=height(wx,wz);bc.fillStyle=y<WATER?'#518a83':('#'+colorAt(wx,wz,y).getHexString());bc.fillRect(x,z,1,1)}
bc.fillStyle='#30452d';for(const t of trunks){bc.beginPath();bc.arc(t.x+80,t.z+80,1.2,0,Math.PI*2);bc.fill()}
const info=document.getElementById('info'),clock=new T.Clock(),focus=player.position.clone(),dir=new T.Vector3(),desired=new T.Vector3();
camera.position.copy(focus).add(offset);camera.lookAt(focus);let lastHUD=0;
function frame(){requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.05);const right=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),forward=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0);
 dir.set(right-forward,0,-right-forward);if(dir.lengthSq()){dir.normalize();const dx=dir.x*5.5*dt,dz=dir.z*5.5*dt;const p=player.position;if(openAt(p.x+dx,p.z))p.x+=dx;if(openAt(p.x,p.z+dz))p.z+=dz;p.y=height(p.x,p.z);const angle=Math.atan2(dir.x,dir.z);player.rotation.y+=Math.atan2(Math.sin(angle-player.rotation.y),Math.cos(angle-player.rotation.y))*Math.min(1,dt*15)}
 focus.lerp(player.position,1-Math.exp(-dt*8));desired.copy(focus).add(offset);camera.position.copy(desired);camera.lookAt(focus);
 sun.target.position.set(focus.x,0,focus.z);sun.position.set(focus.x-34,55,focus.z-22);
 renderer.render(scene,camera);
 if(clock.elapsedTime-lastHUD>.13){lastHUD=clock.elapsedTime;const p=player.position;ctx.drawImage(base,0,0);ctx.beginPath();ctx.arc(p.x+80,p.z+80,3,0,Math.PI*2);ctx.fillStyle='#fff3b5';ctx.fill();ctx.strokeStyle='#27382c';ctx.stroke();const area=clearing(p.x,p.z)<18?'Home clearing':lake(p.x,p.z)<1.65?'Woodland pond':road(p.x,p.z)<3?'Forest trail':'Tropical woodland';info.textContent=area+' • '+Math.round(p.x)+', '+Math.round(p.z)}
}
frame();
