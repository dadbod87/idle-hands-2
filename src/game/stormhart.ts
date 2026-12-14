import {COMMONS_STOPS} from './town-expansion.ts';

export const MEADOW=COMMONS_STOPS.find(s=>s.id==='commons-meadow')!;
export const BEAT=5000,ABANDON=90_000,REST=60_000,GRACE=30_000;
export const MOVES=['spark','shelter','echo'] as const;
export type Move=typeof MOVES[number];
export type StormInput={hunt:number;beat:number;move:Move};
type Footing={x:number;y:number};
type Member={mark?:Footing;evaded?:boolean;health?:number;dealt?:number;change?:number;deeds?:number;last:number;at:number;turns:number;stun:number;move:Move};
export const SIGILS=['dawn','chorus','aurora'] as const;
export type Sigil=typeof SIGILS[number];
export const STONES={
 dawn:{name:'Dawn',cost:2,prisms:0,description:'First move Spark deals 3 more.'},
 chorus:{name:'Chorus',cost:2,prisms:0,description:'Every Echo deals 1 more.'},
 aurora:{name:'Aurora',cost:5,prisms:1,description:'Shelter counters lightning for 2 more.'}
} as const;
type Kit={awakened?:Sigil[];practice?:Partial<Record<Sigil,number>>;revision:number;worn:Sigil;owned:Sigil[]};
type Trophy={lastSeal?:boolean;finisherDamage?:number;seals?:number;lastDay?:number;kit?:Kit;wins:number;shards:number;misses:number;prisms:number;lastHunt:number;lastRare:boolean};
type Fight={start:number;last:number;hp:number;max:number;party:Record<string,Member>;echo:boolean};
export type Storm={version:number;hunt:number;restUntil:number;fight?:Fight;records:Record<string,Trophy>};
export type StormPlace={room:string;position:{x:number;y:number}};
export const emptyStorm=():Storm=>({version:0,hunt:0,restUntil:0,records:{}});
const beginner=():Trophy=>({wins:0,shards:0,misses:0,prisms:0,lastHunt:0,lastRare:false});
export const MEADOW_RADIUS=2;
export const nearStorm=(p:StormPlace)=>p.room==='square'&&Math.hypot(p.position.x-MEADOW.point.x,p.position.y-MEADOW.point.y)<=MEADOW_RADIUS;
// Deeds are credited once per victory day. Shared fights can straddle midnight.
const COUNTER=1,RESOUND=2,SPARK=4;
export const WATCHES=[
 {name:'Weather the fork',task:'Counter lightning with Shelter.',mask:COUNTER},
 {name:'Answer the hills',task:'Use Echo and land a Spark in the same hunt.',mask:RESOUND|SPARK},
 {name:'The quiet eye',task:'Use Echo and counter lightning in the same hunt.',mask:RESOUND|COUNTER}
];
export const AWAKEN={wins:5,shards:6,prisms:1} as const;
const disciplines={dawn:SPARK,chorus:RESOUND,aurora:COUNTER};
export const trials={dawn:'land a Spark outside a lightning beat',chorus:'prime Echo',aurora:'block lightning'};
export function awakening(record:Trophy){
 const sigil=record.kit?.worn;
 if(!sigil)return;
 const wins=record.kit?.practice?.[sigil]??0;
 const done=!!record.kit?.awakened?.includes(sigil);
 return {sigil,wins,done,ready:!done&&wins>=AWAKEN.wins&&record.shards>=AWAKEN.shards&&record.prisms>=AWAKEN.prisms};
}
export function watchTitle(seals=0){
 return seals>=14?'Voice of Thunder':seals>=7?'Antler Keeper':seals>=3?'Raincaller':'';
}
export function meadowWatch(now:number,record:Trophy,member?:Member){
 const day=Math.floor(now/86400000);
 const order=WATCHES[day%WATCHES.length],seals=record.seals??0;
 return {...order,day,seals,title:watchTitle(seals),claimed:record.lastDay===day,
  complete:((member?.deeds??0)&order.mask)===order.mask};
}
export function stormPhase(s:Storm|StormView,now:number){
 const f=s.fight&&now<s.fight.last+ABANDON?s.fight:undefined;
 const beat=f?Math.floor((now-f.start)/BEAT):0;
 const hunt=f?s.hunt:s.hunt+1;
 const surge=!!f&&beat%3===2;
 return {hunt,beat,surge,active:!!f,ready:now>=s.restUntil,until:f?f.start+(beat+1)*BEAT:s.restUntil};
}
export function stormView(s:Storm,id:string,now:number,name:(key:string)=>string){
 const f=s.fight;
 const crew=Object.entries(f?.party??{}).sort(([a],[b])=>a.localeCompare(b)).map(([key,m])=>({name:name(key),title:watchTitle(s.records[key]?.seals),sigil:s.records[key]?.kit?.worn,awakened:awakening(s.records[key]??beginner())?.done,turns:m.turns,move:m.move,at:m.at}));
 return {version:s.version,hunt:s.hunt,restUntil:s.restUntil,clock:now,record:s.records[id]??beginner(),
  fight:f?{start:f.start,last:f.last,hp:f.hp,max:f.max,echo:f.echo,crew,you:f.party[id]}:undefined};
}
export type StormView=ReturnType<typeof stormView>;
export const HUNT_HP=100;
export function huntHealth(member:Member|undefined,beat:number){
 if(member?.health===0&&beat>=member.stun)return 60;
 return member?.health??HUNT_HP;
}
// One counter per accepted move. Walking past, reading or losing connection never causes damage.
export function resolveCounter(hp:number,move:Move,surge:boolean){
 const change=move==='shelter'?(surge?20:12):surge?(move==='spark'?-36:-22):move==='echo'?-6:-12;
 const health=Math.max(0,Math.min(HUNT_HP,hp+change));
 return {health,change:health-hp};
}
// The last accepted cast locks the next counter in world space. No client
// dodge flag or speculative movement enters settlement. Old saves have no mark.
export const STORM_RADIUS=1.05;
export function clearMark(mark?:Footing,feet?:Footing){
 return !!mark&&!!feet&&Math.hypot(feet.x-mark.x,feet.y-mark.y)>STORM_RADIUS+1e-9;
}
// Join scaling, primed Echo and lethal contact must match the displayed preview.
function exchange(hp:number,crew:number,opening:boolean,beat:number,move:Move,record:Trophy,surge:boolean,echo:boolean,health:number,clear=false){
 const evaded=clear&&move!=='shelter';
 const extra=opening&&crew>0&&beat<2?9:0;
 const damage=movePower(move,record,surge&&!evaded,opening);
 const boost=echo&&move!=='echo'&&damage>0;
 const dealt=Math.min(hp+extra,damage+(boost?4:0));
 const remaining=hp+extra-dealt;
 const response=remaining&&!evaded?resolveCounter(health,move,surge):{health,change:0};
 return {extra,damage,boost,dealt,remaining,response,evaded};
}
// While controls are cooling, forecast the earliest legal action using the current
// party and footing. A new crew event can change those conditions before the beat.
export function stormActionTime(view:StormView,now:number){
 const phase=stormPhase(view,now);
 const you=phase.active?view.fight?.you:undefined;
 if(!you||!view.fight)return now;
 const first=Math.max(you.last+1,you.stun);
 return Math.max(now,view.fight.start+first*BEAT);
}

export function stormPreview(view:StormView,now:number,move:Move,feet?:Footing){
 const phase=stormPhase(view,now);
 const fight=phase.active?view.fight:undefined;
 const health=huntHealth(fight?.you,phase.beat);
 const hit=exchange(fight?.hp??32,fight?.crew.length??0,!fight?.you,phase.beat,move,view.record,phase.surge,!!fight?.echo,health,clearMark(fight?.you?.mark,feet));
 const {change,health:after}=hit.response;
 const hint=!hit.remaining?'Finish':hit.evaded?'Dodge':move==='shelter'?change?'Heal +'+change:'Block':
  after===0?'Knockdown':move==='spark'&&phase.surge?'Stun −'+Math.abs(change):'Risk −'+Math.abs(change);
 return {...hit,hint};
}
export function stormCredit(member:{turns:number;at:number}|undefined,now:number){
 if(!member?.turns)return {eligible:false,seconds:0};
 const remaining=member.at+GRACE-now;
 return {eligible:remaining>=0,seconds:Math.max(0,Math.ceil(remaining/1000))};
}
export function fightStorm(s:Storm,id:string,p:StormPlace,now:number,input:StormInput,draw:(id:string)=>number):Storm|null{
 const phase=stormPhase(s,now);
 if(!nearStorm(p)||!phase.ready||phase.hunt!==input.hunt||phase.beat!==input.beat)return null;
 const {beat,hunt,surge}=phase,{move}=input;
 const prior=phase.active?s.fight:undefined;
 const last=prior?.party[id];
 if(last&&(last.last>=beat||last.stun>beat))return null;
 const size=Object.keys(prior?.party??{}).length;
 if(!last&&size>=10)return null;
 const record=s.records[id]??beginner();
 const clear=clearMark(last?.mark,p.position);
 const exposed=surge&&move==='spark'&&!clear;
 if(move==='echo'&&prior?.echo)return null;
 const {extra,damage,boost,dealt,remaining,response,evaded}=exchange(prior?.hp??32,size,!last,beat,move,record,surge,!!prior?.echo,huntHealth(last,beat),clear);
 const f:Fight={start:prior?.start??now,last:now,hp:remaining,max:(prior?.max??32)+extra,
  party:{...prior?.party},echo:move==='echo'||!!prior?.echo&&!boost};
 const deed=move==='shelter'&&surge?COUNTER:move==='echo'?RESOUND:move==='spark'&&!surge?SPARK:0;
 f.party[id]={mark:{x:p.position.x,y:p.position.y},evaded,...response,dealt,deeds:(last?.deeds??0)|deed,last:beat,at:damage?now:last?.at??-1,turns:(last?.turns??0)+Number(damage>0),stun:response.health===0?beat+3:exposed?beat+2:0,move};
 const next:Storm={...s,hunt,version:s.version+1,fight:f};
 if(f.hp>0)return next;
 delete next.fight;
 next.restUntil=now+REST;
 next.records={...s.records};
 for(const [key,m] of Object.entries(f.party)){
  if(!stormCredit(m,now).eligible)continue;
  const old=s.records[key]??beginner();
  const rare=old.misses>=4||draw(key)<.15;
  const watch=meadowWatch(now,old,m);
  const award=watch.complete&&!watch.claimed?{seals:watch.seals+1,lastDay:watch.day}:{};
  const worn=old.kit?.worn,progress=awakening(old);
  const practice=worn&&progress&&!progress.done&&((m.deeds??0)&disciplines[worn])?
   {kit:{...old.kit!,practice:{...old.kit?.practice,[worn]:Math.min(AWAKEN.wins,progress.wins+1)}}}:{};
  next.records[key]={...old,...award,...practice,wins:old.wins+1,shards:old.shards+1,misses:rare?0:old.misses+1,
   prisms:old.prisms+Number(rare),lastHunt:hunt,lastRare:rare,lastSeal:!!award.seals,finisherDamage:key===id?dealt:0};
 }
 return next;
}

export function movePower(move:Move,record:Trophy,surge:boolean,opening:boolean){
 const sigil=record.kit?.worn;
 const extra=Number(!!sigil&&!!record.kit?.awakened?.includes(sigil));
 if(move==='echo')return sigil==='chorus'?3+extra:2;
 if(move==='shelter')return surge?7+Number(record.wins>=3)+(sigil==='aurora'?2+extra:0):1;
 return surge?0:4+(sigil==='dawn'&&opening?3+extra:0);
}
export function attune(s:Storm,id:string,p:StormPlace,now:number,sigil:Sigil,revision:number):Storm|null{
 const old=s.records[id];
 if(!nearStorm(p)||!old||(old.kit?.revision??0)!==revision||old.kit?.worn===sigil)return null;
 if(stormPhase(s,now).active&&s.fight?.party[id])return null;
 const owned=old.kit?.owned??[];
 const free=owned.includes(sigil);
 const shards=old.shards-(free?0:STONES[sigil].cost);
 const prisms=old.prisms-(free?0:STONES[sigil].prisms);
 if(shards<0||prisms<0)return null;
 const kit={...old.kit,revision:revision+1,worn:sigil,owned:free?owned:[...owned,sigil]};
 return {...s,version:s.version+1,records:{...s.records,[id]:{...old,kit,shards,prisms}}};
}

export function awaken(s:Storm,id:string,p:StormPlace,now:number,sigil:Sigil,revision:number):Storm|null{
 const record=s.records[id],kit=record?.kit;
 if(!nearStorm(p)||!kit||kit.worn!==sigil||kit.revision!==revision||!awakening(record)?.ready)return null;
 if(stormPhase(s,now).active&&s.fight?.party[id])return null;
 const next={...record,shards:record.shards-AWAKEN.shards,prisms:record.prisms-AWAKEN.prisms,
  kit:{...kit,revision:revision+1,awakened:[...(kit.awakened??[]),sigil]}};
 return {...s,version:s.version+1,records:{...s.records,[id]:next}};
}

// Read only the local resident's confirmed payout. A first snapshot or a
// duplicate HTTP/stream reply must not launch another collection effect.
export function newStormReward(previous:StormView|undefined,next:StormView){
 const r=next.record;
 if(!previous||next.version<=previous.version||next.fight||next.clock>=next.restUntil||
    r.lastHunt!==next.hunt||r.lastHunt<=previous.record.lastHunt||r.wins<=previous.record.wins)return;
 return {rare:r.lastRare,seal:!!r.lastSeal};
}
export function stormReceipt(r:Trophy){
 if(!r.wins)return '';
 return 'Hunt '+r.lastHunt+' · 1 storm shard'+(r.lastRare?' · 1 rare prism!':'')+(r.lastSeal?' · 1 watch seal':'');
}

// Show the next attainable step from the resident's own confirmed record.
// A qualifying move is only a promise until this hunt pays out.
export function sigilGuidance(record:Trophy,member:Member|undefined,now:number){
 const progress=awakening(record);
 if(!progress){
  const need=Math.max(0,STONES.dawn.cost-record.shards);
  return need?'Earn '+need+(record.shards?' more':'')+' shard'+(need===1?'':'s')+' to bind Dawn or Chorus.':
   member?'Finish this hunt to bind Dawn or Chorus.':'You can bind Dawn or Chorus at South meadow.';
 }
 const {sigil,wins,done,ready}=progress,name=STONES[sigil].name;
 if(done)return name+' awakened · +1 damage on its special move and a crest.';
 const tally=name+' · '+wins+' / '+AWAKEN.wins+' qualifying wins. ';
 if(wins<AWAKEN.wins){
  if(!((member?.deeds??0)&disciplines[sigil]))return tally+'To count this hunt, '+trials[sigil]+' and win.';
  return tally+(stormCredit(member,now).eligible?'Move complete. Win while your roll is active.':'Move complete. Deal damage again to qualify for the win.');
 }
 if(ready)return tally+(member?'Finish the hunt to awaken '+name+'.':'Ready to awaken at South meadow.');
 const shards=Math.max(0,AWAKEN.shards-record.shards),prisms=Math.max(0,AWAKEN.prisms-record.prisms);
 const missing=[shards?shards+' shard'+(shards===1?'':'s'):'',prisms?prisms+' prism':''].filter(Boolean);
 return tally+'Still needed for awakening · '+missing.join(' and ')+'.';
}
