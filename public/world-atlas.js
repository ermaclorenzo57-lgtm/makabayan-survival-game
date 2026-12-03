import * as T from 'three';
export const ATLAS_ZONES=Object.freeze({
 home:{name:'Home Woodland',x:0,z:21,tier:'green',kind:'home',description:'Your permanent sanctuary. Build, farm and store supplies here. 36 × 36 tiles.'},
 forest:{name:'Mossveil Forest',x:-23,z:8,tier:'green',kind:'forest',description:'Green expedition • 25 × 25 • Up to 82 Wood and 32 Rock • 3 supply chests.'},
 mountains:{name:'Greycrag Mountains',x:24,z:9,tier:'green',kind:'mountains',description:'Green expedition • 25 × 25 • Up to 30 Wood and 96 Rock • 3 supply chests.'},
 merchant:{name:'Merchant Area',x:-35,z:26,tier:'green',kind:'merchant',locked:true,description:'A future caravan trading settlement. Trading is not implemented yet.'},
 knight:{name:'Knight Area',x:35,z:27,tier:'green',kind:'knight',locked:true,description:'A future fortified outpost. Its activities are not available yet.'},
 yellow:{name:'Ashenwood Wilds',x:-24,z:-18,tier:'yellow',kind:'yellow',locked:true,description:'A future medium-difficulty expedition through amber woodland.'},
 red:{name:'Crimson Wastes',x:23,z:-18,tier:'red',kind:'red',locked:true,description:'A future high-difficulty expedition through desolate red hills.'},
 demon:{name:'Demon Tomb',x:0,z:-33,tier:'violet',kind:'demon',locked:true,description:'A sealed ancient tomb. The supernatural region is reserved for a future update.'}
});
export const canTravelAtlas=id=>Object.hasOwn(ATLAS_ZONES,id)&&!ATLAS_ZONES[id].locked;
const colors={green:'#9fc785',yellow:'#edca71',red:'#e88879',violet:'#c1a1ee'};
const links=[['home','forest'],['home','mountains'],['home','merchant'],['home','knight'],['forest','yellow'],['mountains','red'],['yellow','demon'],['red','demon']];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
const riverX=z=>8+3.8*Math.sin(z*.105)+1.7*Math.sin(z*.23);
function elevation(x,z){
 const hill=(cx,cz,h,s)=>h*Math.exp(-((x-cx)**2+(z-cz)**2)/s);
 const base=.6*Math.sin(x*.18)*Math.cos(z*.16)+.28*Math.sin(x*.4+z*.29)+hill(29,4,6,170)+hill(26,-22,3.5,160)+hill(-29,-20,2.4,200)+hill(-4,-36,2.6,100);
 const river=Math.exp(-((x-riverX(z))**2)/5);
 return base*(1-river)-.8*river;
}
function groundColor(x,z,r){
 let c=new T.Color(0x46553a);
 const mix=(cx,cz,s,hex)=>c.lerp(new T.Color(hex),Math.exp(-((x-cx)**2+(z-cz)**2)/s)*.93);
 mix(-25,5,320,0x263f2f);mix(27,5,230,0x666b61);mix(-24,-18,260,0x927044);mix(24,-20,260,0x79483d);mix(0,-33,145,0x49394e);
 c.multiplyScalar(.87+r*.24);return c;
}
function buildScene(){
 const scene=new T.Scene();scene.background=new T.Color(0x16231f);
 scene.add(new T.HemisphereLight(0xe6dfc0,0x29362f,2.1));
 const sun=new T.DirectionalLight(0xffe4bd,2.5);sun.position.set(-35,65,25);scene.add(sun);
 const rng=random(438712);
 const land=new T.PlaneGeometry(106,86,106,86);land.rotateX(-Math.PI/2);
 const pos=land.attributes.position,cols=[];
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);pos.setY(i,elevation(x,z));const c=groundColor(x,z,rng());cols.push(c.r,c.g,c.b);}
 land.setAttribute('color',new T.Float32BufferAttribute(cols,3));land.computeVertexNormals();
 scene.add(new T.Mesh(land,new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true})));
 function ribbon(points,width,color,lift=.08){
  const vertices=[],indices=[];
  for(let i=0;i<points.length;i++){const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1;
   for(const side of [-1,1]){const x=p[0]+side*dz/len*width/2,z=p[1]-side*dx/len*width/2;vertices.push(x,elevation(x,z)+lift,z);}
   if(i){const k=2*i;indices.push(k-2,k-1,k,k,k-1,k+1);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();
  scene.add(new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.93,side:T.DoubleSide})));
 }
 ribbon(Array.from({length:173},(_,i)=>{const z=-43+i*.5;return [riverX(z),z];}),2.15,0x426e71,.14);
 for(const [a,b] of links){const p=ATLAS_ZONES[a],q=ATLAS_ZONES[b];const points=Array.from({length:41},(_,i)=>{const t=i/40;return [p.x+(q.x-p.x)*t+1.7*Math.sin(t*Math.PI),p.z+(q.z-p.z)*t];});ribbon(points,.65,0x9b8860,.19);}
 const geo={box:new T.BoxGeometry(1,1,1),cone:new T.ConeGeometry(1,1,7),trunk:new T.CylinderGeometry(.65,1,1,7),rock:new T.IcosahedronGeometry(1,0),roof:new T.CylinderGeometry(0,1,1,4)};
 const batches=new Map(),obj=new T.Object3D();
 function part(kind,color,x,y,z,w,h,d,rot=0){const k=kind+':'+color;if(!batches.has(k))batches.set(k,{kind,color,m:[]});obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(0,rot,0);obj.updateMatrix();batches.get(k).m.push(obj.matrix.clone());}
 function box(c,x,y,z,w,h,d,rot=0){part('box',c,x,y,z,w,h,d,rot);}
 function tree(x,z,s,c){const y=elevation(x,z);part('trunk',0x544335,x,y+s*.52,z,s*.12,s*1.04,s*.12);for(let i=0;i<3;i++)part('cone',c,x,y+s*(.83+i*.39),z,s*(.48-i*.085),s*.85,s*(.48-i*.085),rng()*6.28);}
 function deadTree(x,z,s){const y=elevation(x,z);part('trunk',0x4a3330,x,y+s*.7,z,.14,s*1.4,.15);box(0x5d4034,x+.16,y+s*.95,z,.6,.12,.13,.4);box(0x604139,x-.15,y+s*1.2,z,.45,.12,.13,-.5);}
 for(let i=0;i<950;i++){const x=-51+rng()*102,z=-41+rng()*82;if(Math.abs(x-riverX(z))<2.1||Object.values(ATLAS_ZONES).some(p=>Math.hypot(x-p.x,z-p.z)<4.3))continue;
  if(links.some(([a,b])=>{const p=ATLAS_ZONES[a],q=ATLAS_ZONES[b],dx=q.x-p.x,dz=q.z-p.z,t=clamp(((x-p.x)*dx+(z-p.z)*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-p.x-dx*t,z-p.z-dz*t)<1.3;}))continue;
  const s=.7+rng()*1.25,y=elevation(x,z);
  if(x>12&&z<0){if(rng()<.48)deadTree(x,z,s);else part('rock',0x634b45,x,y+s*.25,z,s*.6,s*.48,s*.7,rng()*6);}
  else if(x>13&&z<16){part('rock',rng()<.5?0x85867d:0x565d58,x,y+s*.56,z,s*.85,s*1.16,s*.8,rng()*6);}
  else if(z<-27&&Math.abs(x)<12){part('rock',0x4b4159,x,y+s*.35,z,s*.6,s*.8,s*.48,rng()*6);}
  else if(rng()<.86)tree(x,z,s,x<-8&&z<-8?(rng()<.5?0x987442:0x79673c):(rng()<.5?0x354e36:0x536747));
  else part('rock',0x79786a,x,y+.2,z,.45,.36,.55,rng()*6);
 }
 function house(x,z,s){const y=elevation(x,z);box(0x9e8967,x,y+.58*s,z,1.5*s,1.16*s,1.2*s);part('roof',0x51453a,x,y+1.39*s,z,1.24*s,.8*s,1.24*s,Math.PI/4);box(0x3d342a,x,y+.34*s,z+.61*s,.32*s,.68*s,.06);box(0xc6a875,x-.48*s,y+.69*s,z+.615*s,.28*s,.3*s,.05);}
 function tower(x,z,s){const y=elevation(x,z);box(0x878575,x,y+1.25*s,z,s,2.5*s,s);for(const dx of [-.4,.4])for(const dz of [-.4,.4])box(0xa39e89,x+dx*s,y+2.68*s,z+dz*s,.26*s,.38*s,.26*s);box(0x3d433c,x,y+1.6*s,z+.51*s,.12*s,.36*s,.04);}
 for(const p of Object.values(ATLAS_ZONES)){const {x,z,kind}=p,y=elevation(x,z);
  if(kind==='home'){house(x,z,1.8);house(x-2.2,z+1.2,.85);}
  if(kind==='forest'||kind==='yellow'){for(let i=0;i<9;i++){const a=i*Math.PI*2/9;tree(x+Math.cos(a)*2.4,z+Math.sin(a)*2.4,1.5+rng(),kind==='yellow'?0xa28247:0x395c42);}}
  if(kind==='mountains'){for(let i=0;i<7;i++){const a=i*2.4,dx=Math.cos(a)*2.4,dz=Math.sin(a)*2.1,h=2+rng()*2.4;part('rock',i%2?0x999b91:0x727b75,x+dx,elevation(x+dx,z+dz)+h*.55,z+dz,1.4,h,1.4,a);}}
  if(kind==='merchant'){house(x-1.5,z,1);house(x+1.5,z,1);for(const dx of [-1.8,1.8]){box(0x6c5037,x+dx,y+.25,z+2,.9,.5,.7);part('roof',0x9c7851,x+dx,y+1,z+2,1,.85,1,Math.PI/4);}}
  if(kind==='knight'){for(const dx of [-2,2])for(const dz of [-1.8,1.8])tower(x+dx,z+dz,1.25);for(const dx of [-2,2])box(0x747568,x+dx,y+.8,z,.45,1.6,3.6);box(0x747568,x,y+.8,z-1.8,4,1.6,.45);}
  if(kind==='red'){for(let i=0;i<7;i++){const a=i*2.4;deadTree(x+Math.cos(a)*2.4,z+Math.sin(a)*2.4,2.1);}part('rock',0x96594b,x,y+1,z,1.5,2,1.5,.4);}
  if(kind==='demon'){box(0x49404f,x,y+.25,z,5,.5,4);for(const dx of [-1.7,1.7]){box(0x75657e,x+dx,y+1.8,z,.7,3.1,.9);part('cone',0x41364b,x+dx,y+3.65,z,.6,1.1,.6);}box(0x66566f,x,y+3.1,z,4,.65,1);box(0x262331,x,y+1.4,z-.45,2.5,2.5,.5);}
 }
 for(const {kind,color,m} of batches.values()){const mesh=new T.InstancedMesh(geo[kind],new T.MeshStandardMaterial({color,flatShading:true,roughness:.94}),m.length);m.forEach((v,i)=>mesh.setMatrixAt(i,v));mesh.computeBoundingSphere();scene.add(mesh);}
 return scene;
}
export function mountWorldAtlas(stage){
 stage.classList.add('atlas-3d');stage.setAttribute('aria-label','Draggable regional world map');
 const style=document.createElement('style');style.textContent=
 '#travel-panel .world-layout{max-width:1500px;grid-template-columns:minmax(0,1fr) 255px;gap:12px}#travel-panel header,#travel-panel .world-legend{max-width:1500px}.world-atlas.atlas-3d{height:clamp(340px,74dvh,800px);min-height:0;aspect-ratio:auto;touch-action:none;cursor:grab;background:radial-gradient(ellipse at 50% 40%,#56634b,#24372f);user-select:none}.atlas-3d.dragging{cursor:grabbing}.atlas-3d canvas{position:absolute;inset:0;width:100%;height:100%;z-index:0}.atlas-3d .atlas-markers{position:absolute;inset:0;pointer-events:none;z-index:1}.world-atlas.atlas-3d [data-zone]{left:0;top:0;max-width:none;transform:translate(-50%,0);pointer-events:auto;gap:2px;padding:5px 9px;background:#17221bea;border:1px solid var(--zone-color);border-radius:7px;font-size:12px;box-shadow:0 3px 9px #0009;white-space:nowrap}.atlas-3d [data-zone] b{color:var(--zone-color)}.world-atlas.atlas-3d [data-zone] small{font-size:10px;color:#d3dac7;white-space:nowrap}.world-atlas.atlas-3d [data-zone][aria-pressed=true]{background:#3c4436;outline:2px solid #f4e7b3;z-index:3}.atlas-3d [data-zone].current-location{box-shadow:0 0 0 2px #d3e9a3,0 4px 12px #0009}.atlas-3d .atlas-pin{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);height:12px;width:12px;border-radius:50%;background:var(--zone-color);border:2px solid #1b211d}.atlas-3d .atlas-tools{position:absolute;right:10px;bottom:12px;z-index:4;display:flex;gap:6px}.atlas-3d .atlas-tools button{min-height:40px;min-width:42px;background:#17221beb}.atlas-3d .atlas-compass{position:absolute;top:10px;left:10px;z-index:2;color:#e5d2a3;font:700 12px Georgia,serif;pointer-events:none}.atlas-3d .atlas-notice{position:absolute;bottom:14px;left:10px;max-width:45%;font-size:11px;color:#e2d8bc;z-index:2;pointer-events:none}#travel-enter:disabled{opacity:.55;cursor:not-allowed}@media(max-width:680px){#travel-panel .world-layout{grid-template-columns:1fr}.world-atlas.atlas-3d{height:58dvh;min-height:235px}.world-atlas.atlas-3d [data-zone]{font-size:10px;padding:4px 5px}.world-atlas.atlas-3d [data-zone] small{font-size:9px}.atlas-3d .atlas-tools{bottom:8px;right:8px}}';
 document.head.append(style);
 stage.replaceChildren();
 const markerLayer=document.createElement('div');markerLayer.className='atlas-markers';
 const buttons={};for(const [id,p] of Object.entries(ATLAS_ZONES)){const b=document.createElement('button');b.type='button';b.dataset.zone=id;b.setAttribute('aria-pressed','false');b.style.setProperty('--zone-color',colors[p.tier]);const pin=document.createElement('i');pin.className='atlas-pin';pin.setAttribute('aria-hidden','true');const name=document.createElement('b');name.textContent=p.name;const sub=document.createElement('small');b.append(pin,name,sub);markerLayer.append(b);buttons[id]=b;}
 const tools=document.createElement('div');tools.className='atlas-tools';tools.innerHTML='<button type="button" data-atlas="out" aria-label="Zoom out">−</button><button type="button" data-atlas="in" aria-label="Zoom in">+</button><button type="button" data-atlas="overview" aria-label="Show all locations">All</button><button type="button" data-atlas="center">Locate</button>';
 const compass=document.createElement('span');compass.className='atlas-compass';compass.textContent='↑ N  •  REGIONAL ATLAS';
 const notice=document.createElement('span');notice.className='atlas-notice';notice.textContent='Drag to explore • Scroll or pinch to zoom';
 stage.append(markerLayer,tools,compass,notice);
 let renderer=null,scene=null,active=false,current='home',failed=false,zoom=1,cx=0,cz=0,aspect=1,half=42,width=1,height=1,renderWidth=0,renderHeight=0;
 const camera=new T.OrthographicCamera(-42,42,42,-42,.1,250);
 const points=new Map();let drag=false,last=null,suppressUntil=0;
 function setCamera(){camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.position.set(cx,75,cz+59);camera.lookAt(cx,0,cz);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);}
 function draw(){if(!active)return;width=Math.max(1,stage.clientWidth);height=Math.max(1,stage.clientHeight);aspect=width/height;half=(aspect<1.25?Math.max(31,42/aspect):42)/zoom;setCamera();
  if(renderer&&!failed){try{if(renderWidth!==width||renderHeight!==height){renderer.setSize(width,height,false);renderWidth=width;renderHeight=height;}renderer.render(scene,camera);}catch(e){failed=true;renderer.domElement.hidden=true;notice.textContent='3D unavailable • Location map remains usable';console.warn('Atlas render failed',e);}}
  for(const [id,p] of Object.entries(ATLAS_ZONES)){const v=new T.Vector3(p.x,elevation(p.x,p.z)+(p.kind==='mountains'?4.5:p.kind==='demon'?4.7:3.8),p.z).project(camera),x=(v.x+1)*width/2,y=(1-v.y)*height/2;const b=buttons[id];b.style.left=x+'px';b.style.top=y+'px';b.style.visibility=x<-35||x>width+35||y<-45||y>height+15?'hidden':'visible';}
 }
 function focus(id){const p=ATLAS_ZONES[id]||ATLAS_ZONES.home;cx=p.x;cz=p.z;draw();}
 function zoomBy(f){zoom=clamp(zoom*f,.65,2.7);draw();}
 function open(id){current=id;active=true;zoom=stage.clientWidth<600?1.5:.92;cx=0;cz=0;
  if(!renderer&&!failed){try{scene=buildScene();renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;renderer.domElement.hidden=true;notice.textContent='3D unavailable • Location map remains usable';});stage.prepend(renderer.domElement);}catch(e){failed=true;console.warn('World atlas 3D unavailable',e);notice.textContent='3D unavailable • Location map remains usable';}}
  draw();if(stage.clientWidth<600)focus(current);
 }
 function close(){active=false;points.clear();last=null;drag=false;stage.classList.remove('dragging');}
 stage.addEventListener('wheel',e=>{if(!active)return;e.preventDefault();zoomBy(Math.exp(-clamp(e.deltaY,-180,180)*.002));},{passive:false});
 function state(){const a=[...points.values()];return a.length===1?{x:a[0].x,y:a[0].y,d:0}:{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)};}
 stage.addEventListener('pointerdown',e=>{if(!active||e.target.closest('.atlas-tools')||e.button>0||points.size>=2)return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});last=state();if(points.size>1){drag=true;stage.classList.add('dragging');}});
 stage.addEventListener('pointermove',e=>{if(!points.has(e.pointerId))return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});const s=state();if(!last){last=s;return;}const dx=s.x-last.x,dy=s.y-last.y;
  if(!drag&&Math.hypot(dx,dy)<6)return;
  drag=true;stage.classList.add('dragging');try{stage.setPointerCapture(e.pointerId);}catch{}
  if(s.d>0&&last.d>0)zoom=clamp(zoom*s.d/last.d,.65,2.7);
  const scale=2*half/height;cx=clamp(cx-dx*scale,-53,53);cz=clamp(cz-dy*scale*1.28,-43,43);last=s;draw();
 });
 function finish(e){if(!points.has(e.pointerId))return;points.delete(e.pointerId);if(drag)suppressUntil=performance.now()+350;last=points.size?state():null;if(!points.size){drag=false;stage.classList.remove('dragging');}}
 stage.addEventListener('pointerup',finish);stage.addEventListener('pointercancel',finish);stage.addEventListener('lostpointercapture',e=>{if(e.target===stage)finish(e);});
 stage.addEventListener('pointerleave',e=>{if(!stage.hasPointerCapture(e.pointerId))finish(e);});
 stage.addEventListener('click',e=>{if(performance.now()<suppressUntil&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();}},true);
 tools.addEventListener('click',e=>{const action=e.target.closest('[data-atlas]')?.dataset.atlas;if(action==='in')zoomBy(1.25);if(action==='out')zoomBy(.8);if(action==='center')focus(current);if(action==='overview'){zoom=.92;cx=0;cz=0;draw();}});
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(draw).observe(stage);else window.addEventListener('resize',draw);
 return {open,close,draw};
}
