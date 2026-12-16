import {meadowRefusal} from '../game/meadow-tempo.ts';
import {revealAtlasPage} from './atlas-index.ts';
import {gameMotion} from '../ui/motion-preference.ts';
import {AWAKEN,awakening,sigilGuidance,stormReceipt,huntHealth,HUNT_HP,meadowWatch,watchTitle,SIGILS,STONES,stormActionTime,stormPreview,stormCredit,type Sigil,MOVES,nearStorm,stormPhase,type StormPlace,type StormView,type Move} from '../game/stormhart.ts';
import {TOWN_SCHEMA} from '../game/protocol-version.ts';
import {stormArt} from './storm-art.ts';

type Channel={events:EventTarget;submit:(input:object)=>Promise<{ok:boolean;data:StormView}>};
async function submitMove(input:object){
 const reply=await fetch('/api/town/storm',{method:'POST',headers:{'Content-Type':'application/json','X-IH2-Schema':TOWN_SCHEMA},body:JSON.stringify(input)});
 if(!reply.ok&&reply.status!==409)throw Error();
 return {ok:reply.ok,data:await reply.json()};
}
export function stormPanel(page:HTMLElement,initial:StormView,place:StormPlace,walk:()=>void,channel?:Channel){
 const events=channel?.events??document;
 let view=initial,anchor=performance.now(),pending=false;
 const local=nearStorm(place);
 const box=document.createElement('details');box.className='ih2-storm';
 const title=document.createElement('summary');box.append(title);
 const art=document.createElement('div');art.innerHTML=stormArt;box.append(art);
 const line=()=>{const node=document.createElement('p');box.append(node);return node;};
 const cue=line();cue.setAttribute('role','status');
 const meter=document.createElement('progress');meter.setAttribute('aria-label','Storm strength');box.append(meter);
 const beatLine=line();
 const impact=line();impact.className='storm-impact';impact.setAttribute('aria-live','polite');
 let impactUntil=0;
 const controls=document.createElement('div');controls.className='commands';box.append(controls);
 const note=line(),result=line(),roster=line(),track=line(),rules=line();
 const skills:Record<Move,string>={spark:'Spark',shelter:'Shelter',echo:'Echo'};
 const buttons=new Map<Move,HTMLButtonElement>();
 const clock=()=>view.clock+Math.max(0,performance.now()-anchor);
 function receive(fresh:StormView){
  if(fresh.version<view.version||fresh.version===view.version&&fresh.clock<view.clock)return;
  if(fresh.version>view.version){
   const old=view.fight,next=fresh.fight;
   const cleared=!!old&&!next&&fresh.hunt===view.hunt&&fresh.clock<fresh.restUntil;
   const hit=next&&(!old||fresh.hunt!==view.hunt)?next.max-next.hp:
    next&&old?old.hp-next.hp+next.max-old.max:cleared?old!.hp:0;
   if(hit>0){
    const combo=!!old?.echo&&!next?.echo&&fresh.hunt===view.hunt;
    const growth=next&&old&&fresh.hunt===view.hunt?next.max-old.max:0;
    impact.textContent=(growth?'New arrival +'+growth+' · ':'')+(cleared?'Storm broken':combo?'Echo released':next?.echo?'Echo primed':'Storm weakened')+' · −'+hit;
    impactUntil=performance.now()+3000;
    if(typeof matchMedia==='function'&&!gameMotion().matches){
     art.animate?.([{transform:'scale(1)'},{transform:'scale(.975)',filter:'brightness(1.35)'},{transform:'scale(1)'}],{duration:310});
    }
   }
  }
  view=fresh;anchor=performance.now();paint();
 }
 async function act(move:Move|Sigil,upgrade=false){
  if(pending||!local)return;
  const {hunt,beat}=stormPhase(view,clock());
  const input=Object.hasOwn(STONES,move)?{action:upgrade?'awaken':'attune',sigil:move,revision:view.record.kit?.revision??0}:{hunt,beat,move};
  pending=true;note.textContent='';paint();
  try{
   const {ok,data}=await (channel?.submit??submitMove)(input);
   if(!Number.isInteger(data.version))throw Error();
   receive(data);
   if(!ok)note.textContent=Object.hasOwn(STONES,move)?'Check your sigils and materials before trying again.':
    meadowRefusal(view,clock(),{hunt,beat,move});
  }catch{note.textContent='Could not confirm the move. Reopen Atlas before retrying.';}
  finally{pending=false;paint();}
 }
 if(local){
  for(const move of MOVES){
   const button=document.createElement('button');button.type='button';
   button.onclick=()=>act(move);buttons.set(move,button);controls.append(button);
  }
 }else{
  const route=document.createElement('button');route.type='button';
  route.textContent='Follow the thunder to South meadow';route.onclick=walk;controls.append(route);
 }
 const watch=document.createElement('details'),watchLabel=document.createElement('summary');
 const watchTask=document.createElement('p'),watchGoal=document.createElement('p');
 watch.append(watchLabel,watchTask,watchGoal);box.append(watch);
 const kit=document.createElement('details'),kitTitle=document.createElement('summary');
 const sockets=new Map<Sigil,HTMLButtonElement>();
 kit.append(kitTitle);
 const terms=document.createElement('p');
 terms.textContent='Bind one sigil at South meadow. Switch between owned sigils free before joining a hunt. Your choice stays equipped after victory. Awakening adds a crest and 1 damage to the special move.';
 const trial=document.createElement('p'),upgrade=document.createElement('button');
 trial.className='storm-trial';
 kit.append(trial,terms);
 for(const sigil of SIGILS){
  const card=document.createElement('p');
  card.textContent=STONES[sigil].name+' · '+STONES[sigil].description;
  const button=document.createElement('button');button.type='button';button.style.cssText='min-height:44px;white-space:normal';
  button.onclick=()=>act(sigil);sockets.set(sigil,button);
  kit.append(card,button);
 }
 upgrade.type='button';upgrade.style.cssText='min-height:44px;white-space:normal';
 upgrade.onclick=()=>{if(view.record.kit)void act(view.record.kit.worn,true);};
 kit.append(upgrade);
 box.append(kit);
 const guide=document.createElement('details');
 const help=document.createElement('summary');help.textContent='How to calm the storm';
 const advice=document.createElement('p');
 advice.textContent='Act once every five seconds. After joining, tap the lit bolt for Spark, the antlers for Shelter or the bell for Echo. Use Spark for 4 strength, or Echo for 2 and add 4 to the next successful Spark or Shelter from anyone. Every third beat brings lightning. Shelter counters it for 7. Step outside your amber ring before a Spark or Echo to dodge the return hit. Stay inside the broken white line. Without a dodge, Spark during lightning stuns you for the next beat. Antlers hit back for 12 HP after Spark or 6 after Echo. Lightning increases those hits to 36 or 22. Shelter blocks and heals 12 HP, or 20 in lightning. Early arrivals strengthen the storm. If everyone stops for 90 seconds it disperses.';
 guide.append(help,advice);box.append(guide);
 function paint(){
  if(impact.textContent&&performance.now()>=impactUntil)impact.textContent='';
  const now=clock(),phase=stormPhase(view,now);
  const f=phase.active?view.fight:undefined,me=f?.you,r=view.record;
  const spent=me?.last===phase.beat,stunned=!!me&&me.stun>phase.beat;
  const left=Math.max(0,Math.ceil((phase.until-now)/1000));
  const daily=meadowWatch(now,r,me);
  const label='Meadow watch · '+(daily.claimed?'Seal earned':daily.complete?'Win to finish':daily.name);
  if(watchLabel.textContent!==label)watchLabel.textContent=label;
  const goal=[3,7,14].find(n=>daily.seals<n);
  const detail=daily.claimed?'Your seal is recorded. The next watch starts at midnight UTC.':daily.task+' Win with a contribution in the last 30 seconds. One seal per UTC day. Missed days cost nothing.';
  if(watchTask.textContent!==detail)watchTask.textContent=detail;
  const honors=(daily.title?daily.title+' · ':'')+daily.seals+(daily.seals===1?' seal':' seals')+(goal?' · '+watchTitle(goal)+' at '+goal:' · All titles earned');
  if(watchGoal.textContent!==honors)watchGoal.textContent=honors;
  const worn=r.kit?.worn;
  const mastery=awakening(r);
  const progress=sigilGuidance(r,me,now);
  if(trial.textContent!==progress)trial.textContent=progress;
  upgrade.hidden=!mastery||mastery.done;
  if(mastery){
   const name=STONES[mastery.sigil].name;
   const cost='Awaken '+name+' · '+AWAKEN.shards+' shards + '+AWAKEN.prisms+' prism';
   if(upgrade.textContent!==cost)upgrade.textContent=cost;
   upgrade.disabled=!mastery.ready||pending||!local||!!me;
  }
  box.dataset.sigil=worn??'none';
  const caption=worn?'Equipped · '+STONES[worn].name:'Sigils · Choose a gift';
  if(kitTitle.textContent!==caption)kitTitle.textContent=caption;
  for(const [sigil,button] of sockets){
   const owned=r.kit?.owned.includes(sigil),stone=STONES[sigil];
   const label=worn===sigil?'Equipped':owned?'Equip '+stone.name:'Bind for '+stone.cost+' shards'+(stone.prisms?' + 1 prism':'');
   if(button.textContent!==label)button.textContent=label;
   button.disabled=pending||!local||!!me||worn===sigil||!owned&&(r.shards<stone.cost||r.prisms<stone.prisms);
  }
  const heading='Stormhart · '+(f?f.hp+' / '+f.max+' strength':phase.ready?'South meadow':'Resting');
  if(title.textContent!==heading)title.textContent=heading;
  const actionTime=stormActionTime(view,now);
  const next=stormPhase(view,actionTime);
  box.dataset.surge=String(next.surge);
  const message=!phase.ready?'The storm has lifted.':!f?'A white hart carries a thunderhead in its antlers.':stunned?'Stunned · recover in '+Math.ceil((actionTime-now)/1000)+'s.':spent&&next.surge?'Lightning next. Step clear or prepare Shelter.':next.surge?'Lightning! Shelter or step out of the ring in the meadow.':phase.beat%3===1?'Lightning next beat.':'Clear skies · use Spark or Echo.';
  if(cue.textContent!==message)cue.textContent=message;
  meter.max=f?.max??32;meter.value=f?.hp??(phase.ready?32:0);
  beatLine.textContent=!phase.ready?'Returns in '+left+'s':f?'Beat '+(phase.beat+1)+' · '+left+'s'+(spent?' · Move made':'')+(f.echo?' · Echo ready +4':''):local?'Choose a move to begin. Friends can join at the meadow.':'Play alone or join up to nine others.';
  for(const [move,button] of buttons){
   const hit=stormPreview(view,actionTime,move,place.position);
   const label=skills[move]+' · '+(move==='echo'&&f?.echo?'Primed':(hit.dealt||'stun')+' · '+hit.hint+(move==='echo'&&hit.remaining?' · +4 next':''));
   if(button.textContent!==label)button.textContent=label;
   button.disabled=pending||spent||stunned||!phase.ready||!!f?.echo&&move==='echo';
  }
  const receipt=stormReceipt(r);
  const saved=receipt?'Your reward · '+receipt+' · Credited automatically.':'Each contributor earns a separate roll. No need to race for drops.';
  if(result.textContent!==saved)result.textContent=saved;
  roster.textContent=f?'Crew · '+f.crew.map(m=>m.name+(m.title?' · '+m.title:'')+(m.sigil?' · '+STONES[m.sigil].name+(m.awakened?' ✦':''):'')+' ('+skills[m.move]+')').join(' · '):'';
  track.textContent=r.wins+(r.wins===1?' win':' wins')+' · '+r.shards+(r.shards===1?' storm shard':' storm shards')+' · '+r.prisms+(r.prisms===1?' prism':' prisms')+' · '+(r.wins>=3?'Shelter mastered (+1) · Storm aurora dye ready in your Wardrobe':(3-r.wins)+(r.wins===2?' win':' wins')+' to improve Shelter');
  if(me){
   const credit=stormCredit(me,now);
   beatLine.textContent+=' · Your HP '+huntHealth(me,phase.beat)+' / '+HUNT_HP+
    (credit.eligible?' · Personal roll active · '+credit.seconds+'s':' · Deal damage to qualify for loot');
  }
  rules.textContent='Contribute in the final 30 seconds to earn a personal reward, even if disconnected. Prism chance 15%. Guaranteed within '+(5-r.misses)+(r.misses===4?' rewarded win.':' rewarded wins.');
 }
 page.append(box);
 box.open=local;
 if(local&&!channel)revealAtlasPage(title);
 const sync=(e:Event)=>receive((e as CustomEvent<StormView>).detail);
 events.addEventListener('ih2-storm',sync);
 box.ontoggle=paint;
 const timer=window.setInterval(()=>{
  if(!box.isConnected||!box.closest('dialog[open]')){
   events.removeEventListener('ih2-storm',sync);window.clearInterval(timer);return;
  }
  if(box.open&&!document.hidden)paint();
 },250);
 paint();
}
