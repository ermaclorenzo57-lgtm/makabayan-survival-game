// Conservative rendering-only refinement for the inspected Field Scout GLB.
// Do not replace the owner's atlas, rig, mesh, alpha modes or authored maps.
const MAP_KEYS=['map','normalMap','roughnessMap','metalnessMap','aoMap','bumpMap','emissiveMap','alphaMap'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const FIELD_GEAR_MATERIAL='Woven cloth and field gear';
export function gearMicroPixels(size=128){
 if(!Number.isInteger(size)||size<16||size>512)throw Error('Invalid microtexture size');
 const data=new Uint8Array(size*size*4),tau=Math.PI*2;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,warp=Math.sin(tau*v*3)*.18;
  const cross=(Math.cos(tau*u*9+warp)*Math.cos(tau*v*9))*.5;
  const wear=Math.sin(tau*(u*2+v*3))*.5;
  const i=(y*size+x)*4;
  data[i]=Math.round(clamp(128+cross*38+wear*16,0,255));
  data[i+1]=Math.round(clamp(244+cross*12+wear*8,0,255));
  data[i+2]=255;data[i+3]=255;
 }
 return data;
}
export function createAvatarMaterialKit(T){
 let detail=null;
 const getDetail=()=>{
  if(detail)return detail;
  detail=new T.DataTexture(gearMicroPixels(),128,128,T.RGBAFormat,T.UnsignedByteType);
  detail.colorSpace=T.NoColorSpace;detail.wrapS=detail.wrapT=T.RepeatWrapping;
  detail.repeat.set(8,8);detail.flipY=false;detail.generateMipmaps=true;
  detail.magFilter=T.LinearFilter;detail.minFilter=T.LinearMipmapLinearFilter;
  detail.needsUpdate=true;return detail;
 };
 const roots=new Map();
 function register(root,kind,quality,limit){
  if(!root||typeof root.traverse!=='function')return;
  const seen=new Set();
  root.traverse(o=>{
   if(!o.isMesh)return;
   o.castShadow=true;o.receiveShadow=true;
   for(const m of Array.isArray(o.material)?o.material:[o.material]){
    if(!m||seen.has(m))continue;seen.add(m);
    if(kind==='field-scout'&&m.isMeshStandardMaterial&&m.name===FIELD_GEAR_MATERIAL&&!m.bumpMap&&!m.normalMap&&!m.roughnessMap&&o.geometry?.attributes?.uv){
     const texture=getDetail();
     m.bumpMap=texture;m.bumpScale=.0016;m.roughnessMap=texture;
     // The atlas contains a mixture of fabrics and gear. Preserve authored
     // metallic factor, base color, sidedness and opacity.
     m.needsUpdate=true;
    }
   }
  });
  roots.set(root,seen);setQuality(quality,limit);
 }
 function setQuality(quality,limit){
  const max=Math.max(1,Number.isFinite(limit)?limit:1);
  const aniso=Math.min(({low:2,medium:4,high:8})[quality]||4,max);
  for(const materials of roots.values())for(const m of materials)for(const k of MAP_KEYS){
   const tex=m[k];if(tex&&tex.anisotropy!==aniso){tex.anisotropy=aniso;tex.needsUpdate=true;}
  }
  return aniso;
 }
 function forget(root){roots.delete(root);}
 return {register,setQuality,forget};
}
