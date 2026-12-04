import * as T from 'three';
import {qualityConfig} from './graphics.js';
export const ATLAS_ZONES=Object.freeze({
 home:{name:'Home Woodland',x:0,z:21,tier:'green',kind:'home',description:'Your permanent sanctuary. Build, farm and store supplies here. 36 × 36 tiles.'},
 forest:{name:'Mossveil Forest',x:-23,z:8,tier:'green',kind:'forest',description:'Green expedition • 25 × 25 • Up to 64 logs and 32 Rock • 3 supply chests.'},
 mountains:{name:'Greycrag Mountains',x:24,z:9,tier:'green',kind:'mountains',description:'Green expedition • 25 × 25 • Up to 24 logs and 96 Rock • 3 supply chests.'},
 merchant:{name:'Merchant Area',x:-35,z:26,tier:'green',kind:'merchant',locked:true,description:'A future caravan trading settlement. Trading is not implemented yet.'},
 knight:{name:'Knight Area — Oathkeeper Citadel',x:35,z:27,tier:'green',kind:'knight',description:'Permanent 48 × 48 fortified settlement. Visit Varkhen the Dark Knight, parade courtyard, training mannequins, twin barracks and supply wings. Safe exploration; no expedition loot or construction.'},
 yellow:{name:'Ashenwood Wilds',x:-24,z:-18,tier:'yellow',kind:'yellow',locked:true,description:'A future medium-difficulty expedition through amber woodland. Planned: Bandit Road Camp, guarded caravan wheel rewards.'},
 red:{name:'Crimson Wastes',x:23,z:-18,tier:'red',kind:'red',locked:true,description:'A future high-difficulty expedition through desolate red hills. Planned: Forsaken Forge, Collapsed Watchtower and Beast Den.'},
 demon:{name:'Demon Tomb',x:0,z:-33,tier:'violet',kind:'demon',locked:true,description:'A sealed ancient tomb. Planned: Gravewarden Chapel and the Road Warden guardian.'},
 frostbite:{name:'Frostbite Kingdom Castle',x:-15,z:-51,tier:'violet',kind:'frostbite',locked:true,secret:true,description:'A remote frozen kingdom revealed by the Northwind Survey. The castle interior and its expeditions are reserved for a future update.'}
});
export const canTravelAtlas=id=>Object.hasOwn(ATLAS_ZONES,id)&&!ATLAS_ZONES[id].locked;
export const atlasVisible=(id,discovered)=>Object.hasOwn(ATLAS_ZONES,id)&&(!ATLAS_ZONES[id].secret||discovered===true);
const colors={green:'#9fc785',yellow:'#edca71',red:'#e88879',violet:'#c1a1ee'};
const links=[['home','forest'],['home','mountains'],['home','merchant'],['home','knight'],['forest','yellow'],['mountains','red'],['yellow','demon'],['red','demon']];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
const riverX=z=>8+3.8*Math.sin(z*.105)+1.7*Math.sin(z*.23);
function elevation(x,z){
 const hill=(cx,cz,h,s)=>h*Math.exp(-((x-cx)**2+(z-cz)**2)/s);
 const base=1.3*Math.sin(x*.14)*Math.cos(z*.16)+.45*Math.sin(x*.41+z*.29)+hill(35,-5,12,115)+hill(25,-1,9,64)+hill(41,12,7,100)+hill(31,-24,7,150)+hill(-35,-24,5,130)+hill(-17,-30,4,90)+hill(-4,-38,5,85)+hill(-35,9,3.8,160);
 const river=Math.exp(-((x-riverX(z))**2)/5);
 return base*(1-river)-1.25*river;
}
function groundColor(x,z,r){
 let c=new T.Color(0x354b33);
 const mix=(cx,cz,s,hex)=>c.lerp(new T.Color(hex),Math.exp(-((x-cx)**2+(z-cz)**2)/s)*.93);
 mix(-25,5,320,0x263f2f);mix(27,5,230,0x666b61);mix(-24,-18,260,0x927044);mix(24,-20,260,0x79483d);mix(0,-33,145,0x49394e);
 const h=elevation(x,z);if(h>5)c.lerp(new T.Color(0x716f64),clamp((h-5)/10,0,.9));if(h>12)c.lerp(new T.Color(0xaaa99b),clamp((h-12)/6,0,.7));const n=.5+.5*Math.sin(x*.73+Math.cos(z*.62)*2)*Math.cos(z*.78);c.multiplyScalar(.76+n*.27+r*.12);return c;
}
function buildScene(discovered=false){
 const scene=new T.Scene();scene.background=new T.Color(0x16231f);
 scene.add(new T.HemisphereLight(0xe1e9d6,0x26312d,1.45));
 const sun=new T.DirectionalLight(0xffe1ad,2.65);sun.position.set(-40,48,28);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-72,right:72,top:72,bottom:-72,near:1,far:165});sun.shadow.bias=-.00045;sun.shadow.normalBias=.07;scene.add(sun);
 const rng=random(438712);
 const land=new T.PlaneGeometry(190,160,228,192);land.rotateX(-Math.PI/2);
 const pos=land.attributes.position,cols=[];
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);pos.setY(i,elevation(x,z));const c=groundColor(x,z,rng());cols.push(c.r,c.g,c.b);}
 land.setAttribute('color',new T.Float32BufferAttribute(cols,3));land.computeVertexNormals();
 const textureCanvas=document.createElement('canvas');textureCanvas.width=textureCanvas.height=256;const tc=textureCanvas.getContext('2d');if(tc){const image=tc.createImageData(256,256);for(let i=0;i<image.data.length;i+=4){const v=Math.round(205+rng()*45);image.data[i]=image.data[i+1]=image.data[i+2]=v;image.data[i+3]=255;}tc.putImageData(image,0,0);for(let i=0;i<2200;i++){tc.fillStyle=i%3===0?'#77796e44':'#f4edd333';tc.fillRect(rng()*256,rng()*256,1+rng()*4,1+rng()*2);}}const detail=new T.CanvasTexture(textureCanvas);detail.colorSpace=T.SRGBColorSpace;detail.wrapS=detail.wrapT=T.RepeatWrapping;detail.repeat.set(30,25);detail.anisotropy=4;const landMesh=new T.Mesh(land,new T.MeshStandardMaterial({vertexColors:true,map:tc?detail:null,roughness:1}));landMesh.receiveShadow=true;scene.add(landMesh);
 const waterBase=new T.Mesh(new T.PlaneGeometry(260,220),new T.MeshStandardMaterial({color:0x203d40,roughness:.55,metalness:.12}));waterBase.rotation.x=-Math.PI/2;waterBase.position.y=-2.4;scene.add(waterBase);
 function ribbon(points,width,color,lift=.08){
  const vertices=[],indices=[];
  for(let i=0;i<points.length;i++){const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1;
   for(const side of [-1,1]){const x=p[0]+side*dz/len*width/2,z=p[1]-side*dx/len*width/2;vertices.push(x,elevation(x,z)+lift,z);}
   if(i){const k=2*i;indices.push(k-2,k-1,k,k,k-1,k+1);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();
  scene.add(new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.93,side:T.DoubleSide})));
 }
 const river=Array.from({length:321},(_,i)=>{const z=-80+i*.5;return [riverX(z),z];});ribbon(river,4.1,0x737c62,.11);ribbon(river,2.85,0x315f65,.17);ribbon(river.map(([x,z])=>[x-.85,z]),.16,0x80a8a0,.20);
 const crossings=[];for(const [a,b] of (discovered?[...links,['mountains','frostbite']]:links)){const p=ATLAS_ZONES[a],q=ATLAS_ZONES[b];const points=Array.from({length:81},(_,i)=>{const t=i/80;return [p.x+(q.x-p.x)*t+1.7*Math.sin(t*Math.PI),p.z+(q.z-p.z)*t];});ribbon(points,1.28,0x514b3c,.13);ribbon(points,.86,0x9b8860,.18);for(let i=1;i<points.length;i++){const A=points[i-1],B=points[i],da=A[0]-riverX(A[1]),db=B[0]-riverX(B[1]);if(da*db<0){const t=da/(da-db);crossings.push({x:A[0]+(B[0]-A[0])*t,z:A[1]+(B[1]-A[1])*t,a:Math.atan2(-(B[1]-A[1]),B[0]-A[0])});}}}
 const geo={box:new T.BoxGeometry(1,1,1),cone:new T.ConeGeometry(1,1,9),trunk:new T.CylinderGeometry(.65,1,1,7),rock:new T.IcosahedronGeometry(1,1),crown:new T.IcosahedronGeometry(1,1),roof:new T.CylinderGeometry(0,1,1,4)};
 const batches=new Map(),obj=new T.Object3D();
 function part(kind,color,x,y,z,w,h,d,rot=0,rx=0,rz=0){if(!batches.has(kind))batches.set(kind,{kind,m:[],colors:[]});obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,rot,rz);obj.updateMatrix();const batch=batches.get(kind);batch.m.push(obj.matrix.clone());batch.colors.push(color);}
 function box(c,x,y,z,w,h,d,rot=0){part('box',c,x,y,z,w,h,d,rot);}
 for(const p of crossings){const c=Math.cos(p.a),si=Math.sin(p.a),y=Math.max(elevation(p.x+c*3,p.z-si*3),elevation(p.x-c*3,p.z+si*3))+.2;function local(dx,dz,dy,w,h,d,col){box(col,p.x+c*dx+si*dz,y+dy,p.z-si*dx+c*dz,w,h,d,p.a);}for(let i=0;i<15;i++)local(-3.5+i*.5,0,0,.48,.16,1.5, i%3===0?0x8a7553:0xa18a63);for(const side of [-.65,.65]){local(0,side,.52,7.5,.12,.12,0x65543d);for(let i=0;i<5;i++)local(-3.5+i*1.75,side,.28,.13,.6,.13,0x67523b);}}
 function tree(x,z,s,c){const y=elevation(x,z);part('trunk',0x514234,x,y+s*.64,z,s*.14,s*1.28,s*.14);const broad=rng()<.38||c===0xa28247||c===0x987442;const light=new T.Color(c).multiplyScalar(1.22).getHex(),dark=new T.Color(c).multiplyScalar(.75).getHex();if(broad){for(let i=0;i<5;i++){const a=i*2.4,rad=i===0?0:s*.4;part('crown',i%2?light:c,x+Math.cos(a)*rad,y+s*(1.32+(i===0?.35:0)),z+Math.sin(a)*rad,s*(i===0?.61:.46),s*.63,s*.48,a,.12);}}else{for(let i=0;i<4;i++){const w=s*(.62-i*.11);part('cone',i===0?dark:i===3?light:c,x,y+s*(.85+i*.35),z,w,s*.92,w,rng()*6.28);}}}
 function deadTree(x,z,s){const y=elevation(x,z);part('trunk',0x4a3931,x,y+s*.85,z,s*.13,s*1.7,s*.14,0,0,.09);for(let i=0;i<4;i++){const a=i*2.39;part('trunk',0x624637,x+Math.cos(a)*s*.28,y+s*(.92+i*.17),z+Math.sin(a)*s*.28,s*.07,s*.74,s*.08,a,.65,.55);}}
 for(let i=0;i<2050;i++){const x=-90+rng()*180,z=-75+rng()*150;if(Math.abs(x-riverX(z))<2.1||Object.values(ATLAS_ZONES).some(p=>(!p.secret||discovered)&&Math.hypot(x-p.x,z-p.z)<(p.secret?8:4.3)))continue;
  if(links.some(([a,b])=>{const p=ATLAS_ZONES[a],q=ATLAS_ZONES[b],dx=q.x-p.x,dz=q.z-p.z,t=clamp(((x-p.x)*dx+(z-p.z)*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-p.x-dx*t,z-p.z-dz*t)<1.3;}))continue;
  const s=.9+rng()*1.5,y=elevation(x,z);
  if(x>12&&z<0){if(rng()<.48)deadTree(x,z,s);else part('rock',0x634b45,x,y+s*.25,z,s*.6,s*.48,s*.7,rng()*6);}
  else if(x>13&&z<16){part('rock',rng()<.5?0x85867d:0x565d58,x,y+s*.56,z,s*.85,s*1.16,s*.8,rng()*6);}
  else if(z<-27&&Math.abs(x)<12){part('rock',0x4b4159,x,y+s*.35,z,s*.6,s*.8,s*.48,rng()*6);}
  else if(rng()<.86)tree(x,z,s,x<-8&&z<-8?(rng()<.5?0x987442:0x79673c):(rng()<.5?0x354e36:0x536747));
  else part('rock',0x79786a,x,y+.2,z,.45,.36,.55,rng()*6);
 }
 function house(x,z,s){const y=elevation(x,z);box(0x696457,x,y+.13*s,z,1.64*s,.26*s,1.34*s);box(0xb3a184,x,y+.73*s,z,1.5*s,1.05*s,1.2*s);for(const dx of [-.73,.73])for(const dz of [-.6,.6])box(0x594235,x+dx*s,y+.76*s,z+dz*s,.13*s,1.12*s,.13*s);for(const dz of [-.61,.61]){box(0x594235,x,y+.36*s,z+dz*s,1.5*s,.09*s,.07*s);box(0x594235,x,y+1.15*s,z+dz*s,1.5*s,.09*s,.07*s);}for(const side of [-1,1])part('box',0x554638,x+side*.43*s,y+1.51*s,z,1.04*s,.12*s,1.48*s,0,0,-side*.67);box(0x716356,x+.5*s,y+1.7*s,z-.34*s,.23*s,.88*s,.24*s);box(0x352e25,x,y+.52*s,z+.625*s,.34*s,.74*s,.07*s);for(const dx of [-.48,.48]){box(0x533d30,x+dx*s,y+.82*s,z+.63*s,.34*s,.34*s,.08*s);box(0xd1ac65,x+dx*s,y+.82*s,z+.68*s,.22*s,.22*s,.02*s);}}
 function tower(x,z,s){const y=elevation(x,z);box(0x878575,x,y+1.25*s,z,s,2.5*s,s);for(const dx of [-.4,.4])for(const dz of [-.4,.4])box(0xa39e89,x+dx*s,y+2.68*s,z+dz*s,.26*s,.38*s,.26*s);box(0x3d433c,x,y+1.6*s,z+.51*s,.12*s,.36*s,.04);}
 for(const p of Object.values(ATLAS_ZONES)){const {x,z,kind}=p,y=elevation(x,z);if(p.secret&&!discovered)continue;
  if(kind==='home'){house(x,z,2.55);house(x-3.3,z+1.8,1.3);for(let i=0;i<9;i++){box(0x66513b,x-4.6+i*1.05,y+.5,z+4.1,.14,1,.15);}box(0x765c40,x-.4,y+.56,z+4.1,8.5,.1,.12);}
  if(kind==='forest'||kind==='yellow'){for(let i=0;i<16;i++){const a=i*2.4,rad=1.2+Math.sqrt(i)*.88;tree(x+Math.cos(a)*rad,z+Math.sin(a)*rad,2.1+rng()*1.4,kind==='yellow'?0xa28247:0x395c42);}}
  if(kind==='mountains'){for(let i=0;i<9;i++){const a=i*2.4,dx=Math.cos(a)*(i===0?0:3.4),dz=Math.sin(a)*2.8,h=2.5+rng()*2.5;part('rock',i%2?0x999b91:0x727b75,x+dx,elevation(x+dx,z+dz)+h*.46,z+dz,1.7,h,1.65,a,.12);}const py=elevation(x,z+3);box(0x645342,x,py+.7,z+3,2.5,1.4,.24);box(0x302d29,x,py+.55,z+3.15,1.2,1.1,.3);for(const d of [-.85,.85])box(0x9c805b,x+d,py+.75,z+3.25,.22,1.5,.25);}
  if(kind==='merchant'){house(x-2.4,z-1,1.6);house(x+2.4,z-1,1.6);for(const dx of [-2.2,2.2]){for(const px of [-.85,.85])for(const pz of [-.65,.65])box(0x634b35,x+dx+px,y+.9,z+2.1+pz,.12,1.8,.12);for(const side of [-1,1])part('box',side===1?0x9a7749:0x596e62,x+dx+side*.52,y+1.9,z+2.1,1.2,.09,1.75,0,0,-side*.32);box(0x8d7050,x+dx,y+.55,z+2.1,1.5,.18,.78);for(let j=0;j<3;j++)box(0x705437,x+dx-.48+j*.48,y+.83,z+2.1,.35,.35,.35);}}
  if(kind==='knight'){for(const dx of [-3,3])for(const dz of [-2.6,2.6])tower(x+dx,z+dz,1.65);for(const dx of [-3,3]){box(0x747568,x+dx,y+1.05,z,.55,2.1,5.2);for(let i=0;i<6;i++)box(0xa39e89,x+dx,y+2.2,z-2.2+i*.88,.65,.35,.45);}box(0x747568,x,y+1.05,z-2.6,6,2.1,.55);for(let i=0;i<7;i++)box(0x999586,x-2.7+i*.9,y+2.2,z-2.6,.5,.35,.65);house(x,z-1,1.35);for(const dx of [-2.15,2.15])box(0x747568,x+dx,y+1,z+2.6,1.65,2,.55);box(0x756855,x,y+2.15,z+2.6,2.8,.48,.65);}
  if(kind==='red'){for(let i=0;i<7;i++){const a=i*2.4;deadTree(x+Math.cos(a)*2.4,z+Math.sin(a)*2.4,2.1);}part('rock',0x96594b,x,y+1,z,1.5,2,1.5,.4);}
  if(kind==='frostbite'){box(0x9aafbd,x,y+.25,z,11,.5,9);for(const dx of [-4,4])for(const dz of [-3.2,3.2]){tower(x+dx,z+dz,2.1);const yy=elevation(x+dx,z+dz);part('cone',0x536b83,x+dx,yy+6.35,z+dz,1.8,2.6,1.8);part('cone',0xd9e4e9,x+dx,yy+7.1,z+dz,1.1,1.1,1.1);}for(const dx of [-4,4])box(0x8b9aa6,x+dx,y+1.5,z,.65,3,6.4);box(0x8b9aa6,x,y+1.5,z-3.2,8,3,.65);box(0x687e8e,x,y+2.3,z,4.5,4.6,3.6);part('roof',0x526b82,x,y+5.6,z,3.4,2,3.4,Math.PI/4);for(const dx of [-2.6,2.6])box(0x9bacb7,x+dx,y+1.3,z+3.2,2.8,2.6,.7);for(let i=0;i<10;i++){const a=i*.628;tree(x+Math.cos(a)*7,z+Math.sin(a)*5.5,2.5,0xa3b5bc);}}
  if(kind==='demon'){for(let i=0;i<3;i++)box(0x49404f,x,y+.2+i*.31,z,7-i*.65,.38,6-i*.75);for(const dx of [-2.15,2.15]){box(0x75657e,x+dx,y+2.8,z,1.1,3.6,1.3);box(0x554862,x+dx,y+4.65,z,1.4,.32,1.5);part('cone',0x41364b,x+dx,y+5.5,z,.8,1.5,.8);}box(0x66566f,x,y+4.1,z,5.2,.65,1.35);box(0x262331,x,y+2.45,z-.45,3.2,3.1,.5);for(const dx of [-1.52,1.52])box(0xa27fbb,x+dx,y+2.6,z+.28,.1,2.4,.12);for(let i=0;i<8;i++){const a=i*Math.PI/4;part('rock',0x55465e,x+Math.cos(a)*4.2,elevation(x+Math.cos(a)*4.2,z+Math.sin(a)*4.2)+.9,z+Math.sin(a)*4.2,.4,1.2,.48,a);}}
 }
 for(const {kind,colors,m} of batches.values()){const mesh=new T.InstancedMesh(geo[kind],new T.MeshStandardMaterial({color:0xffffff,flatShading:true,roughness:.94}),m.length);const tint=new T.Color();m.forEach((v,i)=>{mesh.setMatrixAt(i,v);mesh.setColorAt(i,tint.setHex(colors[i]));});mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);}
 return scene;
}
export function mountWorldAtlas(stage,getQuality=()=> 'medium'){
 stage.classList.add('atlas-3d');stage.setAttribute('aria-label','Draggable regional world map');
 const style=document.createElement('style');style.textContent=
 '#travel-panel .world-layout{max-width:none;display:block;position:relative}#travel-panel header,#travel-panel .world-legend{max-width:1500px}.world-atlas.atlas-3d{height:clamp(340px,78dvh,900px);min-height:0;aspect-ratio:auto;touch-action:none;cursor:grab;background:radial-gradient(ellipse at 50% 40%,#56634b,#24372f);user-select:none}.atlas-3d.dragging{cursor:grabbing}.atlas-3d canvas{position:absolute;inset:0;width:100%;height:100%;z-index:0}.atlas-3d .atlas-markers{position:absolute;inset:0;pointer-events:none;z-index:1}.world-atlas.atlas-3d [data-zone]{left:0;top:0;max-width:none;transform:translate(-50%,-100%);pointer-events:auto;gap:2px;padding:5px 9px;background:#16231dd9;border:1px solid var(--zone-color);border-radius:5px;font-size:12px;box-shadow:0 3px 9px #0009;white-space:nowrap}.atlas-3d [data-zone] b{color:var(--zone-color)}.world-atlas.atlas-3d [data-zone] small{font-size:10px;color:#d3dac7;white-space:nowrap}.world-atlas.atlas-3d [data-zone][aria-pressed=true]{background:#3c4436;outline:2px solid #f4e7b3;z-index:3}.atlas-3d [data-zone].current-location{box-shadow:0 0 0 2px #d3e9a3,0 4px 12px #0009}.atlas-3d .atlas-pin{position:absolute;top:100%;left:50%;transform:translateX(-50%);height:10px;width:10px;border-radius:50%;background:var(--zone-color);border:2px solid #1b211d}.atlas-3d .atlas-tools{position:absolute;right:10px;bottom:12px;z-index:4;display:flex;gap:6px}.atlas-3d .atlas-tools button{min-height:40px;min-width:42px;background:#17221beb}.atlas-3d .atlas-compass{position:absolute;top:10px;left:10px;z-index:2;color:#e5d2a3;font:700 12px Georgia,serif;pointer-events:none}.atlas-3d .atlas-notice{position:absolute;bottom:14px;left:10px;max-width:45%;font-size:11px;color:#e2d8bc;z-index:2;pointer-events:none}#travel-enter:disabled{opacity:.55;cursor:not-allowed}@media(max-width:680px){.world-atlas.atlas-3d{height:72dvh;min-height:235px}.world-atlas.atlas-3d [data-zone]{font-size:10px;padding:4px 5px}.world-atlas.atlas-3d [data-zone] small{font-size:9px}.atlas-3d .atlas-tools{bottom:8px;right:8px}}';
 document.head.append(style);
 stage.replaceChildren();
 const markerLayer=document.createElement('div');markerLayer.className='atlas-markers';
 const buttons={};for(const [id,p] of Object.entries(ATLAS_ZONES)){const b=document.createElement('button');b.type='button';b.dataset.zone=id;b.setAttribute('aria-pressed','false');b.style.setProperty('--zone-color',colors[p.tier]);const pin=document.createElement('i');pin.className='atlas-pin';pin.setAttribute('aria-hidden','true');const name=document.createElement('b');name.textContent=p.name;const sub=document.createElement('small');b.append(pin,name,sub);markerLayer.append(b);buttons[id]=b;b.hidden=!!p.secret;}
 const tools=document.createElement('div');tools.className='atlas-tools';tools.innerHTML='<button type="button" data-atlas="out" aria-label="Zoom out">−</button><button type="button" data-atlas="in" aria-label="Zoom in">+</button><button type="button" data-atlas="overview" aria-label="Show all locations">All</button><button type="button" data-atlas="center">Locate</button>';
 const compass=document.createElement('span');compass.className='atlas-compass';compass.textContent='↑ N  •  REGIONAL ATLAS';
 const notice=document.createElement('span');notice.className='atlas-notice';notice.textContent='Drag to explore • Scroll or pinch to zoom';
 stage.append(markerLayer,tools,compass,notice);
 let renderer=null,scene=null,active=false,current='home',failed=false,discovered=false,zoom=1,cx=0,cz=0,aspect=1,half=42,width=1,height=1,renderWidth=0,renderHeight=0;
 const camera=new T.OrthographicCamera(-42,42,42,-42,.1,250);
 const points=new Map();let drag=false,last=null,suppressUntil=0,pendingDraw=0;
 function queueDraw(){if(!active||pendingDraw)return;pendingDraw=requestAnimationFrame(()=>{pendingDraw=0;draw();});}
 function syncQuality(){if(!renderer||failed)return;const q=qualityConfig(getQuality(),window.devicePixelRatio,renderer.capabilities.maxTextureSize,renderer.capabilities.getMaxAnisotropy());const enabled=Boolean(q.shadowSize),changed=renderer.shadowMap.enabled!==enabled;renderer.shadowMap.enabled=enabled;if(renderer.getPixelRatio()!==q.pixelRatio){renderer.setPixelRatio(q.pixelRatio);renderWidth=renderHeight=0;}scene.traverse(o=>{if(!o.isDirectionalLight||!o.castShadow)return;if(!enabled||o.shadow.mapSize.x!==q.shadowSize||o.shadow.mapSize.y!==q.shadowSize){o.shadow.map?.dispose();o.shadow.map=null;if(enabled)o.shadow.mapSize.set(q.shadowSize,q.shadowSize);}o.shadow.needsUpdate=enabled;});if(changed)scene.traverse(o=>{if(o.material)for(const m of [].concat(o.material))m.needsUpdate=true;});renderer.shadowMap.needsUpdate=enabled;}

 function setCamera(){camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.position.set(cx+28,56,cz+94);camera.lookAt(cx,2,cz);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);}
 function draw(){if(!active)return;width=Math.max(1,stage.clientWidth);height=Math.max(1,stage.clientHeight);aspect=width/height;half=Math.max(30,47/aspect)/zoom;setCamera();
  if(renderer&&!failed){try{if(renderWidth!==width||renderHeight!==height){renderer.setSize(width,height,false);renderWidth=width;renderHeight=height;}renderer.render(scene,camera);}catch(e){failed=true;renderer.domElement.hidden=true;notice.textContent='3D unavailable • Location map remains usable';console.warn('Atlas render failed',e);}}
  for(const [id,p] of Object.entries(ATLAS_ZONES)){const marker=buttons[id];marker.hidden=!atlasVisible(id,discovered);if(marker.hidden)continue;const v=new T.Vector3(p.x,elevation(p.x,p.z)+(p.kind==='mountains'?6:p.kind==='home'?6.3:p.kind==='forest'||p.kind==='yellow'?7:p.kind==='frostbite'?8:p.kind==='demon'?6.5:p.kind==='knight'?5.5:5.4),p.z).project(camera),x=(v.x+1)*width/2,y=(1-v.y)*height/2;const b=buttons[id];b.style.left=x+'px';b.style.top=y+'px';b.style.visibility=x<-35||x>width+35||y<10||y>height+45?'hidden':'visible';if(zoom<=1.05&&width>600){const bw=b.offsetWidth||110,bh=b.offsetHeight||36;b.style.left=clamp(x,bw/2+5,width-bw/2-5)+'px';b.style.top=clamp(y,bh+8,height-48)+'px';}}
 }
 function focus(id){const p=ATLAS_ZONES[id]||ATLAS_ZONES.home;cx=p.x;cz=p.z;draw();}
 function zoomBy(f){zoom=clamp(zoom*f,.65,2.7);queueDraw();}
 function open(id,revealed=false){current=id;active=true;setDiscovered(revealed);zoom=stage.clientWidth<600?1.55:1;cx=0;cz=-2;
  if(!renderer&&!failed){try{scene=buildScene(discovered);renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;renderer.domElement.hidden=true;notice.textContent='3D unavailable • Location map remains usable';});stage.prepend(renderer.domElement);}catch(e){failed=true;console.warn('World atlas 3D unavailable',e);notice.textContent='3D unavailable • Location map remains usable';}}
  syncQuality();draw();if(stage.clientWidth<600)focus(current);
 }
 function setDiscovered(value){const next=value===true;if(next===discovered)return;discovered=next;if(renderer&&!failed){const old=scene;scene=buildScene(discovered);const geometries=new Set(),materials=new Set(),textures=new Set();old.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)geometries.add(o.geometry);if(o.material){for(const m of [].concat(o.material)){materials.add(m);if(m.map)textures.add(m.map);}}if(o.shadow?.map)o.shadow.map.dispose();});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());syncQuality();}draw();}
 function close(){active=false;if(pendingDraw){cancelAnimationFrame(pendingDraw);pendingDraw=0;}points.clear();last=null;drag=false;stage.classList.remove('dragging');}
 stage.addEventListener('wheel',e=>{if(!active)return;e.preventDefault();zoomBy(Math.exp(-clamp(e.deltaY,-180,180)*.002));},{passive:false});
 function state(){const a=[...points.values()];return a.length===1?{x:a[0].x,y:a[0].y,d:0}:{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)};}
 stage.addEventListener('pointerdown',e=>{if(!active||e.target.closest('.atlas-tools')||e.button>0||points.size>=2)return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});last=state();if(points.size>1){drag=true;stage.classList.add('dragging');}});
 stage.addEventListener('pointermove',e=>{if(!points.has(e.pointerId))return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});const s=state();if(!last){last=s;return;}const dx=s.x-last.x,dy=s.y-last.y;
  if(!drag&&Math.hypot(dx,dy)<6)return;
  drag=true;stage.classList.add('dragging');try{stage.setPointerCapture(e.pointerId);}catch{}
  if(s.d>0&&last.d>0)zoom=clamp(zoom*s.d/last.d,.65,2.7);
  const scale=2*half/height,along=dy*scale*2.08;cx=clamp(cx-dx*scale*.958-along*.286,-45,45);cz=clamp(cz+dx*scale*.286-along*.958,-36,36);last=s;queueDraw();
 });
 function finish(e){if(!points.has(e.pointerId))return;points.delete(e.pointerId);if(drag)suppressUntil=performance.now()+350;last=points.size?state():null;if(!points.size){drag=false;stage.classList.remove('dragging');}}
 stage.addEventListener('pointerup',finish);stage.addEventListener('pointercancel',finish);stage.addEventListener('lostpointercapture',e=>{if(e.target===stage)finish(e);});
 stage.addEventListener('pointerleave',e=>{if(!stage.hasPointerCapture(e.pointerId))finish(e);});
 stage.addEventListener('click',e=>{if(performance.now()<suppressUntil&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();}},true);
 tools.addEventListener('click',e=>{const action=e.target.closest('[data-atlas]')?.dataset.atlas;if(action==='in')zoomBy(1.25);if(action==='out')zoomBy(.8);if(action==='center')focus(current);if(action==='overview'){zoom=1;cx=0;cz=-2;draw();}});
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(queueDraw).observe(stage);else window.addEventListener('resize',queueDraw);
 return {open,close,draw,setDiscovered,focus};
}
