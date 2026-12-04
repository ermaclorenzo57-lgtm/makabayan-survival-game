// Original authored-shape procedural bark and alpha-cut foliage textures.
// All textures are shared across the instanced tree collection.
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const TAU=Math.PI*2;
function hash(x,y){let h=Math.imul(x,374761393)+Math.imul(y,668265263)+9271;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;}
export function barkPixels(size=256){
 const color=new Uint8Array(size*size*4),relief=new Uint8Array(color.length);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,bend=Math.sin(v*TAU)*.42+Math.sin(v*TAU*3+u*TAU*2)*.27;
  const ridges=Math.pow(.5+.5*Math.sin(u*TAU*13+bend),.72),fine=.5+.5*Math.sin(u*TAU*37+bend*3+Math.sin(v*TAU*4)*.7);
  const knot=.5+.5*Math.sin(u*TAU*5+Math.sin(v*TAU*3)*1.6),n=hash(x,y),g=clamp(123+ridges*66+fine*22+knot*12+n*12,0,255),i=(y*size+x)*4;
  color[i]=g;color[i+1]=g;color[i+2]=Math.round(g*.96);color[i+3]=255;
  const h=Math.round(65+ridges*126+fine*36+n*13);relief[i]=relief[i+1]=relief[i+2]=h;relief[i+3]=255;
 }
 return {size,color,relief};
}
// Crossed foliage lobes have real individual leaf silhouettes, irregular
// outside contours, soft interior shading and vein/stem detail.
export function foliagePixels(kind,size=256){
 if(!['broadleaf','conifer'].includes(kind))throw Error('Unknown foliage texture');
 const r=random(kind==='broadleaf'?71239:19491),data=new Uint8Array(size*size*4),scale=size/256;
 function leaf(cx,cy,length,width,angle,shade,needle=false){
  const cs=Math.cos(angle),sn=Math.sin(angle),bound=Math.ceil(Math.max(length,width)+2);
  for(let j=-bound;j<=bound;j++)for(let i=-bound;i<=bound;i++){
   const x=Math.round(cx+i),y=Math.round(cy+j);if(x<1||x>=size-1||y<1||y>=size-1)continue;
   const u=(i*cs+j*sn)/length,v=(-i*sn+j*cs)/width;
   const q=Math.pow(Math.abs(u),needle?1.18:1.45)+Math.pow(Math.abs(v),1.6);
   if(q>1.10)continue;
   const alpha=Math.round(clamp((1.1-q)*5.5,0,1)*255),idx=(y*size+x)*4;
   if(alpha<32)continue;
   const value=clamp(shade+(-v-u*.26)*12+(1-Math.min(1,Math.abs(v)*10))*10+hash(x,y)*8,75,255);
   // Dark interior leaves with lighter outer tips; RGB grayscale is tinted per tree.
   const oldAlpha=data[idx+3]/255,a=alpha/255,combined=a+oldAlpha*(1-a);
   const old=data[idx],out=Math.round((value*a+old*oldAlpha*(1-a))/combined);
   data[idx]=out;data[idx+1]=out;data[idx+2]=Math.round(out*.97);data[idx+3]=Math.round(combined*255);
  }
 }
 const centers=kind==='broadleaf'?[[.31,.36,.21],[.56,.26,.22],[.72,.45,.21],[.35,.62,.22],[.58,.66,.23],[.48,.48,.25]]:[[.27,.47,.19],[.47,.35,.22],[.69,.42,.19],[.39,.63,.18],[.62,.60,.20],[.49,.48,.25]];
 for(let pass=0;pass<3;pass++)for(const [cx,cy,reach] of centers){
  const count=kind==='broadleaf'?22:35;
  for(let j=0;j<count;j++){
   const a=r()*TAU,rad=Math.sqrt(r())*reach*size,x=cx*size+Math.cos(a)*rad,y=cy*size+Math.sin(a)*rad*(kind==='conifer'?.72:1);
   const length=(kind==='broadleaf'?mix(8,17,r()):mix(11,25,r()))*scale,width=(kind==='broadleaf'?mix(3.5,7.5,r()):mix(1.1,2.7,r()))*scale;
   const shade=mix(126,194,r())+pass*17+(cy-.5)*-26;
   leaf(x,y,length,width,kind==='conifer'?a+(r()-.5)*.7:a+r()*.8,shade,kind==='conifer');
  }
 }
 return {size,data};
}
function texture(T,data,size,srgb){const t=new T.DataTexture(data,size,size,T.RGBAFormat,T.UnsignedByteType);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.flipY=true;t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t;}
export function createTreeMaterials(T){
 const b=barkPixels(),map=texture(T,b.color,b.size,true),bump=texture(T,b.relief,b.size,false);
 for(const t of [map,bump]){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1,2);}
 const bark=new T.MeshStandardMaterial({color:0xffffff,map,bumpMap:bump,bumpScale:.032,roughness:.94});
 const crowns={};
 for(const kind of ['broadleaf','conifer']){const p=foliagePixels(kind),map=texture(T,p.data,p.size,true);crowns[kind]=new T.MeshStandardMaterial({color:0xffffff,map,alphaTest:.36,side:T.DoubleSide,roughness:.91,metalness:0});}
 return {bark,crowns};
}
// Three intersecting curved cards, two vertical and one diagonal, giving a
// consistent crown volume from the isometric camera and all view directions.
export function crownGeometry(T){
 const positions=[],uv=[],index=[];
 for(const angle of [0,Math.PI/3,Math.PI*2/3]){
  const c=Math.cos(angle),s=Math.sin(angle),base=positions.length/3;
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
   const x=(i-1)*.5,y=(j-1)*.5,bulge=(1-Math.abs(x)*2)*(1-Math.abs(y)*2)*.13;
   positions.push(x*c+bulge*s,y*(angle===Math.PI/3?.87:1)+x*(angle===Math.PI/3?.20:0),x*s-bulge*c);uv.push(i/2,j/2);
  }
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){const k=base+j*3+i;index.push(k,k+1,k+4,k,k+4,k+3);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();return g;
}
