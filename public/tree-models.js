// Original stylized woodland tree collection. Separate visual RNG preserves all resource layouts.
export const TREE_STYLES=Object.freeze([
 {name:'gnarled-oak',kind:'broadleaf',lean:.10,crown:.42,limbs:7,bark:0x92795f,leaf:[0x527347,0x68884b,0x849b58]},
 {name:'skeletal-deadwood',kind:'deadwood',lean:.17,crown:.30,limbs:6,bark:0x887f70,leaf:[]},
 {name:'crooked-ash',kind:'broadleaf',lean:.19,crown:.35,limbs:7,bark:0x9b8d72,leaf:[0x567b63,0x6e9370,0x91aa76]},
 {name:'thornwood',kind:'broadleaf',lean:.07,crown:.36,limbs:7,bark:0x7b6857,leaf:[0x6d7642,0x8b9350,0xa2a665]},
 {name:'withered-spire',kind:'conifer',lean:.035,crown:.25,limbs:9,bark:0x826954,leaf:[0x3e6658,0x527b62,0x779674]}
]);
export const TREE_SIZE_PROFILES=Object.freeze({
 small:Object.freeze({height:1.95,variation:.18,radius:.105,radiusVariation:.025,crown:.78,limbs:-2,depth:2,roots:3,rootSpread:1.0,foliage:.8,leafScale:.78}),
 medium:Object.freeze({height:3.15,variation:.22,radius:.205,radiusVariation:.035,crown:1,limbs:0,depth:3,roots:4,rootSpread:1.0,foliage:1,leafScale:1}),
 large:Object.freeze({height:4.65,variation:.25,radius:.345,radiusVariation:.045,crown:1.13,limbs:1,depth:3,roots:6,rootSpread:1.12,foliage:1.13,leafScale:1.12})
});
export function treeDimensions(t){
 const p=TREE_SIZE_PROFILES[t.sizeTier];
 if(!p)return {height:t.sy/.78,radius:t.sx};
 const u=(Math.sin(t.ry*3.71)+1)/2,v=(Math.cos(t.ry*2.33)+1)/2;
 return {height:p.height+p.variation*u,radius:p.radius+p.radiusVariation*v};
}


const TAU=Math.PI*2;
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),mix=(a,b,t)=>add(a,mul(sub(b,a),t));
export function buildTreeVisuals(trees,seed){
 const wood=[],crowns=[],stats=[];
 for(let i=0;i<trees.length;i++){
  const t=trees[i],style=TREE_STYLES[i%TREE_STYLES.length],r=rng((seed+Math.imul(i+1,8191))>>>0),profile=TREE_SIZE_PROFILES[t.sizeTier];
  const {height:h,radius:rad}=treeDimensions(t),base=[t.x,t.y-t.sy*.5,t.z],angle=t.ry||0,axis=[Math.cos(angle),0,Math.sin(angle)],side=[-axis[2],0,axis[0]];
  const firstWood=wood.length,firstCrown=crowns.length;
  const limbCount=Math.max(4,style.limbs+(profile?.limbs||0)),span=style.crown*(profile?.crown||1);
  t.variant=style.name;
  function segment(a,b,radius,tipRatio=.65){
   if(Math.hypot(...sub(b,a))<.025||radius<=0)return;
   const tint=newColor(style.bark,.92+r()*.16);
   wood.push({a,b,radius,tipRatio,color:tint,tree:i});
  }
  function crown(center,width,height,yaw){
   if(style.kind==='deadwood')return;
   const tint=style.leaf[Math.floor(r()*style.leaf.length)];
   crowns.push({center,width,height,yaw,tilt:(r()-.5)*.18,color:tint,kind:style.kind,tree:i});
  }
  function branch(origin,a,length,radius,rise,fork=true){
   const dx=Math.cos(a),dz=Math.sin(a);
   const mid=add(origin,[dx*length*.50,rise*.38,dz*length*.50]);
   const end=add(mid,[Math.cos(a+.14)*length*.50,rise*.62,Math.sin(a+.14)*length*.50]);
   segment(origin,mid,radius,.66);segment(mid,end,radius*.66,.18);
   if(fork)for(const sign of [-1,1]){
    const fa=a+sign*(.52+r()*.28),fl=length*(.33+r()*.25),start=mix(mid,end,.30+r()*.22);
    const tip=add(start,[Math.cos(fa)*fl,rise*(.25+r()*.28)+h*.05,Math.sin(fa)*fl]);
    segment(start,tip,radius*.30,.15);
    if(style.kind==='broadleaf'){const width=h*span*(.60+r()*.24);crown(add(tip,[0,h*.045,0]),width,width*(.66+r()*.22),fa);}
   }
   if(style.kind==='broadleaf'){const width=h*span*(.85+r()*.22);crown(add(end,[0,h*.035,0]),width,width*(.67+r()*.21),a);}
   return end;
  }
  const nodes=[base];for(let j=1;j<=7;j++){
   const u=j/7;nodes.push(add(base,add([0,h*u*.92,0],add(mul(axis,h*style.lean*u*u),mul(side,Math.sin(j*1.34+i)*h*.022*u)))));
  }
  for(let j=0;j<7;j++){
   const u=j/7,v=(j+1)/7,radius=rad*Math.pow(1-u,.83)*(j===0?1.13:1.0),tip=j===6?.13:Math.pow(1-v,.83)/Math.pow(1-u,.83)/(j===0?1.13:1);
   segment(nodes[j],nodes[j+1],radius,tip);
  }
  const roots=profile?.roots??4;
  for(let j=0;j<roots;j++){const a=angle+j*TAU/roots+(r()-.5)*.40,reach=rad*(1.9+r()*.9),mid=add(base,[Math.cos(a)*reach*.46,rad*.12,Math.sin(a)*reach*.46]),tip=add(base,[Math.cos(a)*reach,.015,Math.sin(a)*reach]);segment(add(base,[0,rad*.58,0]),mid,rad*.42,.58);segment(mid,tip,rad*.24,.13);}
  if(style.kind==='conifer'){
   const rings=Math.max(5,limbCount-1);
   for(let j=0;j<rings;j++){
    const u=j/(rings-1),level=.30+.60*u,index=Math.min(6,Math.floor(level*7)),origin=mix(nodes[index],nodes[index+1],level*7-index);
    const reach=h*span*(1-u*.83)*(.91+r()*.13),count=u>.72?3:5;
    for(let k=0;k<count;k++){
     const yaw=angle+j*1.53+k*TAU/count,tip=branch(origin,yaw,reach,rad*(.30-u*.19),h*(.045+u*.06),false);
     const width=reach*(1.35+r()*.28);crown(mix(origin,tip,.67),width,width*.63,yaw);
    }
   }
   crown(add(nodes[7],[0,h*.015,0]),h*.20,h*.25,angle);
  }else{
   for(let j=0;j<limbCount;j++){
    const u=(j+.5)/limbCount,level=.38+.46*u,index=Math.min(6,Math.floor(level*7)),origin=mix(nodes[index],nodes[index+1],level*7-index),yaw=angle+j*2.399963+(r()-.5)*.44;
    const reach=h*span*(1-u*.39)*(.78+r()*.30),rise=h*(style.name==='crooked-ash'?.23:style.name==='thornwood'?.12:.16)*(1-u*.48);
    branch(origin,yaw,reach,rad*(.46-u*.24),rise,true);
   }
   if(style.kind==='broadleaf'){const width=h*span*.82;crown(add(nodes[7],[0,-h*.018,0]),width,width*.84,angle);}
   else branch(nodes[6],angle+.8,h*.13,rad*.14,h*.11,false);
  }
  stats.push({name:style.name,kind:style.kind,sizeTier:t.sizeTier??null,height:h,radius:rad,wood:wood.length-firstWood,crowns:crowns.length-firstCrown});
 }
 return {wood,crowns,stats};
}
function newColor(hex,scale){const chan=shift=>Math.min(255,Math.round(((hex>>shift)&255)*scale));return (chan(16)<<16)|(chan(8)<<8)|chan(0);}
