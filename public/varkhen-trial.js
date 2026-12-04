// Repeatable fantasy ward tutorial. Session-only, no inventory or health effects.
export const RUNES=Object.freeze([
 Object.freeze({id:'sun',label:'Sun',symbol:'☀',color:0xe6bd73}),
 Object.freeze({id:'moon',label:'Moon',symbol:'☾',color:0x96bde8}),
 Object.freeze({id:'star',label:'Star',symbol:'✦',color:0xc8a1e8})
]);
const rounds=Object.freeze(['sun','moon','star']);
export function createWardTrial(){
 let phase='closed',round=0,feedback='';
 return {
  start(){phase='intro';round=0;feedback='';},
  begin(){if(phase!=='intro')return false;phase='trial';return true;},
  choose(id){if(phase!=='trial'||!RUNES.some(r=>r.id===id))return false;
   if(id!==rounds[round]){feedback='The ward is unchanged. Match its illuminated sigil.';return false;}
   round++;feedback=round===rounds.length?'The three wards resonate in harmony.':'Ward restored. A new sigil appears.';
   if(round===rounds.length)phase='complete';return true;},
  close(){phase='closed';round=0;feedback='';},
  snapshot(){return {phase,round,total:rounds.length,rune:phase==='trial'?RUNES.find(r=>r.id===rounds[round]):null,feedback};}
 };
}
export function mountWardTrial(doc,{onOpen,onClose,onRune}){
 const dialog=doc.getElementById('varkhen-trial'),state=createWardTrial();
 const text=id=>doc.getElementById('trial-'+id);
 const buttons=RUNES.map(r=>{const b=doc.createElement('button');b.type='button';b.dataset.rune=r.id;b.textContent=r.symbol+' '+r.label;b.addEventListener('click',()=>{if(!dialog.open)return;const ok=state.choose(r.id);render();if(ok)onRune(state.snapshot().rune);});text('choices').append(b);return b;});
 function render(){const s=state.snapshot(),intro=s.phase==='intro',done=s.phase==='complete';text('title').textContent=done?'Trial complete':intro?'The Oathkeeper’s Trial':'Ward challenge';text('line').textContent=done?'Varkhen: You have answered the call of the order. Return whenever you wish.':intro?'Varkhen: The order guards three ancient wards. Match their sigils, wanderer, and prove your resolve.':'Varkhen: The next ward awaits. Match its illuminated symbol.';text('progress').textContent=s.round+' / '+s.total+' wards restored';text('rune').textContent=s.rune?s.rune.symbol+' '+s.rune.label:'';text('rune').hidden=!s.rune;text('feedback').textContent=s.feedback;text('choices').hidden=s.phase!=='trial';buttons.forEach(b=>b.disabled=s.phase!=='trial');text('begin').hidden=!intro;text('leave').textContent=done?'Return to courtyard':'Leave trial';}
 text('begin').addEventListener('click',()=>{if(!dialog.open||!state.begin())return;render();onRune(state.snapshot().rune);buttons[0].focus();});
 text('leave').addEventListener('click',()=>dialog.close());dialog.addEventListener('cancel',e=>{e.preventDefault();dialog.close();});
 dialog.addEventListener('close',()=>{state.close();onClose();});
 return {get open(){return dialog.open;},openTrial(){if(dialog.open)return false;state.start();render();dialog.showModal();onOpen();text('begin').focus();return true;}};
}
