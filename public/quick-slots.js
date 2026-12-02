// Quick pockets reference backpack entries. The active entry is excluded from the pocket row.
export function createQuickSlots(count=3){
 const refs=Array(count).fill(null);
 return {
  assign(n,index,slots){if(!Number.isInteger(n)||n<0||n>=refs.length||!Number.isInteger(index)||!slots[index])return false;
   if(refs[n]?.index===index&&refs[n]?.id===slots[index].id){refs[n]=null;return true;}
   for(let k=0;k<refs.length;k++)if(refs[k]?.index===index)refs[k]=null;
   refs[n]={index,id:slots[index].id};return true;
  },
  clear(n){if(Number.isInteger(n)&&n>=0&&n<refs.length)refs[n]=null;},
  locate(index,slots){return refs.findIndex(ref=>ref&&ref.index===index&&slots[index]?.id===ref.id);},
  vacant(){return refs.findIndex(ref=>!ref);},
  exchange(n,heldIndex,slots){
   if(!Number.isInteger(n)||n<0||n>=refs.length)return heldIndex;
   const ref=refs[n],incoming=ref&&slots[ref.index]?.id===ref.id?ref.index:-1;
   refs[n]=null;
   if(slots[heldIndex]&&heldIndex!==incoming){for(let k=0;k<refs.length;k++)if(refs[k]?.index===heldIndex)refs[k]=null;refs[n]={index:heldIndex,id:slots[heldIndex].id};}
   return incoming;
  },
  remap(map,slots,held=-1){const seen=new Set(held>=0?[held]:[]);for(let k=0;k<refs.length;k++){const r=refs[k],i=r?map[r.index]:-1;if(!r||!Number.isInteger(i)||i<0||slots[i]?.id!==r.id||seen.has(i)){refs[k]=null;continue;}refs[k]={index:i,id:r.id};seen.add(i);}},
  reconcile(slots){for(let k=0;k<refs.length;k++){const ref=refs[k];if(ref&&slots[ref.index]?.id!==ref.id)refs[k]=null;}},
  get(n,slots){const ref=refs[n];return ref&&slots[ref.index]?.id===ref.id?{index:ref.index,item:slots[ref.index]}:null;},
  restore(saved,slots,held=-1){const seen=new Set([held]);for(let i=0;i<refs.length;i++){const r=Array.isArray(saved)?saved[i]:null;refs[i]=null;if(r&&Number.isInteger(r.index)&&slots[r.index]?.id===r.id&&!seen.has(r.index)){refs[i]={index:r.index,id:r.id};seen.add(r.index);}}},
  snapshot(){return refs.map(r=>r?{...r}:null);}
 };
}
