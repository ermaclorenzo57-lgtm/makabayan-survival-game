// Original playable settlement. Dimensions in world units, +Z is the southern gate.
export const KNIGHT_SIZE=48,KNIGHT_SPAWN=Object.freeze({x:0,z:19,rotation:Math.PI}),COMMANDER=Object.freeze({x:0,z:-10.5});
export const validKnightPosition=p=>!!p&&[p.x,p.z,p.rotation].every(Number.isFinite)&&Math.abs(p.x)<=24&&Math.abs(p.z)<=24&&Math.abs(p.rotation)<=1e6;
export const KNIGHT_RECTS=Object.freeze([
 // perimeter: southern gate has a 6-unit opening
 [-20,0,1.2,40],[20,0,1.2,40],[0,-20,40,1.2],[-11.5,20,17,1.2],[11.5,20,17,1.2],
 // four towers
 [-20,-20,4.2,4.2],[20,-20,4.2,4.2],[-20,20,4.2,4.2],[20,20,4.2,4.2],
 [-4.8,20,3,3],[4.8,20,3,3],
 // grand hall, rear-wall and side walls of open-front barracks, service store
 [0,-16.5,15,6],[-15,-10,6,9],[15,-10,6,9],
 [-15,4,6,7],[15,4,6,7],
 // dummy footprints and decorative installations
 ...[-12,-8,-4,4,8,12].map(x=>[x,6.5,.82,.82]),
 ...[-5.5,5.5].flatMap(x=>[-9,-2,12].map(z=>[x,z,.85,.85])),
  [-10,14,2.5,1.2],[10,14,2.5,1.2]
].map(Object.freeze));
export function knightBlocked(x,z,r=.19){return KNIGHT_RECTS.some(([cx,cz,w,d])=>Math.hypot(Math.max(0,Math.abs(x-cx)-w/2),Math.max(0,Math.abs(z-cz)-d/2))<r);}
// Keep the moving NPC footprint separate from stationary masonry.
export function commanderBlocked(x,z,r,npc,from){const d=Math.hypot(x-npc.x,z-npc.z),limit=.525+r;if(d>=limit)return false;return !from||d<=Math.hypot(from.x-npc.x,from.z-npc.z)+1e-6;}
export function knightDistrict(x,z){if(z>17)return 'South Gate';if(z<-7&&Math.abs(x)<8)return 'Oathkeeper Court';if(Math.abs(x)>11&&z<-4)return 'Barracks';if(Math.abs(x)>11&&z<8)return 'Supply wings';if(z>2&&z<12)return 'Training yard';return 'Parade courtyard';}
export function drawKnightMinimap(ctx,toPixel,scale){ctx.fillStyle='#91857a';for(const [x,z,w,d] of KNIGHT_RECTS)ctx.fillRect(toPixel(x-w/2),toPixel(z-d/2),w*scale,d*scale);/* NPC marker is drawn live by world.js. */}
export function buildKnightArea(T,scene){
 const root=new T.Group();root.name='Varkhen — Oathkeeper Citadel';scene.add(root);
 const y0=.12, batches=new Map(),dummy=new T.Object3D(),color=new T.Color();
 const geos={box:new T.BoxGeometry(1,1,1),round:new T.CylinderGeometry(1,1,1,12),cone:new T.ConeGeometry(1,1,8),sphere:new T.SphereGeometry(1,12,8),ring:new T.TorusGeometry(1,.065,6,24)};
 const mat={stone:new T.MeshStandardMaterial({color:0xffffff,roughness:.94}),wood:new T.MeshStandardMaterial({color:0xffffff,roughness:.91}),iron:new T.MeshStandardMaterial({color:0xffffff,roughness:.52,metalness:.35}),cloth:new T.MeshStandardMaterial({color:0xffffff,roughness:1,side:T.DoubleSide}),glow:new T.MeshStandardMaterial({color:0xffffff,emissive:0xffa23a,emissiveIntensity:1.7,roughness:.65})};
 const tones=[0x797971,0x77746d,0x89847a,0x686b66,0x948a7a,0x807b70];let seed=4891;
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const pick=a=>a[Math.floor(rng()*a.length)];
 function part(kind,m,c,x,y,z,w,h,d,ry=0,rx=0,rz=0){const key=kind+':'+m;if(!batches.has(key))batches.set(key,{kind,m,parts:[]});dummy.position.set(x,y+y0,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();batches.get(key).parts.push({matrix:dummy.matrix.clone(),c});}
 const box=(m,c,x,y,z,w,h,d,ry=0,rx=0,rz=0)=>part('box',m,c,x,y,z,w,h,d,ry,rx,rz);
 const cylinder=(m,c,x,y,z,r,h,ry=0,rx=0,rz=0)=>part('round',m,c,x,y,z,r,h,r,ry,rx,rz);
 function masonry(x,z,w,d,h){
  box('stone',0x52534f,x,h/2,z,w,h,d);
  const rows=Math.ceil(h/.43);
  for(let row=0;row<rows;row++){const yy=(row+.5)*h/rows;
   if(w>=d){const n=Math.ceil(w/.85);for(let k=0;k<n;k++){let xx=x-w/2+(k+.5)*w/n;box('stone',pick(tones),xx,yy,z,w/n-.028,h/rows-.025,d+.025);}}
   else {const n=Math.ceil(d/.85);for(let k=0;k<n;k++){let zz=z-d/2+(k+.5)*d/n;box('stone',pick(tones),x,yy,zz,w+.025,h/rows-.025,d/n-.028);}}
  }
 }
 function crenels(x,z,w,d,h){box('stone',0xa09887,x,h+.08,z,w+.22,.16,d+.22);if(w>=d){for(let u=-w/2+.38;u<w/2;u+=1.15)box('stone',0x807c72,x+u,h+.42,z,.66,.68,d+.1);}else for(let u=-d/2+.38;u<d/2;u+=1.15)box('stone',0x807c72,x,h+.42,z+u,w+.1,.68,.66);}
 // Paving: varied flagstones and inset dark border; zero-height walkable court.
 for(let iz=-19;iz<=19;iz++)for(let ix=-19;ix<=19;ix++){
  const main=Math.abs(ix)<=3||iz<-7||iz>13,training=iz>=2&&iz<=11&&Math.abs(ix)<=13&&Math.abs(ix)>3;
  if(training){box('stone',pick([0x85745e,0x918169,0x7c6f5d]),ix,.012,iz,.99,.025,.99);continue;}
  box('stone',pick(main?[0x9a9385,0xaaa18e,0x8a877d,0x827d72]:[0x77766e,0x797b71,0x878477,0x6f7168]),ix,.012,iz,.985,.025,.985);
 }
 for(const [x,z,w,d] of KNIGHT_RECTS.slice(0,5)){masonry(x,z,w,d,3.4);crenels(x,z,w,d,3.4);}
 function tower(x,z,w=4.2,h=5.7){
  masonry(x,z,w,w,h);box('stone',0xa29985,x,.26,z,w+.3,.52,w+.3);box('stone',0xa29985,x,h-.6,z,w+.3,.2,w+.3);
  box('stone',0x6a6960,x,h+.06,z,w+.42,.24,w+.42);
  for(const a of [-1,1])for(const b of [-1,1])box('stone',0x8a8274,x+a*(w/2-.27),h+.52,z+b*(w/2-.27),.7,.8,.7);
  for(const a of [-1,1]){box('stone',0x242c2c,x,h*.56,z+a*(w/2+.01),.17,1.08,.035);box('stone',0x242c2c,x+a*(w/2+.01),h*.56,z,.035,1.08,.17);}
 }
 for(const x of [-20,20])for(const z of [-20,20])tower(x,z);
 tower(-4.8,20,3,4.65);tower(4.8,20,3,4.65);
 // Gate arch is above the walking corridor.
 box('stone',0x77756d,0,4.3,20,6.6,.65,1.5);box('stone',0xa59a85,0,4.7,20,7.2,.18,1.8);
 function banner(x,z,height,angle=0){
  const group=new T.Group();group.position.set(x,y0,z);group.rotation.y=angle;root.add(group);
  const pole=new T.Mesh(new T.CylinderGeometry(.055,.075,height,8),mat.iron.clone());pole.material.color.setHex(0x504d42);pole.position.y=height/2;group.add(pole);
  const canvas=document.createElement('canvas');canvas.width=128;canvas.height=256;const c=canvas.getContext('2d');
  c.fillStyle='#57232d';c.fillRect(0,0,128,256);c.fillStyle='#b99b62';c.fillRect(6,0,3,256);c.fillRect(119,0,3,256);c.fillRect(0,8,128,3);c.fillStyle='#d9bb78';c.beginPath();c.moveTo(64,44);c.lineTo(91,73);c.lineTo(75,138);c.lineTo(64,157);c.lineTo(53,138);c.lineTo(37,73);c.closePath();c.fill();c.fillStyle='#57232d';c.beginPath();c.moveTo(64,60);c.lineTo(77,78);c.lineTo(64,127);c.lineTo(51,78);c.closePath();c.fill();c.font='bold 13px serif';c.textAlign='center';c.fillStyle='#dec18a';c.fillText('OATHKEEPER',64,187);c.fillText('ORDER',64,205);
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
  const geo=new T.PlaneGeometry(1.16,2.45,8,12),p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin((p.getX(i)+.58)*8)*.055);geo.computeVertexNormals();
  const flag=new T.Mesh(geo,new T.MeshStandardMaterial({map:tex,roughness:1,side:T.DoubleSide}));flag.position.set(.61,height-1.42,.02);flag.castShadow=true;group.add(flag);
 }
 function lantern(x,z){cylinder('stone',0x827b6d,x,.20,z,.39,.4);cylinder('iron',0x514b40,x,.78,z,.085,1.1);cylinder('iron',0x48403a,x,1.37,z,.32,.19);part('cone','glow',0xffb651,x,1.63,z,.16,.42,.16);for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5])cylinder('iron',0x6c5a45,x+Math.cos(a)*.25,1.53,z+Math.sin(a)*.25,.024,.38);}
 for(const x of [-5.5,5.5])for(const z of [-9,-2,12]){lantern(x,z);if(z!==-2)banner(x+(x<0?-.48:.48),z,3.5,x<0?.18:-.18);}
 // Grand hall: tall masonry facade, flanking buttresses, pointed glass tracery,
 // deep inset entrance and ceremonial crest. Building is a non-enterable backdrop.
 masonry(0,-16.5,15,6,4.9);box('stone',0xa19a85,0,5,-16.5,15.3,.26,6.3);
 function gable(x,z,w,d,h,roofH){for(const side of [-1,1])box('wood',0x393e40,x+side*w/4,h+roofH/2,z,Math.hypot(w/2,roofH)+.24,.16,d+.35,0,0,-side*Math.atan2(roofH,w/2));box('iron',0x56534d,x,h+roofH,z,.14,.16,d+.45);}
 gable(0,-16.5,15,6,5.12,2.45);
 for(const x of [-7,-4.6,4.6,7]){box('stone',0xaaa08c,x,2.45,-13.43,.48,4.9,.45);box('stone',0x716e64,x,.26,-13.22,.82,.52,.7);}
 for(const x of [-5,-2.8,2.8,5]){
  box('stone',0x3b3531,x,3.25,-13.445,1.02,1.93,.08);
  box('glow',0xc68b49,x,3.25,-13.37,.74,1.58,.05);
  box('iron',0x524a40,x,3.25,-13.31,.07,1.65,.045);box('iron',0x524a40,x,3.28,-13.31,.76,.065,.045);
  box('stone',0xa29885,x,4.23,-13.32,1.08,.24,.16,0,0,Math.PI/4);
 }
 box('wood',0x453b35,0,1.4,-13.42,2.35,2.8,.17);for(const x of [-1.26,1.26])box('stone',0xa29885,x,1.45,-13.22,.31,2.9,.35);box('stone',0xa29885,0,3.0,-13.22,2.85,.35,.35);
 for(const x of [-.56,.56])box('iron',0x806a46,x,1.43,-13.28,.05,2.65,.06);
 box('cloth',0x512631,0,4.22,-13.26,1.7,1.12,.05);box('iron',0xc2a46d,0,4.2,-13.20,.56,.56,.04,0,0,Math.PI/4);
 // Symmetric barracks and stores, with masonry trim, pitched roofs, shutters
 // and visible front awnings. Exterior footprint deliberately non-enterable.
 function wing(x,z,w,d,name){
  masonry(x,z,w,d,2.8);box('stone',0x9b917e,x,2.82,z,w+.19,.2,d+.2);gable(x,z,w,d,2.96,1.35);
  const front=z+d/2;for(const dx of [-1.65,1.65]){box('wood',0x3f3a30,x+dx,1.6,front+.045,.84,1.06,.09);for(const u of [-.32,0,.32])box('wood',0x987c52,x+dx+u,1.6,front+.10,.07,1.06,.04);}
  box('wood',0x44382c,x,1.03,front+.07,1.05,2.06,.12);box('stone',0x988d78,x,2.22,front+.12,1.4,.2,.25);
  box('cloth',0x733740,x,2.42,front+.46,2.6,.10,.9,0,-.19);
  for(const dx of [-1.15,1.15])cylinder('wood',0x745b42,x+dx,1.18,front+.88,.07,2.36);
  box('wood',0x67523e,x,2.68,front+.09,1.74,.26,.12);
  const c=document.createElement('canvas');c.width=256;c.height=64;const ctx=c.getContext('2d');ctx.fillStyle='#3e3026';ctx.fillRect(0,0,256,64);ctx.strokeStyle='#b59a6b';ctx.lineWidth=5;ctx.strokeRect(4,4,248,56);ctx.font='bold 27px serif';ctx.fillStyle='#e3cba0';ctx.textAlign='center';ctx.fillText(name,128,43);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const sign=new T.Mesh(new T.PlaneGeometry(1.7,.40),new T.MeshStandardMaterial({map:tex,roughness:1}));sign.position.set(x,y0+2.68,front+.16);root.add(sign);
 }
 wing(-15,-10,6,9,'WEST BARRACKS');wing(15,-10,6,9,'EAST BARRACKS');wing(-15,4,6,7,'SUPPLY HALL');wing(15,4,6,7,'ORDER ARCHIVE');
 // Straw practice mannequins are scenery, not an attack mechanic.
 for(const x of [-12,-8,-4,4,8,12]){
  const z=6.5;cylinder('wood',0x6b5139,x,.12,z,.35,.24);cylinder('wood',0x6d5135,x,.78,z,.09,1.4);
  part('sphere','wood',0xc3a263,x,1.1,z,.32,.47,.22);part('sphere','wood',0xcdb17b,x,1.69,z,.20,.24,.20);
  box('wood',0x876846,x,.99,z,.92,.12,.14);
  for(const yy of [.91,1.28])cylinder('cloth',0x6d4d39,x,yy,z,.29,.055);
  part('round','wood',0x96744d,x,1.16,z+.235,.22,.06,.22,0,Math.PI/2);
  part('ring','cloth',0x78434a,x,1.16,z+.28,.16,.16,.16);
 }
 // Benches, crates, barrels and landscaped planters.
 for(const x of [-10,10]){box('wood',0x8d704c,x,.49,14,2.5,.18,1.2);for(const a of [-.95,.95])box('wood',0x594836,x+a,.24,14,.19,.48,.87);}
 for(const x of [-18,18])for(const z of [-2,12,16]){cylinder('wood',0x795d40,x,.45,z,.35,.9);for(const h of [.15,.75])cylinder('iron',0x4e4b42,x,h,z,.36,.08);box('wood',0x876c4a,x+(x<0?1:-1),.3,z,.63,.6,.64);}
 for(const [x,z] of [[-9,-5],[9,-5],[-9,0],[9,0]]){box('stone',0x8c897a,x,.20,z,1.35,.4,1.1);box('stone',0x564d3e,x,.43,z,1.14,.08,.9);for(let j=0;j<6;j++)part('sphere','cloth',pick([0x4b6442,0x617746,0x657c4d]),x+(rng()-.5)*.8,.58+rng()*.23,z+(rng()-.5)*.55,.25,.22,.25);}
 for(const {kind,m,parts} of batches.values()){const mesh=new T.InstancedMesh(geos[kind],mat[m],parts.length);parts.forEach((p,i)=>{mesh.setMatrixAt(i,p.matrix);mesh.setColorAt(i,color.setHex(p.c));});mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.castShadow=m!=='glow';mesh.receiveShadow=true;mesh.computeBoundingSphere();root.add(mesh);}
 const commander=new T.Group();commander.position.set(COMMANDER.x,y0,COMMANDER.z);root.add(commander);
 // A clear label remains even if model loading fails; no substitute character.
 const c=document.createElement('canvas');c.width=512;c.height=112;const ctx=c.getContext('2d');ctx.fillStyle='#1b221fe8';ctx.fillRect(0,0,512,112);ctx.strokeStyle='#c4a46d';ctx.lineWidth=5;ctx.strokeRect(4,4,504,104);ctx.textAlign='center';ctx.fillStyle='#e5c98c';ctx.font='bold 40px serif';ctx.fillText('VARKHEN',256,48);ctx.fillStyle='#e5ddc9';ctx.font='24px serif';ctx.fillText('THE DARK KNIGHT',256,86);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const label=new T.Sprite(new T.SpriteMaterial({map:tex,depthWrite:false}));label.scale.set(2.85,.62,1);label.position.y=2.45;commander.add(label);
 let mixer=null,loaded=false,idleAction=null,castAction=null,castRemaining=0,walkAction=null,runAction=null,motionAction=null;
 const ward=new T.Group();ward.visible=false;ward.position.set(COMMANDER.x,y0+.05,COMMANDER.z+1.3);root.add(ward);
 const wardMaterial=new T.MeshStandardMaterial({color:0xe6bd73,emissive:0xe6bd73,emissiveIntensity:.85,transparent:true,opacity:.8,depthWrite:false});
 for(const r of [1.05,1.33]){const ring=new T.Mesh(new T.TorusGeometry(r,.018,6,48),wardMaterial);ring.rotation.x=-Math.PI/2;ward.add(ring);}
 const crystal=new T.Mesh(new T.OctahedronGeometry(.26),wardMaterial);crystal.position.y=.95;ward.add(crystal);
 let wardTime=0;
 function setWard(rune){ward.visible=Boolean(rune);if(!rune)return;ward.position.set(commander.position.x,y0+.05,commander.position.z);if(motionAction){motionAction.stop();motionAction=null;}wardMaterial.color.setHex(rune.color);wardMaterial.emissive.setHex(rune.color);wardTime=0;if(castAction){idleAction?.fadeOut(.18);castAction.stopFading().reset().setEffectiveWeight(1).fadeIn(.18).play();castRemaining=castAction.getClip().duration;}}
 function finishWard(){ward.visible=false;castRemaining=0;if(castAction)castAction.stop();if(motionAction){motionAction.stop();motionAction=null;}if(idleAction)idleAction.stopFading().reset().setEffectiveWeight(1).play();}
 function resetDuel(){finishWard();commander.position.set(COMMANDER.x,y0,COMMANDER.z);commander.rotation.y=0;}
 function moveDuel(event,dt,player){if(castRemaining>0)return;const p=commander.position,dx=event.x-p.x,dz=event.z-p.z,dist=Math.hypot(dx,dz);if(dist<.001)return;const amount=Math.min(dist,dt*(event.run?2.6:1.45));const x=p.x+dx/dist*amount,z=p.z+dz/dist*amount;if(knightBlocked(x,z,.525)||commanderBlocked(x,z,.125,player,p)){stopDuelMove();return;}p.set(x,y0,z);const angle=Math.atan2(dx,dz);commander.rotation.y+=Math.atan2(Math.sin(angle-commander.rotation.y),Math.cos(angle-commander.rotation.y))*Math.min(1,dt*10);const action=event.run?runAction:walkAction;if(action&&action!==motionAction){motionAction?.stop();idleAction?.stop();action.reset().setEffectiveWeight(1).play();motionAction=action;}}
 function stopDuelMove(){if(motionAction){motionAction.stop();motionAction=null;if(!castRemaining)idleAction?.reset().setEffectiveWeight(1).play();}}
 async function load(){
  const {GLTFLoader}=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js');
  const bytes=new Uint8Array(9215108);let offset=0;
  for(let i=0;i<13;i++){const r=await fetch('./assets/varkhen/part-'+String(i).padStart(2,'0')+'.bin');if(!r.ok)throw Error('Knight asset part '+i+' failed');const data=new Uint8Array(await r.arrayBuffer());if(offset+data.length>bytes.length)throw Error('Knight asset size');bytes.set(data,offset);offset+=data.length;}
  if(offset!==bytes.length||new DataView(bytes.buffer).getUint32(0,true)!==0x46546c67)throw Error('Knight GLB invalid');
  const gltf=await new GLTFLoader().parseAsync(bytes.buffer,'./assets/varkhen/');
  const model=gltf.scene;model.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
  if(!(size.y>.1)||!Number.isFinite(size.y))throw Error('Knight bounds invalid');const fit=new T.Group(),scale=1.85/size.y;fit.scale.setScalar(scale);fit.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);fit.add(model);commander.add(fit);
  model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.isSkinnedMesh)o.frustumCulled=false;}});
  const idle=gltf.animations.find(a=>a.name==='Idle'),cast=gltf.animations.find(a=>a.name==='Cast_Spell');if(idle){mixer=new T.AnimationMixer(model);idleAction=mixer.clipAction(idle);idleAction.play();const walk=gltf.animations.find(a=>a.name==='Walk'),run=gltf.animations.find(a=>a.name==='Run');if(walk)walkAction=mixer.clipAction(walk);if(run)runAction=mixer.clipAction(run);if(cast){castAction=mixer.clipAction(cast);castAction.setLoop(T.LoopOnce,1);castAction.clampWhenFinished=true;}}loaded=true;
 }
 load().catch(e=>{console.warn('Varkhen model unavailable',e);ctx.fillStyle='#1b221f';ctx.fillRect(8,62,496,42);ctx.fillStyle='#e5ddc9';ctx.font='24px serif';ctx.fillText('MODEL UNAVAILABLE',256,86);tex.needsUpdate=true;});
 return {setWard,finishWard,resetDuel,moveDuel,stopDuelMove,get position(){return commander.position;},blocked(x,z,r,from){return commanderBlocked(x,z,r,commander.position,from);},update(dt){if(mixer)mixer.update(dt);if(castRemaining>0){castRemaining-=dt;if(castRemaining<=0){castAction.stop();idleAction.stopFading().reset().setEffectiveWeight(1).play();ward.visible=false;}}if(ward.visible){wardTime+=dt;if(wardTime>2.4&&!castRemaining)ward.visible=false;crystal.rotation.y=wardTime*.85;crystal.position.y=.95+Math.sin(wardTime*2)*.08;wardMaterial.emissiveIntensity=.7+.25*Math.sin(wardTime*2);}},near(p){return Math.hypot(p.x-COMMANDER.x,p.z-COMMANDER.z)<2.6;},get loaded(){return loaded;}};
}
