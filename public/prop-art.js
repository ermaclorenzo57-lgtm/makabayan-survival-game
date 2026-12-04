// Original weathered prop surface textures, shared by static scenery.
const TAU=Math.PI*2;
const clamp=(v,a=0,b=255)=>Math.max(a,Math.min(b,v));
function hash(x,y,seed){let h=Math.imul(x,374761393)+Math.imul(y,668265263)+seed;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;}
export const PROP_SURFACES=Object.freeze(['timber','iron','linen','leather','stone']);
export function propPixels(kind,size=128){
 if(!PROP_SURFACES.includes(kind)||!Number.isInteger(size)||size<16||size>512)throw Error('Invalid prop texture');
 const color=new Uint8Array(size*size*4),relief=new Uint8Array(color.length),seed=7027+PROP_SURFACES.indexOf(kind)*1291;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,n=hash(x,y,seed),warp=Math.sin(TAU*v)*.55+Math.sin(TAU*(v*3+u))*.25;
  let g=220,h=128;
  if(kind==='timber'){
   const grain=Math.sin(TAU*u*18+warp+Math.sin(TAU*u*3)*.7),fine=Math.sin(TAU*u*49+warp*.8),split=Math.pow(.5+.5*grain,10);
   const knot=.5+.5*Math.sin(TAU*(u*5+v*2)+Math.cos(TAU*v*3));
   g=220+grain*12+fine*7-knot*14-split*48+n*12;h=137+grain*30+fine*12-split*41+n*9;
  }else if(kind==='iron'){
   const pits=Math.pow(n,8),mottle=.5+.5*Math.sin(TAU*(u*5+v*3)+Math.cos(TAU*v*4));
   g=211+mottle*26-pits*61+n*12;h=148+mottle*15-pits*47;
  }else if(kind==='linen'){
   const weave=.5+.5*Math.sin(TAU*u*32)*Math.sin(TAU*v*32),wear=.5+.5*Math.cos(TAU*(u*3-v*2));
   g=203+weave*26+wear*13+n*9;h=117+weave*44+n*12;
  }else if(kind==='leather'){
   const grain=Math.sin(TAU*(u*13+v*8)+warp)*Math.cos(TAU*(u*6-v*15)),crease=Math.pow(.5+.5*Math.cos(TAU*(u*3+v*4)+warp),9);
   g=215+grain*13-crease*36+n*16;h=134+grain*19-crease*24+n*9;
  }else{
   const seam=Math.pow(1-Math.abs(Math.sin(TAU*(v*5+u*2)+warp)),10);
   g=215+Math.sin(TAU*(u*3-v*4))*12-seam*39+n*21;h=135-seam*40+n*40;
  }
  const i=(y*size+x)*4;g=Math.round(clamp(g));h=Math.round(clamp(h));color[i]=color[i+1]=color[i+2]=g;color[i+3]=255;relief[i]=relief[i+1]=relief[i+2]=h;relief[i+3]=255;
 }
 return {size,color,relief};
}
export function createPropSurfaces(T){
 const result={};
 const tex=(data,size,srgb)=>{const t=new T.DataTexture(data,size,size,T.RGBAFormat,T.UnsignedByteType);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;};
 for(const kind of PROP_SURFACES){const p=propPixels(kind);result[kind]={map:tex(p.color,p.size,true),bumpMap:tex(p.relief,p.size,false)};}
 return result;
}
export function applyPropSurface(material,surface,bumpScale=.012){material.map=surface.map;material.bumpMap=surface.bumpMap;material.bumpScale=bumpScale;return material;}
// Static props only: merge repeated geometry/material pairs into instanced
// batches, retaining local transforms and the root for interaction raycasts.
export function batchStaticProp(T,root){
 root.updateMatrixWorld(true);
 const inverse=new T.Matrix4().copy(root.matrixWorld).invert(),groups=new Map();
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material))return;let byMaterial=groups.get(o.geometry);if(!byMaterial)groups.set(o.geometry,byMaterial=new Map());let group=byMaterial.get(o.material);if(!group)byMaterial.set(o.material,group=[]);group.push(o);});
 for(const [geometry,byMaterial] of groups)for(const [material,group] of byMaterial){
  if(group.length<2)continue;
  const mesh=new T.InstancedMesh(geometry,material,group.length);
  group.forEach((o,i)=>{mesh.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld));mesh.castShadow=mesh.castShadow||o.castShadow;mesh.receiveShadow=mesh.receiveShadow||o.receiveShadow;});
  mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();for(const o of group)o.removeFromParent();root.add(mesh);
 }
 root.updateMatrixWorld(true);return root;
}
// Jagged, split timber planks for the rebuildable starter ruin. UVs are local
// and the broken ends stay inside the original tile-scale edge.
export function ruinedPlankData(variant=0){
 const top=[.83,1,.76,.91,.66],width=.5,front=[],back=[],positions=[],uv=[];
 const v=((variant%5)+5)%5;
 const outline=[[-width,0],[width,0],[width,top[v]-.16],[.22,top[(v+2)%5]],[.03,top[(v+4)%5]-.12],[-.18,top[(v+1)%5]],[-width,top[v]]];
 for(const [x,y] of outline){front.push([x,y,.5]);back.push([x,y,-.5]);}
 const face=(a,b,c,side=false)=>{for(const p of [a,b,c]){positions.push(...p);uv.push(side?p[2]+.5:p[0]+.5,p[1]);}};
 // Split the top into narrow columns to triangulate the concave outline.
 for(let i=2;i<outline.length-1;i++){
  const a=front[i],b=front[i+1],a0=[a[0],0,.5],b0=[b[0],0,.5];
  face(a0,a,b);face(a0,b,b0);
  const c=back[i],e=back[i+1],c0=[c[0],0,-.5],e0=[e[0],0,-.5];face(c0,e,c);face(c0,e0,e);
 }
 for(let i=0;i<outline.length;i++){const j=(i+1)%outline.length;face(front[i],back[i],back[j],true);face(front[i],back[j],front[j],true);}
 return {positions,uv};
}
export function ruinedPlankGeometry(T,variant){
 const data=ruinedPlankData(variant),geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(data.positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));geo.computeVertexNormals();return geo;
}
