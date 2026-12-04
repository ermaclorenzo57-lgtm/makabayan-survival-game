// Cosmetic game meshes only. Local origin at the existing avatar Grip_R socket.
// These props are not inventory items and have no gameplay collision.
export const SWORD_PREVIEWS=Object.freeze({
 rusty_sword:{label:'Rusty sword',edge:0x8a6650,face:0x685348,trim:0x62513e,wrap:0x48342d,accent:0xc08754,profile:0},
 iron_sword:{label:'Iron sword',edge:0xb7bfc0,face:0x777f84,trim:0x555b60,wrap:0x514032,accent:0x8c9699,profile:1},
 knight_sword:{label:'Knight sword',edge:0xe0d9c2,face:0xa4b2bc,trim:0xb79b5e,wrap:0x702f39,accent:0xf0d193,profile:2},
 dark_knight_sword:{label:'Dark knight sword',edge:0x737d86,face:0x313b43,trim:0x41464f,wrap:0x342b32,accent:0xa25c61,profile:3},
 training_sword:{label:'Wooden training sword',edge:0xb69463,face:0x85623c,trim:0x61472e,wrap:0x73503a,accent:0xd1ad78,profile:4}
});
export const isSwordPreviewClip=name=>typeof name==='string'&&name.startsWith('varkhen_');
export function previewSwordId(value){return Object.hasOwn(SWORD_PREVIEWS,value)?value:'rusty_sword';}
export function createSwordPreviewProps(T){
 const out={};
 for(const [id,p] of Object.entries(SWORD_PREVIEWS)){
  const group=new T.Group();group.name=id;
  const material=(color,roughness=.8,metalness=.1)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const wood=p.profile===4,metal=wood?0:.45;
  const face=material(p.face,.83,metal),edge=material(p.edge,.6,metal),trim=material(p.trim,.65,metal),wrap=material(p.wrap,1,0),accent=material(p.accent,.85,metal*.4);
  const mesh=(g,m,x=0,y=0,z=0)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);a.castShadow=true;group.add(a);return a;};
  // Distinct illustrated silhouettes, exaggerated for isometric readability.
  const width=[.069,.064,.076,.1,.077][p.profile],length=[.72,.79,.85,.9,.68][p.profile];
  const shape=new T.Shape();shape.moveTo(-width,.15);shape.lineTo(width,.15);
  if(p.profile===3){shape.lineTo(width*1.2,.38);shape.lineTo(width*.82,length-.15);shape.lineTo(0,length);}
  else if(wood){shape.lineTo(width*.85,length-.065);shape.quadraticCurveTo(width*.8,length,0,length);shape.quadraticCurveTo(-width*.8,length,-width*.85,length-.065);}
  else {shape.lineTo(width*.72,length-.12);shape.lineTo(0,length);}
  if(!wood){shape.lineTo(-width*.72,length-.12);if(p.profile===3)shape.lineTo(-width*1.2,.38);}
  shape.lineTo(-width,.15);shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{depth:.025,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.008,bevelThickness:.008,curveSegments:5});geo.translate(0,0,-.0125);mesh(geo,[face,edge]);
  for(const z of [-.028,.028]){const stripe=mesh(new T.BoxGeometry(width*.18,length*.64,.008),edge,0,.15+length*.35,z);stripe.castShadow=false;}
  mesh(new T.BoxGeometry(.23,.065,.08),trim,0,.12,0);
  if(p.profile===2||p.profile===3)for(const side of [-1,1]){const jewel=mesh(new T.OctahedronGeometry(.051),accent,side*.118,.12,0);jewel.scale.set(1,.7,.8);}
  mesh(new T.CylinderGeometry(.038,.038,.21,8),wrap,0,-.014,0);
  for(let i=0;i<5;i++)mesh(new T.TorusGeometry(.039,.005,4,10),trim,0,-.105+i*.045,0).rotation.x=Math.PI/2;
  mesh(new T.OctahedronGeometry(.057),trim,0,-.145,0);
  // Cosmetic patina marks only, deterministic across clients.
  if(p.profile===0||wood)for(let i=0;i<9;i++){const x=((i*7%11)/10-.5)*width,y=.22+(i*13%19)/19*(length-.28);for(const z of [-.029,.029]){const spot=mesh(new T.CircleGeometry(.009+(i%3)*.006,5),accent,x,y,z);if(z<0)spot.rotation.y=Math.PI;spot.scale.y=.48;spot.castShadow=false;}}
  out[id]=group;
 }
 return out;
}
