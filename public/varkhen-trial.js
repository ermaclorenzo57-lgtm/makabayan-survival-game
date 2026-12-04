// Fictional arcade boss encounter. Points are local to the encounter, not survival stats.
export const DUEL_MAX=Object.freeze({player:100,boss:120});
export function createDuel(){
 let phase='closed',player=100,boss=120,clock=0,feedback='';
 return {
  start(){phase='intro';player=100;boss=120;clock=0;feedback='';},
  begin(){if(phase!=='intro')return false;phase='battle';return true;},
  attack(play){if(phase!=='battle'||!play())return false;boss=Math.max(0,boss-24);feedback='Varkhen’s duel meter falls.';if(!boss){phase='victory';feedback='Varkhen yields. Challenge complete.';}return true;},
  tick(dt){if(phase!=='battle'||!Number.isFinite(dt)||dt<=0)return false;clock+=Math.min(dt,.1);if(clock<3.2)return false;clock-=3.2;player=Math.max(0,player-15);feedback='Varkhen’s arcane pulse reduces your duel meter.';if(!player){phase='defeat';feedback='The challenge ends. You may try again.';}return true;},
  close(){phase='closed';clock=0;},
  snapshot(){return {phase,player,boss,feedback};}
 };
}
export function mountDuel(doc,{onOpen,onClose,onBoss,onPlayer,canPlayer}){
 const dialog=doc.getElementById('varkhen-trial'),state=createDuel(),text=id=>doc.getElementById('trial-'+id);
 function render(){const s=state.snapshot(),intro=s.phase==='intro',active=s.phase==='battle',done=s.phase==='victory'||s.phase==='defeat';
  text('title').textContent=intro?'Challenge the Dark Knight':s.phase==='victory'?'Victory':s.phase==='defeat'?'Trial ended':'Varkhen — Tutorial Duel';
  text('line').textContent=intro?'Varkhen: Let us test your resolve. This is a duel of honor; your belongings are safe.':s.phase==='victory'?'Varkhen: Well done, wanderer. The order recognizes your resolve.':s.phase==='defeat'?'Varkhen: Every challenge is a lesson. You may return.':'Tutorial duel • Use Attack or K.';
  text('player').value=s.player;text('boss').value=s.boss;text('player-value').textContent=s.player+' / 100';text('boss-value').textContent=s.boss+' / 120';
  text('meters').hidden=intro;text('feedback').textContent=s.feedback;text('attack').hidden=!active;text('attack').disabled=!active||!canPlayer();text('begin').hidden=!intro;text('retry').hidden=!done;text('leave').textContent=done?'Return to courtyard':'Leave duel';
 }
 function attack(){if(!dialog.open||!canPlayer())return;state.attack(onPlayer);render();}
 text('attack').addEventListener('click',attack);dialog.addEventListener('keydown',e=>{if(!e.repeat&&e.key.toLowerCase()==='k'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();attack();}});
 text('begin').addEventListener('click',()=>{if(state.begin()){render();text('attack').focus();}});
 text('retry').addEventListener('click',()=>{onClose(false);state.start();state.begin();render();text('attack').focus();});
 text('leave').addEventListener('click',()=>dialog.close());dialog.addEventListener('cancel',e=>{e.preventDefault();dialog.close();});
 dialog.addEventListener('close',()=>{state.close();onClose(true);});
 return {get open(){return dialog.open;},openTrial(){if(dialog.open)return false;state.start();render();dialog.showModal();onOpen();text('begin').focus();return true;},update(dt){if(!dialog.open)return;if(state.tick(dt))onBoss();render();}};
}
