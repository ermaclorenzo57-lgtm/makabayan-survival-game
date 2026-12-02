// Original branch-and-leaf shrub models. Pure deterministic geometry data.
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,s)=>a.map(v=>v*s),sub=(a,b)=>a.map((v,i)=>v-b[i]),unit=a=>mul(a,1/Math.max(1e-8,Math.hypot(...a)));
const berryStyles=[
 {name:'compact',spread:.85,high:1.05,stems:6,leaf:[0x385337,0x526a42,0x69804c],fruit:[0x982735,0xc13b46,0xd25852]},
 {name:'spreading',spread:1.22,high:.73,stems:7,leaf:[0x344c33,0x4a6440,0x64794a],fruit:[0x762039,0xa63346,0xc64b50]},
 {name:'upright',spread:.76,high:1.27,stems:5,leaf:[0x40583a,0x587343,0x70834c],fruit:[0x94382d,0xb94b37,0xd46b45]},
 {name:'irregular',spread:1.05,high:.95,stems:6,leaf:[0x354632,0x53613b,0x707a46],fruit:[0x652536,0x8e3548,0xb54854]}
];
const shrubStyles=[
 {name:'thorn-scrub',spread:1.04,high:.9,stems:5,leaf:[0x354332,0x49583a,0x646f45]},
 {name:'broadleaf',spread:1.12,high:.73,stems:6,leaf:[0x3c5038,0x526b43,0x6a7b4c]},
 {name:'wiry-bramble',spread:.78,high:1.22,stems:5,leaf:[0x39473a,0x526048,0x68734e]}
];
export function buildBushVisuals(shrubs,berries,seed){
 const wood=[],leaves=[],fruit=[],stats=[];
 function plant(n,i,isBerry){
  const style=(isBerry?berryStyles:shrubStyles)[i%(isBerry?4:3)],r=rng(seed+Math.imul(i+1,6151)+(isBerry?991:0)),scale=isBerry?n.scale:n.sx*1.6;
  const base=[n.x,isBerry?n.y:n.y-n.sx*.35,n.z],rotation=isBerry?n.rotation:n.ry;
  const firstW=wood.length,firstL=leaves.length,firstF=fruit.length;
  n.variant=style.name;
  function branch(a,b,radius){wood.push({a,b,radius,color:0x4c4435})}
  function leaf(at,angle,tilt,size){
   const dir=unit([Math.cos(angle),tilt,Math.sin(angle)]);
   leaves.push({root:at,dir,roll:(r()-.5)*1.4,length:size,width:size*(style.name==='broadleaf'?.69:.43+r()*.19),color:style.leaf[Math.floor(r()*3)]});
  }
  for(let j=0;j<style.stems;j++){
   const a=rotation+j*2.399963+(r()-.5)*.6,d=[Math.cos(a),0,Math.sin(a)];
   const reach=(.31+r()*.13)*style.spread*scale,high=(.49+r()*.19)*style.high*scale;
   const mid=add(base,add(mul(d,reach*.48),[0,high*.43,0])),tip=add(base,add(mul(d,reach),[0,high,0]));
   branch(base,mid,.022*scale);branch(mid,tip,.015*scale);
   for(let k=0;k<3;k++){
    const p=add(mid,mul(sub(tip,mid),.15+k*.29)),b=a+(k%2?1:-1)*(1.05+r()*.5),off=[Math.cos(b),.30+r()*.4,Math.sin(b)];
    const end=add(p,mul(off,(.17+r()*.075)*scale));branch(p,end,.009*scale);
    for(let l=0;l<5;l++){
     const root=add(p,mul(sub(end,p),.18+l*.18));
     leaf(root,b+(l%2?1:-1)*(.72+r()*.55),.13+r()*.7,(.15+r()*.10)*scale);
    }
    leaf(end,b,.27,(.20+r()*.08)*scale);
   }
   leaf(tip,a,.36,.24*scale);
   if(isBerry&&j<5){
    // 5 visible fruit clusters, three fruits per cluster; fruits alone are rounded.
    const cluster=add(tip,mul(d,.06*scale)),side=[-d[2],0,d[0]];
    for(let k=0;k<3;k++){
     const p=add(cluster,add(mul(side,(k-1)*.09*scale),[0,.035+(k%2)*.045*scale,0]));
     branch(tip,p,.0045*scale);
     const radius=(.044+r()*.012)*scale;
     fruit.push({nodeId:n.id,x:p[0],y:p[1],z:p[2],sx:radius,sy:radius*1.06,sz:radius,color:style.fruit[k]});
    }
   }
  }
  stats.push({kind:isBerry?'berry':'shrub',variant:style.name,wood:wood.length-firstW,leaves:leaves.length-firstL,fruit:fruit.length-firstF});
 }
 shrubs.forEach((n,i)=>plant(n,i,false));berries.forEach((n,i)=>plant(n,i,true));
 return {wood,leaves,fruit,stats};
}
