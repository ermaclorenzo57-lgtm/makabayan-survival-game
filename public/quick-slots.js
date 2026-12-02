// References to backpack slots, not extra storage.
export function createQuickSlots(count=3){
 const refs=Array(count).fill(null);
 return {
  assign(n,index,slots){if(!Number.isInteger(n)||n<0||n>=refs.length||!Number.isInteger(index)||!slots[index])return false;
   if(refs[n]?.index===index&&refs[n]?.id===slots[index].id){refs[n]=null;return true;}
   for(let k=0;k<refs.length;k++)if(refs[k]?.index===index)refs[k]=null;
   refs[n]={index,id:slots[index].id};return true;
  },
  reconcile(slots){for(let k=0;k<refs.length;k++){const ref=refs[k];if(ref&&slots[ref.index]?.id!==ref.id)refs[k]=null;}},
  get(n,slots){const ref=refs[n];return ref&&slots[ref.index]?.id===ref.id?{index:ref.index,item:slots[ref.index]}:null;},
  snapshot(){return refs.map(r=>r?{...r}:null);}
 };
}
