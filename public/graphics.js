// Original outdoor lighting foundation; no external environment asset.
export const GRAPHICS_KEY='makabayan-survival:graphics:v1';
export const QUALITY=Object.freeze({
 low:Object.freeze({label:'Low',pixelRatio:1,shadowSize:0,environment:false,anisotropy:2}),
 medium:Object.freeze({label:'Medium',pixelRatio:1.25,shadowSize:1024,environment:true,anisotropy:4}),
 high:Object.freeze({label:'High',pixelRatio:1.5,shadowSize:2048,environment:true,anisotropy:8})
});
export function readQuality(storage){try{const saved=storage?.getItem(GRAPHICS_KEY);if(Object.hasOwn(QUALITY,saved))return saved;}catch{}return 'medium';}
export function saveQuality(storage,quality){if(!Object.hasOwn(QUALITY,quality))return false;try{if(!storage)return false;storage.setItem(GRAPHICS_KEY,quality);return true;}catch{return false;}}
export function nextQuality(quality){return ({low:'medium',medium:'high',high:'low'})[quality]||'medium';}
export function qualityConfig(quality,dpr,maxTextureSize,maxAnisotropy){
 const q=QUALITY[quality]||QUALITY.medium;
 return {...q,pixelRatio:Math.min(Math.max(1,Number.isFinite(dpr)?dpr:1),q.pixelRatio),shadowSize:Math.min(q.shadowSize,Math.max(1,Number.isFinite(maxTextureSize)?maxTextureSize:2048)),anisotropy:Math.min(q.anisotropy,Math.max(1,Number.isFinite(maxAnisotropy)?maxAnisotropy:1))};
}

// Resize only when CSS viewport or capped pixel ratio actually changes. Zoom changes
// update camera projection separately, rather than resetting the WebGL drawing buffer.
export function resizeDrawingBuffer(T,renderer,width,height,pixelRatio){
 const w=Math.max(1,width),h=Math.max(1,height);
 if(renderer.getPixelRatio()!==pixelRatio)renderer.setPixelRatio(pixelRatio);
 const size=renderer.getSize(new T.Vector2());
 if(size.x!==w||size.y!==h)renderer.setSize(w,h);
}
// Frame presentation is independent from the existing simulation tick.
// Medium reuses the previous shadow map between at most 30 shadow passes/sec;
// High retains a pass on every visible frame; Low has shadows disabled.
export function createRenderBudget(){
 let lastShadow=-Infinity,wasVisible=false,lastQuality=null;
 return {plan({now,quality,hidden,atlasOpen,dirty=false}){
  if(hidden||atlasOpen){wasVisible=false;return {render:false,shadow:false};}
  const q=Object.hasOwn(QUALITY,quality)?quality:'medium',changed=q!==lastQuality||!wasVisible;
  const interval=1000/30;
  const shadow=q!=='low'&&(changed||dirty||q==='high'||now-lastShadow>=interval-.25);
  if(shadow){
   if(changed||dirty||q==='high'||!Number.isFinite(lastShadow))lastShadow=now;
   else lastShadow+=Math.max(1,Math.floor((now-lastShadow+.25)/interval))*interval;
  }
  wasVisible=true;lastQuality=q;
  return {render:true,shadow};
 }};
}

// Equirectangular sRGB sky/ground gradient with a broad neutral sky highlight.
// This is a stylized environment for indirect illumination, not photographed HDR.
export function environmentPixels(width=256,height=128){
 const data=new Uint8Array(width*height*4);
 const zenith=[152,181,201],horizon=[211,211,188],earth=[73,79,62];
 for(let y=0;y<height;y++){
  const elevation=Math.cos((y+.5)/height*Math.PI),t=Math.pow(Math.abs(elevation),.55),target=elevation>=0?zenith:earth;
  for(let x=0;x<width;x++){
   const angle=(x+.5)/width*2*Math.PI,highlight=Math.pow(Math.max(0,Math.cos(angle-.85)),8)*Math.max(0,1-Math.abs(elevation-.45)*2.3)*12;
   const i=(y*width+x)*4;
   for(let c=0;c<3;c++)data[i+c]=Math.round(Math.min(255,horizon[c]+(target[c]-horizon[c])*t+highlight));
   data[i+3]=255;
  }
 }
 return data;
}
export function createOutdoorEnvironment(T,renderer){
 let source=null,pmrem=null;
 try{
  source=new T.DataTexture(environmentPixels(),256,128,T.RGBAFormat,T.UnsignedByteType);
  source.colorSpace=T.SRGBColorSpace;source.mapping=T.EquirectangularReflectionMapping;
  source.magFilter=T.LinearFilter;source.minFilter=T.LinearFilter;
  // DataTexture starts at the bottom row; our pixels start at the zenith.
  source.flipY=true;source.needsUpdate=true;
  pmrem=new T.PMREMGenerator(renderer);
  return pmrem.fromEquirectangular(source);
 }catch(e){console.warn('Outdoor environment unavailable; direct lighting retained',e);return null;}
 finally{source?.dispose();pmrem?.dispose();}
}
export function applyQuality({T,renderer,scene,sun,quality,environment,dpr,width,height}){
 const q=qualityConfig(quality,dpr,renderer.capabilities.maxTextureSize,renderer.capabilities.getMaxAnisotropy());
 const shadow=Boolean(q.shadowSize),old=renderer.shadowMap.enabled,oldEnv=scene.environment;
 renderer.shadowMap.enabled=shadow;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;
 if(!shadow||sun.shadow.mapSize.x!==q.shadowSize||sun.shadow.mapSize.y!==q.shadowSize){
  sun.shadow.map?.dispose();sun.shadow.map=null;
  if(shadow)sun.shadow.mapSize.set(q.shadowSize,q.shadowSize);
 }
 sun.shadow.needsUpdate=shadow;renderer.shadowMap.needsUpdate=shadow;
 resizeDrawingBuffer(T,renderer,width,height,q.pixelRatio);
 scene.environment=q.environment?environment?.texture||null:null;
 const materials=new Set(),textures=new Set();
 scene.traverse(o=>{if(!o.material)return;for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m)materials.add(m);});
 for(const m of materials){
  if(old!==shadow||oldEnv!==scene.environment)m.needsUpdate=true;
  for(const key of ['map','normalMap','roughnessMap','metalnessMap','aoMap','bumpMap'])if(m[key])textures.add(m[key]);
 }
 for(const tex of textures)if(tex.anisotropy!==q.anisotropy){tex.anisotropy=q.anisotropy;tex.needsUpdate=true;}
 return q;
}
