import {mountDuel} from './varkhen-trial.js';
import {canPlayAttack,playEquippedAttack} from './attack-control.js';
import {createSwordPreviewProps,isSwordPreviewClip,previewSwordId} from './sword-preview.js';
import {varkhenClips} from './varkhen-clips.js';
import {KNIGHT_SIZE,KNIGHT_SPAWN,knightBlocked,knightDistrict,drawKnightMinimap,buildKnightArea,validKnightPosition} from './knight-area.js';
import {gameModalOpen,shortcutBlocked} from './input-guards.js';
import * as T from 'three';
import {ATLAS_ZONES,canTravelAtlas,atlasVisible,mountWorldAtlas} from './world-atlas.js';
import {createAvatarController} from './avatar-controller.js';
import {createAutomaticDoors,selectPushedDoor} from './automatic-doors.js';
import {travelSpeed} from './locomotion.js';
import {buildTreeVisuals,treeDimensions} from './tree-models.js';
import {materialCount,treeYieldFromSave} from './wood-types.js';
import {makeRockGeometry,createStoneMaterial} from './resource-art.js';
import {createPondWater} from './pond-water.js';
import {createAvatarMaterialKit} from './avatar-materials.js';
import {createTreeMaterials,crownGeometry} from './tree-art.js';
import {COVER_TYPES,coverVariant,grassTuft,litterLeaf,shrubLeaf} from './grass-models.js';
import {buildBushVisuals} from './bush-models.js';
import {inventory,createInventory} from './inventory.js';
import {GREEN_ZONES,isGreen,zoneLayout,selectZone,zoneExpired,GREEN_RESET_MS,GREEN_SIZE,LEGACY_GREEN_SIZE,zoneConfigFor,zoneLootPreview,MATERIAL_NODES,GREEN_REVISION} from './green-zones.js';
import {nearestResource,harvestResource,resourceRule,findGatherPath,assignSizeTiers,resourceDistance} from './gathering.js';
import {holdSlot,getHeldSlot,equipmentSnapshot,restoreEquipment} from './inventory.js';
import {devSettings,setDevSetting,skipToHour} from './dev-settings.js';
import {loadSave,writeSave,resetLocalWorld,restoreLocalWorld,refreshedAreaSave} from './save-game.js';
import {mountChestUI} from './chest-ui.js';
import {mountBenchUI} from './bench-ui.js';
import {mountStationUI} from './station-ui.js';
import {createWoodlandArt} from './woodland-art.js';
import {createCrowVisits,deerStep} from './wildlife.js';
import {createDeerRig} from './deer-animation.js';
import {createNeeds,BERRY_REGROW_SECONDS} from './survival.js';
import {craftQueue} from './craft-queue.js';
import {restoreCart,mountCartUI,cartRewardPlanFor} from './caravan.js';
import {isWeapon} from './crafting-rules.js';
import {ITEM_NAMES,ITEM_ICONS} from './item-icons.js';
import {worldTime,lightingAt} from './day-night.js';
import {readQuality,saveQuality,nextQuality,qualityConfig,createOutdoorEnvironment,applyQuality,resizeDrawingBuffer,createRenderBudget} from './graphics.js';
import {surfaceWeights,terrainResolution,bakeTerrain,createTerrainMaps} from './terrain-materials.js';
import {createGameAudio} from './game-audio.js';
import {createFarm,farmTarget,terrainSurface,tileAt,cropStage,selectFarmTarget} from './farming.js';
import {FLOOR_NAMES,FLOOR_UPGRADES,MAX_FLOOR_LEVEL,WALL_NAMES,WALL_UPGRADES,MAX_WALL_LEVEL,EDGE_NAMES,edgeUpgradeCost,createBuilding,BUILD_RECIPES,edgeAt,edgeDistance,nearestBuildTarget,overviewZoom,isFurniture,furnitureRotation,furnitureFootprint} from './building.js';
let saveStorage=null;try{saveStorage=window.localStorage;}catch{}
const loadedSave=loadSave(saveStorage),restored=loadedSave.data;
const caravanProject=restoreCart(restored?.caravanProject);
let frostbiteDiscovered=restored?.frostbiteDiscovered===true;
const requestedZone=new URLSearchParams(location.search).get('zone'),zoneId=restored&&(isGreen(requestedZone)||requestedZone==='knight')?requestedZone:'home',away=zoneId!=='home',knight=zoneId==='knight';
const zones={...(restored?.zones||{})};if(isGreen(restored?.activeZone)&&restored.activeZone!==zoneId&&zones[restored.activeZone])zones[restored.activeZone]={...zones[restored.activeZone],leftAt:Date.now()};
if(away&&!knight)zones[zoneId]=selectZone(zoneId,zones[zoneId],Date.now(),Math.floor(Math.random()*4294967296));
let knightPosition=validKnightPosition(restored?.knightPosition)?restored.knightPosition:{...KNIGHT_SPAWN};
const expedition=knight?{seed:5891,resources:[],berryRegrow:{},chests:[],player:knightPosition}:away?zones[zoneId]:null,zoneConfig=knight?{name:'Oathkeeper Citadel',woodCap:0,rockCap:0}:away?zoneConfigFor(zoneId,expedition.revision??1):null,layout=knight?{trees:[],boulders:[],berries:[],rocks:[],logs:[],chests:[]}:away?zoneLayout(zoneId,expedition.seed,expedition.layoutSize??LEGACY_GREEN_SIZE,expedition.revision??1):null;
const SIZE=knight?KNIGHT_SIZE:away?GREEN_SIZE:36, HALF=SIZE/2, STEP=.5, WATER=-0.75, SEED=away?expedition.seed:9327;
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
function lake(x,z){if(away)return 99;return Math.hypot((x-13)/3.1,(z+13)/2.6)+.12*(noise(x*.38,z*.38)-.5)}
function road(x,z){if(away)return 99;return Math.min(Math.abs(z-(13+Math.sin(x*.18))),Math.abs(x-(-13+Math.sin(z*.18)))+Math.max(0,z-13))}
function clearing(x,z){return Math.hypot(x-SPAWN_X,z-SPAWN_Z)}
function height(x,z){
 if(knight)return .12;
 if(away){const edge=smooth(1.8,4,Math.hypot(x,z));return .12+edge*(zoneId==='mountains'?(fbm(x*.22,z*.22)-.28)*2.1+(noise(x*.095+2,z*.095)-.5)*.8:(fbm(x*.18,z*.18)-.45)*.9);}
 if(clearing(x,z)<=SPAWN_CLEAR)return .12;
 let h=(fbm(x*.13,z*.13)-.43)*1.8+(noise(x*.06+1,z*.06)-.5)*.7;
 h=mix(.12,h*.45,smooth(SPAWN_CLEAR,SPAWN_CLEAR+2,clearing(x,z)));
 h=mix(h,-.02,(1-smooth(.5,1.8,road(x,z)))*.48);
 h=Math.max(-.35,h); // Keep dry land above the pond waterline.
 h=mix(-1.7,h,smooth(.65,1.22,lake(x,z)));
 return h;
}
const scene=new T.Scene();scene.background=new T.Color(0x586563);scene.fog=new T.Fog(0x586563,104,170); // Camera-depth haze beyond the playable map; boundary mist is separate.
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;document.body.prepend(renderer.domElement);
const hemisphere=new T.HemisphereLight(0xb2c4d1,0x51463b,1.65);scene.add(hemisphere);
const sun=new T.DirectionalLight(0xe5d9c1,1.9);sun.position.set(-34,55,-22);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-25;sun.shadow.camera.right=25;sun.shadow.camera.top=25;sun.shadow.camera.bottom=-25;sun.shadow.camera.near=1;sun.shadow.camera.far=120;sun.shadow.normalBias=.025;sun.shadow.bias=-.00010;scene.add(sun,sun.target);
let graphicsQuality=readQuality(saveStorage),outdoorEnvironment=null;
const avatarMaterials=createAvatarMaterialKit(T),renderBudget=createRenderBudget();
function syncGraphics(){if(graphicsQuality!=='low'&&!outdoorEnvironment)outdoorEnvironment=createOutdoorEnvironment(T,renderer);const q=applyQuality({T,renderer,scene,sun,quality:graphicsQuality,environment:outdoorEnvironment,dpr:devicePixelRatio,width:innerWidth,height:innerHeight});avatarMaterials.setQuality(graphicsQuality,renderer.capabilities.getMaxAnisotropy());document.getElementById('quality').textContent='Quality: '+q.label;}
syncGraphics();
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
 if(zoneId==='mountains')grass.lerp(new T.Color(0x77766b),.56+fine*.28);else if(zoneId==='forest')grass.lerp(new T.Color(0x49603b),.37);return grass.multiplyScalar(.90+fine*.17);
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
let terrainMaps=null,terrainMapResolution=0;
function refreshTerrainMaterials(){
 const resolution=terrainResolution(graphicsQuality,renderer.capabilities.maxTextureSize);
 if(terrainMaps&&terrainMapResolution===resolution)return;
 try{
  const baked=bakeTerrain({size:SIZE,resolution,seed:SEED,weights:(x,z)=>surfaceWeights({zone:zoneId,x,z,road:road(x,z),clearing:clearing(x,z),lake:lake(x,z),noise,fbm})});
  const maps=createTerrainMaps(T,baked,Math.min(4,renderer.capabilities.getMaxAnisotropy()));
  const prev=terrainMaps;
  ground.material.vertexColors=false;ground.material.map=maps.map;ground.material.bumpMap=maps.bumpMap;ground.material.bumpScale=.034;ground.material.roughness=.94;ground.material.needsUpdate=true;
  terrainMaps=maps;terrainMapResolution=resolution;
  if(prev){prev.map.dispose();prev.bumpMap.dispose();}
 }catch(e){console.warn('Terrain texture bake unavailable; retaining previous terrain material',e);}
}
refreshTerrainMaterials();
 // Decorative terrain beyond the base boundary; not part of the playable map.
 const apronGeo=new T.PlaneGeometry(140,140,140,140);apronGeo.rotateX(-Math.PI/2);
 const ap=apronGeo.attributes.position,ac=[];
 for(let i=0;i<ap.count;i++){const x=ap.getX(i),z=ap.getZ(i),ex=clamp(x,-HALF,HALF),ez=clamp(z,-HALF,HALF),d=Math.max(Math.abs(x),Math.abs(z))-HALF;
 const y=height(ex,ez)+smooth(0,8,d)*(noise(x*.09,z*.09)-.5)*2-.035;ap.setY(i,y);
 const c=colorAt(ex,ez,y).lerp(new T.Color(0x293238),smooth(0,6,d));ac.push(c.r,c.g,c.b);}
 const ai=apronGeo.index.array,keep=[];for(let i=0;i<ai.length;i+=3){const a=ai[i],b=ai[i+1],c=ai[i+2];const x=(ap.getX(a)+ap.getX(b)+ap.getX(c))/3,z=(ap.getZ(a)+ap.getZ(b)+ap.getZ(c))/3;if(Math.abs(x)>=HALF||Math.abs(z)>=HALF)keep.push(a,b,c)}apronGeo.setIndex(keep);
 apronGeo.setAttribute('color',new T.Float32BufferAttribute(ac,3));apronGeo.computeVertexNormals();
 const apron=new T.Mesh(apronGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));apron.receiveShadow=true;scene.add(apron);

// Dark exterior zone mist, never covering the playable ground itself.
const EXIT_BAND=1.3;
function crossedBoundary(before,after,half,armed){return armed&&Math.max(Math.abs(after.x),Math.abs(after.z))>=half-.65&&Math.max(Math.abs(after.x),Math.abs(after.z))>Math.max(Math.abs(before.x),Math.abs(before.z))+1e-7;}
function zoneDistance(x,z){return HALF-Math.max(Math.abs(x),Math.abs(z))}
function makeFogRing(inner,outer,y){
 const points=[],indices=[];
 for(const r of [inner,outer])for(const [x,z] of [[-r,-r],[r,-r],[r,r],[-r,r]])points.push(x,y,z);
 for(let k=0;k<4;k++){const n=(k+1)%4;indices.push(k,k+4,n,n,k+4,n+4)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);return g;
}
const fogUniforms=[];
// Textured, drifting smoke banks instead of stacking nearly opaque black sheets.
// Deliberately use visible slate-gray highlights with dark recesses.
for(let layer=0;layer<3;layer++){
 const uniforms={uTime:{value:0},uHalf:{value:HALF},uLayer:{value:layer},uMistLight:{value:1}};
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
 vertexShader:`varying vec2 vWorld;void main(){vec4 p=modelMatrix*vec4(position,1.0);vWorld=p.xz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`varying vec2 vWorld;uniform float uTime,uHalf,uLayer,uMistLight;
 float hash2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+vec2(1,1)),f.x),f.y);}
 float cloud(vec2 p){return .52*n2(p)+.27*n2(p*2.07+9.1)+.14*n2(p*4.16-6.4)+.07*n2(p*8.2+17.0);}
 void main(){
  float edge=max(abs(vWorld.x),abs(vWorld.y))-uHalf;
  vec2 flow=vWorld*.27+vec2(uTime*.075,-uTime*.048)+uLayer*vec2(13.1,7.7);
  vec2 warp=vec2(cloud(flow+3.0),cloud(flow-8.0))-.5;
  float billow=cloud(flow+warp*2.7);
  float wisps=cloud(vec2(flow.x*.68+warp.y,flow.y*2.1)+vec2(-uTime*.038,uTime*.028));
  float detail=smoothstep(.23,.77,billow*.72+wisps*.28);
  float edgeMask=smoothstep(0.0,1.5+uLayer*.9,edge);
  vec3 dark=vec3(.050,.064,.071),light=vec3(.27,.32,.34);
  vec3 tint=mix(dark,light,detail);
  float farMask=smoothstep(4.0,16.0,edge);
  tint*=mix(1.0,.72,farMask)*uMistLight;
  float alpha=edgeMask*(uLayer<.5?(.70+.24*detail):(.12+.28*detail));
  gl_FragColor=vec4(tint,alpha);
 }`});
 const mesh=new T.Mesh(makeFogRing(HALF,69,.32+layer*.85),mat);mesh.renderOrder=10+layer;scene.add(mesh);fogUniforms.push(uniforms);
}
// Dashed exit-zone markers follow the terrain just inside the map.
const exitVertices=[];
for(let side=0;side<4;side++){
 for(let k=0;k<30;k++){
  const a=-HALF+1+k*(SIZE-2)/30,b=a+(SIZE-2)/30*.59,edge=HALF-.65;
  const loc=(t,off)=>side===0?[t,-edge+off]:side===1?[edge-off,t]:side===2?[t,edge-off]:[-edge+off,t];
  const p=[loc(a,0),loc(b,0),loc(b,.10),loc(a,.10)];
  const vert=i=>{const [x,z]=p[i];return [x,height(x,z)+.055,z]};
  for(const i of [0,1,2,0,2,3])exitVertices.push(...vert(i));
 }
}
const exitGeo=new T.BufferGeometry();exitGeo.setAttribute('position',new T.Float32BufferAttribute(exitVertices,3));
const exitMark=new T.Mesh(exitGeo,new T.MeshBasicMaterial({color:0xa3ae85,transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false}));exitMark.renderOrder=8;scene.add(exitMark);

const pond=away?null:createPondWater(T,groundGeo,WATER);if(pond)scene.add(pond.mesh);
const dummy=new T.Object3D(),colliders=[],caravanTiles=new Set();
function caravanBlocked(x,z,r){for(const key of caravanTiles){const [tx,tz]=key.split(',').map(Number);if(Math.hypot(Math.max(0,Math.abs(x-tx-.5)-.5),Math.max(0,Math.abs(z-tz-.5)-.5))<r)return true;}return false;}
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
if(away){for(const {x,z} of layout.trees){const y=height(x,z),h=2.8+rand()*1.8,width=.14+rand()*.12,node={id:'tree-'+trunks.length,type:'tree',x,y:y+h*.39,z,sx:width,sy:h*.78,sz:width,ry:rand()*6.28,ripe:true,quantity:3,hits:0,visuals:[]};trunks.push(node);colliders.push({x,z,r:width+.12,node});}}
else for(const {x,z} of candidates){
 if(trunks.length>=TREE_LIMIT)break;
 if(clearing(x,z)<SPAWN_CLEAR+1||road(x,z)<1.3||lake(x,z)<1.32||colliders.some(c=>Math.hypot(x-c.x,z-c.z)<4.3))continue;
 const y=height(x,z),h=2.8+rand()*1.8,w=.14+rand()*.12,ry=rand()*6.28;
 const node={id:'tree-'+trunks.length,type:'tree',x,y:y+h*.39,z,sx:w,sy:h*.78,sz:w,ry,ripe:true,quantity:3,hits:0,visuals:[]};
 trunks.push(node);colliders.push({x,z,r:w+.12,node});
 // Preserve the original ten visual random draws so later resources keep their positions.
 for(let k=0;k<10;k++)rand();
}
assignSizeTiers(trunks,'sy');
const treeVisual=buildTreeVisuals(trunks,SEED),treeMaterials=createTreeMaterials(T);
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
 const mesh=new T.InstancedMesh(new T.CylinderGeometry(taperGroups[g],1,1,8),treeMaterials.bark,list.length);
 list.forEach((b,i)=>{
  from.fromArray(b.a);to.fromArray(b.b);axisVec.subVectors(to,from);
  const length=axisVec.length();dummy.position.copy(from).addScaledVector(axisVec,.5);
  dummy.quaternion.setFromUnitVectors(upAxis,axisVec.normalize());dummy.scale.set(b.radius,length+.012,b.radius);
  dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,new T.Color(b.color));
  trunks[b.tree].visuals.push({mesh,index:i});
 });
 mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();scene.add(mesh);
}
// Pointed, creased leaf geometry (base at origin, tip along +Y).
const leafGeo=new T.BufferGeometry(),shrubLeafData=shrubLeaf();
leafGeo.setAttribute('position',new T.Float32BufferAttribute(shrubLeafData.positions,3));leafGeo.setAttribute('color',new T.Float32BufferAttribute(shrubLeafData.colors,3));leafGeo.setIndex(shrubLeafData.indices);leafGeo.computeVertexNormals();
const leafMat=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.84,side:T.DoubleSide,flatShading:false});
// Dense cutout crown lobes use two shared materials, one geometry, and
// per-instance tint/shape. Every lobe retains the original harvest node link.
const crownGeo=crownGeometry(T);
for(const kind of ['broadleaf','conifer']){
 const list=treeVisual.crowns.filter(c=>c.kind===kind);if(!list.length)continue;
 const mesh=new T.InstancedMesh(crownGeo,treeMaterials.crowns[kind],list.length);
 list.forEach((c,i)=>{dummy.position.fromArray(c.center);dummy.rotation.set(c.tilt,c.yaw,0);dummy.scale.set(c.width,c.height,c.width);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,new T.Color(c.color));trunks[c.tree].visuals.push({mesh,index:i});});
 mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();scene.add(mesh);
}
if(away){for(const {x,z} of layout.boulders){const size=.30+rand()*.55,y=height(x,z);rocks.push({id:'boulder-'+rocks.length,type:'boulder',x,y:y+size*.24,z,sx:size,sy:size*(.45+rand()*.5),sz:size*.8,ry:rand()*6.28,color:0x777a70,ripe:true,quantity:3,hits:0,visuals:[]});}}
else for(let i=0;i<65;i++){
 const x=(rand()-.5)*(SIZE-1.4),z=(rand()-.5)*(SIZE-1.4);if(clearing(x,z)<SPAWN_CLEAR+.6||road(x,z)<1.1||lake(x,z)<1.13||colliders.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+.85))continue;
 const s=.16+rand()*.69,y=height(x,z);
 if(i%3===0){const node={id:'boulder-'+rocks.length,type:'boulder',x,y:y+s*.24,z,sx:s,sy:s*(.45+rand()*.5),sz:s*.8,ry:rand()*6.28,color:pick([0x777a70,0x8b8c7d,0x646d68,0x9a9587]),ripe:true,quantity:3,hits:0,visuals:[]};rocks.push(node);if(s>.7)colliders.push({x,z,r:s*.75,node})}
 else shrubs.push({x,y:y+s*.35,z,sx:s,sy:s*.55,sz:s*.8,ry:rand()*6.28,color:pick(colors)});
}
// Angular weathered rock families: uneven polygon rings and slanted fracture faces.
// Geometry is shared by type; original node coordinates and collision stay unchanged.
const ROCK_STYLES=[
 {name:'fractured-slab',n:6,wide:1.0,high:.58,top:.78,lean:.22,palette:[0x79776d,0xa19c8b,0x656d60]},
 {name:'jagged-shard',n:5,wide:.75,high:1.13,top:.38,lean:.28,palette:[0x656e76,0x929da2,0x7d8582]},
 {name:'split-boulder',n:7,wide:.98,high:.88,top:.63,lean:.16,palette:[0x747b67,0xa0a38d,0x838877]},
 {name:'weathered-flint',n:6,wide:.86,high:.72,top:.49,lean:-.25,palette:[0x5f666d,0x8b9295,0x777d79]}
];
function rockShape(style,seed){return makeRockGeometry(T,style,seed);}
const angularStone=createStoneMaterial(T);
assignSizeTiers(rocks,'sx');
const rockGroups=ROCK_STYLES.map(()=>[]);
rocks.forEach((p,i)=>{
 const kind=i%ROCK_STYLES.length,v=ROCK_STYLES[kind];p.variant=v.name;
 const yaw=p.ry,tier=['small','medium','large'].indexOf(p.sizeTier),scale=[.48,.73,1.02][tier];
 p.boulderRadius=scale*.87;
 rockGroups[kind].push({node:p,x:p.x,y:height(p.x,p.z)-.025,z:p.z,sx:scale,sy:[.62,.95,1.35][tier]*v.high,sz:scale*.83,ry:yaw});
});
for(let i=0;i<ROCK_STYLES.length;i++)if(rockGroups[i].length){const group=rockGroups[i],mesh=batch(rockShape(ROCK_STYLES[i],SEED+311+i*117),angularStone,group);group.forEach((p,index)=>p.node.visuals.push({mesh,index}));}

// Berry resources use their own seed so existing tree/rock/grass positions stay unchanged.
const berryBushes=[];
const berryRand=random(SEED+209);
const BERRY_LIMIT=8;
if(away){for(const {x,z} of layout.berries)berryBushes.push({id:'berry-'+(berryBushes.length+1),type:'berry_bush',x,y:height(x,z),z,scale:.82+berryRand()*.28,rotation:berryRand()*Math.PI*2,ripe:true,quantity:3});}
else for(let q=0;q<4;q++){
 let placed=0;
 for(let attempt=0;attempt<240&&placed<BERRY_LIMIT/4;attempt++){
  const x=(q&1?1:-1)*(1+berryRand()*(HALF-2.2)),z=(q&2?1:-1)*(1+berryRand()*(HALF-2.2));
  if(clearing(x,z)<SPAWN_CLEAR+1||road(x,z)<1.2||lake(x,z)<1.4||height(x,z)<WATER+.25)continue;
  if(trunks.some(t=>Math.hypot(t.x-x,t.z-z)<1.65)||[...rocks,...shrubs].some(t=>Math.hypot(t.x-x,t.z-z)<t.sx+.65)||berryBushes.some(t=>Math.hypot(t.x-x,t.z-z)<3.4))continue;
  const y=height(x,z),scale=.82+berryRand()*.28,rotation=berryRand()*Math.PI*2;
  const node={id:'berry-'+(berryBushes.length+1),type:'berry_bush',x,y,z,scale,rotation,ripe:true,quantity:3};
  berryBushes.push(node);placed++;
  // Preserve original random stream: five groups of ten draws.
  for(let k=0;k<50;k++)berryRand();
 }
}
const bushVisual=buildBushVisuals(shrubs,berryBushes,SEED);
const stemMesh=new T.InstancedMesh(new T.CylinderGeometry(.40,1,1,5),branchMaterial,bushVisual.wood.length);
bushVisual.wood.forEach((p,i)=>{
 from.fromArray(p.a);to.fromArray(p.b);axisVec.subVectors(to,from);
 const length=axisVec.length();dummy.position.copy(from).addScaledVector(axisVec,.5);
 dummy.quaternion.setFromUnitVectors(upAxis,axisVec.normalize());dummy.scale.set(p.radius,length+.004,p.radius);
 dummy.updateMatrix();stemMesh.setMatrixAt(i,dummy.matrix);stemMesh.setColorAt(i,new T.Color(p.color));
});
stemMesh.receiveShadow=true;stemMesh.computeBoundingSphere();scene.add(stemMesh);
const bushLeafMesh=new T.InstancedMesh(leafGeo,leafMat,bushVisual.leaves.length);
bushVisual.leaves.forEach((p,i)=>{
 dummy.position.fromArray(p.root);axisVec.fromArray(p.dir).normalize();
 dummy.quaternion.setFromUnitVectors(upAxis,axisVec);dummy.rotateY(p.roll);
 dummy.scale.set(p.width*1.22,p.length*1.10,p.width);dummy.updateMatrix();
 bushLeafMesh.setMatrixAt(i,dummy.matrix);bushLeafMesh.setColorAt(i,new T.Color(p.color));
});
bushLeafMesh.receiveShadow=true;bushLeafMesh.computeBoundingSphere();scene.add(bushLeafMesh);
const fruitMesh=batch(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:.58}),bushVisual.fruit,false);
const originalFruitMatrices=Array.from({length:bushVisual.fruit.length},(_,j)=>{const m=new T.Matrix4();fruitMesh.getMatrixAt(j,m);return m;});
const fruitIndices=new Map();bushVisual.fruit.forEach((fruit,index)=>{if(!fruitIndices.has(fruit.nodeId))fruitIndices.set(fruit.nodeId,[]);fruitIndices.get(fruit.nodeId).push(index)});


// Ground pickups use an independent random stream and avoid existing resources.
// The original placement stream and all existing node centers are preserved.
for(const tree of trunks){const collider=colliders.find(c=>c.node===tree);if(collider)collider.r=treeDimensions(tree).radius*1.1+.12;}
for(const rock of rocks){
 const collider=colliders.find(c=>c.node===rock);
 if(collider)collider.r=rock.boulderRadius;
 else colliders.push({x:rock.x,z:rock.z,r:rock.boulderRadius,node:rock});
}
const looseRocks=[],looseLogs=[],pickupRand=random(SEED+4137);
function placePickups(type,list,target){
 for(let attempt=0;attempt<2500&&list.length<target;attempt++){
  const x=(pickupRand()-.5)*(SIZE-3),z=(pickupRand()-.5)*(SIZE-3),y=height(x,z);
  if(lake(x,z)<1.4||y<WATER+.25||clearing(x,z)<1.6)continue;
  if(colliders.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+.7))continue;
  if([...shrubs,...berryBushes,...looseRocks,...looseLogs].some(n=>Math.hypot(x-n.x,z-n.z)<1.15))continue;
  const ry=pickupRand()*Math.PI*2;
  list.push({id:type+'-'+list.length,type,x,y,z,ry,ripe:true,quantity:1,hits:0,visuals:[],variant:list.length%3});
 }
}
if(away){for(const [type,list,points] of [['loose_rock',looseRocks,layout.rocks],['loose_log',looseLogs,layout.logs]])for(const {x,z} of points)list.push({id:type+'-'+list.length,type,x,y:height(x,z),z,ry:pickupRand()*6.28,ripe:true,quantity:1,hits:0,visuals:[],variant:list.length%3});}else{placePickups('loose_rock',looseRocks,12);placePickups('loose_log',looseLogs,10);}
for(let kind=0;kind<3;kind++){
 const group=looseRocks.filter(p=>p.variant===kind);
 if(!group.length)continue;
 const mesh=batch(rockShape(ROCK_STYLES[kind],SEED+601+kind),angularStone,group.map(p=>({x:p.x,y:p.y+.035,z:p.z,sx:[.22,.27,.31][kind],sy:[.18,.21,.15][kind],sz:.2,ry:p.ry})),false);
 group.forEach((node,index)=>node.visuals.push({mesh,index}));
}
// Weathered fallen wood: irregular tapered bark rings, exposed end grain, broken branches.
function fallenLogGeometry(variant){
 const r=random(SEED+915+variant),sides=9,length=[.64,.78,.91][variant],radius=[.105,.12,.13][variant],rings=[];
 for(let k=0;k<4;k++){
  const row=[];
  for(let j=0;j<sides;j++){
   const a=j*2*Math.PI/sides,rr=radius*(.84+r()*.3)*(1-k*.045);
   row.push([(-.5+k/3)*length,Math.cos(a)*rr+.012*Math.sin(k*2),Math.sin(a)*rr]);
  }rings.push(row);
 }
 const pos=[],col=[];
 function tri(a,b,c,tone){pos.push(...a,...b,...c);const color=new T.Color(tone).multiplyScalar(.87+r()*.24);for(let i=0;i<3;i++)col.push(color.r,color.g,color.b);}
 for(let k=0;k<3;k++)for(let j=0;j<sides;j++){
  const n=(j+1)%sides,tone=[0x66503a,0x503b2b,0x806546][j%3];
  tri(rings[k][j],rings[k+1][j],rings[k+1][n],tone);tri(rings[k][j],rings[k+1][n],rings[k][n],tone);
 }
 for(const k of [0,3]){
  const cx=rings[k][0][0],center=[cx,0,0];
  for(let j=0;j<sides;j++){
   const n=(j+1)%sides,a=rings[k][j],b=rings[k][n],inner=p=>[cx,p[1]*.72,p[2]*.72],core=p=>[cx,p[1]*.36,p[2]*.36];
   const ia=inner(a),ib=inner(b),ca=core(a),cb=core(b);
   tri(a,ia,ib,0x6c4b31);tri(a,ib,b,0x6c4b31);
   tri(ia,ca,cb,0xc19b66);tri(ia,cb,ib,0xa67b4b);tri(center,ca,cb,0x8d633c);
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals();return geo;
}
const logMat=new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true,side:T.DoubleSide});
for(let kind=0;kind<3;kind++){
 const group=looseLogs.filter(p=>p.variant===kind);
 if(!group.length)continue;
 const mesh=batch(fallenLogGeometry(kind),logMat,group.map(p=>({x:p.x,y:p.y+.115+kind*.012,z:p.z,sx:1,sy:1,sz:1,ry:p.ry})));
 group.forEach((node,index)=>node.visuals.push({mesh,index}));
}


for(let i=0;i<(knight?0:away?(zoneId==='mountains'?180:350):1250);i++){const x=(rand()-.5)*(SIZE-1),z=(rand()-.5)*(SIZE-1);if(road(x,z)<.8||lake(x,z)<1.13||clearing(x,z)<SPAWN_CLEAR||rand()>fbm(x*.15,z*.15)+.18)continue;const s=.25+rand()*.75;grass.push({x,y:height(x,z)-.04,z,sx:s,sy:s,sz:s,ry:rand()*6.28,color:pick([0xc9d0b6,0xb6bfaa,0xdfd6b1,0xc1cdb1])})}
const grassBatches=[];
const grassMaterial=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide,roughness:1});
for(let variant=0;variant<COVER_TYPES.length;variant++){
 const data=grassTuft(variant),geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(data.positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(data.colors,3));geo.computeVertexNormals();
 const group=grass.filter((p,i)=>coverVariant(zoneId,i,SEED)===variant);if(group.length)grassBatches.push({mesh:batch(geo,grassMaterial,group,false),group});
}
// Sparse ground litter, independent from resource generation and collision.
const litter=[],gravel=[],detailRand=random(SEED+851);
for(let i=0;i<(knight?0:430);i++){
 const x=(detailRand()-.5)*(SIZE-1),z=(detailRand()-.5)*(SIZE-1);
 if(lake(x,z)<1.25||clearing(x,z)<1.3||height(x,z)<WATER+.25)continue;
 const y=height(x,z),a=detailRand()*6.28,sz=.035+detailRand()*.08;
 if(i%4===0)gravel.push({x,y:y+.018,z,sx:sz,sy:sz*.34,sz:sz*.75,ry:a,color:[0x615d54,0x80766a,0x4a4b45][i%3]});
 else if(road(x,z)>.55)litter.push({x,y:y+.024,z,sx:sz*1.4,sy:.012,sz:sz*.5,ry:a,color:[0x65513d,0x867052,0x544a35,0x5c6043][i%4]});
}
const groundGravelMesh=batch(rockShape(ROCK_STYLES[3],SEED+991),angularStone,gravel.map(p=>({x:p.x,y:p.y,z:p.z,sx:p.sx,sy:p.sy,sz:p.sz,ry:p.ry})),false);
const litterData=litterLeaf(),litterGeo=new T.BufferGeometry();litterGeo.setAttribute('position',new T.Float32BufferAttribute(litterData.positions,3));litterGeo.setIndex(litterData.indices);litterGeo.computeVertexNormals();
const groundLitterMesh=batch(litterGeo,new T.MeshStandardMaterial({color:0xffffff,roughness:1,side:T.DoubleSide}),litter,false);
const knightArea=knight?buildKnightArea(T,scene):null;
const player=new T.Group();scene.add(player);
const body=new T.Mesh(new T.CapsuleGeometry(.29,.70,4,8),new T.MeshStandardMaterial({color:0x9a805b,roughness:.8}));body.position.y=.8;body.castShadow=true;player.add(body);
const head=new T.Mesh(new T.SphereGeometry(.23,12,8),new T.MeshStandardMaterial({color:0xb89573}));head.position.y=1.53;head.castShadow=true;player.add(head);
const pack=new T.Mesh(new T.BoxGeometry(.38,.51,.24),new T.MeshStandardMaterial({color:0x4c5941}));pack.position.set(0,.88,-.27);pack.castShadow=true;player.add(pack);
const ring=new T.Mesh(new T.RingGeometry(.53,.57,32),new T.MeshBasicMaterial({color:0xd7ddad,transparent:true,opacity:.6,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.035;player.add(ring);
player.scale.setScalar(PLAYER_SCALE);
player.position.set(knight?KNIGHT_SPAWN.x:SPAWN_X,height(SPAWN_X,SPAWN_Z),knight?KNIGHT_SPAWN.z:SPAWN_Z);if(knight)player.rotation.y=KNIGHT_SPAWN.rotation;
// Field Scout animated avatar; retain the old static GLB and placeholder as fallbacks.
const gameAudio=createGameAudio();
const soundToggle=document.getElementById('sound-toggle');function syncSound(){soundToggle.textContent=gameAudio.enabled?'Sound: On':'Sound: Off';soundToggle.setAttribute('aria-pressed',String(gameAudio.enabled));}syncSound();
soundToggle.addEventListener('click',()=>{gameAudio.setEnabled(!gameAudio.enabled);syncSound();});
for(const event of ['pointerdown','keydown'])document.addEventListener(event,()=>gameAudio.unlock(),{passive:true});
document.addEventListener('visibilitychange',()=>gameAudio.setHidden(document.hidden));document.addEventListener('game-audio',e=>gameAudio.play(e.detail));
let activeAvatar=null,avatarController=null;
function avatarAction(clip,item=null,options={}){return avatarController?.trigger(clip,item,options)??false;}
async function loadPlayerAvatar(url){
 const {GLTFLoader}=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js');
 const gltf=await new GLTFLoader().loadAsync(url);
 const model=gltf.scene;
 model.updateMatrixWorld(true);
 const box=new T.Box3().setFromObject(model),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
 if(box.isEmpty()||!Number.isFinite(size.y)||size.y<=0)throw Error('Character has invalid geometry');
 // Normalize to existing 1.13-world-unit player height after parent scale .64.
 const fit=1.76/size.y;
 const holder=new T.Group();
 model.position.set(-center.x*fit,-box.min.y*fit,-center.z*fit);
 model.scale.setScalar(fit);
 // Only the inspected animated Field Scout atlas receives new microdetail.
 avatarMaterials.register(model,gltf.animations.length?'field-scout':'fallback',graphicsQuality,renderer.capabilities.getMaxAnisotropy());
 holder.add(model);
 if(activeAvatar){for(const child of activeAvatar.children)avatarMaterials.forget(child);player.remove(activeAvatar);}
 player.add(holder);activeAvatar=holder;
 body.visible=head.visible=pack.visible=false;
 if(gltf.animations.length){const props=createSwordPreviewProps(T);avatarController=createAvatarController(model,[...gltf.animations,...varkhenClips(T,model)],props);const loader=new GLTFLoader();for(const [id,file] of Object.entries({axe:'hatchet',pickaxe:'pickaxe',wood:'wood',berries:'berries'})){loader.loadAsync('./assets/'+file+'.glb').then(g=>{avatarMaterials.register(g.scene,'held-prop',graphicsQuality,renderer.capabilities.getMaxAnisotropy());props[id]=g.scene;}).catch(e=>console.warn('Held item unavailable',id,e));}}
}
const playerAsset='./assets/makabayan_character_v1.0.glb';
loadPlayerAvatar(playerAsset).catch(e=>{console.warn('Animated character unavailable',e);return loadPlayerAvatar('./assets/character_medieval_arms_down.glb');}).catch(e=>console.warn('Using placeholder',e));

let zoom=10.5;
const camera=new T.OrthographicCamera(-20,20,15,-15,.1,240);const offset=new T.Vector3(26,32,26);
function resize(){const q=qualityConfig(graphicsQuality,devicePixelRatio,renderer.capabilities.maxTextureSize,renderer.capabilities.getMaxAnisotropy());resizeDrawingBuffer(T,renderer,innerWidth,innerHeight,q.pixelRatio);const a=innerWidth/Math.max(1,innerHeight);camera.left=-zoom*a;camera.right=zoom*a;camera.top=zoom;camera.bottom=-zoom;camera.updateProjectionMatrix()}
resize();addEventListener('resize',resize);
function adjust(n){zoom=clamp(zoom+n,2,buildMode?Math.max(36,overviewZoom(innerWidth/innerHeight,HALF)*1.35):17);resize()}
document.getElementById('plus').onclick=()=>adjust(-2);document.getElementById('minus').onclick=()=>adjust(2);
const fullButton=document.getElementById('fullscreen');
function syncFullscreen(){const active=Boolean(document.fullscreenElement||document.webkitFullscreenElement);fullButton.setAttribute('aria-pressed',String(active));fullButton.textContent=active?'Exit full':'Fullscreen';resize();}
fullButton.addEventListener('click',async()=>{try{const active=document.fullscreenElement||document.webkitFullscreenElement;if(active){const exit=document.exitFullscreen||document.webkitExitFullscreen;if(!exit)throw Error('Fullscreen unavailable');await exit.call(document);}else{const root=document.documentElement,enter=root.requestFullscreen||root.webkitRequestFullscreen;if(!enter)throw Error('Fullscreen unavailable');await enter.call(root);}syncFullscreen();}catch{message('Fullscreen is unavailable in this browser. Try F11 on desktop.');}});
document.addEventListener('fullscreenchange',syncFullscreen);document.addEventListener('webkitfullscreenchange',syncFullscreen);
renderer.domElement.addEventListener('wheel',e=>{e.preventDefault();adjust(Math.sign(e.deltaY)*1.4)},{passive:false});
document.getElementById('quality').onclick=()=>{graphicsQuality=nextQuality(graphicsQuality);saveQuality(saveStorage,graphicsQuality);refreshTerrainMaterials();syncGraphics();resize();};
const keys=new Set();
let movementMode='run',facingLocked=false;
const movementButtons={walk:document.getElementById('move-walk'),crouch:document.getElementById('move-crouch'),lock:document.getElementById('move-lock')};
function syncMovement(){movementButtons.walk.setAttribute('aria-pressed',String(movementMode==='walk'));movementButtons.crouch.setAttribute('aria-pressed',String(movementMode==='crouch'));movementButtons.lock.setAttribute('aria-pressed',String(facingLocked));document.getElementById('move-mode-label').textContent=(movementMode==='crouch'?'Crouching':movementMode==='walk'?'Walking':'Running')+(facingLocked?' • Facing locked':'');}
function toggleMovement(mode){if(buildMode||modalOpen())return;setAuto(false);if(mode==='lock')facingLocked=!facingLocked;else movementMode=movementMode===mode?'run':mode;syncMovement();}
for(const [mode,button] of Object.entries(movementButtons))button.addEventListener('click',()=>toggleMovement(mode));
syncMovement();
const modalOpen=()=>gameModalOpen(document);
const allowed=['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright','q','r'];
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(allowed.includes(k)&&!shortcutBlocked(e,document)&&(!['q','r'].includes(k)||!buildMode)){e.preventDefault();keys.add(k)}});addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>keys.clear());
document.addEventListener('inventory-open',()=>keys.clear());document.addEventListener('crafting-open',()=>keys.clear());
document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);if(!modalOpen()&&(!['q','r'].includes(k)||!buildMode))keys.add(k)});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>keys.delete(k))});
function openAt(x,z,ignoreDoorKey=null){return Math.abs(x)<=HALF-PLAYER_RADIUS&&Math.abs(z)<=HALF-PLAYER_RADIUS&&height(x,z)>WATER+.13&&!colliders.some(c=>(!c.node||c.node.ripe)&&(x-c.x)**2+(z-c.z)**2<(c.r+PLAYER_RADIUS)**2)&&(!knight||(!knightBlocked(x,z,PLAYER_RADIUS)&&!knightArea?.blocked(x,z,PLAYER_RADIUS,player.position)))&&!building.blocked(x,z,PLAYER_RADIUS,ignoreDoorKey)&&!doorTransitionBlocked(x,z)&&!caravanBlocked(x,z,PLAYER_RADIUS)}
const map=document.getElementById('map'),ctx=map.getContext('2d'),base=document.createElement('canvas');base.width=base.height=160;const bc=base.getContext('2d');
const MAP_PIX=base.width, MAP_SCALE=MAP_PIX/SIZE;
const mapCoord=v=>(v+HALF)*MAP_SCALE;
for(let z=0;z<MAP_PIX;z++)for(let x=0;x<MAP_PIX;x++){const wx=(x+.5)/MAP_SCALE-HALF,wz=(z+.5)/MAP_SCALE-HALF,y=height(wx,wz);bc.fillStyle=y<WATER?'#48635f':('#'+colorAt(wx,wz,y).getHexString());bc.fillRect(x,z,1,1)}
if(knight)drawKnightMinimap(bc,mapCoord,MAP_SCALE);
bc.strokeStyle='#b4bb94';bc.lineWidth=1.5;bc.setLineDash([4,3]);bc.strokeRect(3,3,MAP_PIX-6,MAP_PIX-6);bc.setLineDash([]);
const gatherButton=document.getElementById('gather'),gatherToast=document.getElementById('gather-toast');
const resources=[...trunks,...rocks,...berryBushes,...looseRocks,...looseLogs],autoButton=document.getElementById('auto-gather');
let toastUntil=0,lastHarvest=-Infinity,auto=false,path=[];
let worldSeconds=restored?.seconds??0,saveReady=false;
const needs=createNeeds(restored?.needs),berryRegrow={...((away?expedition.berryRegrow:restored?.berryRegrow)||{})};
let previewPose=null,wasDefeated=needs.defeated(),alternateGesture=false,restState=null;
const restButton=document.getElementById('rest-character');
function syncRest(){restButton.textContent=restState?.mode==='wake'?'Waking…':restState?'Stand / Wake':'Sit / Rest';restButton.disabled=restState?.mode==='wake'||needs.defeated();restButton.setAttribute('aria-pressed',String(!!restState));}
function finishRest(){if(!restState)return;const origin=restState.origin;restState=null;player.position.set(origin.x,playerGround(origin.x,origin.z),origin.z);player.rotation.y=origin.yaw;avatarController?.cancel();syncRest();saveNow();}
function stopRest(){if(!restState||restState.mode==='wake')return;if(restState.mode==='sleep'){restState.mode='wake';restState.remaining=2.72;syncRest();}else finishRest();}
function startRest(bed=null){if(wardTrial.active){message('Leave the duel before resting');return;}if(restState){stopRest();return;}if(buildMode||modalOpen()||needs.defeated()||avatarController?.busy)return;const p=player.position;if(!openAt(p.x,p.z))return;keys.clear();setAuto(false);previewPose=null;const origin={x:p.x,z:p.z,yaw:player.rotation.y};restState={mode:bed?'sleep':'sit',origin,remaining:0};if(bed){p.set(bed.x+.5,furnitureY(bed)+.065,bed.z+.5);// Sleep clip places the head along local -Z; the bedroll pillow lies at local +Z.
 player.rotation.y=(furnitureRotation(bed.rotation)+2)*Math.PI/2;}syncRest();message(bed?'Resting on bedroll':'Sitting — rest to recover');saveNow();}
restButton.addEventListener('click',()=>startRest(building.nearRest(player.position)));
const saveStatus=document.getElementById('save-status');
function saveMessage(s){if(saveStatus.textContent!==s)saveStatus.textContent=s;}
if(restored){inventory.restore(restored.inventory);restoreEquipment(restored.equipment);craftQueue.restore(restored.craftJob);}
const farm=createFarm(),building=createBuilding(),soilMeshes=new Map(),cropMeshes=new Map(),drySoil=new T.MeshStandardMaterial({vertexColors:true,roughness:1}),wetSoil=new T.MeshStandardMaterial({vertexColors:true,color:0x85817b,roughness:.82});
const hideCoverMatrix=new T.Matrix4().makeScale(0,0,0);
function clearGrass(t){for(const {mesh,group} of grassBatches){let changed=false;group.forEach((p,i)=>{if(Math.floor(p.x)===t.x&&Math.floor(p.z)===t.z){mesh.setMatrixAt(i,hideCoverMatrix);changed=true;}});if(changed)mesh.instanceMatrix.needsUpdate=true;}}
function clearTile(t,forBuilding=false,allowDecor=false){
 if(caravanTiles.has(t.key))return false;
 if(t.x< -HALF+2||t.x+1>HALF-2||t.z< -HALF+2||t.z+1>HALF-2)return false;
 let min=Infinity,max=-Infinity;for(const dx of [0,.5,1])for(const dz of [0,.5,1]){const y=height(t.x+dx,t.z+dz);if(y<WATER+(forBuilding?.13:.2)||(!forBuilding&&lake(t.x+dx,t.z+dz)<1.22))return false;min=Math.min(min,y);max=Math.max(max,y);}
 if(!forBuilding&&max-min>.45)return false;
 const overlap=(p,r)=>Math.hypot(Math.max(0,Math.abs(p.x-t.x-.5)-.5),Math.max(0,Math.abs(p.z-t.z-.5)-.5))<r;
 return !colliders.some(c=>(!c.node||c.node.ripe)&&overlap(c,c.r+.12))&&!resources.some(n=>(n.ripe||n.type==='berry_bush')&&overlap(n,.32))&&(forBuilding||allowDecor||!shrubs.some(n=>overlap(n,.45)));
}
const canTill=t=>clearTile(t,false,true)&&!building.benches.has(t.key)&&!building.chests.has(t.key)&&!building.floors.has(t.key)&&![0,1,2,3].some(s=>building.edges.has(edgeAt(t,s).key));
const canBuild=t=>clearTile(t,true)&&!farm.get(t);
function syncCrop(tile){const stage=cropStage(tile),old=cropMeshes.get(tile.key);if(old?.stage===stage||!old&&!stage)return;if(old){scene.remove(old.root);old.root.traverse(o=>{if(o.isInstancedMesh)o.dispose();});cropMeshes.delete(tile.key);}if(stage){const root=woodlandArt.cropPlant(stage,(x,z)=>terrainSurface(tile.x+.5+x,tile.z+.5+z,height)+.065);root.position.set(tile.x+.5,0,tile.z+.5);scene.add(root);cropMeshes.set(tile.key,{stage,root});}}
 function soilMesh(tile){
 syncCrop(tile);let mesh=soilMeshes.get(tile.key);if(mesh){mesh.material=tile.wet?wetSoil:drySoil;return;}
 const geo=new T.PlaneGeometry(.94,.94,12,12);geo.rotateX(-Math.PI/2);const a=geo.attributes.position,c=[],col=new T.Color();
 for(let i=0;i<a.count;i++){const x=tile.x+.5+a.getX(i),z=tile.z+.5+a.getZ(i),ridge=Math.pow(.5+.5*Math.cos((z-tile.z)*Math.PI*8),3);a.setXYZ(i,x,terrainSurface(x,z,height)+.022+.042*ridge,z);col.setHex(0x796044).multiplyScalar(.68+ridge*.27+hash(i,tile.x*31+tile.z)*.13);c.push(col.r,col.g,col.b);}
 geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.computeVertexNormals();mesh=new T.Mesh(geo,tile.wet?wetSoil:drySoil);mesh.receiveShadow=true;scene.add(mesh);soilMeshes.set(tile.key,mesh);clearBuildCover(tile);
}
const farmOutline=new T.LineLoop(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xd1b77d,depthWrite:false}));farmOutline.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(24),3));farmOutline.visible=false;farmOutline.frustumCulled=false;scene.add(farmOutline);
function highlightFarm(t,color){farmOutline.visible=true;farmOutline.material.color.setHex(color);const a=farmOutline.geometry.attributes.position;[[0,0],[.5,0],[1,0],[1,.5],[1,1],[.5,1],[0,1],[0,.5]].forEach(([dx,dz],i)=>{const x=t.x+dx,z=t.z+dz;a.setXYZ(i,x,terrainSurface(x,z,height)+.09,z);});a.needsUpdate=true;}

// Original roofless timber homestead; geometry uses shared materials and boxes batched per piece.
const doorVisuals=new Map(),doorTransitions=new Map(),automaticDoors=createAutomaticDoors();
const buildMeshes=new Map(),coverBackups=new Map(),buildTimber=[0x675039,0x806343,0x554533,0x94734e,0x626961,0x414740].map(color=>new T.MeshStandardMaterial({color,roughness:.94}));
const buildBoxGeo=new T.BoxGeometry(1,1,1),woodlandArt=createWoodlandArt();
for(let i=0;i<buildTimber.length;i++){const surface=woodlandArt.propSurfaces[i<4?'timber':i===4?'stone':'iron'];buildTimber[i].map=surface.map;buildTimber[i].bumpMap=surface.bumpMap;buildTimber[i].bumpScale=i<4?.014:.009;}
function clearBuildCover(t){
 if(coverBackups.has(t.key))return;const saved=[],within=p=>Math.floor(p.x)===t.x&&Math.floor(p.z)===t.z;
 const hide=(mesh,index)=>{const matrix=new T.Matrix4();mesh.getMatrixAt(index,matrix);saved.push({mesh,index,matrix});mesh.setMatrixAt(index,hideCoverMatrix);mesh.instanceMatrix.needsUpdate=true;};
 for(const {mesh,group} of grassBatches)group.forEach((p,i)=>{if(within(p))hide(mesh,i);});
 for(const [mesh,list] of [[groundGravelMesh,gravel],[groundLitterMesh,litter]])list.forEach((p,i)=>{if(within(p))hide(mesh,i);});
 let w=0,l=0;bushVisual.stats.forEach((s,i)=>{if(s.kind==='shrub'&&shrubs[i]&&within(shrubs[i])){for(let j=w;j<w+s.wood;j++)hide(stemMesh,j);for(let j=l;j<l+s.leaves;j++)hide(bushLeafMesh,j);}w+=s.wood;l+=s.leaves;});
 coverBackups.set(t.key,saved);
}
function restoreBuildCover(t){for(const {mesh,index,matrix} of coverBackups.get(t.key)||[]){mesh.setMatrixAt(index,matrix);mesh.instanceMatrix.needsUpdate=true;}coverBackups.delete(t.key);}
function removeBuildMesh(key){automaticDoors.forget(key);finishDoorTransition(key);doorVisuals.delete(key);const g=buildMeshes.get(key);if(!g)return;scene.remove(g);g.traverse(o=>{if(o.isInstancedMesh)o.dispose();});buildMeshes.delete(key);}
function redrawFloorEdges(t){for(let s=0;s<4;s++){const edge=building.edges.get(edgeAt(t,s).key);if(edge)drawBuildPiece(edge);}}

function furnitureY(t){return building.floors.has(tileAt(t.x,t.z).key)?floorY(t):height(t.x+.5,t.z+.5);}
function floorY(t){let y=-Infinity;for(const dx of [0,.5,1])for(const dz of [0,.5,1])y=Math.max(y,height(t.x+dx,t.z+dz));return y+.05;}
function playerGround(x,z){const t=tileAt(Math.floor(x),Math.floor(z));return building.floors.has(t.key)?floorY(t):height(x,z);}
// Cached, shared textured GLB templates; each instance retains its own storage state.
const chestModelCache=new Map();
function loadChestModel(level){
 if(!chestModelCache.has(level)){
  const url=level===2?'./assets/medieval_era_chest_level2.glb':'./assets/medieval_era_chest_optimized.glb';
  chestModelCache.set(level,(async()=>{
   const {GLTFLoader}=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js');
   const gltf=await new GLTFLoader().loadAsync(url),model=gltf.scene;model.updateMatrixWorld(true);
   const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
   if(!Number.isFinite(size.x+size.y+size.z)||Math.min(size.x,size.y,size.z)<=0)throw Error('Invalid chest bounds');
   const scale=Math.min(.78/size.x,.48/size.z,.52/size.y),root=new T.Group();
   model.scale.multiplyScalar(scale);model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
   model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});root.add(model);root.rotation.y=Math.PI;return root;
  })().catch(error=>{console.warn('Chest GLB failed; using fallback',error);chestModelCache.delete(level);return null;}));
 }
 return chestModelCache.get(level);
}
function attachChestModel(p,g){loadChestModel(p.level).then(model=>{if(!model||buildMeshes.get(p.key)!==g)return;for(const child of [...g.children]){g.remove(child);child.traverse(o=>{if(o.isInstancedMesh)o.dispose();});}g.add(model.clone(true));g.updateMatrixWorld(true);});}
const wallTemplates=new Map();
const WALL_ASSETS=Object.freeze({1:'wall_lvl1_roughwood.glb',2:'wall_lvl2_timberguard.glb',3:'wall_lvl3_stoneguard.glb',4:'wall_lvl4_ironguard.glb',5:'wall_lvl5_arcane_basaltguard.glb'});
function attachWallModel(p,g){
 const level=p.level;
 if(!wallTemplates.has(level))wallTemplates.set(level,(async()=>{const {GLTFLoader}=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js');const asset=(await new GLTFLoader().loadAsync('./assets/'+WALL_ASSETS[level])).scene;const oriented=new T.Group();oriented.add(asset);oriented.rotation.x=Math.PI/2;oriented.updateMatrixWorld(true);const b=new T.Box3().setFromObject(oriented),size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3());if(!Number.isFinite(size.x+size.y+size.z)||Math.min(size.x,size.y,size.z)<=0)throw Error('Invalid wall bounds');const root=new T.Group(),fit=new T.Group();fit.scale.set(1/size.x,1.62/size.y,Math.min(1,.16/size.z));fit.position.set(-center.x*fit.scale.x,-b.min.y*fit.scale.y,-center.z*fit.scale.z);fit.add(oriented);root.add(fit);root.traverse(o=>{if(o.isMesh){if(!o.geometry.attributes.normal)o.geometry.computeVertexNormals();o.castShadow=true;o.receiveShadow=true;}});return root;})().catch(e=>{console.warn('Wall GLB fallback',level,e);wallTemplates.delete(level);return null;}));
 wallTemplates.get(level).then(root=>{if(!root||buildMeshes.get(p.key)!==g)return;for(const child of [...g.children]){g.remove(child);child.traverse(o=>{if(o.isInstancedMesh)o.dispose();});}g.add(root.clone(true));});
}
// Original modular floors: centered X/Z, Y-up, top Y=0, thickness .05.
const FLOOR_ASSETS=Object.freeze({1:'floor_lvl1_roughwood.glb',2:'floor_lvl2_timberguard.glb',3:'floor_lvl3_stoneguard.glb',4:'floor_lvl4_ironguard.glb',5:'floor_lvl5_arcane_basaltguard.glb'});
const floorTemplates=new Map();
function loadFloorModel(level){
 if(!floorTemplates.has(level))floorTemplates.set(level,(async()=>{const {GLTFLoader}=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js');const model=(await new GLTFLoader().loadAsync('./assets/'+FLOOR_ASSETS[level])).scene;model.updateMatrixWorld(true);const box=new T.Box3().setFromObject(model),size=box.getSize(new T.Vector3());if(![size.x,size.y,size.z,box.max.y].every(Number.isFinite)||Math.abs(size.x-1)>.001||Math.abs(size.z-1)>.001||Math.abs(size.y-.05)>.001||Math.abs(box.max.y)>.001)throw Error('Invalid modular floor bounds');model.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=false;}});return model;})().catch(e=>{console.warn('Floor asset fallback',level,e);floorTemplates.delete(level);return null;}));
 return floorTemplates.get(level);
}
function attachFloorModel(p,g){const level=p.level;loadFloorModel(level).then(model=>{if(!model||buildMeshes.get(p.key)!==g||p.level!==level)return;for(const child of [...g.children]){g.remove(child);child.traverse(o=>{if(o.isInstancedMesh)o.dispose();});}g.add(model.clone(true));g.updateMatrixWorld(true);});}
// Upright owner GLBs; original scale, root and embedded PBR maps preserved.
const EDGE_SUFFIX=['roughwood','timberguard','stoneguard','ironguard','arcane_basaltguard'];
const openingTemplates=new Map();
function loadOpeningModel(type,level){
 const key=type+':'+level;
 if(!openingTemplates.has(key))openingTemplates.set(key,(async()=>{
  const {GLTFLoader}=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js');
  const {scene:model,animations}=await new GLTFLoader().loadAsync('./assets/'+type+'_lvl'+level+'_'+EDGE_SUFFIX[level-1]+'.glb');
  model.updateMatrixWorld(true);const b=new T.Box3().setFromObject(model),size=b.getSize(new T.Vector3());
  if(![size.x,size.y,size.z,b.min.y].every(Number.isFinite)||Math.abs(size.x-1)>.001||Math.abs(size.y-1.62)>.001||size.z>.201||Math.abs(b.min.y)>.001)throw Error('Invalid door/window bounds');
  if(type==='door'&&(!model.getObjectByName('Door_Hinge')||!['door_open','door_close'].every(n=>animations.some(c=>c.name===n&&c.duration>0))))throw Error('Missing door articulation');
  model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  return {model,animations};
 })().catch(e=>{console.warn('Door/window GLB fallback',key,e);openingTemplates.delete(key);return null;}));
 return openingTemplates.get(key);
}
function setDoorPose(visual,open){visual.hinge.rotation.set(0,open?-Math.PI/2:0,0);visual.model.updateMatrixWorld(true);}
function finishDoorTransition(key){const t=doorTransitions.get(key);if(!t)return;doorTransitions.delete(key);t.mixer.stopAllAction();t.mixer.uncacheRoot(t.visual.model);setDoorPose(t.visual,t.open);}
function attachOpeningModel(p,g){const type=p.type,level=p.level;loadOpeningModel(type,level).then(asset=>{
 if(!asset||buildMeshes.get(p.key)!==g||p.level!==level||p.ruined)return;
 const model=asset.model.clone(true);
 if(type==='door'){const v={model,hinge:model.getObjectByName('Door_Hinge'),animations:asset.animations};setDoorPose(v,p.open);doorVisuals.set(p.key,v);}
 for(const child of [...g.children]){g.remove(child);child.traverse(o=>{if(o.isInstancedMesh)o.dispose();});}
 g.add(model);g.updateMatrixWorld(true);
 });}
function animateDoor(p){const visual=doorVisuals.get(p.key);if(!visual){drawBuildPiece(p);return;}
 const clip=visual.animations.find(c=>c.name===(p.open?'door_open':'door_close'));
 if(!clip){setDoorPose(visual,p.open);return;}
 const mixer=new T.AnimationMixer(visual.model),action=mixer.clipAction(clip);action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;
 doorTransitions.set(p.key,{visual,mixer,open:p.open,remaining:clip.duration});action.reset().play();mixer.update(0);
}
function doorTransitionBlocked(x,z){for(const key of doorTransitions.keys()){const e=building.edges.get(key);if(e&&edgeDistance(x,z,e)<PLAYER_RADIUS+.065)return true;}return false;}
function tickDoors(dt){for(const [key,t] of doorTransitions){t.mixer.update(dt);t.remaining-=dt;if(t.remaining<=0)finishDoorTransition(key);}}
// Only real player movement can initiate an opening; collision queries used by
// spawning, wildlife and pathfinding are pure and never activate doors.
function tryPlayerMove(x,z){
 const p=player.position;
 if(Math.hypot(x-p.x,z-p.z)<1e-8)return 'blocked';
 if(openAt(x,z)){p.x=x;p.z=z;return 'moved';}
 if(doorTransitionBlocked(x,z))return 'wait';
 // Do not activate a second door while the nearby pushed door is opening.
 for(const [key,t] of doorTransitions){const e=building.edges.get(key);if(t.open&&e&&edgeDistance(p.x,p.z,e)<.65)return 'wait';}
 const door=selectPushedDoor({from:p,to:{x,z},edges:building.edges.values(),radius:PLAYER_RADIUS+.065,distance:edgeDistance,moving:key=>doorTransitions.has(key),canPassWithout:key=>openAt(x,z,key)});
 if(!door)return 'blocked';
 door.open=true;automaticDoors.forget(door.key);animateDoor(door);gameAudio.play('door');saveNow();
 // Leave movement at the collision boundary until the authored clip finishes.
 return 'wait';
}
function updateAutomaticDoors(dt){if(buildMode||modalOpen()||restState||needs.defeated())return;
 const changed=automaticDoors.update({dt,position:player.position,edges:building.edges.values(),distance:edgeDistance,moving:key=>doorTransitions.has(key),change:(door,open)=>{door.open=open;animateDoor(door);gameAudio.play('door');}});
 if(changed)saveNow();
}
function drawBuildPiece(p){
 removeBuildMesh(p.key);
 const g=new T.Group(),parts=buildTimber.map(()=>[]);g.userData.buildKey=p.key;if(isFurniture(p.type))g.rotation.y=furnitureRotation(p.rotation)*Math.PI/2;scene.add(g);buildMeshes.set(p.key,g);
 function board(x,y,z,w,h,d,mat,rz=0,ry=0){parts[mat].push({x,y,z,w,h,d,rz,ry});}
 function finish(){const obj=new T.Object3D();parts.forEach((list,i)=>{if(!list.length)return;const mesh=new T.InstancedMesh(buildBoxGeo,buildTimber[i],list.length);list.forEach((a,j)=>{obj.position.set(a.x,a.y,a.z);obj.rotation.set(0,a.ry,a.rz);obj.scale.set(a.w,a.h,a.d);obj.updateMatrix();mesh.setMatrixAt(j,obj.matrix);});mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();g.add(mesh);});}
 if(p.type==='bedroll'){g.position.set(p.x+.5,furnitureY(p),p.z+.5);g.add(woodlandArt.bedroll());return;}
 if(p.type==='smelter'||p.type==='campfire'||p.type==='tanning_table'||p.type==='stone_table'){g.position.set(p.x+.5,furnitureY(p),p.z+.5);g.add(p.type==='smelter'?woodlandArt.smelter():p.type==='campfire'?woodlandArt.hearth():p.type==='stone_table'?woodlandArt.masonry():woodlandArt.tanning());return;}
 if(p.type==='woodbench'){
  g.position.set(p.x+.5,floorY(p),p.z+.5);
  // Carpenter's trestle, weathered top, cross braces, wooden clamp and plank stock.
  for(const x of [-.34,.34])for(const z of [-.19,.19]){board(x,.26,z,.105,.52,.11,2);board(x,.04,z,.14,.08,.15,4);}
  for(const z of [-.19,.19]){board(0,.22,z,.80,.09,.08,1);board(0,.34,z,.78,.065,.07,2,.40);}
  for(let j=0;j<5;j++){board(0,.54,-.224+j*.112,.91,.09,.107,j%4);for(const x of [-.39,.39])board(x,.589,-.224+j*.112,.018,.014,.018,5);}
  board(-.34,.62,.20,.16,.08,.23,2);board(-.34,.66,.32,.18,.15,.08,5);board(-.34,.67,.37,.26,.035,.035,1);
  for(let j=0;j<3;j++)board(.18,.61+j*.038,-.11,.38,.035,.12,3-j%2,0,j*.035);
  board(.09,.10,0,.64,.06,.42,2);finish();return;
 }
 if(p.type==='chest'){
  g.position.set(p.x+.5,floorY(p),p.z+.5);
  // Timber coffer, segmented curved lid, iron straps, feet, hinges and clasp.
  for(let i=0;i<5;i++){const x=-.27+i*.135;board(x,.19,0,.129,.30,.47,i%4);board(x,.36,0,.132,.075,.49,(i+1)%4);board(x,.421,0,.132,.055,.38,i%4);board(x,.457,0,.132,.03,.23,(i+2)%4);}
  for(const z of [-.225,.225]){board(0,.065,z,.70,.07,.045,2);board(0,.31,z,.71,.052,.045,2);}
  for(const x of [-.23,.23]){for(const z of [-.247,.247])board(x,.19,z,.064,.30,.025,5);board(x,.40,0,.064,.035,.49,5);board(x,.463,0,.064,.03,.25,5);for(const z of [-.17,.17])board(x,.035,z,.10,.07,.11,2);}
  board(0,.31,.265,.105,.105,.024,5);board(0,.32,.281,.035,.044,.018,4);finish();attachChestModel(p,g);return;
 }
 if(p.type==='floor'){
  g.position.set(p.x+.5,floorY(p),p.z+.5);
  for(let i=0;i<5;i++)board(0,-.025,-.4+i*.2,1,.05,.2,p.level<=2?(i+Math.abs(p.x+p.z))%4:p.level===3?4:5);
  clearBuildCover(p);finish();attachFloorModel(p,g);return;
 }
 const adj=p.axis==='x'?[tileAt(p.x,p.z),tileAt(p.x,p.z-1)]:[tileAt(p.x,p.z),tileAt(p.x-1,p.z)];
 const ys=adj.filter(t=>building.floors.has(t.key)).map(floorY),x=p.x+(p.axis==='x'?.5:0),z=p.z+(p.axis==='z'?.5:0);
 g.position.set(x,ys.length?Math.max(...ys):height(x,z)+.09,z);g.rotation.y=p.axis==='x'?0:Math.PI/2;
 const h=1.62;
 for(const x0 of [-.45,.45]){board(x0,.16,0,.18,.32,.20,4);board(x0,(p.ruined?.80:h)/2,0,.11,p.ruined?.80:h,.16,2);}
 if(p.ruined){finish();g.add(woodlandArt.ruinedEdge(p.type));return;}
 board(0,h-.07,0,1,.14,.18,2);
 if(p.type==='door'){
  function doorBoard(x,y,z,w,h,d,mat){if(p.open)board(-.37-z,y,x,w,h,d,mat,0,-Math.PI/2);else board(-.37+x,y,z,w,h,d,mat);}
  for(let i=0;i<5;i++)doorBoard(.073+i*.145,.70,0,.142,1.40,.075,i%4);
  for(const y of [.22,1.15])doorBoard(.365,y,.057,.73,.075,.035,2);doorBoard(.63,.71,.085,.075,.055,.045,5);
 }else{
  for(let i=0;i<7;i++){const x=-.39+i*.13;if(p.type==='window'&&i>=1&&i<=5){board(x,.28,0,.125,.56,.10,i%4);board(x,1.43,0,.125,.24,.10,(i+1)%4);}else board(x,.75,0,.125,1.5,.10,i%4);}
  board(0,.13,0,1,.095,.16,2);
  if(p.type==='window'){board(0,.59,0,.76,.09,.20,1);board(0,1.29,0,.76,.09,.16,2);board(0,.94,0,.055,.63,.09,2);}
  else board(0,.78,.075,.99,.10,.08,2,.6);
 }
 finish();if(p.type==='wall')attachWallModel(p,g);else if(p.type==='door'||p.type==='window')attachOpeningModel(p,g);
}
// Deterministic starter ruin: never displace a live resource or cover the spawn.
function hideHarvested(node){if(node.type==='cart')return;if(node.model){node.model.visible=false;return;}if(node.type==='berry_bush'){for(const i of fruitIndices.get(node.id)||[])fruitMesh.setMatrixAt(i,hideCoverMatrix);fruitMesh.instanceMatrix.needsUpdate=true;}else{const meshes=new Set();for(const {mesh,index} of node.visuals){mesh.setMatrixAt(index,hideCoverMatrix);meshes.add(mesh);}for(const mesh of meshes)mesh.instanceMatrix.needsUpdate=true;}}
let ruinOrigin=null;
const homeRefresh=!away&&restored?.homeRefreshPending===true;
function homeRefreshSafe(n){if(!homeRefresh)return false;const saved=restored;const occupied=[...(saved.floors||[]),...(saved.edges||[]),...(saved.chests||[]),...(saved.benches||[]),...(saved.farm||[])];if(occupied.some(t=>Math.hypot(n.x-t.x-.5,n.z-t.z-.5)<1.8))return false;const marks=saved.landmarks||{};if(marks.cart&&Math.max(Math.abs(n.x-marks.cart.x),Math.abs(n.z-marks.cart.z))<2.3)return false;if(marks.pump&&Math.hypot(n.x-marks.pump.x,n.z-marks.pump.z)<1.2)return false;return ['tree','boulder','berry_bush','loose_rock','loose_log','fiber'].includes(n.type);}
if(away){const byId=new Map(expedition.resources.map(r=>[r.id,r]));for(const node of resources){const r=byId.get(node.id);if(!r)continue;node.hits=r.hits;node.ripe=r.ripe;node.quantity=treeYieldFromSave(node,r);if(!node.ripe)hideHarvested(node);}}
else if(restored){
 const byId=new Map(restored.resources.map(r=>[r.id,r]));for(const node of resources){const r=byId.get(node.id);if(!r||homeRefreshSafe(node))continue;node.hits=r.hits;node.ripe=r.ripe;node.quantity=treeYieldFromSave(node,r);if(!node.ripe)hideHarvested(node);}
 for(const t of restored.floors){const tile=tileAt(t.x,t.z),piece=building.seed('floor',tile);piece.level=t.level;drawBuildPiece(piece);}
 for(const e of restored.edges){const p={...e,key:e.axis+':'+e.x+','+e.z};building.edges.set(p.key,p);drawBuildPiece(p);}
 for(const c of restored.chests||[]){const p=building.seed(c.level===2?'chest2':'chest',tileAt(c.x,c.z),c.rotation??0);p.storage.restore(c.contents);drawBuildPiece(p);}
 for(const c of restored.benches||[]){const p=building.seed(c.type,tileAt(c.x,c.z),c.rotation??0);p.processor.restore(c.state);p.processor.tick();drawBuildPiece(p);}
 for(const t of restored.farm){const tile=farm.restore(t);if(tile)soilMesh(tile);}
 const p=restored.player;if(openAt(p.x,p.z)){player.position.set(p.x,playerGround(p.x,p.z),p.z);player.rotation.y=p.rotation;}
}else{
const ruinCandidates=[];for(let z=-10;z<=8;z++)for(let x=-10;x<=7;x++)ruinCandidates.push({x,z});
ruinCandidates.sort((a,b)=>Math.hypot(a.x+1.5,a.z+1)-Math.hypot(b.x+1.5,b.z+1));
for(const origin of ruinCandidates){const ts=[];for(let dz=0;dz<2;dz++)for(let dx=0;dx<3;dx++)ts.push(tileAt(origin.x+dx,origin.z+dz));if(ts.some(t=>Math.abs(t.x+.5)<1&&Math.abs(t.z+.5)<1)||!ts.every(clearTile))continue;ruinOrigin=origin;break;}
if(ruinOrigin){const {x,z}=ruinOrigin;for(let dz=0;dz<2;dz++)for(let dx=0;dx<3;dx++)if(!(dx===2&&dz===1))drawBuildPiece(building.seed('floor',tileAt(x+dx,z+dz)));
 drawBuildPiece(building.seed('wall',tileAt(x,z),0,true));drawBuildPiece(building.seed('wall',tileAt(x+1,z),0,true));drawBuildPiece(building.seed('window',tileAt(x+2,z),0,true));drawBuildPiece(building.seed('wall',tileAt(x,z),3,true));drawBuildPiece(building.seed('wall',tileAt(x,z+1),3,true));drawBuildPiece(building.seed('door',tileAt(x+1,z+1),2,true));}

}

// Add scenery without changing the original resource RNG, or overwriting existing constructions.
const wildlifeRand=random(SEED+8801),landmarks={pump:null,cart:null},deerNodes=[],crows=[];
const oldResourceState=new Map(((away?expedition.resources:restored?.resources)||[]).map(n=>[n.id,n]));
function reservedTile(t){return building.floors.has(t.key)||building.benches.has(t.key)||building.chests.has(t.key)||farm.get(t)||[0,1,2,3].some(i=>building.edges.has(edgeAt(t,i).key));}
function validScenery(t){return !reservedTile(t)&&clearTile(t,true)&&Math.hypot(t.x+.5-player.position.x,t.z+.5-player.position.z)>1.6;}
function findScenery(preferredX,preferredZ){const ts=[];for(let z=-13;z<=12;z++)for(let x=-13;x<=12;x++)ts.push(tileAt(x,z));ts.sort((a,b)=>(a.x+.5-preferredX)**2+(a.z+.5-preferredZ)**2-((b.x+.5-preferredX)**2+(b.z+.5-preferredZ)**2));const t=ts.find(validScenery);return t?{x:t.x+.5,z:t.z+.5}:null;}
function addSceneryResource(id,type,point,qty,model,radius=0){if(!point)return null;const n={id,type,x:point.x,z:point.z,ripe:true,quantity:qty,hits:0,visuals:[],model};const saved=oldResourceState.get(id);if(type==='fiber'){let hash=SEED>>>0;for(const c of id)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;n.seedReward=(hash%2===0);}if(saved&&!homeRefreshSafe(n)){n.ripe=saved.ripe;n.quantity=saved.quantity;n.hits=saved.hits;}model.position.set(n.x,playerGround(n.x,n.z),n.z);scene.add(model);resources.push(n);if(radius)colliders.push(n.type==='cart'?{x:n.x,z:n.z,r:radius}:{x:n.x,z:n.z,r:radius,node:n});if(!n.ripe)hideHarvested(n);return n;}
landmarks.pump=away?null:restored?.landmarks?restored.landmarks.pump:findScenery(-3,2);
let pumpModel=null;if(landmarks.pump){const p=landmarks.pump;pumpModel=woodlandArt.pump();pumpModel.position.set(p.x,height(p.x,p.z),p.z);scene.add(pumpModel);colliders.push({x:p.x,z:p.z,r:.41});}
function cartFootprint(p){const cx=Math.floor(p.x),cz=Math.floor(p.z),ts=[];for(let z=-1;z<=1;z++)for(let x=-1;x<=1;x++)ts.push(tileAt(cx+x,cz+z));return ts;}
function validCart(p){return p&&cartFootprint(p).every(t=>validScenery(t)&&Math.hypot(t.x+.5,t.z+.5)>SPAWN_CLEAR+.7);}
function findCart(x,z){const candidates=[];for(let tz=-12;tz<=12;tz++)for(let tx=-12;tx<=12;tx++)candidates.push({x:tx+.5,z:tz+.5});candidates.sort((p,q)=>(p.x-x)**2+(p.z-z)**2-((q.x-x)**2+(q.z-z)**2));return candidates.find(validCart)||null;}
const oldCart=restored?.landmarks?.cart,preferred=oldCart|| (ruinOrigin?{x:ruinOrigin.x+3.5,z:ruinOrigin.z+1.5}:{x:3.5,z:2.5});
landmarks.cart=away?null:validCart(preferred)?preferred:findCart(preferred.x,preferred.z);
const cartRoot=new T.Group();let cartModel=null;
function syncCartModel(){if(cartModel){cartRoot.remove(cartModel);cartModel.traverse(o=>{if(o.isInstancedMesh)o.dispose();});}const model=woodlandArt.cart(caravanProject.completed),fit=new T.Group();fit.add(model);fit.updateMatrixWorld(true);const box=new T.Box3().setFromObject(fit),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3()),scale=Math.min(2.75/size.x,2.75/size.z,1.75/size.y);fit.scale.setScalar(scale);fit.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale);cartRoot.add(fit);cartModel=fit;}
syncCartModel();
const caravan=addSceneryResource('ruined-cart','cart',landmarks.cart,3,cartRoot);if(caravan){for(const t of cartFootprint(landmarks.cart))caravanTiles.add(t.key);}

for(let i=0;i<(away?0:3);i++){const point=findScenery(-7+i*7,5+i);addSceneryResource('linen-'+i,'cloth',point,2,woodlandArt.bundle());}
for(let i=0;i<(away?0:3);i++){const point=findScenery(-8+i*7,-5-i*2),n=addSceneryResource('stag-'+i,'deer',point,2,woodlandArt.deer());if(n){n.origin={x:n.x,z:n.z};n.phase=wildlifeRand()*6.28;deerNodes.push(n);}}
const homeFiber=away?null:(restored?.homeFiber||Array(6).fill(null)).map(p=>p?{...p}:null);
if(!away){const anchors=[[-4,0],[4,0],[0,-5],[0,5],[-6,-5],[6,5]];for(let i=0;i<6;i++){let point=homeFiber[i];if(!point){point=findScenery(...anchors[i]);homeFiber[i]=point;}if(point)addSceneryResource('home-fiber-'+i,'fiber',point,3,woodlandArt.materialNode('fiber',i));}}
const lootChests=[];
if(away){
 for(const type of ['fiber','resin','iron_ore','copper_ore'])for(const [i,point] of (layout[type]||[]).entries())addSceneryResource(type+'-'+i,type,point,type==='fiber'?3:type==='resin'?2:3,woodlandArt.materialNode(type,i),type==='iron_ore'?.43:type==='copper_ore'?.48:0);
 for(let j=0;j<layout.chests.length;j++){const point=layout.chests[j],storage=createInventory(12);storage.restore(expedition.chests[j]);const root=new T.Group();root.position.set(point.x,height(point.x,point.z),point.z);root.rotation.y=(j+SEED%4)*Math.PI/2;
 // Weathered timber fallback; original chest asset replaces it asynchronously.
 const box=new T.Mesh(new T.BoxGeometry(.74,.36,.46),buildTimber[1]);box.position.y=.18;box.castShadow=true;root.add(box);const lid=new T.Mesh(new T.BoxGeometry(.78,.12,.48),buildTimber[2]);lid.position.y=.39;lid.castShadow=true;root.add(lid);for(const x of [-.24,.24]){const band=new T.Mesh(new T.BoxGeometry(.06,.45,.49),buildTimber[5]);band.position.set(x,.225,0);root.add(band);}
 scene.add(root);const chest={...point,storage,level:1,loot:true,title:zoneConfig.name+' • Supply Chest '+(j+1)};lootChests.push(chest);colliders.push({x:point.x,z:point.z,r:.45});loadChestModel(1).then(model=>{if(model){root.clear();root.add(model.clone(true));}});
 }
 const p=expedition.player;if(openAt(p.x,p.z)){player.position.set(p.x,playerGround(p.x,p.z),p.z);player.rotation.y=p.rotation;}
}
function nearbyLoot(){return lootChests.find(c=>Math.hypot(c.x-player.position.x,c.z-player.position.z)<1.35)||null;}
// Owner-supplied static deer asset: preserve the gameplay root and saved resource state.
async function loadDeerAppearance(){
 try{
  const {GLTFLoader}=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js');
  const gltf=await new GLTFLoader().loadAsync('./assets/dark_fantasy_deer.glb');
  const oriented=new T.Group();oriented.add(gltf.scene);
  // Source head faces +X; wildlife movement expects +Z.
  oriented.rotation.y=-Math.PI/2;oriented.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(oriented),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
  if(!Number.isFinite(size.x+size.y+size.z)||Math.min(size.x,size.y,size.z)<=0)throw Error('Invalid deer bounds');
  const scale=Math.min(1.56/size.y,1.70/size.z,.85/size.x);
  // Build separate bone hierarchies, shared immutable skin geometry and materials.
  // Prepare all replacements first; keep procedural fallback if rig construction fails.
  const replacements=deerNodes.map(n=>{
   const rig=createDeerRig(T,gltf.scene),fit=new T.Group();fit.rotation.y=-Math.PI/2;
   fit.scale.setScalar(scale);fit.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);fit.add(rig.root);return {n,rig,fit};
  });
  for(const {n,rig,fit} of replacements){
   const root=n.model;root.clear();root.userData.legs=[];root.add(fit);root.visible=n.ripe;n.deerRig=rig;
  }
 }catch(error){console.warn('Deer GLB failed; using procedural fallback',error);}
}
if(deerNodes.length)void loadDeerAppearance();
const crowVisits=createCrowVisits(Math.random);
for(let i=0;i<(knight?0:5);i++){const bird=woodlandArt.crow(i===4);scene.add(bird.root);bird.root.visible=false;bird.phase=i*.67;bird.index=i;crows.push(bird);}
function nearPump(){return landmarks.pump&&Math.hypot(player.position.x-landmarks.pump.x,player.position.z-landmarks.pump.z)<1.4;}
function nearCart(){return caravan&&resourceDistance(caravan,player.position)<1.45;}
function updateWildlife(t,dt){
 knightArea?.update(dt);
 const deerOpen=(x,z)=>openAt(x,z)&&Math.abs(x)<HALF-1&&Math.abs(z)<HALF-1&&!building.floors.has(tileAt(Math.floor(x),Math.floor(z)).key);
 for(const n of deerNodes){if(!n.ripe)continue;const ox=n.x,oz=n.z,result=deerStep(n,player.position,dt,t,deerOpen);if(result.moving){const delta=result.angle-n.model.rotation.y;n.model.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*14));}
  const speed=dt>0?Math.hypot(n.x-ox,n.z-oz)/dt:0;
  if(n.deerRig){
   n.model.position.set(n.x,terrainSurface(n.x,n.z,height),n.z);
   n.deerRig.update({dt,speed,fleeing:result.fleeing,terrain:(x,z)=>terrainSurface(x,z,height)});
  }else{
   const stride=result.fleeing?15:5,amplitude=result.moving?(result.fleeing?.58:.24):0;
   for(let j=0;j<(n.model.userData.legs||[]).length;j++)n.model.userData.legs[j].rotation.x=Math.sin(t*stride+(j===0||j===3?0:Math.PI))*amplitude;
   n.model.position.set(n.x,height(n.x,n.z)+(result.moving?Math.abs(Math.sin(t*stride))*(result.fleeing?.08:.025):0),n.z);
  }
 }
 const visit=crowVisits.update(t);
 for(const bird of crows){const show=!!visit&&(bird.index<visit.count||(bird.index===4&&visit.white));bird.root.visible=show;if(!show)continue;
  const p=(t-visit.start)/(visit.end-visit.start),a=visit.angle+p*2.1+bird.phase*.22,radius=8+(HALF+3-8)*Math.pow(Math.abs(2*p-1),3),x=Math.cos(a)*radius,z=Math.sin(a)*radius;
  bird.root.position.set(x,Math.max(.12,height(Math.max(-HALF,Math.min(HALF,x)),Math.max(-HALF,Math.min(HALF,z))))+2.6+Math.sin(p*Math.PI)*.7+bird.index*.13,z);bird.root.rotation.y=Math.atan2(-Math.sin(a),Math.cos(a));
  const flap=Math.sin(t*11+bird.phase)*.65;bird.left.rotation.z=flap;bird.right.rotation.z=-flap;
 }
}

const buildOutline=new T.LineLoop(new T.BufferGeometry(),new T.LineBasicMaterial({color:0x8be56a,depthWrite:false}));buildOutline.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(24),3));buildOutline.frustumCulled=false;buildOutline.visible=false;buildOutline.renderOrder=6;scene.add(buildOutline);
const previewGeo=new T.BufferGeometry();previewGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(24),3));previewGeo.setIndex([0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7]);
const buildPreview=new T.Mesh(previewGeo,new T.MeshBasicMaterial({color:0x74d959,transparent:true,opacity:.44,side:T.DoubleSide,depthWrite:false}));buildPreview.frustumCulled=false;buildPreview.visible=false;buildPreview.renderOrder=5;scene.add(buildPreview);
const gridGeo=new T.BufferGeometry(),gridPositions=[];
for(let i=-HALF+2;i<=HALF-2;i++)for(let j=-HALF+2;j<HALF-2;j+=.5){gridPositions.push(i,terrainSurface(i,j,height)+.045,j,i,terrainSurface(i,j+.5,height)+.045,j+.5,j,terrainSurface(j,i,height)+.045,i,j+.5,terrainSurface(j+.5,i,height)+.045,i);}
gridGeo.setAttribute('position',new T.Float32BufferAttribute(gridPositions,3));const buildGrid=new T.LineSegments(gridGeo,new T.LineBasicMaterial({color:0xc1cfaa,transparent:true,opacity:.32,depthWrite:false}));buildGrid.visible=false;scene.add(buildGrid);
let buildMode=false,buildType='floor',buildTarget=null,buildSide=0,savedZoom=10.5,demolishKey=null,demolishArmed=false,moveKey=null,moveMesh=null,upgradeKey=null;
const demolishBounds=new T.Box3(),demolishOutline=new T.Box3Helper(demolishBounds,0xed7063);demolishOutline.material.depthTest=false;demolishOutline.renderOrder=20;demolishOutline.visible=false;scene.add(demolishOutline);
const buildFocus=new T.Vector3(),buildPanel=document.getElementById('build-panel'),buildToggle=document.getElementById('build-toggle'),buildStatus=document.getElementById('build-status'),placeButton=document.getElementById('build-place');

const buildContext=document.getElementById('build-context'),contextName=document.getElementById('build-context-name'),contextCost=document.getElementById('build-context-cost'),contextNote=document.getElementById('build-context-note'),contextAction=document.getElementById('build-context-action'),buildCosts=document.getElementById('build-costs'),buildStrip=document.querySelector('.build-types');
const buildProject=new T.Vector3();
function buildCount(id){return materialCount(inventory.snapshot(),id);}
function canPayBuild(cost){return devSettings.freeBuild||Object.entries(cost).every(([id,n])=>buildCount(id)>=n);}
function showBuildCosts(el,cost={}){const rows=Object.entries(cost).map(([id,n])=>[id,n,buildCount(id)]),sig=JSON.stringify([rows,devSettings.freeBuild]);if(el.dataset.sig===sig)return;el.dataset.sig=sig;el.replaceChildren();for(const [id,n,count] of rows){const chip=document.createElement('span');chip.className='build-material'+(!devSettings.freeBuild&&count<n?' missing':'');chip.title=ITEM_NAMES[id]||id;const img=document.createElement('img');img.src=ITEM_ICONS[id];img.alt=ITEM_NAMES[id]||id;chip.append(img,document.createTextNode(count+'/'+n));el.append(chip);}}
function setBuildModeType(type){buildType=type;document.querySelectorAll('[data-build]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.build===type)));}
function selectStructure(key){cancelFurnitureMove();setBuildModeType('upgrade_wall');upgradeKey=key;buildTarget=null;demolishKey=null;demolishArmed=false;refreshBuild();}
function rebuildTarget(piece){if(!piece?.ruined||!Object.hasOwn(EDGE_NAMES,piece.type))return null;const candidates=piece.axis==='x'?[[piece.x,piece.z,0],[piece.x,piece.z-1,2]]:[[piece.x,piece.z,3],[piece.x-1,piece.z,1]];for(const [x,z,side] of candidates){const tile=tileAt(x,z);if(building.floors.has(tile.key))return {tile,side};}return null;}
function inspectStructure(){const piece=building.pieceAt(upgradeKey);if(!piece)return {piece:null,cost:{},error:'Tap a structure',action:null};if(piece.type==='floor'){if(piece.level>=MAX_FLOOR_LEVEL)return {piece,cost:{},error:'Maximum floor level',action:null};return {piece,cost:FLOOR_UPGRADES[piece.level]||{},error:building.floorUpgradeError(upgradeKey,devSettings.freeBuild),action:'Upgrade',nextLevel:piece.level+1};}if(!Object.hasOwn(EDGE_NAMES,piece.type))return {piece,cost:{},error:'No upgrade available yet',action:null};if(piece.ruined){const target=rebuildTarget(piece);return {piece,cost:BUILD_RECIPES[piece.type],error:target?building.validate(piece.type,target.tile,target.side,canBuild,player.position):'Build a floor first',action:'Rebuild',target};}if(piece.level>=MAX_WALL_LEVEL)return {piece,cost:{},error:'Maximum structure level',action:null};return {piece,cost:edgeUpgradeCost(piece.type,piece.level)||{},error:building.upgradeError(upgradeKey,player.position,devSettings.freeBuild),action:'Upgrade',nextLevel:piece.level+1};}
function buildPieceName(p){return p.type==='floor'?(FLOOR_NAMES[p.level]||'Floor')+' · Lv. '+p.level:Object.hasOwn(EDGE_NAMES,p.type)?(p.ruined?'Ruined '+EDGE_NAMES[p.type][1]:EDGE_NAMES[p.type][p.level]+' · Lv. '+p.level):p.type==='chest'?'Chest · '+(p.level===2?'II':'I'):(ITEM_NAMES[p.type]||p.type[0].toUpperCase()+p.type.slice(1))+' · Lv. '+p.level;}
function positionBuildContext(){if(!buildMode||buildType!=='upgrade_wall'||!upgradeKey||buildContext.hidden)return;const mesh=buildMeshes.get(upgradeKey);if(!mesh){buildContext.hidden=true;return;}mesh.updateMatrixWorld(true);demolishBounds.setFromObject(mesh);if(demolishBounds.isEmpty()){buildContext.style.visibility='hidden';return;}demolishBounds.getCenter(buildProject);buildProject.y=demolishBounds.max.y+.12;buildProject.project(camera);const r=renderer.domElement.getBoundingClientRect(),x=r.left+(buildProject.x+1)*r.width/2,y=r.top+(1-buildProject.y)*r.height/2,panelTop=buildPanel.getBoundingClientRect().top;const visible=buildProject.z>=-1&&buildProject.z<=1&&x>=r.left&&x<=r.right&&y>=r.top&&y<=panelTop;buildContext.style.visibility=visible?'visible':'hidden';if(!visible)return;const half=buildContext.offsetWidth/2;buildContext.style.left=clamp(x,half+6,innerWidth-half-6)+'px';buildContext.style.top=clamp(y,buildContext.offsetHeight+8,Math.max(buildContext.offsetHeight+8,panelTop-7))+'px';}
document.getElementById('build-prev').addEventListener('click',()=>buildStrip.scrollBy({left:-200,behavior:'smooth'}));
document.getElementById('build-next').addEventListener('click',()=>buildStrip.scrollBy({left:200,behavior:'smooth'}));
buildStrip.addEventListener('wheel',e=>{if(buildStrip.scrollWidth>buildStrip.clientWidth&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();buildStrip.scrollLeft+=e.deltaY;}},{passive:false});

function cancelFurnitureMove(){
 if(moveMesh&&moveKey){const p=building.pieceAt(moveKey);if(p){moveMesh.position.set(p.x+.5,furnitureY(p),p.z+.5);moveMesh.rotation.y=furnitureRotation(p.rotation)*Math.PI/2;moveMesh.updateMatrixWorld(true);}}
 moveKey=null;moveMesh=null;
}
function highlightBuild(t,color,type=buildType){
 buildOutline.visible=buildPreview.visible=true;buildOutline.material.color.setHex(color);buildPreview.material.color.setHex(color);const a=buildOutline.geometry.attributes.position,b=previewGeo.attributes.position;
 let coords=[[0,0],[.5,0],[1,0],[1,.5],[1,1],[.5,1],[0,1],[0,.5]];
 if(isFurniture(type)){const [hx,hz]=furnitureFootprint(type,buildSide);coords=coords.map(([x,z])=>[.5+(x-.5)*2*hx,.5+(z-.5)*2*hz]);}
 else if(type!=='floor'){const side=buildSide;if(side%2===0)coords=coords.map(([x,z])=>[x,side===2?.80+z*.20:z*.20]);else coords=coords.map(([x,z])=>[side===1?.80+x*.20:x*.20,z]);}
 coords.forEach(([dx,dz],i)=>{const x=t.x+dx,z=t.z+dz,y=Math.max(terrainSurface(x,z,height),building.floors.has(t.key)?floorY(t):-Infinity)+.12;a.setXYZ(i,x,y,z);b.setXYZ(i,x,y-.015,z);});a.needsUpdate=b.needsUpdate=true;
}
function refreshBuild(){if(!buildMode)return;const destroying=buildType==='destroy',moving=buildType==='move',upgrading=buildType==='upgrade_wall',rotate=document.getElementById('build-rotate');rotate.disabled=destroying||upgrading||buildType==='floor'||(moving&&!moveKey);placeButton.textContent=destroying?(demolishArmed?'Confirm destroy':'Destroy'):moving?'Place furniture':upgrading?'Upgrade':'Place';placeButton.classList.toggle('destroy-action',destroying);demolishOutline.visible=false;
 buildContext.hidden=true;showBuildCosts(buildCosts);
 if(upgrading){
  buildOutline.visible=buildPreview.visible=false;
  const state=inspectStructure(),{piece,cost,error,action}=state,mesh=buildMeshes.get(upgradeKey),enough=canPayBuild(cost);
  placeButton.hidden=true;rotate.hidden=true;placeButton.disabled=!action||!!error||!enough;
  buildStatus.textContent=piece?'Selected • tap ground to build':'Tap a structure to inspect';
  if(mesh&&piece){mesh.updateMatrixWorld(true);demolishBounds.setFromObject(mesh);demolishOutline.material.color.setHex(error&&action?0xd47766:0x83dc65);demolishOutline.visible=!demolishBounds.isEmpty();buildContext.hidden=false;contextName.textContent=buildPieceName(piece);showBuildCosts(contextCost,cost);contextNote.textContent=error||(!enough?'Need materials':devSettings.freeBuild?'FREE BUILD':action==='Rebuild'?'Restore structure first':action==='Upgrade'?(piece.type==='floor'?FLOOR_NAMES:EDGE_NAMES[piece.type])[state.nextLevel]+' · Lv. '+state.nextLevel:'');contextAction.hidden=!action;contextAction.textContent=action||'';contextAction.disabled=placeButton.disabled;positionBuildContext();}
  return;
 }
 placeButton.hidden=false;rotate.hidden=false;
 demolishOutline.material.color.setHex(0xed7063);
 if(moving){
  const p=building.pieceAt(moveKey);if(!p||!buildTarget){buildStatus.textContent='Select furniture or workstation to lift';placeButton.disabled=true;buildOutline.visible=buildPreview.visible=false;return;}
  const error=building.moveError(moveKey,buildTarget,buildSide,player.position,canBuild);
  if(moveMesh){moveMesh.position.set(buildTarget.x+.5,building.floors.has(buildTarget.key)?floorY(buildTarget)+.12:height(buildTarget.x+.5,buildTarget.z+.5)+.12,buildTarget.z+.5);moveMesh.rotation.y=furnitureRotation(buildSide)*Math.PI/2;moveMesh.updateMatrixWorld(true);}
  buildStatus.textContent='Moving '+(p.type==='chest'?'Chest Lv. '+p.level:ITEM_NAMES[p.type])+' • '+(buildSide*90)+'° • '+(error||'Ready — contents kept');placeButton.disabled=!!error;highlightBuild(buildTarget,error?0xd47766:0x83dc65,p.type);return;
 }
 if(destroying){buildOutline.visible=buildPreview.visible=false;const piece=building.pieceAt(demolishKey),mesh=buildMeshes.get(demolishKey),error=building.destroyError(demolishKey);if(mesh){mesh.updateMatrixWorld(true);demolishBounds.setFromObject(mesh);demolishOutline.visible=!demolishBounds.isEmpty();}buildStatus.textContent=error||(demolishArmed?'Confirm permanent removal of '+piece.type+' • no refund':'Selected '+piece.type+' • no refund');placeButton.disabled=!!error;return;}
 if(!buildTarget){buildStatus.textContent='No valid placement — select ground or another structure';placeButton.disabled=true;buildOutline.visible=buildPreview.visible=false;return;}const error=building.validate(buildType,buildTarget,buildSide,canBuild,player.position),cost=BUILD_RECIPES[buildType],slots=inventory.snapshot(),count=id=>materialCount(slots,id),enough=devSettings.freeBuild||Object.entries(cost).every(([id,n])=>count(id)>=n);
 showBuildCosts(buildCosts,cost);buildStatus.textContent=error||(!enough?'Need materials':devSettings.freeBuild?'FREE BUILD':isFurniture(buildType)?'Ready · '+buildSide*90+'°':'Ready');placeButton.disabled=Boolean(error||!enough);highlightBuild(buildTarget,error?0xd47766:0x83dc65);
}
function rotateBuild(){if(buildType==='destroy'||buildType==='upgrade_wall'||buildType==='floor'||(buildType==='move'&&!moveKey))return;buildSide=(buildSide+1)%4;refreshBuild();}

function autoSelect(origin){if(buildType==='upgrade_wall'){upgradeKey=null;buildTarget=null;refreshBuild();return;}if(buildType==='move'){cancelFurnitureMove();buildTarget=null;refreshBuild();return;}if(buildType==='destroy'){demolishKey=null;demolishArmed=false;refreshBuild();return;}const result=nearestBuildTarget(building,buildType,origin,buildSide,canBuild,player.position,HALF);buildTarget=result?.tile??null;if(result)buildSide=result.side;refreshBuild();}
function toggleBuild(value){if(value===buildMode)return;if(value&&away){message('Construction is available at home only');return;}if(value&&restState){message('Stand before building');return;}buildMode=value;buildPanel.hidden=!value;buildGrid.visible=value;document.body.classList.toggle('building-mode',value);buildToggle.setAttribute('aria-pressed',String(value));keys.clear();
 if(value){setAuto(false);savedZoom=zoom;zoom=Math.max(savedZoom+2,overviewZoom(innerWidth/innerHeight,HALF));resize();buildFocus.set(0,0,0);focus.copy(buildFocus);camera.position.copy(focus).add(offset);camera.lookAt(focus);camera.updateMatrixWorld(true);autoSelect(farmTarget(player.position,player.rotation.y));}
 else{cancelFurnitureMove();upgradeKey=null;buildContext.hidden=true;zoom=savedZoom;resize();buildOutline.visible=buildPreview.visible=demolishOutline.visible=false;demolishKey=null;demolishArmed=false;focus.copy(player.position);camera.position.copy(focus).add(offset);camera.lookAt(focus);camera.updateMatrixWorld(true);}
 updateGather();
}
buildToggle.addEventListener('click',()=>toggleBuild(!buildMode));document.getElementById('build-close').addEventListener('click',()=>toggleBuild(false));
document.getElementById('build-rotate').addEventListener('click',rotateBuild);
document.querySelectorAll('[data-build]').forEach(b=>b.addEventListener('click',()=>{cancelFurnitureMove();upgradeKey=null;buildType=b.dataset.build;if(isFurniture(buildType))buildSide=0;demolishArmed=false;demolishKey=null;document.querySelectorAll('[data-build]').forEach(k=>k.setAttribute('aria-pressed',String(k===b)));autoSelect(buildTarget||farmTarget(player.position,player.rotation.y));}));
function placeBuild(){if(!buildMode||placeButton.disabled)return;
 if(buildType==='upgrade_wall'){
  const state=inspectStructure();if(!state.action||state.error||!canPayBuild(state.cost)){refreshBuild();return;}
  const result=state.action==='Rebuild'?building.place(state.piece.type,state.target.tile,state.target.side,canBuild,player.position,inventory,devSettings.freeBuild):state.piece.type==='floor'?building.upgradeFloor(upgradeKey,inventory,devSettings.freeBuild):building.upgradeWall(upgradeKey,player.position,inventory,devSettings.freeBuild);
  if(result.piece){drawBuildPiece(result.piece);gameAudio.play('build');message(state.action==='Rebuild'?EDGE_NAMES[result.piece.type][1]+' rebuilt':'Upgraded to '+(result.piece.type==='floor'?FLOOR_NAMES:EDGE_NAMES[result.piece.type])[result.piece.level]);saveNow();}else message(result.error);refreshBuild();return;
 }
 if(buildType==='move'){
  if(!moveKey||!buildTarget)return;
  const result=building.moveFurniture(moveKey,buildTarget,buildSide,player.position,canBuild);
  if(result.piece){removeBuildMesh(result.oldKey);moveKey=null;moveMesh=null;drawBuildPiece(result.piece);message('Furniture moved — contents kept');buildTarget=null;saveNow();}else message(result.error);refreshBuild();return;
 }
 if(buildType==='destroy'){if(building.destroyError(demolishKey)){refreshBuild();return;}if(!demolishArmed){demolishArmed=true;refreshBuild();return;}const result=building.destroy(demolishKey);if(result.piece){removeBuildMesh(result.piece.key);if(result.piece.type==='floor'){restoreBuildCover(result.piece);redrawFloorEdges(result.piece);}player.position.y=playerGround(player.position.x,player.position.z);message('Destroyed '+result.piece.type);demolishKey=null;demolishArmed=false;saveNow();}else message(result.error);refreshBuild();return;}
 if(!buildTarget)return;const target=buildTarget,result=building.place(buildType,target,buildSide,canBuild,player.position,inventory,devSettings.freeBuild);if(result.piece){drawBuildPiece(result.piece);if(result.piece.type==='floor')redrawFloorEdges(result.piece);player.position.y=playerGround(player.position.x,player.position.z);gameAudio.play('build');message('Built level '+result.piece.level+' '+result.piece.type);autoSelect(target);saveNow();}else{message(result.error);refreshBuild();}}
placeButton.addEventListener('click',placeBuild);contextAction.addEventListener('click',placeBuild);
document.addEventListener('inventory-place',e=>{const button=[...document.querySelectorAll('[data-build]')].find(b=>b.dataset.build===e.detail);if(!button||!isFurniture(e.detail))return;if(!buildMode)toggleBuild(true);button.click();});
const buildRay=new T.Raycaster(),buildPointer=new T.Vector2();
function selectAtScreen(e){
 const r=renderer.domElement.getBoundingClientRect();buildPointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);camera.updateMatrixWorld(true);scene.updateMatrixWorld(true);buildRay.setFromCamera(buildPointer,camera);
 const targets=[ground,...Array.from(buildMeshes.values()).filter(g=>g!==moveMesh)],hits=buildRay.intersectObjects(targets,true),hit=hits[0];
 function hitKey(){let obj=hit?.object;while(obj&&!obj.userData?.buildKey)obj=obj.parent;return obj?.userData?.buildKey||null;}
 if(buildType==='upgrade_wall'){const key=hitKey();if(building.pieceAt(key)){selectStructure(key);}else{upgradeKey=null;setBuildModeType('floor');buildTarget=hit?tileAt(Math.floor(hit.point.x),Math.floor(hit.point.z)):null;refreshBuild();}return;}
 if(buildType==='destroy'){demolishKey=hitKey();demolishArmed=false;refreshBuild();return;}
 if(buildType==='move'&&!moveKey){const key=hitKey(),p=building.pieceAt(key);if(p&&isFurniture(p.type)){moveKey=key;moveMesh=buildMeshes.get(key);buildTarget=tileAt(p.x,p.z);buildSide=furnitureRotation(p.rotation);}refreshBuild();return;}
 if(hit){const key=hitKey(),piece=building.pieceAt(key);if(buildType!=='move'&&piece&&(piece.type!=='floor'||buildType==='floor')){selectStructure(key);return;}buildTarget=piece&&isFurniture(piece.type)?tileAt(piece.x,piece.z):tileAt(Math.floor(hit.point.x),Math.floor(hit.point.z));
  if(buildType!=='move'&&!isFurniture(buildType)){const u=hit.point.x-buildTarget.x,v=hit.point.z-buildTarget.z,ds=[v,1-u,1-v,u];buildSide=ds.indexOf(Math.min(...ds));}
  refreshBuild();
 }
}

let buildDrag=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(!buildMode||modalOpen()||e.button!==0)return;buildDrag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};renderer.domElement.setPointerCapture(e.pointerId);});
renderer.domElement.addEventListener('pointermove',e=>{if(!buildMode||modalOpen()||!buildDrag||e.pointerId!==buildDrag.id)return;const dx=e.clientX-buildDrag.x,dy=e.clientY-buildDrag.y;if(!buildDrag.moved&&Math.hypot(dx,dy)<6)return;buildDrag.moved=true;const k=2*zoom/Math.max(1,innerHeight);buildFocus.x=clamp(buildFocus.x-dx*k*.707-dy*k*1.08,-HALF,HALF);buildFocus.z=clamp(buildFocus.z+dx*k*.707-dy*k*1.08,-HALF,HALF);buildDrag.x=e.clientX;buildDrag.y=e.clientY;});
renderer.domElement.addEventListener('pointerup',e=>{if(!buildMode||!buildDrag||e.pointerId!==buildDrag.id)return;const moved=buildDrag.moved;buildDrag=null;if(!moved&&!modalOpen())selectAtScreen(e);});
renderer.domElement.addEventListener('pointercancel',()=>{buildDrag=null;});renderer.domElement.addEventListener('lostpointercapture',()=>{buildDrag=null;});
addEventListener('resize',()=>{if(buildMode){zoom=Math.max(zoom,overviewZoom(innerWidth/innerHeight,HALF));resize();}});
document.addEventListener('inventory-open',()=>{if(buildMode)toggleBuild(false);});document.addEventListener('crafting-open',()=>{if(buildMode)toggleBuild(false);});

function nearSpring(){const p=player.position;return lake(p.x,p.z)<1.55&&lake(p.x,p.z)>.65&&height(p.x,p.z)>WATER+.13;}
function refreshNeeds(){const state=needs.snapshot();for(const k of ['health','hunger','thirst']){const meter=document.getElementById('need-'+k);meter.value=state[k];document.getElementById('need-'+k+'-value').textContent=Math.ceil(state[k]);meter.parentElement.dataset.low=String(state[k]<=20);}syncRest();document.getElementById('recover-character').hidden=!needs.defeated();document.getElementById('need-warning').textContent=needs.defeated()?'Defeated — recover to continue':state.health<=20?'Health low':state.hunger<=0||state.thirst<=0?'Exhausted — recover at your supplies':state.hunger<=20||state.thirst<=20?'Supplies running low':'';}
function refillBerries(){if(away)return false;const now=needs.snapshot().elapsed;let changed=false;for(const n of berryBushes){if(n.ripe){delete berryRegrow[n.id];continue;}if(berryRegrow[n.id]===undefined){berryRegrow[n.id]=now+BERRY_REGROW_SECONDS;changed=true;}if(now<berryRegrow[n.id])continue;n.ripe=true;n.quantity=3;n.hits=0;delete berryRegrow[n.id];for(const j of fruitIndices.get(n.id)||[])fruitMesh.setMatrixAt(j,originalFruitMatrices[j]);fruitMesh.instanceMatrix.needsUpdate=true;changed=true;}return changed;}
function farmingTool(){return ['hoe','seeds','watering_can'].includes(inventory.snapshot()[getHeldSlot()]?.id);}
function farmReachable(t){
 const p=player.position,x=t.x+.5,z=t.z+.5;
 // Check the approach to the plot, excluding its final center; walls and live obstacles remain blocking.
 for(let i=1;i<=5;i++){const f=i/6;if(!openAt(p.x+(x-p.x)*f,p.z+(z-p.z)*f))return false;}
 return true;
}
function farmingAction(){
 if(away)return null;const item=inventory.snapshot()[getHeldSlot()],p=player.position,near=nearSpring();
 const explicit=farmTarget(p,player.rotation.y);
 const accept=t=>{const a=farm.action(item,t,canTill,near);return !!a&&a.kind!=='blocked'&&a.kind!=='refill';};
 // Keep an existing intended plot when it has an actionable crop; otherwise select the nearest valid front tile.
 const t=near&&item?.id==='watering_can'?explicit:selectFarmTarget(p,player.rotation.y,accept,farmReachable);
 let action=farm.action(item,t,canTill,near);
 if(action&&action.kind!=='refill'&&!(near&&item?.id==='watering_can')&&!farmReachable(t))action={kind:'blocked',label:'Move closer — path blocked'};
 return action?{...action,target:t,near}:null;
}

const chestUI=mountChestUI(()=>{saveNow();});
const benchUI=mountBenchUI(()=>{saveNow();});
const stationUI=mountStationUI(()=>{saveNow();});
const gatherLabel=gatherButton.querySelector('span'),attackButton=document.getElementById('attack-action');
function attackState(){return {held:wardTrial.active?duelItem():inventory.snapshot()[getHeldSlot()]?.id,ready:Boolean(avatarController),busy:Boolean(avatarController?.busy),modal:modalOpen(),building:buildMode,resting:Boolean(restState),defeated:needs.defeated(),hidden:document.hidden};}
function syncAttack(){const state=attackState();attackButton.disabled=!canPlayAttack(state);attackButton.title=attackButton.disabled?'Equip a sword and finish the current action':'Play equipped sword animation (K)';}
function manualAttack(){const state=attackState();if(!canPlayAttack(state))return;keys.clear();setAuto(false);previewPose=null;if(wardTrial.active)wardTrial.attack();else playEquippedAttack(state,avatarAction);syncAttack();}
attackButton.addEventListener('click',manualAttack);
addEventListener('keydown',e=>{if(e.repeat||e.key.toLowerCase()!=='k'||shortcutBlocked(e,document))return;e.preventDefault();manualAttack();});
function message(s){gatherToast.textContent=s;gatherToast.hidden=false;toastUntil=performance.now()+2000;}
function setAuto(value){if(value&&knight){message('No gathering in the citadel');return;}if(value&&restState)return;auto=value;path=[];if(value){movementMode='run';facingLocked=false;syncMovement();}autoButton.setAttribute('aria-pressed',String(auto));autoButton.querySelector('span').textContent=auto?'AUTO ON':'AUTO';}
autoButton.addEventListener('click',()=>{if(buildMode)return;keys.clear();setAuto(!auto);});
document.addEventListener('inventory-open',()=>setAuto(false));document.addEventListener('crafting-open',()=>setAuto(false));
function duelItem(){const held=inventory.snapshot()[getHeldSlot()]?.id;return ['training_sword','rusty_sword','iron_sword','knight_sword','dark_knight_sword'].includes(held)?held:'training_sword';}
 const wardTrial=mountDuel(document,{
 onOpen(){keys.clear();setAuto(false);previewPose=null;},
 onBegin(){keys.clear();setAuto(false);knightArea?.resetDuel();},
 onClose(){knightArea?.resetDuel();keys.clear();},
 onEnd(){knightArea?.finishWard();avatarController?.cancel();keys.clear();},
 canPlayer(){return Boolean(avatarController&&!avatarController.busy&&!restState&&!needs.defeated());},
 onPlayer(){return avatarAction('varkhen_slash_horizontal',duelItem());},
 onBoss(){knightArea?.setWard({color:0xb989dc});},
 onMove(event,dt){knightArea?.moveDuel(event,dt,player.position);},
 onIdle(){knightArea?.stopDuelMove();},
 positions(){return {player:player.position,npc:knightArea?.position||player.position};},
 paused(){return modalOpen()||buildMode||Boolean(restState)||needs.defeated()||document.hidden;}
 });
 addEventListener('keydown',e=>{if(e.key==='Escape'&&!modalOpen()&&wardTrial.open)wardTrial.close();});
function updateGather(){
 syncAttack();
 if(restState){farmOutline.visible=false;gatherButton.hidden=false;gatherButton.disabled=restState.mode==='wake';gatherLabel.textContent=restState.mode==='wake'?'Waking…':'Stand / Wake';gatherButton.setAttribute('aria-label',gatherLabel.textContent);return;}
 if(buildMode){farmOutline.visible=false;gatherButton.hidden=true;gatherButton.disabled=true;refreshBuild();return;}
 if(needs.defeated()){farmOutline.visible=false;gatherButton.hidden=true;gatherButton.disabled=true;return;}
 if(avatarController?.busy&&!(avatarController.equipping&&farmingTool()&&!away)){farmOutline.visible=false;gatherButton.hidden=false;gatherButton.disabled=true;gatherLabel.textContent='Finishing interaction…';gatherButton.setAttribute('aria-label',gatherLabel.textContent);return;}
 if(knight){farmOutline.visible=false;const near=!wardTrial.open&&knightArea.near(player.position);gatherButton.hidden=!near;gatherButton.disabled=!near;gatherLabel.textContent='Challenge Varkhen';gatherButton.setAttribute('aria-label','Challenge Varkhen to a tutorial duel');return;}
 const loot=nearbyLoot();if(loot){farmOutline.visible=false;gatherButton.hidden=false;gatherButton.disabled=false;gatherLabel.textContent=loot.storage.snapshot().some(Boolean)?'Open supply chest':'Inspect empty chest';gatherButton.setAttribute('aria-label',gatherLabel.textContent);return;}
 const action=farmingAction();if(action){gatherButton.hidden=false;gatherButton.disabled=false;gatherLabel.textContent=action.label;gatherButton.setAttribute('aria-label',action.label);if(action.kind==='refill')farmOutline.visible=false;else highlightFarm(action.target,action.kind==='blocked'?0xc07863:0xa9c38b);return;}
 farmOutline.visible=false;
 if(nearSpring()){gatherButton.hidden=false;gatherButton.disabled=false;gatherLabel.textContent=inventory.snapshot()[getHeldSlot()]?.id==='water_pouch'?'Fill waterskin':'Drink at woodland spring';gatherButton.setAttribute('aria-label',gatherLabel.textContent);return;}
 if(nearCart()){gatherButton.hidden=false;gatherButton.disabled=false;gatherLabel.textContent=caravanProject.completed?'Inspect restored caravan':'Restore caravan';gatherButton.setAttribute('aria-label',gatherLabel.textContent);return;}
 if(nearPump()){gatherButton.hidden=false;gatherButton.disabled=false;gatherLabel.textContent='Inspect broken pump';gatherButton.setAttribute('aria-label',gatherLabel.textContent);return;}
 const bed=building.nearRest(player.position);if(bed){gatherButton.hidden=false;gatherButton.disabled=false;gatherLabel.textContent='Sleep on bedroll';gatherButton.setAttribute('aria-label',gatherLabel.textContent);return;}
 const bench=building.nearBench(player.position);if(bench){gatherButton.hidden=false;gatherButton.disabled=false;gatherLabel.textContent='Open '+ITEM_NAMES[bench.type];gatherButton.setAttribute('aria-label',gatherLabel.textContent);return;}
 const chest=building.nearChest(player.position);if(chest){gatherButton.hidden=false;gatherButton.disabled=false;gatherLabel.textContent='Open chest Lv. '+chest.level;gatherButton.setAttribute('aria-label',gatherLabel.textContent);return;}
 const near=nearestResource(resources,player.position),rule=near&&resourceRule(near);
 gatherButton.hidden=!near;gatherButton.disabled=!near;
 if(rule){gatherLabel.textContent=rule.label+(near.sizeTier?' '+near.sizeTier+' '+(near.type==='tree'?'tree':'boulder'):'')+(rule.hits>1?' '+(near.hits||0)+'/'+rule.hits:'');gatherButton.setAttribute('aria-label',rule.label+' nearby resource');}
}
function pickup(){
 if(restState){stopRest();return;}
 if(modalOpen()||buildMode||needs.defeated())return;
 if(knight){if(!wardTrial.open&&knightArea.near(player.position)){if(avatarController?.busy){message('Finish current interaction first');return;}if(!knightArea.loaded||!avatarController){message('Characters are still loading');return;}wardTrial.openTrial();}return;}
 if(avatarController?.busy){if(avatarController.equipping&&farmingTool()&&!away)avatarController.cancel();else{if(!auto)message('Finish current interaction first');return;}}
 previewPose=null;
 const now=performance.now();if(now-lastHarvest<650){if(!auto&&farmingTool())message('Ready shortly');return;}
 if(!auto){const loot=nearbyLoot();if(loot){keys.clear();setAuto(false);chestUI.open(loot);avatarAction('open_container');gameAudio.play('chest');lastHarvest=now;return;}}
 if(!auto){const action=farmingAction();if(action){if(action.kind==='blocked'){message(action.label);updateGather();return;}const result=farm.apply(action.target,getHeldSlot(),inventory,canTill,action.near);lastHarvest=now;if(result?.tile)soilMesh(result.tile);if(result&&result.kind!=='full')saveNow();const labels={till:'Soil tilled',plant:'Seed planted — '+(result?.tile?.wet?'growing':'needs water'),water:'Soil watered',refill:'Watering can filled',harvest:'+2 Duskroot Carrot • +1 Seed',full:'Not enough backpack space'};message(result?(labels[result.kind]||action.label)+(result.broken?' • Hoe broke':''):action.label);if(result?.kind==='plant'||result?.kind==='harvest'){if(!avatarAction('gather_berries',null,{onCue:()=>gameAudio.play('gather')}))gameAudio.play('gather');}else if(result?.kind==='water'||result?.kind==='refill')gameAudio.play('water');else if(result?.kind==='till')gameAudio.play('till');updateGather();return;}}
 if(!auto&&nearSpring()){const idx=getHeldSlot(),item=inventory.snapshot()[idx],result=item?.id==='water_pouch'?needs.fill(inventory,idx,true):needs.drink(true);if(result==='Used')avatarAction('drink');message(result==='Used'?'Refreshed at the spring':result==='Filled'?'Waterskin filled':result);lastHarvest=now;refreshNeeds();saveNow();return;}
 if(!auto&&nearCart()){openCartProject();lastHarvest=now;return;}
 if(!auto&&nearPump()){message('Forsaken Well Pump — broken, repair not available');lastHarvest=now;return;}
 if(!auto){const bed=building.nearRest(player.position);if(bed){startRest(bed);lastHarvest=now;return;}}
 if(!auto){const bench=building.nearBench(player.position);if(bench){keys.clear();setAuto(false);(bench.type==='woodbench'?benchUI:stationUI).open(bench);lastHarvest=now;return;}}
 if(!auto){const chest=building.nearChest(player.position);if(chest){keys.clear();setAuto(false);chestUI.open(chest);avatarAction('open_container');gameAudio.play('chest');lastHarvest=now;return;}}
 const heldBefore=inventory.snapshot()[getHeldSlot()]?.id;
 const result=harvestResource(auto?resources.filter(n=>n.type!=='deer'&&n.type!=='cart'):resources,player.position,inventory,1.45,getHeldSlot());
 if(result.status==='out_of_range')return;
 lastHarvest=now;
 if(result.tool){if(result.tool.broken){holdSlot(-1);setAuto(false);}else holdSlot(result.tool.index);}
 if(result.status==='picked'||result.status==='working'){
  const picked=result.status==='picked',node=result.node;
  if(picked){if(!away&&node.type==='berry_bush')berryRegrow[node.id]=needs.snapshot().elapsed+BERRY_REGROW_SECONDS;path=[];}
  // Inventory/resource state has already committed; only visual removal is delayed.
  // Cancel or completion always resolves the callback. Missing asset/clip uses immediate removal.
  const onContact=picked?()=>hideHarvested(node):null;
   const cue=({tree:'chop',boulder:'mine',iron_ore:'mine',copper_ore:'mine',fiber:'gather',berry_bush:'gather',resin:'pickup',loose_rock:'pickup',loose_log:'pickup',cloth:'pickup',cart:'pickup'})[node.type];const onCue=()=>{if(cue)gameAudio.play(cue);};
  const animations={fiber:['gather_berries',null],resin:['pickup_rock',null],iron_ore:['mine_boulder','pickaxe'],copper_ore:['mine_boulder','pickaxe'],tree:['chop_tree','axe'],boulder:['mine_boulder','pickaxe'],loose_rock:['pickup_rock',null],loose_log:['pickup_log','wood'],berry_bush:['gather_berries','berries']};
  const entry=node.type==='deer'?[isWeapon(heldBefore)?'melee_attack':(alternateGesture=!alternateGesture)?'punch_left':'punch_right',isWeapon(heldBefore)?heldBefore:null]:animations[node.type];let played=false;
  if(entry){const dx=node.x-player.position.x,dz=node.z-player.position.z;if(Math.hypot(dx,dz)>.05)player.rotation.y=Math.atan2(dx,dz);played=avatarAction(entry[0],entry[1],{onContact,onCue});}
  if(!played){if(onContact)onContact();onCue();}saveNow();
 }
 if(result.status==='full'||result.status==='missing_tool'||result.status==='wrong_equipment')setAuto(false);
 message((result.status==='full'?'Not enough inventory space':result.status==='missing_tool'?'Need '+(ITEM_NAMES[result.rule.tool]||result.rule.tool):result.status==='wrong_equipment'?'Equip suitable game equipment or use fist':result.status==='working'?result.rule.label+' '+result.hits+'/'+result.rule.hits:'+'+result.count+' '+result.rule.name+(result.node.type==='deer'?' + 1 Rough Hide':'')+(result.seedBonus?' + 1 Seeds':''))+(result.tool?.broken?' • '+(ITEM_NAMES[result.rule.tool||heldBefore]||'Equipment')+' broke':''));
 updateGather();
}
function autoStep(dt){
 if(!auto)return;
 if(keys.size||modalOpen()||buildMode||needs.defeated()){setAuto(false);return;}
 if(avatarController?.busy)return;
 const p=player.position;
 const autoResources=resources.filter(n=>n.type!=='deer'&&n.type!=='cart');if(nearestResource(autoResources,p)){path=[];pickup();return;}
 if(!path.length){path=findGatherPath(p,autoResources,openAt,HALF);if(!path||!path.length){setAuto(false);message(resources.some(n=>n.ripe)?'No reachable resources':'All resources gathered');return;}}
 const next=path[0],dx=next.x-p.x,dz=next.z-p.z,d=Math.hypot(dx,dz);
 if(d<.03){path.shift();return;}
 const f=Math.min(1,PLAYER_SPEED*needs.speed()*dt/d),x=p.x+dx*f,z=p.z+dz*f;
 const stepResult=tryPlayerMove(x,z);if(stepResult==='wait')return;if(stepResult==='blocked'){path=[];return;}
 p.y=playerGround(p.x,p.z);
 const angle=Math.atan2(dx,dz);player.rotation.y+=Math.atan2(Math.sin(angle-player.rotation.y),Math.cos(angle-player.rotation.y))*Math.min(1,dt*15);
}
gatherButton.addEventListener('click',()=>{setAuto(false);pickup();});
addEventListener('keydown',e=>{if(e.repeat||shortcutBlocked(e,document))return;if(e.key.toLowerCase()==='v'){e.preventDefault();toggleBuild(!buildMode);return;}if(buildMode){if(e.key==='Escape'){if(moveKey){cancelFurnitureMove();buildTarget=null;refreshBuild();}else toggleBuild(false);}else if(e.key.toLowerCase()==='r'){rotateBuild();}else if(e.key==='Enter'){e.preventDefault();placeBuild();}return;}if(e.key.toLowerCase()==='z'){e.preventDefault();startRest(building.nearRest(player.position));return;}if(['l','x','f'].includes(e.key.toLowerCase())){e.preventDefault();toggleMovement({l:'walk',x:'crouch',f:'lock'}[e.key.toLowerCase()]);return;}if(e.key.toLowerCase()==='e'){e.preventDefault();setAuto(false);pickup();}if(e.key.toLowerCase()==='g'){e.preventDefault();keys.clear();setAuto(!auto);}});
const cartPanel=document.getElementById('caravan-panel');
function cartTransaction(action){const before=inventory.snapshot(),eq=equipmentSnapshot(),deposited={...caravanProject.deposited},completed=caravanProject.completed;const result=action();if(!result)return result;if(saveNow())return result;caravanProject.deposited=deposited;caravanProject.completed=completed;inventory.restore(before);restoreEquipment(eq);return false;}
const cartUI=mountCartUI({state:caravanProject,bag:inventory,canUse:()=>cartPanel.open&&nearCart()&&!needs.defeated(),transaction:cartTransaction,onComplete:()=>{syncCartModel();gameAudio.play('build');},canSalvage:()=>!!caravan?.ripe,salvage:()=>{if(!nearCart()||!caravan.ripe)return 'No salvage remaining.';const before=inventory.snapshot(),eq=equipmentSnapshot(),old={ripe:caravan.ripe,quantity:caravan.quantity,hits:caravan.hits};const result=harvestResource([caravan],player.position,inventory,1.45,getHeldSlot());if(result.status!=='picked')return 'Not enough backpack space.';if(!saveNow()){Object.assign(caravan,old);inventory.restore(before);restoreEquipment(eq);return 'Save unavailable. Salvage cancelled.';}gameAudio.play('pickup');return 'Recovered '+result.count+' Tattered Linen.';}});
function openCartProject(){if(!nearCart()||modalOpen()||buildMode||restState||needs.defeated()||avatarController?.busy)return;keys.clear();setAuto(false);previewPose=null;cartUI.open();}
cartPanel.addEventListener('close',()=>{keys.clear();setAuto(false);updateGather();});
const cartRay=new T.Raycaster(),cartPointer=new T.Vector2();let cartTap=null;
renderer.domElement.addEventListener('pointerdown',e=>{cartTap=!buildMode&&!modalOpen()&&e.button===0?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;});
renderer.domElement.addEventListener('pointercancel',()=>{cartTap=null;});
renderer.domElement.addEventListener('pointerup',e=>{const tap=cartTap;cartTap=null;if(!tap||tap.id!==e.pointerId||Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>7||!nearCart()||modalOpen()||buildMode)return;const r=renderer.domElement.getBoundingClientRect();cartPointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);cartRay.setFromCamera(cartPointer,camera);if(cartRay.intersectObject(cartRoot,true).length)openCartProject();});
addEventListener('blur',()=>setAuto(false));
updateGather();
document.addEventListener('held-item-change',updateGather);
const info=document.getElementById('info'),clock=new T.Clock(),focus=player.position.clone(),dir=new T.Vector3(),desired=new T.Vector3();
camera.position.copy(focus).add(offset);camera.lookAt(focus);let lastHUD=0;
const timeHUD=document.getElementById('world-time'),timeText=document.getElementById('world-clock'),timePhase=document.getElementById('world-phase');
const colorA=new T.Color(),colorB=new T.Color();
function updateLighting(time){
 const s=lightingAt(time.hour),blend=(color,k)=>color.copy(colorA.setHex(s.a[k])).lerp(colorB.setHex(s.b[k]),s.mix);
 blend(scene.background,'sky');scene.fog.color.copy(scene.background);scene.fog.near=s.fogNear;scene.fog.far=s.fogFar;
 blend(hemisphere.color,'ambient');blend(hemisphere.groundColor,'ground');hemisphere.intensity=s.hemi;
 blend(sun.color,'key');sun.intensity=s.direct;scene.environmentIntensity=scene.environment?s.environment:0;renderer.toneMappingExposure=s.exposure;
 sun.target.position.set(focus.x,0,focus.z);sun.position.set(focus.x+s.x,s.y,focus.z+s.z);
 for(const u of fogUniforms){u.uTime.value=clock.elapsedTime;u.uMistLight.value=s.mist;}
 pond?.update(clock.elapsedTime,s.direct);
}
function updateTimeHUD(time){
 const label='Day '+time.day+' • '+time.phase;
 if(timeText.textContent!==time.clock)timeText.textContent=time.clock;
 if(timePhase.textContent!==label)timePhase.textContent=label;
 timeHUD.dataset.phase=time.phase.toLowerCase();
}
function saveNow(){
 if(!saveReady)return false;
 if(loadedSave.status==='invalid'){saveMessage('Save protected: invalid data');return false;}
 const p=restState?.origin||player.position,rotation=restState?restState.origin.yaw:Math.atan2(Math.sin(player.rotation.y),Math.cos(player.rotation.y));
 const common={needs:needs.snapshot(),craftJob:craftQueue.snapshot(),inventory:inventory.snapshot(),equipment:equipmentSnapshot(),seconds:worldSeconds,activeZone:zoneId,zones,frostbiteDiscovered,caravanProject};
 const position={x:p.x,z:p.z,rotation:Math.atan2(Math.sin(rotation),Math.cos(rotation))},resourceState=resources.map(n=>({id:n.id,hits:n.hits||0,ripe:n.ripe,quantity:n.quantity}));
 if(knight)knightPosition=position;else if(away)Object.assign(expedition,{player:position,resources:resourceState,berryRegrow,chests:lootChests.map(c=>c.storage.snapshot())});
 common.knightPosition=knightPosition;
 const ok=writeSave(saveStorage,away?{...restored,...common}:{...common,landmarks,homeFiber,homeRefreshPending:false,berryRegrow,player:position,resources:resourceState,floors:[...building.floors.values()],edges:[...building.edges.values()],chests:[...building.chests.values()].map(c=>({x:c.x,z:c.z,type:c.type,level:c.level,rotation:furnitureRotation(c.rotation),contents:c.storage.snapshot()})),benches:[...building.benches.values()].map(b=>({x:b.x,z:b.z,type:b.type,level:b.level,rotation:furnitureRotation(b.rotation),state:b.processor.snapshot()})),farm:[...farm.tiles.values()]});
 saveMessage(ok?'Saved locally':'Save unavailable');return ok;
}
let savePending=false;
function scheduleSave(){if(!saveReady||savePending)return;savePending=true;queueMicrotask(()=>{savePending=false;saveNow();});}
inventory.subscribe(scheduleSave);craftQueue.subscribe(scheduleSave);document.addEventListener('held-item-change',scheduleSave);document.addEventListener('quick-slots-change',scheduleSave);
window.addEventListener('pagehide',saveNow);document.addEventListener('visibilitychange',()=>{clock.getDelta();keys.clear();if(document.hidden){setAuto(false);saveNow();}});
const testPanel=document.getElementById('test-panel'),testToggle=document.getElementById('test-toggle');
testToggle.addEventListener('click',()=>{testPanel.hidden=!testPanel.hidden;testToggle.setAttribute('aria-expanded',String(!testPanel.hidden));});
document.getElementById('test-close').addEventListener('click',()=>{testPanel.hidden=true;previewPose=null;testToggle.setAttribute('aria-expanded','false');});
document.getElementById('recover-character').addEventListener('click',()=>{if(!needs.recover())return;wasDefeated=false;previewPose=null;avatarController?.cancel();keys.clear();setAuto(false);refreshNeeds();saveNow();message('Recovered — supplies and world preserved');});
const previewSelect=document.getElementById('animation-preview');
document.getElementById('animation-preview-play').addEventListener('click',()=>{if(buildMode||modalOpen()||needs.defeated()||restState||!avatarController){message('Animation preview unavailable');return;}keys.clear();setAuto(false);avatarController.cancel();const clip=previewSelect.value;previewPose=null;if(['unarmed_idle','defend_idle'].includes(clip)){previewPose=clip;}else if(clip!=='idle'&&!avatarAction(clip,isSwordPreviewClip(clip)?previewSwordId(document.getElementById('sword-preview-variant').value):null)){message('Clip unavailable on this character rig');return;}message('Preview: '+clip.replaceAll('_',' '));});
for(const b of document.querySelectorAll('[data-test-setting]'))b.addEventListener('click',()=>setDevSetting(b.dataset.testSetting,!devSettings[b.dataset.testSetting]));
document.addEventListener('dev-settings-change',()=>{for(const b of document.querySelectorAll('[data-test-setting]')){const on=devSettings[b.dataset.testSetting];b.setAttribute('aria-pressed',String(on));b.querySelector('span').textContent=on?'ON':'OFF';}if(buildMode)refreshBuild();});
for(const b of document.querySelectorAll('[data-skip-hour]'))b.addEventListener('click',()=>{worldSeconds=skipToHour(worldSeconds,Number(b.dataset.skipHour));updateTimeHUD(worldTime(worldSeconds));updateLighting(worldTime(worldSeconds));if(renderer.shadowMap.enabled)renderer.shadowMap.needsUpdate=true;saveNow();});
document.getElementById('skip-hour').addEventListener('click',()=>{worldSeconds+=30;updateTimeHUD(worldTime(worldSeconds));updateLighting(worldTime(worldSeconds));if(renderer.shadowMap.enabled)renderer.shadowMap.needsUpdate=true;saveNow();});
document.getElementById('save-now').addEventListener('click',saveNow);
document.getElementById('reset-area').addEventListener('click',()=>{
 const id=document.getElementById('area-reset-select').value;
 const label={home:'Home Woodland',forest:'Mossveil Forest',mountains:'Greycrag Mountains'}[id];
 if(!label||buildMode||modalOpen()||restState||avatarController?.busy){message('Finish current interaction first');return;}
 const detail=id==='home'?'Refresh natural resources where clear; keep buildings, storage, farming and landmarks.':'Regenerate all resource positions and chest loot in this zone.';
 if(!window.confirm('Refresh '+label+'? '+detail+' Backpack and other areas stay saved.'))return;
 keys.clear();setAuto(false);
 if(!saveNow()){message('Area refresh unavailable: save failed');return;}
 const saved=loadSave(saveStorage),next=refreshedAreaSave(saved.data,id,Math.floor(Math.random()*4294967296));
 if(!next||!writeSave(saveStorage,next)){message('Area refresh failed — current save preserved');return;}
 saveReady=false;location.reload();
});
document.getElementById('reset-world').addEventListener('click',()=>{
 if(!window.confirm('Reset this browser’s world? Buildings, items and progress will start over. A single local backup will be kept.'))return;
 const wasReady=saveReady;if(wasReady&&loadedSave.status!=='invalid')saveNow();saveReady=false;
 if(resetLocalWorld(saveStorage))location.reload();else{saveReady=wasReady;message('Reset failed — storage unavailable');}
});
document.getElementById('restore-world').addEventListener('click',()=>{
 if(!window.confirm('Restore the pre-reset backup? This replaces your current world.'))return;
 const wasReady=saveReady;saveReady=false;if(restoreLocalWorld(saveStorage))location.reload();else{saveReady=wasReady;message('No valid backup available');}
});
document.addEventListener('inventory-consume',e=>{const {index,id}=e.detail||{};if(inventory.snapshot()[index]?.id!==id)return;if(restState){document.getElementById('bag-consume-status').textContent='Stand before using supplies';return;}if(avatarController?.busy){document.getElementById('bag-consume-status').textContent='Finish current interaction first';return;}const result=id==='water_pouch'?needs.fill(inventory,index,nearSpring()):needs.use(inventory,index);message(result==='Used'?'Supplies restored':result==='Filled'?'Waterskin filled':result);document.getElementById('bag-consume-status').textContent=result==='Used'?'Supplies restored':result;refreshNeeds();if(result==='Used'){avatarAction(id==='water_pouch_full'?'drink':'eat',id==='berries'?'berries':null);gameAudio.play(id==='water_pouch_full'?'water':'eat');}if(result==='Used'||result==='Filled')saveNow();});
const travelPanel=document.getElementById('travel-panel'),travelButton=document.getElementById('world-travel'),travelInspector=document.getElementById('travel-inspector');
let exitArmed=true,selectedDestination=null,travelPending=false,inspectorRenderKey='';
const atlas=mountWorldAtlas(travelPanel.querySelector('.world-atlas'),()=>graphicsQuality);
const travelField=id=>document.getElementById('travel-'+id);
const difficultyLabels={green:['Easy / safe','#b7db9c'],yellow:['Medium','#edca71'],red:['High','#e88879'],violet:['Supernatural','#c1a1ee']};
travelPanel.querySelector('.world-legend').innerHTML='<b>Green • Easy / safe</b> &nbsp; <span style="color:#edca71">Yellow • Medium</span> &nbsp; <span style="color:#e88879">Red • Hard</span> &nbsp; <span style="color:#c1a1ee">Violet • Supernatural</span> &nbsp; • Select a location for details. Expeditions refresh after 10 minutes away.';
function atlasItemGrid(target,items){
 const nodes=items.map(item=>{const el=document.createElement('div');el.className='atlas-item';const label=ITEM_NAMES[item.id]||item.id;el.title=label+(item.quantity?' • '+item.quantity:'');
 if(ITEM_ICONS[item.id]){const image=document.createElement('img');image.src=ITEM_ICONS[item.id];image.alt='';image.draggable=false;el.append(image);}
 const name=document.createElement('span');name.textContent=label;el.append(name);if(item.quantity){const quantity=document.createElement('em');quantity.textContent=item.quantity;el.append(quantity);}return el;});
 target.replaceChildren(...nodes);
}
function renderAtlasDetails(id,record,remaining){
 const dest=ATLAS_ZONES[id],locked=!canTravelAtlas(id),green=isGreen(id),base=id==='home',citadel=id==='knight';
 const fresh=green&&id!==zoneId&&(!record||zoneExpired(record,Date.now()));
 const revision=fresh?GREEN_REVISION:record?(record.revision??1):GREEN_REVISION;
 const key=id+':'+revision+':'+fresh;
 if(inspectorRenderKey===key)return;
 inspectorRenderKey=key;
 travelField('destination').textContent=dest.name;
 const [difficulty,color]=difficultyLabels[dest.tier]||['Unrated','#ddd'];
 travelField('difficulty').textContent=(locked?'Planned difficulty: ':base?'':'Difficulty: ')+(base||citadel?'Safe haven':difficulty);
 travelField('difficulty').style.color=color;
 travelField('description').textContent=dest.description;const planned=cartRewardPlanFor(id);const plannedSection=travelField('planned-rewards');plannedSection.hidden=!planned.length;plannedSection.replaceChildren();if(planned.length){const header=document.createElement('small');header.textContent='PLANNED CARAVAN REWARDS • NOT AVAILABLE YET';plannedSection.append(header);for(const entry of planned){const p=document.createElement('p');p.textContent=entry.site+' — '+ITEM_NAMES[entry.reward]+'. '+entry.rule;plannedSection.append(p);}}
 travelField('chest-level').textContent=locked?'Not determined':base?'Player-built':citadel?'None':'Level 1';
 travelField('chest-count').textContent=locked?'Not determined':base||citadel?'No expedition chests':'3 supply chests';
 const resources=[],loot=green?zoneLootPreview(id):[];
 if(green){const cfg=zoneConfigFor(id,revision);resources.push({id:'wood',quantity:'Up to '+cfg.woodCap},{id:'rock',quantity:'Up to '+cfg.rockCap},{id:'berries',quantity:'Gatherable'});
 if(revision>=3)for(const [item,count] of Object.entries(MATERIAL_NODES[id]||{}))if(count>0)resources.push({id:item,quantity:'Gatherable'});
 const size=fresh?GREEN_SIZE:record?.layoutSize??GREEN_SIZE;
 travelField('description').textContent='Explore a '+size+' × '+size+' resource expedition. '+(id==='forest'?'Woodland gathering and salvage.':'Rocky terrain and mineral gathering.')+' Resource limits refer to the full area, not remaining supplies.';
 }
 travelField('resources-section').hidden=!resources.length;travelField('loot-section').hidden=!loot.length;
 atlasItemGrid(travelField('resources'),resources);
 atlasItemGrid(travelField('loot'),loot.map(item=>({id:item.id,quantity:item.min===item.max?String(item.min):item.min+'–'+item.max})));
}
function canSurveyNorth(zone,z,discovered){return zone==='mountains'&&Number.isFinite(z)&&z<=-8&&!discovered;}
function refreshTravel(){
 for(const el of travelPanel.querySelectorAll('[data-zone]')){
  const id=el.dataset.zone,record=zones[id],remaining=record?.leftAt!=null?Math.max(0,GREEN_RESET_MS-(Date.now()-record.leftAt)):0;
  el.classList.toggle('current-location',id===zoneId);
  el.setAttribute('aria-pressed',String(id===selectedDestination&&!travelInspector.hidden));
  el.querySelector('small').textContent=!canTravelAtlas(id)?'Locked • Coming later':id===zoneId?'You are here':id==='home'?'Permanent base':id==='knight'?'Safe settlement':remaining>0?'Refresh in '+Math.ceil(remaining/60000)+' min':'Fresh expedition';
 }
 if(travelInspector.hidden||!atlasVisible(selectedDestination,frostbiteDiscovered))return;
 const current=selectedDestination===zoneId,record=zones[selectedDestination],remaining=record?.leftAt!=null?Math.max(0,GREEN_RESET_MS-(Date.now()-record.leftAt)):0,locked=!canTravelAtlas(selectedDestination);
 renderAtlasDetails(selectedDestination,record,remaining);
 const survey=travelField('survey');travelField('survey-section').hidden=selectedDestination!=='mountains';survey.hidden=frostbiteDiscovered;survey.disabled=travelPending||!canSurveyNorth(zoneId,player.position.z,frostbiteDiscovered);travelField('survey-hint').textContent=frostbiteDiscovered?'Northern horizon charted. A new landmark is now visible.':zoneId!=='mountains'?'Visit Greycrag Mountains to survey the northern horizon.':player.position.z>-8?'Head to the northern ridge (minimap Z: −8 or lower), then open the world map and inspect Greycrag.':'Northern ridge reached. Survey the horizon to reveal an undiscovered landmark.';
 travelField('state').textContent=locked?'Locked • Future update. Loot and chest levels are not yet configured.':current?'Current location • Return to exploration':selectedDestination==='home'?'Your buildings and supplies remain saved.':selectedDestination==='knight'?'Permanent safe settlement • No loot reset':remaining>0?'Revisit available • Refresh in '+Math.ceil(remaining/60000)+' min':'Fresh resources and randomized supplies';
 const enter=travelField('enter');enter.textContent=locked?'Location locked':current?'Return to location':'Travel to location';enter.disabled=travelPending||locked;
}
function closeTravelInspector(restoreFocus=true){
 const marker=selectedDestination&&travelPanel.querySelector('[data-zone="'+selectedDestination+'"]');
 travelInspector.hidden=true;selectedDestination=null;inspectorRenderKey='';travelField('error').textContent='';refreshTravel();
 if(restoreFocus&&marker&&travelPanel.open)marker.focus({preventScroll:true});
}
function openTravel(){
 if(restState||modalOpen()||buildMode||avatarController?.busy||needs.defeated()||travelPending)return false;
 if(wardTrial.open)wardTrial.close();
 keys.clear();setAuto(false);previewPose=null;closeTravelInspector(false);
 travelPanel.showModal();atlas.open(zoneId,frostbiteDiscovered);exitArmed=false;return true;
}
travelButton.addEventListener('click',openTravel);
travelField('close').addEventListener('click',()=>travelPanel.close());
travelField('inspect-close').addEventListener('click',()=>closeTravelInspector());
travelInspector.addEventListener('click',e=>{if(e.target===travelInspector)closeTravelInspector();});
travelPanel.addEventListener('cancel',e=>{if(!travelInspector.hidden){e.preventDefault();closeTravelInspector();}});
travelPanel.addEventListener('close',()=>{closeTravelInspector(false);atlas.close();keys.clear();setAuto(false);});
for(const el of travelPanel.querySelectorAll('[data-zone]'))el.addEventListener('click',()=>{
 if(!atlasVisible(el.dataset.zone,frostbiteDiscovered))return;
 selectedDestination=el.dataset.zone;inspectorRenderKey='';travelField('error').textContent='';travelInspector.hidden=false;refreshTravel();travelField('inspect-close').focus({preventScroll:true});
});
travelField('survey').addEventListener('click',()=>{
 if(!travelPanel.open||travelInspector.hidden||selectedDestination!=='mountains'||travelPending||!canSurveyNorth(zoneId,player.position.z,frostbiteDiscovered))return;
 frostbiteDiscovered=true;if(!saveNow()){frostbiteDiscovered=false;travelField('error').textContent='Survey could not be saved. Try again when local saves are available.';return;}
 closeTravelInspector(false);atlas.setDiscovered(true);atlas.focus('frostbite');const marker=travelPanel.querySelector('[data-zone="frostbite"]');marker?.focus({preventScroll:true});
});
travelField('enter').addEventListener('click',()=>{
 const id=selectedDestination;if(travelPending||travelInspector.hidden||!Object.hasOwn(ATLAS_ZONES,id)||!canTravelAtlas(id))return;
 if(id===zoneId){travelPanel.close();return;}
 const old=expedition?.leftAt;if(away&&!knight)expedition.leftAt=Date.now();
 if(!saveNow()){if(away&&!knight)expedition.leftAt=old;travelField('error').textContent='Travel unavailable: local save failed. Your location has not changed.';return;}
 travelPending=true;refreshTravel();saveReady=false;
 const url=new URL(location.href);if(id==='home')url.searchParams.delete('zone');else url.searchParams.set('zone',id);location.assign(url.href);
});
document.getElementById('zone-title').textContent='SURVIVAL • '+(away?zoneConfig.name.toUpperCase():'WOODLAND')+' / 0.2.10';
document.getElementById('zone-budget').textContent=knight?'Oathkeeper Order • Safe settlement':away?'Wood '+zoneConfig.woodCap+' • Rock '+zoneConfig.rockCap+' max / reset':'';
refillBerries();refreshNeeds();saveReady=true;saveNow();let lastSave=0,lastCraftTick=-Infinity;
function updateCrafting(){const result=craftQueue.tick();document.dispatchEvent(new CustomEvent('craft-tick',{detail:result}));if(result&&result!=='full'){gameAudio.play('craft');saveNow();}}
syncGraphics();updateCrafting();
updateTimeHUD(worldTime(worldSeconds));updateLighting(worldTime(worldSeconds));
function frame(now=performance.now()){requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.05);if(document.hidden){renderBudget.plan({now,quality:graphicsQuality,hidden:true});return;}const oldX=player.position.x,oldZ=player.position.z;const right=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),forward=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0);
 tickDoors(dt);updateAutomaticDoors(dt);
 let turn=0;
 dir.set(right-forward,0,-right-forward);
 if(buildMode&&dir.lengthSq()){dir.normalize();buildFocus.x=clamp(buildFocus.x+dir.x*13*dt,-HALF,HALF);buildFocus.z=clamp(buildFocus.z+dir.z*13*dt,-HALF,HALF);}
 else if(!modalOpen()&&!buildMode&&!needs.defeated()&&!restState){
  turn=(keys.has('r')?1:0)-(keys.has('q')?1:0);
  if(dir.lengthSq()){
   previewPose=null;turn=0;dir.normalize();const speed=travelSpeed(movementMode,facingLocked,needs.speed()),dx=dir.x*speed*dt,dz=dir.z*speed*dt,p=player.position;
   const stepX=tryPlayerMove(p.x+dx,p.z);if(stepX!=='wait')tryPlayerMove(p.x,p.z+dz);p.y=playerGround(p.x,p.z);
   if(!facingLocked||movementMode==='crouch'){const angle=Math.atan2(dir.x,dir.z);player.rotation.y+=Math.atan2(Math.sin(angle-player.rotation.y),Math.cos(angle-player.rotation.y))*Math.min(1,dt*15);}
   if(zoneDistance(p.x,p.z)>EXIT_BAND)exitArmed=true;
   if(crossedBoundary({x:oldX,z:oldZ},p,HALF,exitArmed))openTravel();
  }else if(turn){previewPose=null;player.rotation.y=Math.atan2(Math.sin(player.rotation.y+turn*1.8*dt),Math.cos(player.rotation.y+turn*1.8*dt));}
 }
 if(restState&&(dir.lengthSq()||keys.has('q')||keys.has('r'))){stopRest();keys.clear();}
 if(restState?.mode==='wake'){restState.remaining-=dt;if(restState.remaining<=0)finishRest();}
 autoStep(dt);
 focus.lerp(buildMode?buildFocus:player.position,1-Math.exp(-dt*8));desired.copy(focus).add(offset);camera.position.copy(desired);camera.lookAt(focus);
 if(clock.elapsedTime-lastCraftTick>=.2){lastCraftTick=clock.elapsedTime;if(craftQueue.snapshot())updateCrafting();let changed=false;for(const b of building.benches.values())if(b.processor.tick())changed=true;benchUI.render();stationUI.render();if(changed)saveNow();}
 if(!modalOpen()&&!buildMode&&!wardTrial.active&&document.visibilityState!=='hidden')needs.advance(dt,restState?.mode);
 if(needs.defeated()&&!wasDefeated){if(restState)finishRest();keys.clear();setAuto(false);previewPose=null;avatarController?.cancel();message('Character defeated — recover without losing supplies');refreshNeeds();saveNow();}wasDefeated=needs.defeated();
 worldSeconds+=dt;const time=worldTime(worldSeconds);updateLighting(time);if(clock.elapsedTime-lastSave>=2){lastSave=clock.elapsedTime;saveNow();}
 const deltaX=player.position.x-oldX,deltaZ=player.position.z-oldZ,actualSpeed=dt>0?Math.hypot(deltaX,deltaZ)/dt:0;gameAudio.update(Math.hypot(deltaX,deltaZ),facingLocked?'walk':movementMode,!buildMode&&!modalOpen()&&!restState);const craftJob=craftQueue.snapshot();avatarController?.update(dt,actualSpeed,wardTrial.active?duelItem():inventory.snapshot()[getHeldSlot()]?.id,needs.speed()<1,Boolean(craftJob&&Date.now()<craftJob.finishAt&&!buildMode),{dx:deltaX,dz:deltaZ,yaw:player.rotation.y,mode:buildMode?'run':movementMode,locked:!buildMode&&facingLocked,turn,defeated:needs.defeated(),rest:restState?.mode,preview:!buildMode&&testPanel&&!testPanel.hidden?previewPose:null});
 updateWildlife(clock.elapsedTime,dt);wardTrial.update(dt);
 const presentation=renderBudget.plan({now,quality:graphicsQuality,hidden:document.hidden,atlasOpen:travelPanel.open,dirty:renderer.shadowMap.needsUpdate});
 if(presentation.render){
  if(presentation.shadow){renderer.shadowMap.needsUpdate=true;sun.shadow.needsUpdate=true;}
  renderer.render(scene,camera);positionBuildContext();
 }

 if(clock.elapsedTime-lastHUD>.13){lastHUD=clock.elapsedTime;for(const tile of farm.tiles.values())if(tile.crop)syncCrop(tile);refreshNeeds();if(refillBerries())saveNow();updateTimeHUD(time);const p=player.position;updateGather();if(!gatherToast.hidden&&performance.now()>toastUntil)gatherToast.hidden=true;ctx.drawImage(base,0,0);if(knightArea){const n=knightArea.position;ctx.fillStyle=wardTrial.active?'#c889b7':'#d4b576';ctx.beginPath();ctx.arc(mapCoord(n.x),mapCoord(n.z),2.7,0,Math.PI*2);ctx.fill();}for(const t of building.floors.values()){ctx.fillStyle='#af8c61';ctx.fillRect(mapCoord(t.x),mapCoord(t.z),MAP_SCALE,MAP_SCALE);}for(const c of building.chests.values()){ctx.fillStyle='#d2aa71';ctx.fillRect(mapCoord(c.x)+1,mapCoord(c.z)+1,Math.max(1,MAP_SCALE-2),Math.max(1,MAP_SCALE-2));}for(const t of farm.tiles.values()){ctx.fillStyle=cropStage(t)===4?'#d7aa62':t.crop?'#637c45':t.wet?'#50433b':'#987350';ctx.fillRect(mapCoord(t.x),mapCoord(t.z),MAP_SCALE,MAP_SCALE);}ctx.fillStyle='#30452d';for(const t of trunks){if(!t.ripe)continue;ctx.beginPath();ctx.arc(mapCoord(t.x),mapCoord(t.z),({small:1.15,medium:1.65,large:2.25}[t.sizeTier]||1.4),0,Math.PI*2);ctx.fill()}ctx.fillStyle='#a6a59a';for(const t of rocks){if(!t.ripe)continue;ctx.beginPath();ctx.arc(mapCoord(t.x),mapCoord(t.z),1.2,0,Math.PI*2);ctx.fill()}ctx.fillStyle='#d0c9af';for(const t of looseRocks){if(!t.ripe)continue;ctx.fillRect(mapCoord(t.x)-.7,mapCoord(t.z)-.7,1.4,1.4)}ctx.fillStyle='#ab8c60';for(const t of looseLogs){if(!t.ripe)continue;ctx.fillRect(mapCoord(t.x)-1.2,mapCoord(t.z)-.6,2.4,1.2)}ctx.fillStyle='#cf6561';for(const t of berryBushes){if(!t.ripe)continue;ctx.beginPath();ctx.arc(mapCoord(t.x),mapCoord(t.z),1.6,0,Math.PI*2);ctx.fill()}for(const n of resources){if(!n.ripe||!['fiber','resin','iron_ore','copper_ore'].includes(n.type))continue;const x=mapCoord(n.x),z=mapCoord(n.z);ctx.fillStyle=n.type==='fiber'?'#c2b477':n.type==='resin'?'#c4934e':n.type==='iron_ore'?'#e29a68':'#77c8ac';ctx.strokeStyle='#25312a';ctx.lineWidth=.65;ctx.beginPath();if(n.type==='fiber'){ctx.moveTo(x,z-2.2);ctx.lineTo(x+1.8,z+1.6);ctx.lineTo(x-1.8,z+1.6);ctx.closePath();}else if(n.type==='iron_ore'){ctx.moveTo(x,z-2.2);ctx.lineTo(x+2.1,z);ctx.lineTo(x,z+2.2);ctx.lineTo(x-2.1,z);ctx.closePath();}else if(n.type==='copper_ore'){ctx.rect(x-1.8,z-1.8,3.6,3.6);}else{ctx.arc(x,z,1.5,0,Math.PI*2);}ctx.fill();ctx.stroke();ctx.lineWidth=1;}ctx.beginPath();ctx.arc(mapCoord(p.x),mapCoord(p.z),3,0,Math.PI*2);ctx.fillStyle='#fff3b5';ctx.fill();ctx.strokeStyle='#27382c';ctx.stroke();const area=zoneDistance(p.x,p.z)<EXIT_BAND?'Zone boundary — cross the line to travel':knight?knightDistrict(p.x,p.z):away?zoneConfig.name:clearing(p.x,p.z)<=SPAWN_CLEAR?'Home spawn':lake(p.x,p.z)<1.65?'Woodland pond':road(p.x,p.z)<1.5?'Forest trail':'Home woodland';info.textContent=area+' • '+SIZE+' × '+SIZE+' • '+Math.round(p.x)+', '+Math.round(p.z);if(away&&!knight){const sum=types=>resources.filter(n=>n.ripe&&types.includes(n.type)).reduce((v,n)=>v+n.quantity,0);document.getElementById('zone-budget').textContent='Wood '+sum(['tree','loose_log'])+'/'+zoneConfig.woodCap+' • Rock '+sum(['boulder','loose_rock'])+'/'+zoneConfig.rockCap+' remaining';}if(travelPanel.open)refreshTravel()}
}
frame();
