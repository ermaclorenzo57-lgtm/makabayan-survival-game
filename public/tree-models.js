// Original low-poly dark-fantasy tree generator. Pure data; renderer is in world.js.
export const TREE_STYLES=[
 {name:'gnarled-oak',lean:.13,crown:.43,limbs:7,depth:3,foliage:.76,bark:0x39342f,leaf:[0x384831,0x46543a,0x576044]},
 {name:'skeletal-deadwood',lean:.19,crown:.39,limbs:7,depth:3,foliage:0,bark:0x49433b,leaf:[0x4b5037]},
 {name:'crooked-ash',lean:.24,crown:.32,limbs:6,depth:3,foliage:.48,bark:0x383631,leaf:[0x394b3e,0x4c5947,0x626b51]},
 {name:'thornwood',lean:.08,crown:.38,limbs:8,depth:3,foliage:.28,bark:0x302e2b,leaf:[0x39412f,0x4b543a,0x5a6246]},
 {name:'withered-spire',lean:.09,crown:.25,limbs:6,depth:3,foliage:.64,bark:0x454038,leaf:[0x32443a,0x435443,0x56604a]}
];
// Size tiers are visual silhouettes, not just harvest labels. Keep original placement data intact.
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
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const mul=(a,s)=>a.map(v=>v*s);
const len=a=>Math.hypot(...a);
const unit=a=>mul(a,1/Math.max(1e-8,len(a)));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const mix=(a,b,t)=>add(a,mul(sub(b,a),t));
export function buildTreeVisuals(trees,seed){
 const wood=[],foliage=[],stats=[];
 for(let i=0;i<trees.length;i++){
  const t=trees[i],baseStyle=TREE_STYLES[i%TREE_STYLES.length],r=rng((seed+Math.imul(i+1,8191))>>>0),profile=TREE_SIZE_PROFILES[t.sizeTier];
  const style=profile?{...baseStyle,crown:baseStyle.crown*profile.crown,limbs:Math.max(4,baseStyle.limbs+profile.limbs),depth:profile.depth,foliage:Math.min(.94,baseStyle.foliage*profile.foliage)}:baseStyle;
  const dimensions=treeDimensions(t),h=dimensions.height,base=[t.x,t.y-t.sy*.5,t.z],rad=dimensions.radius,angle=t.ry,axis=[Math.cos(angle),0,Math.sin(angle)],side=[-axis[2],0,axis[0]];
  const firstWood=wood.length,firstLeaf=foliage.length;
  t.variant=style.name;
  function segment(a,b,radius,tipRatio=.68){
   if(len(sub(b,a))<.025)return;
   wood.push({a,b,radius,tipRatio,color:style.bark,tree:i});
  }
  function spray(p,d,scale){
   if(r()>style.foliage)return;
   scale*=profile?.leafScale??1;
   const f=unit(d),s=unit(cross(f,Math.abs(f[1])>.9?[1,0,0]:[0,1,0])),u=unit(cross(s,f));
   const twigEnd=add(p,mul(f,scale*.65));
   segment(p,twigEnd,.009,0.22);
   // Each spray is an open arrangement of pointed individual leaves, not a solid clump.
   for(let j=0;j<9;j++){
    const sign=j%2?1:-1,k=.08+j*.07,offset=scale*(.12+r()*.30);
    const root=add(add(p,mul(f,k*scale)),mul(s,sign*offset*.25));
    const dir=unit(add(add(mul(f,.35+r()*.5),mul(s,sign*(.65+r()*.5))),mul(u,(r()-.5)*.8)));
    const size=scale*(.30+r()*.26);
    foliage.push({root,dir,roll:(r()-.5)*1.9,length:size,width:size*(.37+r()*.15),color:style.leaf[Math.floor(r()*style.leaf.length)],tree:i});
   }
  }
  function limb(a,d,length,radius,depth){
   const f=unit(d),side=unit(cross(f,Math.abs(f[1])>.92?[1,0,0]:[0,1,0]));
   const bend=unit(add(f,add(mul(side,(r()-.5)*.75),[0,.14+(r()-.5)*.20,0])));
   const mid=add(a,mul(f,length*.56)),end=add(mid,mul(bend,length*.46));
   segment(a,mid,radius,.73);segment(mid,end,radius*.73,depth===0?.12:.61);
   if(depth===0){spray(mid,bend,.40+ r()*.13);spray(end,bend,.39+r()*.16);return;}
   const fork=depth===1?2:2+(r()<.22?1:0);
   for(let k=0;k<fork;k++){
    const sign=k%2?1:-1;
    const origin=k===0?mid:end;
    const next=unit(add(add(mul(bend,.55+r()*.3),mul(side,sign*(.45+r()*.60))),[0,.22+r()*.34,0]));
    limb(origin,next,length*(.43+r()*.22),radius*(.48+r()*.12),depth-1);
   }
  }
  // Flared, visible roots and a crooked continuous trunk.
  const nodes=[base];
  for(let k=1;k<=6;k++){
   const f=k/6,offset=h*style.lean*f*f;
   nodes.push(add(base,add([0,h*f*.91,0],add(mul(axis,offset+Math.sin(k*1.6+i)*h*.022*f),mul(side,Math.sin(k*1.35+i)*h*.035*f)))));
  }
  for(let k=0;k<6;k++){
   const radius=rad*Math.pow(1-k/6,.88)*1.10;
   const next=k===5?radius*.12:rad*Math.pow(1-(k+1)/6,.88)*1.10;
   segment(nodes[k],nodes[k+1],radius,Math.max(.12,next/radius));
  }
  const rootCount=profile?.roots??4;
  for(let k=0;k<rootCount;k++){
   const a=angle+k*TAU/rootCount+(r()-.5)*.45,dir=[Math.cos(a),0,Math.sin(a)],end=add(base,mul(dir,rad*(1.8+r()*1.1)*(profile?.rootSpread??1)));
   end[1]+=.012;segment(add(base,[0,rad*.55,0]),end,rad*.48,.12);
  }
  for(let k=0;k<style.limbs;k++){
   const f=(k+.35)/style.limbs,level=1+Math.min(4,Math.floor(f*5)),origin=mix(nodes[level],nodes[level+1],.28+r()*.46);
   const a=angle+k*2.399963+(r()-.5)*.55,up=style.name==='withered-spire'?.67:style.name==='thornwood'?.26:.42;
   const d=[Math.cos(a),up+r()*.32,Math.sin(a)];
   const length=h*style.crown*(1-f*.44)*(.78+r()*.35);
   limb(origin,d,length,rad*(.48-f*.19),style.depth);
  }
  // Sharp forked tips above the crown.
  limb(nodes[5],unit(add(sub(nodes[6],nodes[5]),mul(side,.14))),h*.18,rad*.17,1);
  stats.push({name:style.name,sizeTier:t.sizeTier??null,height:h,radius:rad,wood:wood.length-firstWood,leaves:foliage.length-firstLeaf});
 }
 return {wood,foliage,stats};
}
