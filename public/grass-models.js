// Seeded open grass tufts: curved, folded leaf ribbons with tapered ends.
export function grassTuft(variant){
 let seed=9821+variant*117;
 const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const positions=[],colors=[];
 const shades=[[.68,.72,.63],[.91,.94,.84],[.49,.54,.47]];
 const triangle=(a,b,c,tone)=>{positions.push(...a,...b,...c);for(let i=0;i<3;i++)colors.push(...shades[tone]);};
 for(let j=0;j<7+variant*2;j++){
  const angle=j*2.399963+r()*.5,dx=Math.cos(angle),dz=Math.sin(angle),side=[-dz,0,dx];
  const root=.025+r()*.095,h=.24+r()*.30,width=.018+r()*.021,bend=.10+r()*.17;
  const sections=[];
  for(let k=0;k<=4;k++){
   const t=k/4,c=[dx*(root+bend*t*t),h*(t-.16*t*t),dz*(root+bend*t*t)],w=width*Math.pow(1-t,.8);
   sections.push([[c[0]+side[0]*w,c[1],c[2]+side[2]*w],[c[0]+dx*w*.48,c[1]+w*.2,c[2]+dz*w*.48],[c[0]-side[0]*w,c[1],c[2]-side[2]*w]]);
  }
  for(let k=0;k<4;k++)for(let s=0;s<2;s++){
   const a=sections[k][s],b=sections[k][s+1],c=sections[k+1][s],d=sections[k+1][s+1];
   triangle(a,b,c,s===0?0:2);if(k<3)triangle(b,d,c,s===0?1:2);
  }
 }
 return {positions,colors};
}
