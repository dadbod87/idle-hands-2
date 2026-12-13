import {renderPondBell,type PondNote} from '../src/audio/pond-bells.ts';
import {drownedPath} from '../src/ui/drowned-path.ts';
import {emptyWickGarden,tendWick,type WickGarden} from '../src/game/wick-garden.ts';
import {TIDES} from '../src/game/drowned-path.ts';

const key='ih2:pond-preview:1';
const initial=():WickGarden=>({...emptyWickGarden(),memories:3,lantern:true,flowers:3});
let state=initial();
const host=document.querySelector<HTMLElement>('main')!;
const saved=document.querySelector<HTMLElement>('#saved')!;
const sound=document.querySelector<HTMLButtonElement>('#sound')!;
let audio:AudioContext|undefined;
function chime(kind:PondNote|'gather'){
 if(!audio||audio.state!=='running')return;
 if(kind!=='gather'){
  const samples=renderPondBell(kind,audio.sampleRate);
  const clip=audio.createBuffer(1,samples.length,audio.sampleRate);
  clip.copyToChannel(samples,0);
  const player=audio.createBufferSource();
  player.buffer=clip;player.connect(audio.destination);player.start();
  return;
 }
 const t=audio.currentTime;
 for(const [i,m] of [1,2.01,3.97].entries()){
  const tone=audio.createOscillator(),level=audio.createGain();
  tone.frequency.value=660*m;
  level.gain.setValueAtTime(.0001,t);
  level.gain.exponentialRampToValueAtTime(.08/(1+i),t+.008);
  level.gain.exponentialRampToValueAtTime(.0001,t+1.8);
  tone.connect(level).connect(audio.destination);tone.start(t);tone.stop(t+2);
 }
}
sound.onclick=async()=>{
 try{
  audio??=new AudioContext();
  if(sound.getAttribute('aria-pressed')==='true')await audio.suspend();else await audio.resume();
  const enabled=audio.state==='running';
  sound.textContent=enabled?'Sound on':'Sound off';
  sound.setAttribute('aria-pressed',String(enabled));
  if(enabled)chime('pond-low');
 }catch{sound.textContent='Sound unavailable';sound.disabled=true;}
};
try{
 const data=localStorage.getItem(key);
 if(data){
  const restored=JSON.parse(data);
  if(Number.isSafeInteger(restored.revision)&&restored.lantern&&TIDES[restored.crossing?.chart??0])state=restored;
 }
}catch{saved.textContent='Preview progress lasts until you close this page.';}
function save(){
 try{localStorage.setItem(key,JSON.stringify(state));saved.textContent='Preview saved on this device.';}
 catch{saved.textContent='Keep this page open to retain progress.';}
}
function paint(){
 host.replaceChildren();
 document.querySelector('#stock')!.textContent=state.flowers+' blooms';
 drownedPath(host,state,{room:'square',position:{x:69,y:68}},()=>{},async action=>{
  const next=tendWick(state,Date.now(),{room:'square',position:{x:69,y:68}},action,state.revision);
  if(!next)throw Error('Invalid move');
  state=next;save();return next;
 },paint,chime);
 const refill=document.querySelector<HTMLButtonElement>('#refill')!;
 refill.hidden=state.flowers!==0;
 refill.onclick=()=>{state={...state,flowers:3};save();paint();};
}
document.querySelector<HTMLButtonElement>('#restart')!.onclick=()=>{
 if(confirm('Restart this preview and clear only its local route records?')){
  state=initial();save();paint();
 }
};
paint();
