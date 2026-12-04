// Original stylized pond surface, clipped to the real terrain triangles.
// No transparency, lighting dependency, reflection pass, or new collision.
export const POND_SURFACE_LIFT=.06;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
const linear=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;};
const palette={deep:[48,108,124],mid:[72,143,148],shallow:[146,193,178]};
const rgb=Object.fromEntries(Object.entries(palette).map(([k,v])=>[k,v.map(linear)]));
export function waterColor(depth){
 const t=smooth(0,.38,depth),u=smooth(.32,1.05,depth);
 return rgb.shallow.map((v,i)=>mix(mix(v,rgb.mid[i],t),rgb.deep[i],u));
}
function clipBelow(vertices,level){
 const result=[];
 for(let i=0;i<vertices.length;i++){
  const a=vertices[i],b=vertices[(i+1)%vertices.length],inside=a[1]<=level,next=b[1]<=level;
  if(inside)result.push(a);
  if(inside!==next){const t=(level-a[1])/(b[1]-a[1]);result.push([mix(a[0],b[0],t),level,mix(a[2],b[2],t)]);}
 }
 return result;
}
// Input uses exactly the render mesh's positions and triangle indices.
export function pondSurfaceData({positions,indices,waterLevel,cx=13,cz=-13,radius=4.5}){
 const level=waterLevel+POND_SURFACE_LIFT,vertices=[],colors=[],uv=[],depths=[];
 const get=i=>[positions[i*3],positions[i*3+1],positions[i*3+2]];
 let area=0;
 for(let i=0;i<indices.length;i+=3){
  const tri=[get(indices[i]),get(indices[i+1]),get(indices[i+2])];
  if(tri.every(p=>p[1]>=level))continue;
  // Ignore distant depressions; this is the original home pond only.
  if(tri.some(p=>Math.abs(p[0]-cx)>radius||Math.abs(p[2]-cz)>radius))continue;
  const clipped=clipBelow(tri,level);
  for(let j=1;j+1<clipped.length;j++){
   const a=clipped[0],b=clipped[j],c=clipped[j+1];
   const normalY=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
   if(Math.abs(normalY)<1e-10)continue;
   area+=Math.abs(normalY)*.5;
   for(const p of (normalY>0?[a,b,c]:[a,c,b])){
    const depth=Math.max(0,level-p[1]);
    vertices.push(p[0],level+.004,p[2]);colors.push(...waterColor(depth));uv.push((p[0]-cx)*.44,(p[2]-cz)*.44);depths.push(depth);
   }
  }
 }
 return {level,positions:vertices,colors,uv,depths,area};
}
export function ripplePixels(size=128){
 const pixels=new Uint8Array(size*size*4),tau=Math.PI*2;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,warp=Math.sin(tau*(2*u+v))*.28+Math.sin(tau*(u-2*v))*.16;
  const a=.5+.5*Math.sin(tau*(3*u+5*v)+warp),b=.5+.5*Math.sin(tau*(5*u-3*v)+warp*.7);
  // Small soft wavelets, never black or mirror-white.
  const sheen=Math.pow(a,12)*(.30+.70*b),broad=.5+.5*Math.cos(tau*(u+2*v)+warp);
  const g=Math.round(206+18*broad+30*sheen),i=(y*size+x)*4;
  pixels[i]=g;pixels[i+1]=Math.min(255,g+5);pixels[i+2]=Math.min(255,g+8);pixels[i+3]=255;
 }
 return pixels;
}
export function waterTint(direct){
 const day=smooth(.80,2.15,Number.isFinite(direct)?direct:1.9);
 return [mix(.49,1,day),mix(.66,1,day),mix(.82,1,day)];
}
export function createPondWater(T,groundGeometry,waterLevel){
 const surface=pondSurfaceData({positions:groundGeometry.attributes.position.array,indices:groundGeometry.index.array,waterLevel});
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(surface.positions,3));geometry.setAttribute('color',new T.Float32BufferAttribute(surface.colors,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(surface.uv,2));geometry.computeVertexNormals();geometry.computeBoundingSphere();
 const map=new T.DataTexture(ripplePixels(),128,128,T.RGBAFormat,T.UnsignedByteType);
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
 // Deliberately light-independent: a readable opaque water layer must not vanish
 // into terrain shadows. MeshBasicMaterial still supports camera-depth fog.
 const material=new T.MeshBasicMaterial({color:0xffffff,vertexColors:true,map,transparent:false,depthWrite:true,depthTest:true,side:T.DoubleSide,toneMapped:false});
 const mesh=new T.Mesh(geometry,material);mesh.name='Woodland pond water';mesh.castShadow=false;mesh.receiveShadow=false;
 function update(seconds,direct){const t=Number.isFinite(seconds)?seconds:0;map.offset.set((t*.018)%1,(-t*.011)%1);material.color.setRGB(...waterTint(direct));}
 return {mesh,update,surface};
}
