// Original stylized game assets, not real-world construction instructions.
import * as T from 'three';
import {makeRockGeometry,createStoneMaterial} from './resource-art.js';
export function createWoodlandArt(){
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.96,flatShading:true});
 const bark=mat(0x735437),darkWood=mat(0x47372b),iron=mat(0x525b55),rock=mat(0x77786a),cloth=mat(0xa69b7a),hide=mat(0x87603e),dark=mat(0x22282c),wing=mat(0x394145),white=mat(0xd8d9ce),pale=mat(0xaab1b0),beak=mat(0x45423a),coal=mat(0x252522),ember=new T.MeshStandardMaterial({color:0xb45a2e,emissive:0x87320d,emissiveIntensity:.65,roughness:1});
 const boxGeo=new T.BoxGeometry(1,1,1),sphereGeo=new T.IcosahedronGeometry(1,1),cylGeo=new T.CylinderGeometry(1,1,1,7),coneGeo=new T.ConeGeometry(1,1,5);
 function mesh(parent,geo,m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
 const box=(p,m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>mesh(p,boxGeo,m,x,y,z,sx,sy,sz,rx,ry,rz);
 const lump=(p,m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>mesh(p,sphereGeo,m,x,y,z,sx,sy,sz,rx,ry,rz);
 function limb(p,m,a,b,r1,r2=r1){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),o=mesh(p,new T.CylinderGeometry(r2,r1,v.length(),6),m,0,0,0,1,1,1);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;}
 function pump(){const p=new T.Group();for(let i=0;i<8;i++){const a=i*Math.PI/4;lump(p,rock,Math.cos(a)*.36,.11,Math.sin(a)*.36,.19,.16,.18,0,a);}box(p,darkWood,0,.18,0,.64,.13,.57);mesh(p,cylGeo,iron,0,.56,0,.11,.72,.11);mesh(p,cylGeo,iron,0,.9,0,.16,.12,.16);limb(p,iron,[0,.67,0],[0,.67,.35],.065);limb(p,iron,[0,.67,.35],[0,.52,.39],.065);limb(p,darkWood,[0,.85,0],[.35,.57,-.04],.048);box(p,bark,.33,.12,-.36,.48,.09,.10,0,.3,.12);return p;}
 function cart(repaired=false){const p=new T.Group();if(repaired){p.rotation.y=.18;for(let j=0;j<6;j++)box(p,j%2?bark:darkWood,0,.34,-.5+j*.20,1.06,.11,.195);for(const x of [-.49,.49]){for(let j=0;j<5;j++)box(p,j%2?bark:darkWood,x,.48+j*.10,0,.08,.095,1.20);for(const z of [-.56,.56])box(p,darkWood,x,.66,z,.13,.65,.13);box(p,iron,x,.91,0,.12,.08,1.25);const wheel=new T.Group();wheel.position.set(x*1.32,.38,0);wheel.rotation.y=Math.PI/2;p.add(wheel);mesh(wheel,new T.TorusGeometry(.34,.045,8,18),iron,0,0,0,1,1,1);mesh(wheel,new T.TorusGeometry(.29,.045,8,18),bark,0,0,0,1,1,1);for(let j=0;j<8;j++){const a=j*Math.PI/4;limb(wheel,bark,[0,0,0],[Math.cos(a)*.30,Math.sin(a)*.30,0],.025);}mesh(wheel,cylGeo,iron,0,0,0,.075,.12,.075,Math.PI/2);}for(const z of [-.59,.59])for(let i=0;i<4;i++)box(p,bark,0,.48+i*.10,z,1,.095,.08);for(const x of [-.31,.31])box(p,darkWood,x,.31,.88,.11,.12,.90);box(p,iron,0,.38,0,1.40,.09,.09);return p;}p.rotation.y=.18;for(let i=0;i<4;i++)box(p,i%2?bark:darkWood,0,.26,-.33+i*.18,.78,.09,.17,0,0,.09);for(let i=0;i<4;i++){box(p,bark,-.36,.39+i*.065,-.04,.075,.06,.72,0,0,.09);box(p,darkWood,.36,.39+i*.065,-.04,.075,.06,.72,0,0,-.15);}for(const x of [-.43,.43]){const wheel=new T.Group();p.add(wheel);wheel.position.set(x,x<0?.29:.19,0);wheel.rotation.y=Math.PI/2;wheel.rotation.x=x<0?0:.35;mesh(wheel,new T.TorusGeometry(.27,.035,5,10),darkWood,0,0,0,1,1,1);for(let j=0;j<6;j++){const a=j*Math.PI/3;limb(wheel,bark,[0,0,0],[Math.cos(a)*.26,Math.sin(a)*.26,0],.021);}mesh(wheel,cylGeo,iron,0,0,0,.055,.08,.055,Math.PI/2);}box(p,bark,-.23,.19,.65,.08,.08,.9,0,.16,.09);box(p,darkWood,.25,.12,.56,.08,.07,.65,0,-.3,-.2);lump(p,cloth,.05,.39,-.1,.28,.10,.24);return p;}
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
 // Resource silhouettes are authored independently, not recolored copies.
 const reed=mat(0x75894c),reedTip=mat(0xd7ba7b),dryReed=mat(0xa17b4e),reedShade=mat(0x51613a),amber=new T.MeshStandardMaterial({color:0xd39a41,roughness:.33,metalness:0});
 const oreDark=mat(0x343b3c),oreSlate=mat(0x515b5b),rust=mat(0xb16a40),rustLight=mat(0xd09665),ironFace=mat(0x71504a);
 const copperHost=mat(0x4d5149),copper=mat(0x458b78),copperLight=mat(0x8ac5a3),copperOchre=mat(0x9e6b46);
 const shardGeo=makeRockGeometry(T,{n:7,wide:.92,top:.64,lean:.11,palette:[0xffffff,0xffffff,0xffffff]},6172);
 // Center the new natural angular stone within the original shard volume.
 shardGeo.translate(0,-.38,0);shardGeo.scale(1.08,2.02,1.08);
 const mineralSurface=createStoneMaterial(T);
 for(const m of [oreDark,oreSlate,rust,rustLight,ironFace,copperHost,copper,copperLight,copperOchre]){m.map=mineralSurface.map;m.bumpMap=mineralSurface.bumpMap;m.bumpScale=.018;}
 rust.color.setHex(0xbb7547);rustLight.color.setHex(0xe0ac77);copper.color.setHex(0x4e9b83);copperLight.color.setHex(0x9ed9b5);
 rust.roughness=.79;copper.roughness=.74;
 function shard(p,m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){return mesh(p,shardGeo,m,x,y,z,sx,sy,sz,rx,ry,rz);}
 // Folded ribbon leaves with a raised central crease; no billboard dependence.
 function blade(p,m,x,y,z,angle,length,width,rise){
  const dx=Math.cos(angle),dz=Math.sin(angle),nx=-dz,nz=dx;
  const vertices=[x,y,z,x+dx*length*.38+nx*width,y+rise*.68,z+dz*length*.38+nz*width,x+dx*length*.44,y+rise*.80+.025,z+dz*length*.44,x+dx*length*.38-nx*width,y+rise*.68,z+dz*length*.38-nz*width,x+dx*length,y+rise,z+dz*length];
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex([0,1,2,0,2,3,1,4,2,2,4,3]);geo.computeVertexNormals();
  const leaf=mesh(p,geo,m,0,0,0,1,1,1);return leaf;
 }
 const leaves=[reed,reedShade,dryReed].map(m=>{const copy=m.clone();copy.side=T.DoubleSide;return copy;});
 function materialNode(type,variant=0){
  const p=new T.Group(),v=((variant%3)+3)%3;
  if(type==='fiber'){
   for(let i=0;i<11;i++){
    const a=i*2.39996+v*.42,r=.07+(i%4)*.042,x=Math.cos(a)*r,z=Math.sin(a)*r;
    const height=.69+(i%5)*.088+v*.025,tx=x+Math.cos(a)*.10,tz=z+Math.sin(a)*.10;
    const stalk=i%3===0?dryReed:reed;
    limb(p,stalk,[x,0,z],[tx,height,tz],.018,.008);
    lump(p,reedTip,tx,height+.045,tz,.035,.095,.035,0,a,.10);
    blade(p,leaves[i%3],x,height*.24,z,a+.45,.27,.039,.24);
    blade(p,leaves[(i+1)%3],x,height*.48,z,a-1.05,.24,.032,.22);
   }
  }else if(type==='resin'){
   shard(p,darkWood,0,.095,0,.28,.10,.19,0,.4);for(let i=0;i<5;i++){box(p,bark,-.17+i*.08,.115,.02,.035,.025,.22,0,.4);lump(p,amber,-.16+i*.08,.15,Math.sin(i*2)*.08,.061,.047,.056);lump(p,amber,-.17+i*.08,.19,Math.sin(i*2)*.08,.031,.025,.032);}
  }else if(type==='iron_ore'){
   // Upright angular dark ridge, with broad rusty orange seams and exposed nodules.
   shard(p,oreDark,-.10,.30,0,.37,.40,.31,.12,.35,-.17);
   shard(p,oreSlate,.19,.19,-.09,.26,.26,.28,.12,1.3,.28);
   shard(p,oreDark,-.23,.12,.17,.19,.19,.23,.3,.7,.12);
   shard(p,ironFace,.02,.38,.10,.23,.24,.18,.18,.4,-.3);
   for(const [x,y,z,sx,sy,sz,rot] of [[-.20,.46,.15,.19,.15,.12,.4],[.03,.56,.03,.13,.14,.12,-.3],[.24,.31,.13,.17,.12,.12,.7],[-.30,.27,-.08,.14,.18,.13,1.2],[.06,.32,-.25,.17,.13,.11,-.4],[.02,.19,.27,.16,.10,.09,.3]]){
    shard(p,rust,x,y,z,sx,sy,sz,.22,rot,.24);
    shard(p,rustLight,x+.025,y+.04,z+.025,sx*.48,sy*.52,sz*.52,.22,rot,.24);
   }
  }else if(type==='copper_ore'){
   // Broad split outcrop with green patina, ochre substrate and a distinct lower silhouette.
   shard(p,copperHost,-.19,.20,-.08,.36,.26,.29,.18,.55,.18);
   shard(p,copperHost,.19,.23,.04,.34,.30,.30,.07,1.1,-.18);
   shard(p,oreSlate,0,.12,.22,.29,.16,.18,.24,.5,.1);
   shard(p,copperOchre,-.06,.30,-.03,.30,.15,.25,.2,1.2,.18);
   for(const [x,y,z,sx,sy,sz,rot] of [[-.29,.34,.08,.18,.12,.15,.1],[-.12,.39,-.15,.17,.13,.15,.7],[.12,.43,.04,.18,.12,.17,1.2],[.33,.28,.11,.15,.16,.12,-.6],[.07,.26,.29,.22,.09,.10,.4],[-.34,.20,-.18,.12,.12,.14,1.4],[.22,.32,-.22,.14,.11,.13,.5]]){
    shard(p,copper,x,y,z,sx,sy,sz,.15,rot,-.15);
    shard(p,copperLight,x-.018,y+.045,z+.018,sx*.55,sy*.56,sz*.60,.15,rot,-.15);
   }
  }
  if(type==='iron_ore'||type==='copper_ore')p.rotation.y=v*2.094;
  return p;
 }
 function smelter(){
  const p=new T.Group(),soot=mat(0x3d4039),brick=mat(0x706958),rim=mat(0x96917e);
  box(p,soot,0,.055,0,.78,.11,.73);
  for(let r=0;r<4;r++)for(let i=0;i<9;i++){const ang=(i+.5*(r%2))*Math.PI*2/9;if(r<2&&Math.cos(ang)>.65)continue;const rad=.29-r*.024;box(p,(i+r)%3?brick:rock,Math.sin(ang)*rad,.13+r*.12,Math.cos(ang)*rad,.23,.115,.18,0,ang,.025*Math.sin(i));}
  box(p,soot,0,.19,.13,.32,.24,.25);lump(p,ember,0,.13,.245,.105,.04,.075);box(p,rim,0,.36,.285,.34,.07,.14);
  mesh(p,cylGeo,soot,0,.62,-.035,.16,.24,.16);mesh(p,cylGeo,rim,0,.74,-.035,.19,.055,.19);return p;
 }
 // Three roots per plot are rendered in three instanced batches with shared geometry.
 const cropLeaf=mat(0x6c8647),cropLeafLight=mat(0x9aa35b),cropRoot=mat(0xc08242),cropStem=mat(0x617342);
 const cropLeafGeo=new T.BufferGeometry();
 cropLeafGeo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.35,.42,0,0,.55,.11,.35,.42,0,0,1,0],3));
 cropLeafGeo.setIndex([0,1,2,0,2,3,1,4,2,2,4,3]);cropLeafGeo.computeVertexNormals();cropLeaf.side=T.DoubleSide;cropLeafLight.side=T.DoubleSide;
 function cropPlant(stage,ground){
  const root=new T.Group(),pose=new T.Object3D(),stems=[],leafA=[],leafB=[],roots=[];
  const size=[0,.26,.50,.78,1][stage],positions=[[-.22,-.19],[.22,-.17],[.04,.23]];
  for(const [i,[x,z]] of positions.entries()){
   const y=ground(x,z);
   stems.push([x,y+.055*size,z,.018,.11*size,.018,0,0,0]);
   if(stage===4)roots.push([x,y+.022,z,.08,.047,.075,0,i*.8,0]);
   for(let j=0;j<5;j++){const angle=j*Math.PI*2/5+i*.72,tilt=.68+(j%2)*.22;const leaf=[x,y+.052*size,z,.15*size,.29*size,.15*size,tilt,angle,0];(j%2?leafA:leafB).push(leaf);}
  }
  for(const [geometry,material,parts] of [[cylGeo,cropStem,stems],[cropLeafGeo,cropLeaf,leafA],[cropLeafGeo,cropLeafLight,leafB],[sphereGeo,cropRoot,roots]]){if(!parts.length)continue;const batch=new T.InstancedMesh(geometry,material,parts.length);parts.forEach(([x,y,z,sx,sy,sz,rx,ry,rz],i)=>{pose.position.set(x,y,z);pose.scale.set(sx,sy,sz);pose.rotation.set(rx,ry,rz,'YXZ');pose.updateMatrix();batch.setMatrixAt(i,pose.matrix);});batch.instanceMatrix.needsUpdate=true;batch.castShadow=true;batch.receiveShadow=true;root.add(batch);}
  return root;
 }
 return {pump,cart,bundle,deer,crow,hearth,tanning,masonry,bedroll,materialNode,smelter,cropPlant};
}
