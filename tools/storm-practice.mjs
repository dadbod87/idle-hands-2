import {stormPanel} from '../src/ui/storm-panel.ts';
import {emptyStorm,MEADOW,fightStorm,stormView,attune} from '../src/game/stormhart.ts';

const players=['Hazel','Pippin'];
const events=players.map(()=>new EventTarget());
const place={room:'square',position:MEADOW.point};
const started=Date.now()-performance.now();
let state=emptyStorm(),skip=0;
const clock=()=>Math.floor(started+performance.now()+skip);
const view=id=>stormView(state,id,clock(),key=>key);
const again=document.querySelector('#again');
function publish(){
 events.forEach((target,i)=>target.dispatchEvent(new CustomEvent('ih2-storm',{detail:view(players[i])})));
 again.disabled=clock()>=state.restUntil;
}
again.onclick=()=>{skip+=Math.max(0,state.restUntil-clock());publish()};
setInterval(()=>{if(!again.disabled&&clock()>=state.restUntil)again.disabled=true},500);
players.forEach((id,i)=>{
 const page=document.querySelectorAll('dialog')[i];
 stormPanel(page,view(id),place,()=>{},{
  events:events[i],
  async submit(input){
   const next=input.action==='attune'?attune(state,id,place,clock(),input.sigil,input.revision):
    fightStorm(state,id,place,clock(),input,Math.random);
   if(next){state=next;publish()}
   return {ok:!!next,data:view(id)};
  }
 });
});
