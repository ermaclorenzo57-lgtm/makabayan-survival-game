// Fictional, session-only arcade encounter. Uses the existing world and movement HUD.
export const DUEL_MAX=Object.freeze({player:100,boss:120});
export const COURT=Object.freeze({minX:-5,maxX:5,minZ:-13.3,maxZ:5});
const MARKERS=Object.freeze([[0,-8],[-3,-5],[0,-2],[3,-5],[0,-8]].map(Object.freeze));
export function inCourt(p){return p.x>=COURT.minX&&p.x<=COURT.maxX&&p.z>=COURT.minZ&&p.z<=COURT.maxZ;}
export function createDuel(){
 let phase='closed',player=100,boss=120,clock=0,marker=0,feedback='',pulse=0;
 return {
  start(){phase='intro';player=100;boss=120;clock=0;marker=0;pulse=0;feedback='';},
  begin(){if(phase!=='intro')return false;phase='battle';return true;},
  attack(play,near){if(phase!=='battle'||!play())return false;if(!near){feedback='Your animation played outside the duel zone.';return true;}boss=Math.max(0,boss-24);feedback='Varkhen’s duel meter falls.';if(!boss){phase='victory';feedback='Varkhen yields. Challenge complete.';}return true;},
  tick(dt,p,npc){if(phase!=='battle'||!Number.isFinite(dt)||dt<=0)return null;
   if(!inCourt(p)){phase='withdrawn';feedback='You left the practice court.';return {type:'end'};}
   dt=Math.min(dt,.1);
   if(pulse>0){pulse=Math.max(0,pulse-dt);return {type:'idle'};}
   clock+=dt;
   if(clock>=3.6){clock=0;pulse=1.4;if(Math.hypot(p.x-npc.x,p.z-npc.z)<=2.5){player=Math.max(0,player-15);feedback='The magical pulse reduced your duel meter.';}else feedback='The magical pulse faded.';if(!player){phase='defeat';feedback='The challenge ends. You may try again.';}return {type:'pulse'};}
   let target=MARKERS[marker];if(Math.hypot(target[0]-npc.x,target[1]-npc.z)<.12){marker=(marker+1)%MARKERS.length;target=MARKERS[marker];}
   return {type:'move',x:target[0],z:target[1],run:marker%2===1};},
  close(){phase='closed';clock=0;pulse=0;},
  snapshot(){return {phase,player,boss,feedback};}
 };
}
export function mountDuel(doc,{onOpen,onClose,onBoss,onMove,onIdle,onPlayer,canPlayer,positions,paused,onEnd,onBegin}){
 const panel=doc.getElementById('varkhen-trial'),state=createDuel(),text=id=>doc.getElementById('trial-'+id);
 let rendered='';
 function render(){const s=state.snapshot(),intro=s.phase==='intro',active=s.phase==='battle',done=['victory','defeat','withdrawn'].includes(s.phase);
  const key=JSON.stringify(s);if(key!==rendered){rendered=key;
   text('title').textContent=intro?'Challenge the Dark Knight':s.phase==='victory'?'Victory':s.phase==='defeat'?'Trial ended':s.phase==='withdrawn'?'Duel withdrawn':'Varkhen — Tutorial Duel';
   text('line').textContent=intro?'Varkhen: Let us test your resolve. Your belongings are safe.':s.phase==='victory'?'Varkhen: Well done, wanderer.':s.phase==='defeat'?'Varkhen: Every challenge is a lesson.':s.phase==='withdrawn'?'Return to Varkhen to try again.':'Move normally in the courtyard. Use the regular Attack button or K.';
   text('player').value=s.player;text('boss').value=s.boss;text('player-value').textContent=s.player+' / 100';text('boss-value').textContent=s.boss+' / 120';
   text('meters').hidden=intro;text('feedback').textContent=s.feedback;text('begin').hidden=!intro;text('leave').textContent=done?'Return to courtyard':'Leave duel';
   panel.dataset.phase=s.phase;}
 }
 let ended=false;
 function endIfNeeded(){if(!ended&&['victory','defeat','withdrawn'].includes(state.snapshot().phase)){ended=true;onEnd();}}
 function close(){if(panel.hidden)return;state.close();panel.hidden=true;rendered='';onClose();}
 text('begin').addEventListener('click',()=>{if(state.begin()){onBegin();render();text('begin').blur();}});
 text('leave').addEventListener('click',close);
 return {get open(){return !panel.hidden;},get active(){return state.snapshot().phase==='battle';},close,
  openTrial(){if(!panel.hidden)return false;state.start();ended=false;panel.hidden=false;rendered='';onOpen();render();return true;},
  attack(){if(paused()||!canPlayer()||state.snapshot().phase!=='battle')return false;const {player,npc}=positions();const accepted=state.attack(onPlayer,Math.hypot(player.x-npc.x,player.z-npc.z)<=2.3);endIfNeeded();render();return accepted;},
  update(dt){if(panel.hidden||paused()||state.snapshot().phase!=='battle')return;const {player,npc}=positions(),event=state.tick(dt,player,npc);if(event?.type==='move')onMove(event,dt);else if(event?.type==='pulse')onBoss();else if(event?.type==='idle')onIdle();endIfNeeded();render();}
 };
}
