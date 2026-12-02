// Pure gathering logic shared by world interaction and tests.
export function nearestRipeBerry(nodes,position,radius=1.45){
  let nearest=null,best=radius*radius;
  for(const node of nodes){
    if(!node.ripe||node.quantity<1)continue;
    const d=(node.x-position.x)**2+(node.z-position.z)**2;
    if(d<=best){best=d;nearest=node;}
  }
  return nearest;
}

export function gatherBerry(nodes,position,inventory,radius=1.45){
  const node=nearestRipeBerry(nodes,position,radius);
  if(!node)return {status:'out_of_range'};
  const count=node.quantity;
  if(!inventory.addItem({id:'berries',name:'Berries',count},20))return {status:'full'};
  node.ripe=false;node.quantity=0;
  return {status:'picked',node,count};
}
