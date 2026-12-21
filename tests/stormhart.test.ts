import {test} from 'node:test';
import assert from 'node:assert/strict';
import {awakening,awaken,movePower,stormPreview,stormCredit,GRACE,ABANDON,BEAT,MEADOW,REST,newStormReward,stormReceipt,emptyStorm,attune,fightStorm,stormPhase,stormView,type Storm,type Move} from '../src/game/stormhart.ts';

const place={room:'square',position:MEADOW.point};
const names=Array.from({length:10},(_,i)=>'crew-bea-'+(i+1));
function play(s:Storm,id:string,now:number,move:Move='spark',draw=(key:string)=>key===names[0] ? .1 : .9){
 const {hunt,beat}=stormPhase(s,now);
 const input={hunt,beat,move};
 const result=fightStorm(s,id,place,now,input,draw);
 assert(result);
 assert.equal(fightStorm(result,id,place,now,input,()=>assert.fail('redrew')),null);
 return JSON.parse(JSON.stringify(result)) as Storm;
}
for(const count of [1,2,3,10])test('shared hunt for '+count+' residents, one personal roll each',()=>{
 let s=emptyStorm(),rolls=0;
 const draw=(key:string)=>{rolls++;return key===names[0] ? .1 : .9;};
 for(let i=0;i<15&&!s.restUntil;i++){
  for(const [j,id] of names.slice(0,count).entries()){
   const now=i*BEAT;
   const act=stormPhase(s,now).surge?'shelter':j===0&&count>1?'echo':'spark';
   s=play(s,id,now,act,draw);
   if(s.restUntil)break;
  }
 }
 assert(s.restUntil>0);
 assert.equal(rolls,count);
 assert.equal(Object.keys(s.records).length,count);
 for(const id of names.slice(0,count)){
  const view=stormView(s,id,s.restUntil-1,x=>x);
  assert.equal(view.record.wins,1);
  assert.equal(view.record.prisms,Number(id===names[0]));
  assert(!('records' in view));
 }
 assert.equal(stormView(s,'visitor',0,x=>x).record.wins,0);
 assert(!stormPhase(s,s.restUntil-1).ready);
 assert(stormPhase(s,s.restUntil).ready);
});
test('position, stale beats, support, surge, reconnect and abandonment',()=>{
 const [a,b]=names;
 const input={hunt:1,beat:0,move:'spark' as const};
 for(const p of [{...place,room:'workshop'},{room:'square',position:{x:0,y:0}}]){
  assert.equal(fightStorm(emptyStorm(),a,p,0,input,Math.random),null);
 }
 let s=play(emptyStorm(),a,0,'echo');
 assert.equal(fightStorm(s,b,place,0,{...input,move:'echo'},Math.random),null);
 assert.equal(fightStorm(s,b,place,BEAT,input,Math.random),null);
 s=play(s,b,0);assert.equal(s.fight!.hp,31);
 s=play(s,b,BEAT*2);assert.equal(s.fight!.hp,31);
 assert.equal(fightStorm(s,b,place,BEAT*3,{...input,beat:3},Math.random),null);
 s=play(s,a,BEAT*2,'shelter');assert.equal(s.fight!.hp,24);
 const later=BEAT*2+ABANDON;
 assert.equal(stormPhase(s,later).active,false);
 s=play(s,b,later);assert.equal(s.hunt,2);
 assert.equal(s.fight!.party[a],undefined);assert.deepEqual(s.records,{});
});
test('the fifth clear guarantees a prism, mastery strengthens shelter',()=>{
 let s=emptyStorm(),now=0;
 for(let hunt=1;hunt<=5;hunt++){
  for(let i=0;i<12;i++){
   const phase=stormPhase(s,now);
   const hp=s.fight?.hp??32;
   s=play(s,names[1],now,phase.surge?'shelter':'spark');
   if(!s.fight)break;
   if(phase.surge)assert.equal(hp-s.fight.hp,hunt>=4?8:7);
   now+=BEAT;
  }
  assert.equal(s.records[names[1]].wins,hunt);
  assert.equal(s.records[names[1]].prisms,hunt===5?1:0);
  now+=REST;
 }
});
test('earned sigils spend once, swap freely, survive a win and lock during a hunt',()=>{
 const id=names[0];
 let s=emptyStorm();
 s.records[id]={wins:9,shards:9,prisms:1,misses:0,lastHunt:0,lastRare:true};
 assert.equal(attune(s,id,{...place,room:'workshop'},0,'dawn',0),null);
 assert.equal(attune(s,names[1],place,0,'dawn',0),null);
 s=attune(s,id,place,0,'dawn',0)!;
 assert.equal(attune(s,id,place,0,'chorus',0),null);
 s=attune(s,id,place,0,'chorus',1)!;
 assert.equal(s.records[id].shards,5);
 const chorus=play(s,id,0,'echo');
 assert.equal(chorus.fight!.hp,29);
 assert.equal(attune(chorus,id,place,1,'dawn',2),null);
 s=attune(s,id,place,0,'aurora',2)!;
 assert.equal(s.records[id].prisms,0);
 const ward=play(play(s,id,0),id,BEAT*2,'shelter');
 assert.equal(ward.fight!.hp,18);
 s=attune(s,id,place,0,'dawn',3)!;
 assert.equal(s.records[id].shards,0);
 s=play(s,id,0);
 assert.equal(s.fight!.hp,25);
 for(let i=1;i<12&&s.fight;i++)s=play(s,id,i*BEAT,i%3===2?'shelter':'spark');
 assert.equal(s.records[id].wins,10);
 assert.equal(s.records[id].kit!.owned.length,3);
 assert.equal(s.records[id].shards,1);
});

import {meadowWatch,watchTitle} from '../src/game/stormhart.ts';
test('Meadow watch credits one eligible win per UTC day, keeps missed days and shares only earned titles',()=>{
 let s=emptyStorm();
 const day=86400000,id=names[0];
 function clear(at:number,echo:boolean){
  for(let i=0;i<20;i++){
   s=play(s,id,at+i*BEAT,i%3===2?'shelter':echo&&!i?'echo':'spark');
   if(!s.fight)return;
  }
  assert.fail('hunt never ended');
 }
 clear(0,false);
 assert.equal(s.records[id].seals,1);
 clear(180000,false);assert.equal(s.records[id].seals,1);
 clear(day,false);assert.equal(s.records[id].seals,1);
 clear(day+180000,true);assert.equal(s.records[id].seals,2);
 clear(5*day,true);assert.equal(s.records[id].seals,3);
 assert(meadowWatch(5*day+180000,s.records[id]).claimed);
 s=play(s,id,6*day);
 const other=stormView(s,names[1],6*day,x=>x);
 assert.equal(other.fight?.crew[0].title,'Raincaller');
 assert.equal(other.record.seals,undefined);
 assert(!('seals' in other.fight!.crew[0]));
 assert.equal(watchTitle(7),'Antler Keeper');assert.equal(watchTitle(14),'Voice of Thunder');
});

import {huntHealth,resolveCounter} from '../src/game/stormhart.ts';
test('Stormhart counters only the actor, blocks heal, surge knockdown persists across reconnect',()=>{
 const [a,b]=names;
 let s=play(emptyStorm(),a,0);
 assert.equal(s.fight!.party[a].health,88);
 s=play(s,b,0,'echo');
 assert.equal(s.fight!.party[b].health,94);
 assert.equal(s.fight!.party[a].health,88);
 assert.equal(stormView(s,b,0,x=>x).fight!.crew.some(c=>'health' in c),false);
 s=play(s,a,BEAT,'shelter');
 assert.equal(s.fight!.party[a].health,100);
 s=play(s,a,BEAT*2);
 assert.equal(s.fight!.party[a].health,64);
 s=play(s,a,BEAT*5);
 assert.equal(s.fight!.party[a].health,28);
 s=play(s,a,BEAT*8);
 const down=s.fight!.party[a];
 assert.equal(down.health,0);assert.equal(down.change,-28);
 assert.equal(huntHealth(down,10),0);
 assert.equal(fightStorm(s,a,place,10*BEAT,{hunt:1,beat:10,move:'shelter'},Math.random),null);
 assert.equal(huntHealth(down,11),60);
 s=play(s,a,BEAT*11,'shelter');
 assert.equal(s.fight!.party[a].health,80);
 assert.deepEqual(resolveCounter(92,'shelter',true),{health:100,change:8});
 assert.equal(s.fight!.party[b].health,94);
});

test('Echo into lightning Shelter spends the echo once and reports actual healing',()=>{
 const id=names[0];
 const state=play(emptyStorm(),id,0,'echo');
 const first=state.fight!;
 assert.equal(first.hp,30);
 assert.equal(first.party[id].health,94);
 const next=play(state,id,2*BEAT,'shelter').fight!;
 assert.equal(next.hp,19);
 assert.equal(next.echo,false);
 assert.equal(next.party[id].dealt,11);
 assert.equal(next.party[id].change,6);
 assert.equal(next.party[id].health,100);
});

test('a confirmed private drop is shown once and the receipt survives closing the meadow',()=>{
 const [a,b]=names;
 let s=play(emptyStorm(),a,0);
 const before=stormView(s,a,0,x=>x);
 const spectator=stormView(s,b,0,x=>x);
 for(let i=1;i<12&&s.fight;i++)s=play(s,a,i*BEAT,i%3===2?'shelter':'spark');
 const after=stormView(s,a,s.restUntil-REST,x=>x);
 assert.ok(after.record.finisherDamage);
 assert.deepEqual(newStormReward(before,after),{rare:true,seal:true});
 assert.equal(newStormReward(undefined,after),undefined);
 assert.equal(newStormReward(after,after),undefined);
 assert.equal(newStormReward(after,before),undefined);
 assert.equal(newStormReward(spectator,stormView(s,b,after.clock,x=>x)),undefined);
 const late=stormView(s,a,s.restUntil,x=>x);
 assert.equal(newStormReward(before,late),undefined);
 assert.match(stormReceipt(late.record),/Hunt 1.*shard.*rare prism.*watch seal/);
 assert.equal(stormReceipt(spectator.record),'');
});

test('a finishing move at low health cannot preview a knockout or overheal',()=>{
 const s=play(emptyStorm(),'a',0);
 s.fight!.hp=2;
 s.fight!.party.a.health=1;
 const view=stormView(s,'a',BEAT,id=>id);
 const hit=stormPreview(view,BEAT,'spark');
 assert.equal(hit.hint,'Finish');
 assert.equal(hit.dealt,2);
 assert.equal(hit.response.change,0);
 assert.equal(play(s,'a',BEAT,'spark').records.a.finisherDamage,2);
 assert.equal(stormPreview(view,BEAT,'shelter').hint,'Heal +12');
 const late=stormPreview(stormView(s,'b',BEAT,id=>id),BEAT,'spark');
 assert.equal(late.extra,9);
 assert.equal(late.remaining,7);
 assert.equal(late.hint,'Risk −12');
});
test('a support contribution refreshes personal credit, a missed spark does not',()=>{
 let s=play(emptyStorm(),'a',0,'echo');
 assert.equal(stormCredit(undefined,0).eligible,false);
 s=play(s,'a',BEAT,'shelter');
 const miss=play(s,'a',2*BEAT,'spark');
 const member=miss.fight!.party.a;
 assert.deepEqual(stormCredit(member,BEAT+GRACE-1),{eligible:true,seconds:1});
 assert.equal(stormCredit(member,BEAT+GRACE).eligible,true);
 assert.equal(stormCredit(member,BEAT+GRACE+1).eligible,false);
});
test('every legal preview matches the next confirmed exchange for arrivals, lightning and Echo',()=>{
 for(const hp of [1,4,7,20,32])for(const beat of [1,2,3])for(const primed of [true,false]){
  const s=play(emptyStorm(),'a',0,primed?'echo':'spark');
  s.fight!.hp=hp;
  for(const id of ['a','b'])for(const move of ['spark','shelter','echo'] as const){
   if(primed&&move==='echo')continue;
   const now=beat*BEAT;
   const preview=stormPreview(stormView(s,id,now,key=>key),now,move);
   const confirmed=play(s,id,now,move);
   assert.equal(confirmed.fight?.hp??0,preview.remaining);
   if(confirmed.fight){
    assert.equal(confirmed.fight.party[id].health,preview.response.health);
    assert.equal(confirmed.fight.party[id].dealt,preview.dealt);
   }else assert.equal(confirmed.records[id].finisherDamage,preview.dealt);
  }
 }
});

test('Aurora needs five qualifying victories and one purchase survives a gear swap',()=>{
 const id='Lantern';
 let s=emptyStorm();
 s.records[id]={wins:8,shards:12,prisms:2,misses:0,lastHunt:0,lastRare:true};
 s=attune(s,id,place,0,'aurora',0)!;
 const playHunt=(counter:boolean)=>{
  const start=s.restUntil;
  for(let i=0;i<40;i++){
   const move=i%3===2&&counter?'shelter':i%3===2?'echo':'spark';
   s=play(s,id,start+i*BEAT,move);
   if(!s.fight)return;
  }
  assert.fail('hunt stalled');
 };
 playHunt(false);
 assert.equal(awakening(s.records[id])?.wins,0);
 for(let i=0;i<5;i++){
  assert.equal(awaken(s,id,place,s.restUntil,'aurora',1),null);
  playHunt(true);
  assert.equal(awakening(s.records[id])?.wins,i+1);
 }
 const old=s.records[id];
 assert.equal(awaken(s,id,{...place,room:'workshop'},s.restUntil,'aurora',1),null);
 assert.equal(awaken(play(s,id,s.restUntil),id,place,s.restUntil,'aurora',1),null);
 const next=awaken(s,id,place,s.restUntil,'aurora',1)!;
 assert.equal(next.records[id].shards,old.shards-6);
 assert.equal(next.records[id].prisms,old.prisms-1);
 assert.equal(awaken(next,id,place,s.restUntil,'aurora',1),null);
 assert.equal(awaken(next,id,place,s.restUntil,'aurora',2),null);
 s=attune(next,id,place,s.restUntil,'dawn',2)!;
 assert.equal(awakening(s.records[id])?.wins,0);
 s=attune(s,id,place,s.restUntil,'aurora',3)!;
 assert(awakening(s.records[id])?.done);
 assert.equal(movePower('shelter',s.records[id],true,false),11);
 assert.equal(movePower('shelter',s.records[id],false,false),1);
});

test('Stormhart locks a private counter at the last cast and rewards a real dodge on lightning',()=>{
 const id=names[0],other=names[1],start=play(emptyStorm(),id,0);
 const aside={room:'square',position:{x:place.position.x+1.2,y:place.position.y}};
 const view=stormView(start,id,BEAT,String);
 assert.equal(stormPreview(view,BEAT,'spark',{...place.position,x:place.position.x+1.05}).response.change,-12);
 assert.equal(stormPreview(view,BEAT,'spark',aside.position).hint,'Dodge');
 const next=fightStorm(start,id,aside,BEAT,{hunt:1,beat:1,move:'spark'},()=>1)!;
 assert.equal(next.fight!.party[id].health,88);
 assert.equal(next.fight!.party[id].evaded,true);
 assert.deepEqual(next.fight!.party[id].mark,aside.position);
 assert.equal(JSON.stringify(stormView(next,other,BEAT,String)).includes('"mark"'),false);
 const surge=stormView(next,id,BEAT*2,String);
 assert.equal(stormPreview(surge,BEAT*2,'spark',aside.position).dealt,0);
 const preview=stormPreview(surge,BEAT*2,'spark',place.position);
 const dodge=play(next,id,BEAT*2).fight!.party[id];
 assert.equal(preview.dealt,4);
 assert.equal(dodge.health,preview.response.health);
 assert.equal(dodge.stun,0);
 assert.equal(dodge.dealt,preview.dealt);
 assert.equal(fightStorm(next,id,{...aside,position:{...aside.position,x:105}},BEAT*2,{hunt:1,beat:2,move:'spark'},()=>1),null);
 assert.equal(play(next,id,BEAT*2,'shelter').fight!.party[id].health,100);
});

test('older hunts set the first private mark without retroactive dodge credit and never take idle damage',()=>{
 const id=names[0],first=play(emptyStorm(),id,0);
 delete first.fight!.party[id].mark;
 delete first.fight!.party[id].evaded;
 const old=JSON.parse(JSON.stringify(first)) as Storm;
 const aside={room:'square',position:{x:place.position.x-1.3,y:place.position.y}};
 const view=stormView(old,id,BEAT,String);
 assert.equal(stormPreview(view,BEAT,'spark',aside.position).response.change,-12);
 const step=fightStorm(old,id,aside,BEAT,{hunt:1,beat:1,move:'spark'},()=>1)!;
 const me=step.fight!.party[id];
 assert.equal(me.evaded,false);
 assert.equal(me.health,76);
 assert.deepEqual(me.mark,aside.position);
 aside.position.x+=1.3;
 assert.notDeepEqual(me.mark,aside.position);
 assert.equal(fightStorm(step,id,aside,2*BEAT,{hunt:1,beat:1,move:'spark'},()=>1),null);
 assert.equal(stormView(step,id,BEAT+ABANDON-1,String).fight!.you.health,76);
 const fresh=stormPreview(stormView(step,id,BEAT+ABANDON,String),BEAT+ABANDON,'spark',aside.position);
 assert.equal(fresh.evaded,false);
 assert.equal(fresh.response.health,88);
});

import {stormActionTime} from '../src/game/stormhart.ts';
test('a spent move previews lightning and a stun previews the next legal action, including movement',()=>{
 const id=names[0];
 const start=play(emptyStorm(),id,0);
 const before=stormView(start,id,BEAT,String);
 assert.equal(stormActionTime(before,BEAT),BEAT);
 const second=play(start,id,BEAT);
 const spent=stormView(second,id,BEAT+25,String);
 const next=stormActionTime(spent,BEAT+25);
 assert.equal(next,2*BEAT);
 assert.match(stormPreview(spent,next,'spark',place.position).hint,/Stun/);
 assert.equal(stormPreview(spent,next,'spark',{...place.position,x:place.position.x-1.3}).hint,'Dodge');
 const stunned=play(second,id,next);
 const view=stormView(stunned,id,next,String);
 assert.equal(stormActionTime(view,next),4*BEAT);
 assert.equal(stormActionTime(view,3*BEAT+1),4*BEAT);
 assert.equal(stormActionTime(view,4*BEAT+1),4*BEAT+1);
 assert.equal(stormActionTime(stormView(stunned,names[1],next,String),next),next);
});

import {meadowTempo,meadowAdvice} from '../src/game/meadow-tempo.ts';
test('the meadow recovery line follows personal stun, clears between hunts and never signals ready early',()=>{
 const id=names[0];
 const begin=play(emptyStorm(),id,0);
 const first=stormView(begin,id,0,String);
 assert.deepEqual(meadowTempo(first,0),{waiting:true,percent:0});
 assert.deepEqual(meadowTempo(first,BEAT/2),{waiting:true,percent:50});
 assert.deepEqual(meadowTempo(first,BEAT-1),{waiting:true,percent:99});
 assert.deepEqual(meadowTempo(first,BEAT),{waiting:false,percent:100});
 const hit=play(begin,id,2*BEAT);
 const stagger=stormView(hit,id,2*BEAT,String);
 assert.deepEqual(meadowTempo(stagger,3*BEAT),{waiting:true,percent:50});
 assert.deepEqual(meadowTempo(stagger,4*BEAT),{waiting:false,percent:100});
 assert.deepEqual(meadowTempo(stagger,2*BEAT+ABANDON),{waiting:false,percent:0});
 assert.deepEqual(meadowTempo(stormView(hit,names[1],2*BEAT,String),2*BEAT),{waiting:false,percent:0});
});

import {meadowRefusal} from '../src/game/meadow-tempo.ts';
test('refused casts distinguish a late move from a spent turn and competing Echo',()=>{
 const [a,b]=names;
 const first=play(emptyStorm(),a,0,'echo');
 const echo={hunt:1,beat:0,move:'echo'};
 const view=stormView(first,b,0,String);
 assert.match(meadowRefusal(view,0,echo),/Spark or Shelter/);
 assert.equal(meadowRefusal(view,2*BEAT,echo),'Echo ready · Shelter +4');
 assert.match(meadowRefusal(stormView(first,a,0,String),0,echo),/Already acted/);
 assert.match(meadowRefusal(view,0,{...echo,beat:1,move:'spark'}),/Early move/);
 const next=play(first,b,0,'spark');
 const mine=stormView(next,b,BEAT,String);
 assert.equal(meadowRefusal(mine,BEAT,echo),'Late move · choose again');
 assert.match(meadowRefusal(mine,ABANDON,echo),/New hunt/);
 const hit=play(next,b,2*BEAT,'spark');
 assert.match(meadowRefusal(stormView(hit,b,2*BEAT,String),2*BEAT,echo),/Recover/);
 assert.match(meadowRefusal({...mine,restUntil:BEAT+REST,fight:undefined},BEAT,echo),/Hunt finished/);
 assert.match(meadowRefusal({...view,fight:{...view.fight!,crew:Array(10).fill(view.fight!.crew[0])}},0,echo),/Full party/);
});

import {sigilGuidance} from '../src/game/stormhart.ts';
test('sigil guidance keeps the current deed separate from saved wins and counts only missing materials',()=>{
 const id=names[0];
 let s=emptyStorm();
 const advice=(now=0)=>{
  const v=stormView(s,id,now,String);
  return sigilGuidance(v.record,v.fight?.you,now);
 };
 assert.match(advice(),/Earn 2 shards/);
 s.records[id]={wins:1,shards:1,prisms:0,misses:1,lastHunt:1,lastRare:false};
 assert.match(advice(),/1 more shard /);
 s.records[id].shards++;
 assert.match(advice(),/You can bind/);
 s=attune(s,id,place,0,'dawn',0)!;
 assert.match(advice(),/outside a lightning beat/);
 s=play(s,id,0);
 assert.match(advice(),/0 \/ 5 qualifying wins.*Move complete/);
 assert.match(advice(GRACE+1),/Deal damage again/);
 const record=s.records[id];
 record.kit!.practice={dawn:5};
 assert.match(advice(),/6 shards and 1 prism/);
 record.shards=6;
 assert.match(advice(),/· 1 prism\./);
 record.prisms=1;
 assert.match(advice(),/Finish the hunt/);
 delete s.fight;
 assert.match(advice(),/Ready to awaken/);
 s=awaken(s,id,place,0,'dawn',1)!;
 assert.match(advice(),/Dawn awakened/);
});

test('the footwork hint describes the next legal move for each private mark',()=>{
 assert.match(meadowAdvice('inside',false,false),/past the gold ring/);
 assert.match(meadowAdvice('inside',true,true),/Shelter/);
 assert.match(meadowAdvice('clear',true,false),/Stay clear.*Spark.*Shelter/);
 assert.match(meadowAdvice('clear',false,true),/Spark.*Echo/);
 assert.match(meadowAdvice('none',false,true),/Spark or Shelter/);
});
