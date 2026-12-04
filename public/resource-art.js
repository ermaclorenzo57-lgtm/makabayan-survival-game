// Original game-only resource artwork. All meshes share deterministic local seeds.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
const TAU=Math.PI*2;
const linear=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;};
export function rockData(style,seed){
 const r=rng(seed),n=style.n,ring=[],positions=[],colors=[],uv=[];
 for(let j=0;j<n;j++){
  const a=j*TAU/n+(r()-.5)*.17,rad=.76+r()*.20,x=Math.cos(a)*rad,z=Math.sin(a)*rad*style.wide,offset=(r()-.5)*.10;
  ring.push([[x*.76,-.10,z*.76],[x*.96,.06+offset,z*.96],[x,.29+offset,z],[x*.83+style.lean*.46,.53+offset,z*.83],[x*style.top+style.lean,.73+r()*.13,z*style.top]]);
 }
 function face(a,b,c,color,shade=1){
  const u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]),normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],axis=normal.map(Math.abs).indexOf(Math.max(...normal.map(Math.abs)));
  const channels=[(color>>16)&255,(color>>8)&255,color&255].map(x=>linear(clamp(x*(shade*(.90+r()*.19)),0,255)));
  for(const p of [a,b,c]){positions.push(...p);colors.push(...channels);uv.push((axis===0?p[2]:p[0])*.7+.5,(axis===1?p[2]:p[1])*.7+.5);}
 }
 for(let j=0;j<n;j++){
  const a=ring[j],b=ring[(j+1)%n];
  for(let k=0;k<4;k++){const tone=style.palette[(j+k)%style.palette.length];face(a[k],a[k+1],b[k+1],tone,k===0?.75:k===2?.90:1);face(a[k],b[k+1],b[k],tone,k===0?.75:1);}
  face([style.lean,.86,0],b[4],a[4],style.palette[1],1.10);face([0,-.10,0],a[0],b[0],style.palette[0],.8);
 }
 return {positions,colors,uv};
}
export function makeRockGeometry(T,style,seed){
 const d=rockData(style,seed),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.positions,3));g.setAttribute('color',new T.Float32BufferAttribute(d.colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(d.uv,2));g.computeVertexNormals();return g;
}
function hash(x,y){let h=Math.imul(x,374761393)+Math.imul(y,668265263)+9387;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;}
export function stonePixels(size=256){
 const color=new Uint8Array(size*size*4),relief=new Uint8Array(color.length);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,warp=Math.sin(TAU*u*3+Math.cos(TAU*v*2))*.6;
  const strata=Math.abs(Math.sin(TAU*(v*5+u*2)+warp)),crack=Math.pow(1-strata,12),pits=Math.pow(hash(x,y),8),broad=.5+.5*Math.sin(TAU*(u*4-v*3)+Math.sin(v*TAU*4)),fine=hash(x+61,y+71);
  const g=Math.round(clamp(202+broad*24+fine*19-crack*45-pits*19,100,255)),h=Math.round(clamp(125+broad*45+fine*24-crack*44-pits*30,0,255)),i=(y*size+x)*4;
  color[i]=color[i+1]=color[i+2]=g;color[i+3]=255;relief[i]=relief[i+1]=relief[i+2]=h;relief[i+3]=255;
 }
 return {size,color,relief};
}
export function createStoneMaterial(T){
 const data=stonePixels(),tex=(pixels,srgb)=>{const t=new T.DataTexture(pixels,data.size,data.size,T.RGBAFormat,T.UnsignedByteType);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t;};
 return new T.MeshStandardMaterial({vertexColors:true,map:tex(data.color,true),bumpMap:tex(data.relief,false),bumpScale:.030,roughness:.93,flatShading:true});
}
