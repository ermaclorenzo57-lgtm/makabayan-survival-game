// Original seamless, CPU-baked terrain artwork. No external texture downloads.
// Geometry, waterline, collision and placement are controlled by world.js.
export const TERRAIN_LAYERS=Object.freeze(['meadow','forest_floor','trail','gravel','mud']);
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
const wrap=(v,n)=>((v%n)+n)%n;
function rand(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function hash(x,y,seed){let h=Math.imul(x,374761393)+Math.imul(y,668265263)+seed;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;}
function noise(u,v,n,seed){const a=u*n,b=v*n,x=Math.floor(a),y=Math.floor(b),s=smooth(0,1,a-x),t=smooth(0,1,b-y),h=(i,j)=>hash(wrap(i,n),wrap(j,n),seed);return mix(mix(h(x,y),h(x+1,y),s),mix(h(x,y+1),h(x+1,y+1),s),t);}
const palettes=[
 [[68,83,43],[113,129,72]],
 [[78,64,43],[133,113,74]],
 [[103,79,52],[166,135,92]],
 [[98,99,91],[158,157,139]],
 [[65,57,45],[111,101,76]]
];
const stoneColors=[[119,116,102],[143,139,120],[161,157,138],[104,105,100],[132,129,118]];
const leafColors=[[133,101,49],[154,115,58],[116,84,46],[181,139,76],[93,79,43]];
const bladeColors=[[77,100,49],[107,132,63],[132,149,77],[69,89,47],[151,153,82]];
export function makeTerrainTile(layer,size=256){
 if(!TERRAIN_LAYERS.includes(layer)||!Number.isInteger(size)||size<32||size>512)throw Error('Invalid terrain tile');
 const kind=TERRAIN_LAYERS.indexOf(layer),seed=4297+kind*1009,rng=rand(seed),colors=new Uint8ClampedArray(size*size*4),heights=new Uint8ClampedArray(size*size*4),pal=palettes[kind];
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,n=noise(u,v,6,seed)*.48+noise(u,v,19,seed+7)*.31+noise(u,v,53,seed+31)*.21,grain=hash(x,y,seed+77)-.5,i=(y*size+x)*4;
  for(let c=0;c<3;c++)colors[i+c]=mix(pal[0][c],pal[1][c],n)+grain*12;
  const h=kind===4?104+n*27+grain*7:90+n*62+grain*14;heights[i]=heights[i+1]=heights[i+2]=h;colors[i+3]=heights[i+3]=255;
 }
 // Hand-shaped, periodically wrapped organic stamps. Their light and dark
 // edges are baked independently from a grayscale relief map.
 function stamp(cx,cy,rx,ry,angle,palette,form,opacity=1){
  const cos=Math.cos(angle),sin=Math.sin(angle),limit=Math.ceil(Math.max(rx,ry)*1.35+2);
  for(let dy=-limit;dy<=limit;dy++)for(let dx=-limit;dx<=limit;dx++){
   const u=(dx*cos+dy*sin)/rx,v=(-dx*sin+dy*cos)/ry;
   let q=u*u+v*v;
   if(form==='leaf')q=Math.abs(u)**1.25+Math.abs(v)**1.6;
   if(form==='stone')q*=1+.15*Math.sin(Math.atan2(v,u)*5+angle)+.09*Math.cos(Math.atan2(v,u)*3);
   if(q>=1.15)continue;
   const alpha=(1-smooth(.78,1.12,q))*opacity,i=(wrap(cy+dy,size)*size+wrap(cx+dx,size))*4;
   const relief=Math.sqrt(Math.max(0,1-q)),edge=1-smooth(.05,.34,q),light=1+.14*(-u-v)-.15*smooth(.65,1,q);
   const vein=form==='leaf'?Math.max(0,1-Math.abs(v)*9)*.12:0;
   for(let c=0;c<3;c++)colors[i+c]=mix(colors[i+c],palette[c]*(light+vein),alpha);
   const h=clamp(heights[i]+(form==='stone'?45:form==='leaf'?19:12)*relief-8*(1-edge),0,255);
   heights[i]=heights[i+1]=heights[i+2]=mix(heights[i],h,alpha);
  }
 }
 const scale=size/256,choose=p=>p[Math.floor(rng()*p.length)];
 const add=(count,min,max,ratio,colors,form,opacity)=>{
  for(let i=0;i<count;i++){const s=mix(min,max,rng())*scale;stamp(Math.floor(rng()*size),Math.floor(rng()*size),Math.max(.8,s),Math.max(.65,s*mix(ratio,.95,rng())),rng()*Math.PI,choose(colors),form,opacity);}
 };
 if(kind===0){
  // Flattened turf tufts, thin blades and occasional weathered leaf litter.
  add(190,3,8,.35,bladeColors,'leaf',.64);
  for(let i=0;i<240;i++){const x=Math.floor(rng()*size),y=Math.floor(rng()*size),angle=rng()*Math.PI;for(let j=0;j<3;j++)stamp(x+Math.round((j-1)*2*scale),y,Math.max(.7,mix(2,5,rng())*scale),Math.max(.55,.75*scale),angle+(j-1)*.38,choose(bladeColors),'leaf',.76);}
  add(21,2,5,.38,leafColors,'leaf',.75);
 }else if(kind===1){
  add(190,2.4,6,.25,leafColors,'leaf',.82);
  add(90,1,3,.35,stoneColors,'stone',.52);
  add(75,2,5,.4,bladeColors,'leaf',.46);
 }else if(kind===2){
  add(155,1.1,3.1,.5,stoneColors,'stone',.61);
  add(48,2,5,.25,leafColors,'leaf',.53);
 }else if(kind===3){
  add(250,2.3,7,.45,stoneColors,'stone',.86);
  add(140,.9,2,.48,stoneColors,'stone',.75);
 }else{
  add(90,1.1,3,.44,stoneColors,'stone',.35);
  add(46,2,5,.28,leafColors,'leaf',.50);
 }
 return {size,colors,heights};
}
// Weights are derived from the EXISTING landscape functions, not new topology.
export function surfaceWeights({zone,x,z,road,clearing,lake,noise,fbm}){
 const n=fbm(x*.18+4,z*.18-8),detail=fbm(x*.55-9,z*.55+6);
 const path=1-smooth(.34,1.30+noise(x*.48,z*.48)*.45,road);
 const spawn=(1-smooth(1.1,4.2,clearing))*.65;
 const wet=1-smooth(.92,1.40,lake);
 const exposed=smooth(.45,.73,fbm(x*.27+17,z*.27-11)+detail*.12);
 let meadow=zone==='mountains'?.15:zone==='forest'?.44:.62;
 let litter=zone==='mountains'?.10:zone==='forest'?.43:.29;
 let gravel=zone==='mountains'?.70:.05;
 let dirt=zone==='mountains'?.05:zone==='forest'?.08:.04;
 meadow*=mix(.60,1.35,n)*(1-exposed*.35);litter*=mix(1.30,.65,n);gravel*=mix(.63,1.32,detail);dirt+=exposed*.23;
 const base=meadow+litter+gravel+dirt;meadow/=base;litter/=base;gravel/=base;dirt/=base;
 const bare=Math.max(path*.96,spawn),dry=1-wet;
 return [meadow*(1-bare)*dry,litter*(1-bare)*dry,(dirt*(1-bare)+bare*.91)*dry,(gravel*(1-bare)+bare*.09)*dry,wet];
}
export function terrainResolution(quality,maxTextureSize){
 const cap=Number.isFinite(maxTextureSize)?maxTextureSize:1024;
 const target=quality==='high'?2048:quality==='low'?512:1024;
 return Math.max(128,2**Math.floor(Math.log2(Math.min(target,Math.max(128,cap)))));
}
// One color map and one linear height map. Blend a low-resolution weight field
// with full-resolution periodic tiles offline at zone load; no extra shader
// variants, extra draw calls or geometry.
export function bakeTerrain({size,resolution,weights,seed=9327}){
 if(!Number.isFinite(size)||size<=0||!Number.isInteger(resolution)||resolution<128||resolution>2048)throw Error('Invalid terrain dimensions');
 const tiles=TERRAIN_LAYERS.map(l=>makeTerrainTile(l)),grid=129,field=new Float32Array(grid*grid*5),half=size/2;
 for(let j=0;j<grid;j++)for(let i=0;i<grid;i++){
  const x=-half+i/(grid-1)*size,z=-half+j/(grid-1)*size,ws=weights(x,z);
  if(ws.length!==5||ws.some(v=>!Number.isFinite(v)||v<0))throw Error('Invalid terrain blend');
  const sum=ws.reduce((a,b)=>a+b,0);if(!(sum>0))throw Error('Empty terrain blend');
  for(let k=0;k<5;k++)field[(j*grid+i)*5+k]=ws[k]/sum;
 }
 const color=new Uint8ClampedArray(resolution*resolution*4),height=new Uint8ClampedArray(color.length),tileSize=256;
 const sx=new Int32Array(resolution),gx=new Int32Array(resolution),fx=new Float32Array(resolution);
 const offsetX=wrap(seed,97),offsetY=wrap(Math.floor(seed/97),89),tileRepeats=size/3.1;
 for(let i=0;i<resolution;i++){const u=(i+.5)/resolution,coord=u*(grid-1);gx[i]=Math.floor(coord);fx[i]=coord-gx[i];sx[i]=Math.floor(u*tileRepeats*tileSize);}
 for(let y=0;y<resolution;y++){
  const gy=gx[y],v=fx[y],ty=sx[y];
  for(let x=0;x<resolution;x++){
   const x0=gx[x],u=fx[x],i=(y*resolution+x)*4,g0=(gy*grid+x0)*5,g1=g0+grid*5;
   let r=0,g=0,b=0,h=0;
   for(let k=0;k<5;k++){
    const w=mix(mix(field[g0+k],field[g0+5+k],u),mix(field[g1+k],field[g1+5+k],u),v);if(w<.00001)continue;
    const t=tiles[k],tx=(sx[x]+offsetX+k*47)&255,tz=(ty+offsetY+k*67)&255,idx=(tz*tileSize+tx)*4;
    r+=t.colors[idx]*w;g+=t.colors[idx+1]*w;b+=t.colors[idx+2]*w;h+=t.heights[idx]*w;
   }
   color[i]=r;color[i+1]=g;color[i+2]=b;color[i+3]=255;height[i]=height[i+1]=height[i+2]=h;height[i+3]=255;
  }
 }
 return {resolution,color,height};
}
export function createTerrainMaps(T,baked,anisotropy=4){
 const make=(data,srgb)=>{const tex=new T.DataTexture(new Uint8Array(data.buffer),baked.resolution,baked.resolution,T.RGBAFormat,T.UnsignedByteType);tex.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;tex.flipY=true;tex.generateMipmaps=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=anisotropy;tex.needsUpdate=true;return tex;};
 return {map:make(baked.color,true),bumpMap:make(baked.height,false)};
}
