// Original instanced, low-poly woodland understory artwork.
// Geometry generation is independent of resource and world RNG streams.
export const COVER_TYPES=Object.freeze(['meadow','sedge','dry-grass','fern','woodland-herb','wildflower','mushrooms']);
const TAU=Math.PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
const palette={
 meadow:[.44,.62,.28],sedge:[.34,.51,.27],dry:[.63,.54,.30],fern:[.36,.60,.25],herb:[.40,.59,.30],stem:[.31,.44,.20],flower:[.82,.76,.52],center:[.91,.65,.17],cap:[.54,.30,.13],stipe:[.70,.63,.46]
};
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
const add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,s)=>a.map(v=>v*s),sub=(a,b)=>a.map((v,i)=>v-b[i]);
function meshBuilder(){
 const positions=[],colors=[];
 const tone=(c,s)=>c.map(v=>Math.max(0,Math.min(1,v*s)));
 function tri(a,b,c,ca,cb=ca,cc=ca){positions.push(...a,...b,...c);colors.push(...ca,...cb,...cc);}
 function blade({root,angle,length,width,rise,bend,base,sections=4}){
  const dx=Math.cos(angle),dz=Math.sin(angle),side=[-dz,0,dx],rows=[];
  for(let i=0;i<sections;i++){
   const t=i/sections,w=width*Math.pow(1-t,.72)*(i===0?.58:1),p=add(root,[dx*length*t, rise*Math.sin(t*1.35)-bend*t*t,dz*length*t]);
   rows.push([add(p,mul(side,w)),add(p,[dx*w*.19,w*.35,dz*w*.19]),add(p,mul(side,-w))]);
  }
  const tip=add(root,[dx*length,rise*Math.sin(1.35)-bend,dz*length]);
  const shade=(i,j)=>tone(base,mix(.67,1.23,i/sections)*(j===1?1.07:j===2?.88:1));
  for(let i=0;i<sections-1;i++)for(let j=0;j<2;j++){
   const a=rows[i][j],b=rows[i][j+1],c=rows[i+1][j],d=rows[i+1][j+1];
   tri(a,b,c,shade(i,j),shade(i,j+1),shade(i+1,j));tri(b,d,c,shade(i,j+1),shade(i+1,j+1),shade(i+1,j));
  }
  for(let j=0;j<2;j++)tri(rows[sections-1][j],rows[sections-1][j+1],tip,shade(sections-1,j),shade(sections-1,j+1),tone(base,1.28));
 }
 function tube(a,b,r0,r1,color,n=5){
  const axis=sub(b,a),l=Math.hypot(...axis);if(l<1e-6)return;const v=mul(axis,1/l),ref=Math.abs(v[1])>.9?[1,0,0]:[0,1,0];
  let u=[v[1]*ref[2]-v[2]*ref[1],v[2]*ref[0]-v[0]*ref[2],v[0]*ref[1]-v[1]*ref[0]];u=mul(u,1/Math.hypot(...u));const q=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]];
  const p=(c,r,i)=>add(c,add(mul(u,r*Math.cos(i*TAU/n)),mul(q,r*Math.sin(i*TAU/n))));
  for(let j=0;j<n;j++){const x=p(a,r0,j),y=p(a,r0,j+1),z=p(b,r1,j),w=p(b,r1,j+1),lo=tone(color,.78),hi=tone(color,1.08);tri(x,y,z,lo,lo,hi);if(r1>0)tri(y,w,z,lo,hi,hi);}
 }
 return {positions,colors,tri,blade,tube};
}
export function coverVariant(zone,index,seed){
 const r=rng((seed+Math.imul(index+1,16381))>>>0)(),limits=zone==='mountains'?[.24,.47,.84,.88,.94,.98]:zone==='forest'?[.28,.44,.51,.75,.91,.96]:[.37,.54,.68,.79,.90,.97];
 const i=limits.findIndex(v=>r<v);return i===-1?6:i;
}
export function grassTuft(variant){
 if(!Number.isInteger(variant)||variant<0||variant>=COVER_TYPES.length)throw Error('Invalid ground-cover variant');
 const r=rng(9821+variant*117),b=meshBuilder();
 if(variant<=2){
  const count=[10,8,7][variant],base=[palette.meadow,palette.sedge,palette.dry][variant];
  for(let j=0;j<count;j++){
   const a=j*2.399963+r()*.55,offset=.022+r()*.075,h=[.28,.49,.33][variant]*(.65+r()*.48);
   b.blade({root:[Math.cos(a)*offset,0,Math.sin(a)*offset],angle:a,length:h*(.33+r()*.45),width:[.026,.019,.017][variant]*(.75+r()*.55),rise:h,bend:h*.12,base,sections:3});
   if(variant===2&&j<3){const x=Math.cos(a)*.07,z=Math.sin(a)*.07,tip=[x+.035*Math.cos(a),h+.075,z+.035*Math.sin(a)];b.tube([x,0,z],tip,.008,.005,palette.dry,4);b.tube(tip,add(tip,[.014*Math.cos(a),.055,.014*Math.sin(a)]),.018,.002,[.76,.62,.34],5);}
  }
 }else if(variant===3){
  for(let j=0;j<5;j++){
   const a=j*TAU/5+r()*.28,dx=Math.cos(a),dz=Math.sin(a),span=.30+r()*.10,rise=.24+r()*.10;
   const point=t=>[dx*(.02+span*t),rise*Math.sin(t*2.15),dz*(.02+span*t)];
   for(let k=0;k<5;k++){const t=(k+.3)/5;b.tube(point(t),point((k+1)/5),.007*(1-t)+.002,.004*(1-t)+.001,palette.stem,3);}
   for(let k=0;k<5;k++){
    const t=.17+k*.15,root=point(t),l=(.09+.04*Math.sin(t*Math.PI))*(1-t*.58);
    for(const side of [-1,1])b.blade({root,angle:a+side*(1.12-t*.37),length:l,width:l*.22,rise:.032,bend:.01,base:palette.fern,sections:2});
   }
   b.blade({root:point(.83),angle:a,length:.08,width:.016,rise:.025,bend:.005,base:palette.fern,sections:2});
  }
 }else if(variant===4){
  for(let j=0;j<8;j++){
   const a=j*2.399963+r()*.38,l=.13+r()*.13;
   b.blade({root:[0,.012,0],angle:a,length:l,width:l*.27,rise:.10+r()*.13,bend:.023,base:palette.herb,sections:3});
  }
 }else if(variant===5){
  for(let j=0;j<5;j++){const a=j*2.399963;b.blade({root:[0,0,0],angle:a,length:.13+r()*.05,width:.025,rise:.14+r()*.06,bend:.02,base:palette.herb,sections:3});}
  for(let j=0;j<3;j++){
   const a=j*TAU/3+r()*.3,x=Math.cos(a)*.085,z=Math.sin(a)*.085,h=.20+r()*.11,center=[x,h,z];
   b.tube([x*.25,0,z*.25],center,.006,.004,palette.stem,4);
   for(let k=0;k<5;k++){const t=k*TAU/5,petal=[x+Math.cos(t)*.045,h+.013,z+Math.sin(t)*.045],l=[x+Math.cos(t-.55)*.025,h,z+Math.sin(t-.55)*.025],rr=[x+Math.cos(t+.55)*.025,h,z+Math.sin(t+.55)*.025];b.tri(center,l,petal,palette.flower);b.tri(center,petal,rr,palette.flower);}
   b.tube(center,add(center,[0,.012,0]),.015,.008,palette.center,6);
  }
 }else{
  for(let j=0;j<3;j++){
   const a=j*TAU/3,x=Math.cos(a)*(.045+j*.032),z=Math.sin(a)*(.045+j*.032),h=.075+r()*.055,radius=.055+r()*.025;
   b.tube([x,0,z],[x,h,z],.018,.012,palette.stipe,6);
   const rim=[x,h,z],shoulder=[x,h+.024,z],top=[x,h+.050,z];
   b.tube(rim,shoulder,radius,radius*.82,palette.cap,8);b.tube(shoulder,top,radius*.82,0,[.65,.39,.18],8);
   for(let i=0;i<8;i++)b.tri(rim,[x+Math.cos((i+1)*TAU/8)*radius,h,z+Math.sin((i+1)*TAU/8)*radius],[x+Math.cos(i*TAU/8)*radius,h,z+Math.sin(i*TAU/8)*radius],palette.stipe);
  }
 }
 return {positions:b.positions,colors:b.colors};
}
// A softly curled fallen leaf (local X/Z plane) instead of an angular pebble.
export function litterLeaf(){
 const positions=[],indices=[0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6];
 positions.push(-1,0,0,-.48,.20,-.59,.45,.08,-.70,1,.12,0,.46,.05,.69,-.50,.18,.57,0,.37,0);
 return {positions,indices};
}
// Shared leaf geometry with midrib and edge shading for all shrubs.
// Existing berry positions, stems and fruit indices remain unchanged.
export function shrubLeaf(){
 const positions=[],colors=[],indices=[];
 const rows=[[0,0,0],[.25,.39,.055],[.53,.52,.13],[.77,.36,.075],[1,0,0]];
 for(let i=0;i<rows.length;i++){
  const [y,w,r]=rows[i];for(const j of [-1,0,1]){positions.push(w*j,y,j===0?r:0);const s=(j===0?1.18:.83)*(.80+y*.20);colors.push(s,s,Math.min(1,s*.95));}
 }
 // Avoid degenerate triangles at the two pointed ends.
 for(let j=0;j<2;j++){indices.push(1,3+j,4+j);for(let i=1;i<3;i++){const k=i*3+j;indices.push(k,k+1,k+3,k+1,k+4,k+3);}indices.push(9+j,10+j,13);}
 return {positions,colors,indices};
}
