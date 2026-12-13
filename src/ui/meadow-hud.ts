import {newStormReward,resolveCounter,huntHealth,HUNT_HP,MOVES,movePower,stormPhase,type Move,type StormView} from '../game/stormhart.ts';
import {showMeadowLoot,castInMeadow,currentCast,meadowSignal} from '../art/storm-weather.ts';
import {TOWN_SCHEMA} from '../game/protocol-version.ts';
import './meadow-hud.css';

export function meadowHud(parent:HTMLElement,confirmPosition:()=>Promise<void>,sound:(cue:'staff'|'block'|'pond-mid'|'counter'|'bell'|'thud')=>void){
 const bar=document.createElement('section');
 bar.id='meadow-fight';bar.hidden=true;bar.setAttribute('aria-label','Stormhart');
 bar.innerHTML='<div><strong>Stormhart</strong><progress aria-label="Storm strength"></progress><span></span></div><div class="vitality"><strong>♥ You <small></small></strong><progress max="100" aria-label="Your hunt health"></progress><span></span></div><output></output><nav aria-label="Storm moves"></nav>';
 parent.append(bar);
 const hp=bar.querySelector('progress')!,strength=bar.querySelector('span')!,hint=bar.querySelector('output')!;
 const life=bar.querySelector('.vitality progress') as HTMLProgressElement;
 const number=bar.querySelector('.vitality span')!;
 const delta=bar.querySelector('small')!;
 let priorHP=100;
 let view:StormView|undefined,anchor=0,busy=false,message='',until=0,visible=false;
 const clock=()=>view!.clock+performance.now()-anchor;
 const flash=(text:string)=>{message=text;until=performance.now()+1700};
 const receive=(next:StormView)=>{
  if(!Number.isInteger(next.version)||view&&(view.version>next.version||view.version===next.version&&view.clock>=next.clock))return;
  const f=next.fight,prev=view?.fight;
  if(f&&prev&&next.hunt===view?.hunt){
   const growth=f.max-prev.max,damage=prev.hp+growth-f.hp;
   if(damage>0)flash((growth?'Arrival +'+growth+' · ':'')+(f.echo?'Echo primed':prev.echo?'Echo released':'Hit')+' −'+damage);
  }
  const reward=newStormReward(view,next);
  view=next;anchor=performance.now();meadowSignal(next,anchor);
  if(reward&&visible&&!document.hidden)showMeadowLoot({...reward,start:anchor});
 };
 document.addEventListener('ih2-storm',e=>receive((e as CustomEvent<StormView>).detail));
 async function act(move:Move){
  if(!visible||!view||busy||currentCast(performance.now()))return;
  const {hunt,beat,surge,active}=stormPhase(view,clock());
  const before=active?view.fight:undefined;
  const initial=huntHealth(before?.you,beat);
  busy=true;paint(visible);
  try{
   await confirmPosition();
   if(!visible)return;
   const r=await fetch('/api/town/storm',{method:'POST',headers:{'Content-Type':'application/json','X-IH2-Schema':TOWN_SCHEMA},body:JSON.stringify({hunt,beat,move})});
   if(!r.ok&&r.status!==409)throw Error();
   const next:StormView=await r.json();
   receive(next);
   if(r.ok&&visible){
    const me=next.fight?.you,won=!next.fight;
    const start=performance.now();
    priorHP=initial;
    castInMeadow({move,start,surge,won,dealt:me?.dealt??next.record.finisherDamage??before?.hp??0,change:me?.change??0});
    sound(move==='spark'?'staff':move==='echo'?'pond-mid':'block');
    setTimeout(()=>{
     if(!visible||document.hidden||currentCast(performance.now())?.start!==start)return;
     sound(won?'bell':move==='shelter'?'counter':'thud');
    },won?420:930);
   }
   if(!r.ok)flash('Check your footing and the next beat.');
  }catch{flash('Lost contact · check Atlas before retrying.');}
  finally{busy=false;paint(visible);}
 }
 const labels={spark:'Spark',shelter:'Shelter',echo:'Echo'};
 const buttons=MOVES.map(move=>{
  const b=document.createElement('button');b.type='button';b.onclick=()=>void act(move);
  b.innerHTML='<b></b><em></em>';
  bar.querySelector('nav')!.append(b);return {b,name:b.firstElementChild!,risk:b.lastElementChild!};
 });
 function paint(show:boolean){
  visible=show;
  if(!show||!view){if(!bar.hidden)bar.hidden=true;return;}
  if(bar.hidden)bar.hidden=false;
  const now=clock(),phase=stormPhase(view,now),f=phase.active?view.fight:undefined;
  const self=f?.you,spent=self?.last===phase.beat,stun=(self?.stun??0)>phase.beat;
  const cast=currentCast(performance.now());
  const health=cast&&cast.age<900?priorHP:huntHealth(self,phase.beat);
  if(life.value!==health)life.value=health;
  const recent=self&&!(self.health===0&&health===60)&&(!cast||cast.age>=900);
  const change=recent?self.change:undefined;
  const result=change?change>0?'+'+change:'−'+Math.abs(change):recent&&self.move==='shelter'?'✓':'';
  if(delta.textContent!==result)delta.textContent=result;
  delta.classList.toggle('guarded',recent===true&&self?.move==='shelter');
  const healthText=health+' / '+HUNT_HP;
  if(number.textContent!==healthText)number.textContent=healthText;
  bar.classList.toggle('low',health<=30);
  bar.classList.toggle('hurt',!!cast&&cast.change<0&&cast.age>=900&&cast.age<1380);
  const left=Math.max(0,Math.ceil((phase.until-now)/1000)),r=view.record;
  const max=f?.max??32,value=f?.hp??(phase.ready?32:0);
  if(hp.max!==max)hp.max=max;
  if(hp.value!==value)hp.value=value;
  const count=value+' / '+max;
  if(strength.textContent!==count)strength.textContent=count;
  const cue=!phase.ready?(r.lastHunt===view.hunt?'+1 shard'+(r.lastRare?' · +1 prism':'')+(r.lastSeal?' · +1 seal':''):'Calm')+' · Returns in '+left+'s':
    !f?'Strike, guard, or prime the next hit':stun?(health?'Stunned':'Down · recover at 60 HP')+' · '+(left+5*(self!.stun-phase.beat-1))+'s':
    (phase.surge?'Lightning · Shelter':phase.beat%3===1?'Lightning next':f.echo?'Echo ready +4':'Clear')+' · '+left+'s';
  const text=cast&&!cast.won&&cast.age>=900?(cast.move==='shelter'?'Blocked'+(cast.change?' · +'+cast.change+' HP':''):(cast.surge?'Lightning':'Antlers')+' · −'+Math.abs(cast.change)+' HP'):phase.ready&&!phase.surge&&performance.now()<until?message:cue;
  if(hint.textContent!==text)hint.textContent=text;
  bar.classList.toggle('surge',phase.surge);
  if(bar.querySelector('nav')!.hidden===phase.ready)bar.querySelector('nav')!.hidden=!phase.ready;
  buttons.forEach(({b,name,risk},i)=>{
   const move=MOVES[i],points=movePower(move,r,phase.surge,!self);
   const label=labels[move]+' '+(points?points+(f?.echo&&move!=='echo'?4:0):'⚠');
   const help=move==='shelter'?'Block and heal '+(phase.surge?20:12)+' HP':move==='echo'?'Prime +4 damage · take '+(phase.surge?22:6)+' HP':phase.surge?'Lightning stuns you and costs 36 HP':'Strike · take 12 HP';
   if(b.title!==help)b.title=help;
   if(name.textContent!==label)name.textContent=label;
   const {change,health:after}=resolveCounter(health,move,phase.surge);
   const preview=move==='shelter'?change?'Heal +'+change:'Block':after===0?'Knockdown':move==='spark'&&phase.surge?'Stun −36':'Risk −'+Math.abs(change);
   if(risk.textContent!==preview)risk.textContent=preview;
   const off=busy||!!cast||spent||stun||!phase.ready||!!f?.echo&&move==='echo';
   if(b.disabled!==off)b.disabled=off;
  });
 }
 return paint;
}
