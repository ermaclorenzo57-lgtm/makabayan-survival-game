// Original synthesized game audio. No downloaded samples, music, or gameplay state.
export function createGameAudio(env=globalThis){
 let ctx=null,master=null,noise=null,ambience=null,enabled=true,stepDistance=0,hidden=false,unlocked=false;
 const key='makabayan-survival:audio-enabled';
 try{enabled=env.localStorage?.getItem(key)!=='0';}catch{}
 function init(){
  if(!unlocked||!enabled||hidden)return false;
  try{if(!ctx){const Audio=env.AudioContext||env.webkitAudioContext;if(!Audio)return false;ctx=new Audio();master=ctx.createGain();master.gain.value=.28;master.connect(ctx.destination);
    noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*2),ctx.sampleRate);const data=noise.getChannelData(0);let state=7631;for(let i=0;i<data.length;i++){state=(Math.imul(state,1664525)+1013904223)>>>0;data[i]=state/2147483648-1;}
   }if(ctx.state==='suspended')ctx.resume().catch(()=>{});return ctx.state==='running';}catch{return false;}
 }
 function wind(){
  if(!ctx||ambience||!enabled||hidden||ctx.state!=='running')return;
  try{const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();src.buffer=noise;src.loop=true;filter.type='lowpass';filter.frequency.value=300;gain.gain.value=.065;src.connect(filter);filter.connect(gain);gain.connect(master);src.start();ambience={src,filter,gain};}catch{}
 }
 function stopWind(){if(ambience){try{ambience.src.stop();ambience.src.disconnect();ambience.filter.disconnect();ambience.gain.disconnect();}catch{}ambience=null;}}
 function burst(t,d,frequency,level,type='bandpass'){
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();src.buffer=noise;filter.type=type;filter.frequency.value=frequency;filter.Q.value=.7;gain.gain.setValueAtTime(Math.max(.001,level),t);gain.gain.exponentialRampToValueAtTime(.001,t+d);src.connect(filter);filter.connect(gain);gain.connect(master);src.onended=()=>{src.disconnect();filter.disconnect();gain.disconnect();};src.start(t,Math.random()*.8,d);
 }
 function tone(t,d,f,end,volume,type='sine'){const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type=type;osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(end,t+d);gain.gain.setValueAtTime(volume,t);gain.gain.exponentialRampToValueAtTime(.001,t+d);osc.connect(gain);gain.connect(master);osc.onended=()=>{osc.disconnect();gain.disconnect();};osc.start(t);osc.stop(t+d);}
 function play(id){if(!enabled||hidden||!ctx||ctx.state!=='running')return false;const t=ctx.currentTime;try{
  switch(id){
   case 'step':burst(t,.11,220+Math.random()*100,.13);burst(t,.065,1600,.035);break;
   case 'chop':burst(t,.17,580,.23);tone(t,.10,145,58,.13,'triangle');break;
   case 'mine':burst(t,.15,1800,.20);tone(t,.15,960,580,.05,'triangle');break;
   case 'gather':burst(t,.20,1250,.13);burst(t+.055,.15,780,.07);break;
   case 'pickup':burst(t,.13,780,.10);break;
   case 'water':burst(t,.27,2100,.095);burst(t+.10,.20,900,.08);break;
   case 'till':burst(t,.23,410,.16);break;
   case 'door':burst(t,.24,420,.13);tone(t,.13,92,65,.07,'triangle');break;
   case 'chest':burst(t,.18,680,.10);tone(t,.10,200,105,.065,'triangle');break;
   case 'craft':tone(t,.19,392,390,.07,'triangle');tone(t+.10,.24,523,521,.06,'triangle');break;
   case 'build':burst(t,.17,620,.16);tone(t,.09,120,65,.08,'triangle');break;
   case 'eat':burst(t,.15,1300,.07);break;
   default:return false;
  }return true;
 }catch{return false;}}
 return {get enabled(){return enabled;},unlock(){unlocked=true;if(init())wind();},setEnabled(v){enabled=Boolean(v);stepDistance=0;try{env.localStorage?.setItem(key,enabled?'1':'0');}catch{}if(!enabled){stopWind();if(ctx)ctx.suspend().catch(()=>{});}else if(init())wind();},setHidden(v){hidden=Boolean(v);stepDistance=0;if(hidden){stopWind();if(ctx)ctx.suspend().catch(()=>{});}else if(init())wind();},
 update(distance,mode='run',active=true){if(!enabled||hidden||!ctx||ctx.state!=='running')return;wind();if(!active||!Number.isFinite(distance)||distance<=.001){stepDistance=0;return;}stepDistance+=Math.min(distance,.3);const stride=mode==='crouch'?.42:mode==='walk'?.55:.88;if(stepDistance>=stride){stepDistance%=stride;play('step');}},play};
}
