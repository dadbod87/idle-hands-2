import {CREW_CARD,RIVER_GAUGES,canReadCrewGauge,crewOther,emptyCrew,type CrewSide} from '../game/river-crew.ts';
import type {TownClient} from './town-client.ts';

type Host={
 open:(title:string)=>void;body:HTMLElement;at:(side:CrewSide)=>boolean;
 walk:(side:CrewSide)=>void;survey:()=>void;pending:()=>void;
};
function p(text:string){
 const line=document.createElement('p');line.textContent=text;return line;
}
function action(label:string,activate:()=>void){
 const button=document.createElement('button');
 button.type='button';button.className='destination';button.textContent=label;button.onclick=activate;
 return button;
}
function crewCard(){
 const card=document.createElement('div');card.className='river-crew-card';
 const art=document.createElement('img');art.src=CREW_CARD.art;art.width=72;art.height=54;art.alt='';
 const label=document.createElement('strong');label.textContent=CREW_CARD.name;
 card.append(art,label,p(CREW_CARD.story));
 return card;
}
export function crewJournal(town:TownClient,walk:()=>void,preview:()=>void){
 const own=town.snapshot?.riverCrew?.own;
 if(!own||own==='unrecorded')return null;
 const box=document.createElement('section');box.className='journal-ready-return river-crew-panel';
 if(own==='earned')box.append(crewCard(),action('Preview crew card',preview));
 else{
  const heading=document.createElement('h3');heading.textContent='Riverwalk crew card ready';
  box.append(heading,action('Walk to the Riverwalk gauge',walk));
 }
 return box;
}
export function showRiverCrew(host:Host,town:TownClient,side:CrewSide){
 const owner=town.snapshot?.playerId;
 if(!owner||!host.at(side))return;
 host.open(RIVER_GAUGES[side].name);
 const panel=document.createElement('section');panel.className='river-crew-panel';
 host.body.append(panel);
 const status=p('Checking the gauges…');
 status.setAttribute('role','status');status.tabIndex=-1;
 const description=p('One resident at each gauge. Raise a flag, then take the opposite reading within a minute.');
 const line=p('');
 panel.append(description,line,status);
 const present=()=>panel.isConnected&&town.snapshot?.playerId===owner&&host.at(side);
 let busy=false,loading=true,timer:number|undefined;
 let controls:string|undefined;
 function render(){
  window.clearTimeout(timer);
  const snapshot=town.snapshot;
  if(!snapshot||!present())return;
  const now=town.serverNow(),crew=snapshot.riverCrew??emptyCrew;
  const hold=crew.hold&&crew.hold.until>now?crew.hold:null;
  const knows=canReadCrewGauge(snapshot.riverSurvey);
  description.hidden=crew.own==='earned';
  if(hold){
   line.textContent=(hold.mine?'Your flag is up at the ':'A reader is waiting at the ')+
    RIVER_GAUGES[hold.side].name.toLowerCase()+' · '+Math.ceil((hold.until-now)/1000)+'s left';
   timer=window.setTimeout(render,Math.min(1000,Math.max(40,hold.until-now+5)));
  }else line.textContent=knows?'Both flags are down.':'Record a finding at Riverwalk to join the reading crew.';
  const locked=busy||loading||town.isSaving||town.retryAvailable;
  const signature=JSON.stringify([crew.own,hold?.side,hold?.mine,knows,locked,town.retryAvailable]);
  if(signature===controls)return;
  controls=signature;
  panel.replaceChildren(description,line);
  const submit=(label:string,request:'read'|'cancel'|'claim')=>{
   const button=action(label,()=>void update(request));
   button.disabled=locked;
   panel.append(button);
  };
  if(crew.own==='earned')panel.prepend(crewCard());
  if(crew.own==='ready')submit('Stamp your Riverwalk crew card','claim');
  if(hold?.mine){
   if(hold.side===side)submit('Lower your flag','cancel');
   else panel.append(action('Return to your raised flag',()=>host.walk(hold.side)));
  }else if(hold&&hold.side===side){
   const opposite=crewOther(side);
   panel.append(action('Walk to the '+RIVER_GAUGES[opposite].name.toLowerCase(),()=>host.walk(opposite)));
  }else if(knows)submit(hold?'Take the paired reading':'Raise your reading flag','read');
  else panel.append(action('Walk to Riverwalk',host.survey));
  if(town.retryAvailable)panel.append(action('Confirm previous request',host.pending));
  panel.append(status);
 }
 async function update(request:'read'|'cancel'|'claim'){
  if(!present()||busy||loading||town.isSaving||town.retryAvailable)return;
  busy=true;
  status.textContent='Checking the reading…';
  render();
  try{
   await town.command({kind:'riverwalk-crew',side,action:request,expectedPlayerId:owner},present);
   if(present())status.textContent=town.lastMessage;
  }catch(error){if(present())status.textContent=(error as Error).message;}
  finally{
   busy=false;
   if(present()){
    render();
    status.focus({preventScroll:true});
    status.scrollIntoView({block:'nearest'});
   }
  }
 }
 const unsubscribe=town.subscribe(()=>{if(!busy)render();});
 const observer=new MutationObserver(()=>{
  if(!panel.isConnected){unsubscribe();observer.disconnect();window.clearTimeout(timer);}
 });
 observer.observe(host.body,{childList:true});
 render();
 void town.load().then(()=>{if(present())status.textContent='';},error=>{
  if(present())status.textContent=(error as Error).message;
 }).finally(()=>{
  loading=false;
  if(present())render();
 });
}
