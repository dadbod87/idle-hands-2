import {canPrepare,prepare,followUp,type FollowUp} from '../game/meadow-buffer.ts';
import {meadowTempo,meadowRefusal,meadowAdvice} from '../game/meadow-tempo.ts';
import {allowSecondaryTouch} from './secondary-touch.ts';
import {stormActionTime,clearMark,awakening,newStormReward,stormPreview,huntHealth,HUNT_HP,MOVES,stormPhase,type Move,type StormView} from '../game/stormhart.ts';
import {showMeadowLoot,castInMeadow,currentCast,MARK_REVEAL_MS,meadowSignal} from '../art/storm-weather.ts';
import {TOWN_SCHEMA} from '../game/protocol-version.ts';
import './meadow-hud.css';

export function meadowHud(parent:HTMLElement,confirmPosition:()=>Promise<void>,sound:(cue:'staff'|'block'|'hart-echo'|'hart-dodge'|'hart-reflect'|'counter'|'bell'|'thud')=>void){
 const bar=document.createElement('section');
 bar.id='meadow-fight';bar.hidden=true;bar.setAttribute('aria-label','Stormhart');
 bar.innerHTML='<div><strong>Stormhart</strong><progress aria-label="Storm strength"></progress><span></span></div><div class="vitality"><strong>♥ You <small></small></strong><progress max="100" aria-label="Your hunt health"></progress><span></span></div><output></output><nav aria-label="Storm moves"></nav>';
 parent.append(bar);
 const hp=bar.querySelector('progress')!,strength=bar.querySelector('span')!,hint=bar.querySelector('output')!;
 const instruction=document.createElement('span'),outcome=document.createElement('span');
 instruction.className='meadow-instruction';outcome.className='meadow-outcome';
 hint.append(instruction,outcome);
 const victory=document.createElement('strong');
 victory.className='meadow-victory';victory.hidden=true;
 hint.before(victory);
 const life=bar.querySelector('.vitality progress') as HTMLProgressElement;
 const number=bar.querySelector('.vitality span')!;
 const delta=bar.querySelector('small')!;
 let priorHP=100,started=0;
 let lastTempo=-1;
 let view:StormView|undefined,anchor=0,busy=false,message='',until=0,visible=false,failed=false;
 let currentFeet:{x:number;y:number}|undefined;
 const clock=()=>view!.clock+performance.now()-anchor;
 const flash=(text:string,error=false)=>{
  if(!error&&failed&&performance.now()<until)return;
  message=text;failed=error;until=performance.now()+1700;
 };
 const receive=(next:StormView)=>{
  if(!Number.isInteger(next.version)||view&&(view.version>next.version||view.version===next.version&&view.clock>=next.clock))return;
  const f=next.fight,prev=view?.fight;
  if(f&&prev&&next.hunt===view?.hunt){
   const growth=f.max-prev.max,damage=prev.hp+growth-f.hp;
   if(damage>0)flash((growth?'Arrival +'+growth+' · ':'')+(f.echo?'Echo primed':prev.echo?'Echo released':'Hit')+' −'+damage);
  }
  const reward=newStormReward(view,next);
  view=next;anchor=performance.now();meadowSignal(next,anchor);
  if(reward&&visible&&!document.hidden){
   showMeadowLoot({...reward,start:anchor});
   const hunt=next.hunt;
   setTimeout(()=>{
    if(visible&&!document.hidden&&view?.hunt===hunt&&!view.fight)sound('bell');
   },420);
  }
 };
 document.addEventListener('ih2-storm',e=>receive((e as CustomEvent<StormView>).detail));
 let pending:FollowUp|null=null;
 let targets=0;
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pending=null;});
 function choose(move:Move){
  if(!visible||!view||busy||document.hidden||currentCast(performance.now()))return;
  const now=clock();
  if(currentFeet&&canPrepare(view,now)){
   pending=pending?.move===move?null:prepare(view,now,currentFeet,move);
   paint(visible);
   return;
  }
  if(stormActionTime(view,now)>now||pending)return;
  void act(move);
 }
 async function act(move:Move,buffered?:FollowUp){
  if(!visible||!view||busy||currentCast(performance.now()))return;
  const {hunt,beat,surge,active}=stormPhase(view,clock());
  const before=active?view.fight:undefined;
  const initial=huntHealth(before?.you,beat);
  if(failed){failed=false;until=0;}
  started=performance.now();busy=true;paint(visible);
  try{
   await confirmPosition();
   if(!visible||document.hidden)return;
   if(buffered&&followUp(buffered,view,clock(),currentFeet)!=='cast'){
    flash('Queue cleared · choose again',true);return;
   }
   const r=await fetch('/api/town/storm',{method:'POST',headers:{'Content-Type':'application/json','X-IH2-Schema':TOWN_SCHEMA},body:JSON.stringify({hunt,beat,move})});
   if(!r.ok&&r.status!==409)throw Error();
   const next:StormView=await r.json();
   receive(next);
   // A slower HTTP reply must not bring back a counter after the
   // victory stream has already settled a teammate’s finishing blow.
   if(r.ok&&visible&&view.hunt===next.hunt&&(view.fight||!next.fight)){
    const me=next.fight?.you,won=!next.fight;
    const start=performance.now();
    priorHP=initial;
    castInMeadow({evaded:me?.evaded,mark:before?.you?.mark,crest:awakening(next.record)?.done,move,start,surge,won,dealt:me?.dealt??next.record.finisherDamage??before?.hp??0,change:me?.change??0});
    sound(move==='spark'?'staff':move==='echo'?'hart-echo':'block');
    if(!won)setTimeout(()=>{
     if(!visible||document.hidden||currentCast(performance.now())?.start!==start)return;
     sound(me?.evaded?'hart-dodge':move==='shelter'?(surge?'hart-reflect':'counter'):'thud');
    },930);
   }
   if(!r.ok)flash(meadowRefusal(view,clock(),{hunt,beat,move}),true);
  }catch{flash('Lost contact · check Atlas',true);}
  finally{busy=false;paint(visible);}
 }
 const labels={spark:'Spark',shelter:'Shelter',echo:'Echo'};
 const marks:Record<Move,string>={
  spark:'<path d="M13 1 4 14h6l-1 9 11-14h-7z" fill="#ffda64"/><path d="M4 3v4M2 5h4M19 17v4M17 19h4"/>',
  shelter:'<path d="M12 2 3 6v5q0 7 9 11 9-4 9-11V6z" fill="#9be1cd"/><path d="m7 12 5-5 5 5m-5-5v10"/>',
  echo:'<path d="M9 6Q3 12 9 18M15 6q6 6 0 12M6 2Q-3 12 6 22M18 2q9 10 0 20"/><path d="m12 8 2 4-2 4-2-4z" fill="#d4b1ff"/>'
 };
 const buttons=MOVES.map((move,i)=>{
  const b=document.createElement('button');b.type='button';b.onclick=()=>choose(move);
  allowSecondaryTouch(b);
  b.dataset.move=move;
  b.setAttribute('aria-keyshortcuts',String(i+1));
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">'+marks[move]+'</svg><b></b><em></em>';
  bar.querySelector('nav')!.append(b);return {b,name:b.querySelector('b')!,risk:b.lastElementChild!};
 });
 document.addEventListener('keydown',event=>{
  if(event.defaultPrevented||event.repeat||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||
     !visible||bar.hidden||document.querySelector('dialog[open]')||!['1','2','3'].includes(event.key))return;
  if(event.target instanceof HTMLElement&&!bar.contains(event.target)&&
    event.target.closest('input,textarea,select,button,summary,[contenteditable],[role="textbox"]'))return;
  const button=buttons[Number(event.key)-1].b;
  if(!button.disabled){event.preventDefault();button.click();}
 });
 function paint(show:boolean,feet?:{x:number;y:number}){
  targets=0;
  visible=show;
  currentFeet=show?feet??currentFeet:undefined;
  if(!show||!view){pending=null;if(!bar.hidden)bar.hidden=true;return;}
  if(bar.hidden)bar.hidden=false;
  const now=clock(),phase=stormPhase(view,now),f=phase.active?view.fight:undefined;
  const self=f?.you,spent=self?.last===phase.beat,stun=(self?.stun??0)>phase.beat;
  const cast=currentCast(performance.now());
  if(pending){
   const status=document.hidden||cast||busy?'cancel':followUp(pending,view,now,currentFeet);
   if(status!=='wait'){
    const input=pending;pending=null;
    if(status==='cast'){void act(input.move,input);}
    else if(phase.ready)flash('Queue cleared · choose again',true);
   }
  }
  const buffering=!!spent&&!busy&&!cast&&canPrepare(view,now);
  const health=cast&&cast.age<900?priorHP:huntHealth(self,phase.beat);
  if(life.value!==health)life.value=health;
  const recent=self&&(spent||!!cast)&&!(self.health===0&&health===60)&&(!cast||cast.age>=900);
  const change=recent?self.change:undefined;
  const result=change?change>0?'+'+change:'−'+Math.abs(change):recent&&self.move==='shelter'?'✓':'';
  if(delta.textContent!==result)delta.textContent=result;
  delta.classList.toggle('guarded',recent===true&&self?.move==='shelter');
  const healthText=health+' / '+HUNT_HP;
  if(number.textContent!==healthText)number.textContent=healthText;
  bar.classList.toggle('low',health<=30);
  bar.classList.toggle('hurt',!!cast&&cast.change<0&&cast.age>=900&&cast.age<1380);
  const left=Math.max(0,Math.ceil((phase.until-now)/1000)),r=view.record;
  if(victory.hidden!==phase.ready){
   victory.hidden=phase.ready;
   bar.classList.toggle('resting',!phase.ready);
  }
  const earned=r.lastHunt===view.hunt&&r.wins>0;
  const heading=earned?'Storm calmed · Hunt '+r.lastHunt:'Stormhart is resting';
  if(!phase.ready&&victory.textContent!==heading)victory.textContent=heading;
  const max=f?.max??32,value=f?.hp??(phase.ready?32:0);
  if(hp.max!==max)hp.max=max;
  if(hp.value!==value)hp.value=value;
  const count=value+' / '+max;
  if(strength.textContent!==count)strength.textContent=count;
  const actionTime=stormActionTime(view,now);
  const tempo=meadowTempo(view,now);
  if(lastTempo!==tempo.percent){
   lastTempo=tempo.percent;
   bar.style.setProperty('--tempo',tempo.percent+'%');
  }
  bar.classList.toggle('waiting',tempo.waiting);
  const lightning=stormPhase(view,actionTime).surge;
  const clear=clearMark(self?.mark,currentFeet);
  const step=clear?(spent?(lightning?'Clear · lightning next':'Clear · ready next beat'):'Clear · attack safely'):
   spent&&lightning?'Lightning next · step out':'Step out of the ring';
  const cue=!phase.ready?(earned?'+1 shard'+(r.lastRare?' · +1 prism':'')+(r.lastSeal?' · +1 seal':'')+' saved':'The antlers are off duty'):
    !f?'Strike, guard, or prime the next hit':stun?(health?'Stunned':'Down · recover at 60 HP')+' · '+(left+5*(self!.stun-phase.beat-1))+'s':
    (self?.mark?(phase.surge&&!spent&&!clear?'Lightning · dodge or Shelter':step):phase.surge?'Lightning · Shelter':phase.beat%3===1?'Lightning next':f.echo?'Echo ready +4':'Clear')+' · '+left+'s';
  // The private mark and the party's last hit can change independently.
  // A late arrival must never cover the next dodge or lightning warning.
  const guard=cast?.move==='shelter'?'Blocked'+(cast.change?' · +'+cast.change+' HP':'')+
   (cast.surge&&cast.dealt?' · Counter −'+cast.dealt:''):'';
  const response=cast&&!cast.won&&cast.age>=900?(cast.evaded?'Dodged · no damage':guard||(cast.surge?'Lightning':'Antlers')+' · −'+Math.abs(cast.change)+' HP'):'';
  const activeMessage=performance.now()<until&&phase.ready?message:'';
  const detail=pending?labels[pending.move]+' queued · tap again to cancel':buffering?'Queue next move':!phase.ready?'Returns in '+left+'s':busy&&performance.now()-started>=250?'Confirming move…':
   failed&&activeMessage?activeMessage:response||activeMessage;
  const waitingForMark=!!cast&&!cast.won&&cast.age<MARK_REVEAL_MS&&!stun&&!!self?.mark;
  const prompt=waitingForMark?'Setting next ring':cue;
  if(instruction.textContent!==prompt)instruction.textContent=prompt;
  if(outcome.textContent!==detail)outcome.textContent=detail;
  const footing=!self?.mark||stun||waitingForMark?'none':clear?'clear':'inside';
  if(bar.dataset.footing!==footing)bar.dataset.footing=footing;
  bar.classList.toggle('surge',lightning);
  if(bar.querySelector('nav')!.hidden===phase.ready)bar.querySelector('nav')!.hidden=!phase.ready;
  buttons.forEach(({b,name,risk},i)=>{
   const move=MOVES[i],hit=stormPreview(view!,actionTime,move,currentFeet);
   const label=labels[move]+' '+(hit.dealt||'⚠');
   const blocked=!!f?.echo&&move==='echo';
   const preview=blocked?'Primed':hit.hint;
   const help='['+(i+1)+'] '+(blocked?'Use Spark or Shelter to release the Echo.':hit.dealt+' damage · '+preview+
    (move==='echo'&&hit.remaining?' · +4 to the next damaging Spark or Shelter':'')+
    (hit.extra?' · Joining adds '+hit.extra+' storm strength':''));
   if(b.title!==help)b.title=help;
   if(name.textContent!==label)name.textContent=label;
   if(risk.textContent!==preview)risk.textContent=preview;
   const finish=!blocked&&!hit.remaining;
   if(finish!==b.hasAttribute('data-finish'))b.toggleAttribute('data-finish',finish);
   const queued=pending?.move===move;
   if(queued!==b.hasAttribute('data-queued'))b.toggleAttribute('data-queued',queued);
   const off=busy||!!cast||spent&&!buffering||stun||!phase.ready||blocked;
   if(b.disabled!==off)b.disabled=off;
   // Only a joined resident can cast from an intentional body tap. Never
   // enroll a passerby or buffer a second move on a double tap.
   if(self&&!off&&!spent&&!pending)targets|=1<<i;
  });
  if(!phase.ready)return earned?'Check Atlas for your hunt rewards.':'Stormhart is off duty. The grass is relieved.';
  if(stun)return 'Recover first. Your next move can wait.';
  if(f&&!self&&f.crew.length>=10)return 'Full party. Join the next hunt.';
  if(waitingForMark)return 'Watch your feet for the next gold ring.';
  return meadowAdvice(footing,lightning,!!f?.echo);
 }
 return Object.assign(paint,{
  targets:()=>targets,
  participating:()=>!!(visible&&view?.fight?.you&&stormPhase(view,clock()).active),
  contact(move:Move){
   const i=MOVES.indexOf(move);
   if(!(targets&(1<<i))||!visible||!view||!currentFeet||busy||document.hidden||pending||
      buttons[i].b.disabled||document.querySelector('dialog[open]'))return;
   const now=clock(),phase=stormPhase(view,now);
   if(!phase.ready||!phase.active||!view.fight?.you||stormActionTime(view,now)>now||
      move==='echo'&&view.fight.echo)return;
   void act(move);
  }
 });
}
