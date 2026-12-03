// Original stylized game assets, not real-world construction instructions.
import * as T from 'three';
export function createWoodlandArt(){
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.96,flatShading:true});
 const bark=mat(0x735437),darkWood=mat(0x47372b),iron=mat(0x525b55),rock=mat(0x77786a),cloth=mat(0xa69b7a),hide=mat(0x87603e),dark=mat(0x22282c),wing=mat(0x394145),white=mat(0xd8d9ce),pale=mat(0xaab1b0),beak=mat(0x45423a),coal=mat(0x252522),ember=new T.MeshStandardMaterial({color:0xb45a2e,emissive:0x87320d,emissiveIntensity:.65,roughness:1});
 const boxGeo=new T.BoxGeometry(1,1,1),sphereGeo=new T.IcosahedronGeometry(1,1),cylGeo=new T.CylinderGeometry(1,1,1,7),coneGeo=new T.ConeGeometry(1,1,5);
 function mesh(parent,geo,m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
 const box=(p,m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>mesh(p,boxGeo,m,x,y,z,sx,sy,sz,rx,ry,rz);
 const lump=(p,m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>mesh(p,sphereGeo,m,x,y,z,sx,sy,sz,rx,ry,rz);
 function limb(p,m,a,b,r1,r2=r1){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),o=mesh(p,new T.CylinderGeometry(r2,r1,v.length(),6),m,0,0,0,1,1,1);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;}
 function pump(){const p=new T.Group();for(let i=0;i<8;i++){const a=i*Math.PI/4;lump(p,rock,Math.cos(a)*.36,.11,Math.sin(a)*.36,.19,.16,.18,0,a);}box(p,darkWood,0,.18,0,.64,.13,.57);mesh(p,cylGeo,iron,0,.56,0,.11,.72,.11);mesh(p,cylGeo,iron,0,.9,0,.16,.12,.16);limb(p,iron,[0,.67,0],[0,.67,.35],.065);limb(p,iron,[0,.67,.35],[0,.52,.39],.065);limb(p,darkWood,[0,.85,0],[.35,.57,-.04],.048);box(p,bark,.33,.12,-.36,.48,.09,.10,0,.3,.12);return p;}
 function cart(){const p=new T.Group();p.rotation.y=.18;for(let i=0;i<4;i++)box(p,i%2?bark:darkWood,0,.26,-.33+i*.18,.78,.09,.17,0,0,.09);for(let i=0;i<4;i++){box(p,bark,-.36,.39+i*.065,-.04,.075,.06,.72,0,0,.09);box(p,darkWood,.36,.39+i*.065,-.04,.075,.06,.72,0,0,-.15);}for(const x of [-.43,.43]){const wheel=new T.Group();p.add(wheel);wheel.position.set(x,x<0?.29:.19,0);wheel.rotation.y=Math.PI/2;wheel.rotation.x=x<0?0:.35;mesh(wheel,new T.TorusGeometry(.27,.035,5,10),darkWood,0,0,0,1,1,1);for(let j=0;j<6;j++){const a=j*Math.PI/3;limb(wheel,bark,[0,0,0],[Math.cos(a)*.26,Math.sin(a)*.26,0],.021);}mesh(wheel,cylGeo,iron,0,0,0,.055,.08,.055,Math.PI/2);}box(p,bark,-.23,.19,.65,.08,.08,.9,0,.16,.09);box(p,darkWood,.25,.12,.56,.08,.07,.65,0,-.3,-.2);lump(p,cloth,.05,.39,-.1,.28,.10,.24);return p;}
 function bundle(){const p=new T.Group();lump(p,cloth,0,.09,0,.25,.09,.16);box(p,darkWood,0,.12,0,.045,.08,.32,0,.15);return p;}
 function deer(){const p=new T.Group();p.userData.legs=[];lump(p,hide,0,.65,0,.23,.27,.46);lump(p,cloth,0,.61,.05,.19,.17,.36);limb(p,hide,[0,.66,.28],[0,1.01,.43],.15,.10);lump(p,hide,0,1.04,.49,.11,.15,.20);lump(p,darkWood,0,.99,.66,.07,.07,.09);for(const x of [-.15,.15]){for(const z of [-.28,.29]){const leg=new T.Group();leg.position.set(x,.59,z);p.add(leg);p.userData.legs.push(leg);limb(leg,hide,[0,0,0],[0,-.36,.035],.065,.038);limb(leg,darkWood,[0,-.36,.035],[0,-.535,.02],.039,.034);box(leg,beak,0,-.555,.035,.075,.07,.095);}lump(p,hide,x*.8,1.1,.46,.115,.035,.09,0,0,x<0?-.45:.45);const s=Math.sign(x);limb(p,darkWood,[x*.5,1.15,.43],[s*.21,1.43,.35],.024,.014);limb(p,darkWood,[s*.15,1.32,.38],[s*.30,1.45,.49],.017,.008);limb(p,darkWood,[s*.21,1.43,.35],[s*.24,1.56,.30],.014,.006);}lump(p,cloth,0,.65,-.46,.09,.12,.12);return p;}
 function crow(paleBird=false){const p=new T.Group(),body=paleBird?white:dark,feather=paleBird?pale:wing;const l=new T.Group(),r=new T.Group();l.position.x=-.08;r.position.x=.08;p.add(l,r);lump(p,body,0,.02,0,.10,.10,.21);lump(p,body,0,.095,.145,.085,.08,.085);mesh(p,coneGeo,beak,0,.075,.255,.036,.13,.035,Math.PI/2);for(let i=0;i<3;i++){box(p,feather,(i-1)*.047,-.01,-.23,.048,.025,.19,0,(i-1)*.13);}for(const [side,q] of [[-1,l],[1,r]]){lump(q,body,side*.15,0,0,.20,.036,.13);for(let i=0;i<5;i++)box(q,feather,side*(.20+i*.032),-.012,-.035-i*.024,.18,.027,.068,0,side*(.25+i*.10));}return {root:p,left:l,right:r};}
 function hearth(){const p=new T.Group();for(let i=0;i<9;i++){const a=i*Math.PI*2/9;lump(p,rock,Math.cos(a)*.29,.07,Math.sin(a)*.29,.13,.10,.13,0,a);}for(let i=0;i<4;i++)box(p,coal,0,.08,0,.42,.07,.08,0,i*.84);for(let i=0;i<4;i++)lump(p,ember,Math.sin(i*2)*.13,.11,Math.cos(i*2)*.13,.075,.04,.075);return p;}
 function tanning(){const p=new T.Group();for(const x of [-.37,.37]){box(p,darkWood,x,.43,0,.075,.86,.075);box(p,bark,x,.045,0,.14,.09,.51);}for(const y of [.22,.81])box(p,bark,0,y,0,.84,.075,.085);const shape=new T.Shape();shape.moveTo(-.29,.69);shape.lineTo(-.15,.73);shape.lineTo(.12,.71);shape.lineTo(.29,.68);shape.lineTo(.22,.51);shape.lineTo(.29,.35);shape.lineTo(.10,.27);shape.lineTo(-.1,.30);shape.lineTo(-.27,.34);shape.lineTo(-.20,.51);shape.closePath();const skin=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshStandardMaterial({color:0xa17b52,side:T.DoubleSide,roughness:1}));skin.castShadow=true;p.add(skin);for(const x of [-.24,.24])for(const y of [.34,.68])limb(p,cloth,[x,y,0],[Math.sign(x)*.37,y+.04,0],.012);return p;}
 function masonry(){const p=new T.Group();for(const x of [-.34,.34]){for(const z of [-.18,.18]){box(p,darkWood,x,.22,z,.13,.44,.13);lump(p,rock,x,.045,z,.11,.065,.10);}box(p,bark,x,.14,0,.11,.10,.48);}for(const z of [-.18,.18])box(p,bark,0,.19,z,.81,.085,.085);for(let j=0;j<4;j++)box(p,j%2?bark:darkWood,0,.46,-.18+j*.12,.88,.10,.115);box(p,rock,-.12,.55,.01,.43,.09,.35,0,.02);for(let j=0;j<3;j++){box(p,rock,.23,.55+j*.075,-.10,.24,.07,.18,0,j*.035);lump(p,rock,-.24+j*.1,.53,.19,.05,.035,.04);}return p;}
 // Original low-profile linen bedroll, stitched edging and rolled cushion.
 function bedroll(){
  const p=new T.Group(),linen=new T.MeshStandardMaterial({color:0x817c60,roughness:1}),trim=new T.MeshStandardMaterial({color:0x4e5040,roughness:1}),thread=new T.MeshStandardMaterial({color:0xb5a47a,roughness:1});
  box(p,hide,0,.018,0,.62,.036,.98);
  lump(p,linen,0,.045,.015,.30,.038,.46);
  box(p,trim,0,.043,0,.52,.034,.91);
  lump(p,linen,0,.055,.03,.258,.03,.40);
  for(const x of [-.272,.272])for(let z=-.42;z<=.43;z+=.075)box(p,thread,x,.071,z,.022,.008,.035,0,0,.05);
  for(const z of [-.43,.43])for(let x=-.22;x<=.23;x+=.074)box(p,thread,x,.073,z,.037,.008,.018);
  mesh(p,cylGeo,cloth,0,.085,.365,.13,.49,.13,0,0,Math.PI/2);
  for(const x of [-.19,.19])box(p,trim,x,.113,.365,.034,.019,.19);
  return p;
 }
 const reed=mat(0x59633b),reedTip=mat(0x90754b),dryReed=mat(0x786044),amber=mat(0xb4863e),copper=mat(0x819b73),rust=mat(0x88604c),oreDark=mat(0x494e49);
 function materialNode(type){
  const p=new T.Group();
  if(type==='fiber'){for(let i=0;i<9;i++){const x=Math.sin(i*2.4)*.18,z=Math.cos(i*2.4)*.17,h=.32+(i%4)*.09;limb(p,i%3===0?dryReed:reed,[x,0,z],[x*1.4,h,z*1.4],.012,.005);limb(p,reedTip,[x*1.4,h-.05,z*1.4],[x*1.4,h+.055,z*1.4],.022,.009);limb(p,i%3===0?dryReed:reed,[x,h*.35,z],[x+.15,h*.65,z-.08],.018,.003);}}
  else if(type==='resin'){lump(p,darkWood,0,.075,0,.27,.09,.17,0,.4);for(let i=0;i<5;i++){box(p,bark,-.17+i*.08,.11,.02,.035,.025,.22,0,.4);lump(p,amber,-.16+i*.08,.14,Math.sin(i*2)*.08,.045,.035,.047);}}
  else{const tint=type==='copper_ore'?copper:rust;lump(p,oreDark,0,.17,0,.31,.21,.27,0,.4,.1);lump(p,rock,-.16,.09,.10,.15,.12,.16,0,.5);for(let i=0;i<6;i++){const angle=i*1.9;box(p,tint,Math.cos(angle)*.19,.17+(i%3)*.045,Math.sin(angle)*.16,.12,.05,.09,.35,angle,.4);}}
  return p;
 }
 function smelter(){
  const p=new T.Group(),soot=mat(0x3d4039),brick=mat(0x706958),rim=mat(0x96917e);
  box(p,soot,0,.055,0,.78,.11,.73);
  for(let r=0;r<4;r++)for(let i=0;i<9;i++){const ang=(i+.5*(r%2))*Math.PI*2/9;if(r<2&&Math.cos(ang)>.65)continue;const rad=.29-r*.024;box(p,(i+r)%3?brick:rock,Math.sin(ang)*rad,.13+r*.12,Math.cos(ang)*rad,.23,.115,.18,0,ang,.025*Math.sin(i));}
  box(p,soot,0,.19,.13,.32,.24,.25);lump(p,ember,0,.13,.245,.105,.04,.075);box(p,rim,0,.36,.285,.34,.07,.14);
  mesh(p,cylGeo,soot,0,.62,-.035,.16,.24,.16);mesh(p,cylGeo,rim,0,.74,-.035,.19,.055,.19);return p;
 }
 return {pump,cart,bundle,deer,crow,hearth,tanning,masonry,bedroll,materialNode,smelter};
}
