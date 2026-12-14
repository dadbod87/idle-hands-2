import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PaceTrail} from '../tools/briar/pace-trail.ts';
import {SoloBout} from '../tools/briar/session.ts';
import {briarStrikeInReach,counterSteps} from '../src/game/briar-hollow.ts';

const idle={x:0,y:0};
function play(bout:SoloBout,ms:number,avoid=true,sample?:()=>void){
 bout.walk({x:12.5,y:10});
 let answered=0,seen=0,order='';
 for(let t=0;t<40000&&!bout.done;t+=ms){
  bout.tick(ms,idle);sample?.();
  const {field,serverAt}=bout.view(),{foe}=field;
  if(foe.warning&&foe.until!==answered){
   if(!seen)seen=serverAt;
   if(serverAt-seen>=400){
    order+=foe.warning.kind==='sweep'?'S':'R';
    if(avoid)bout.walk(bout.acorn??counterSteps(foe.warning)[0]!);
    answered=foe.until;seen=0;
   }
  }
  if(foe.phase==='opening'&&serverAt>=field.readyAt!&&briarStrikeInReach(field.player,foe.position))bout.act('strike');
 }
 return order;
}
for(const [index,expected] of ['RRSS','RSRS','RSSR','SRRS','SRSR','SSRR'].entries()){
 test('Paw shuffle · '+expected+' can be read, countered and replayed without advancing the appeal',()=>{
  for(const ms of [16,33,50,80]){
   const bout=new SoloBout(()=>assert.fail('practice leaked into court record'));
   bout.startShuffle(index);
   assert.equal(play(bout,ms),expected);
   assert.equal(bout.state.foe.health,0);
   assert.match(bout.report!.summary,/Untouched/);
   assert.deepEqual(bout.newRibbons,['Well dealt']);
   assert.equal(bout.replay(),true);
   bout.setSlow(true);
   assert.equal(play(bout,ms),expected);
   assert.deepEqual(bout.newRibbons,[]);
   assert.match(bout.report!.streak,/Best 2/);
   bout.startShuffle();
   assert.notEqual(play(bout,ms),expected);
   bout.start('bear');
   assert.equal(bout.shuffled,false);
   assert.equal(bout.state.pairStep,undefined);
  }
 });
}
test('A missed pair repeats and a loss earns no ribbon',()=>{
 const bout=new SoloBout();
 bout.startShuffle(2);
 assert.equal(play(bout,33,false),'RRR');
 assert.equal(bout.state.health,0);
 assert.equal(bout.lastHit?.warning.kind,'lunge');
 assert.match(bout.report!.summary,/Defeat/);
 assert.deepEqual(bout.newRibbons,[]);
 assert.ok(bout.replay());
 assert.equal(play(bout,33),'RSSR');
 assert.match(bout.report!.streak,/Best 1/);
});

test('Acorn audit pays once per card, with separate practice records',()=>{
 for(let i=0;i<6;i++)for(const ms of [16,33,50,80]){
  const bout=new SoloBout(()=>assert.fail('audit wrote a court record'));
  bout.startShuffle(i,true);
  const hand=play(bout,ms);
  assert.equal(bout.acorns,4);
  assert.deepEqual(bout.newRibbons,['Nut accountant']);
  assert.match(bout.report!.streak,/4\/4/);
  assert.ok(bout.replay());
  assert.equal(bout.acorns,0);
  bout.setSlow(true);
  assert.equal(play(bout,ms),hand);
  assert.equal(bout.acorns,4);
  assert.deepEqual(bout.newRibbons,[]);
  bout.startShuffle(i);
  assert.equal(bout.acorns,0);
  play(bout,ms);
  assert.deepEqual(bout.newRibbons,['Well dealt']);
  assert.match(bout.report!.streak,/Best 1/);
 }
});

test('Leaving court returns the acorns and a missed dodge never pays',()=>{
 const bout=new SoloBout();
 bout.startShuffle(0,true);
 bout.walk({x:12.5,y:10});
 for(let i=0;i<300&&!bout.acorns;i++){
  bout.tick(33,idle);
  if(bout.acorn)bout.walk(bout.acorn);
 }
 assert.equal(bout.acorns,1);
 for(let i=0;i<100&&bout.acorns;i++)bout.tick(33,{x:0,y:1});
 assert.equal(bout.acorns,0);
 bout.startShuffle(0,true);
 play(bout,33,false);
 assert.equal(bout.acorns,0);
 assert.deepEqual(bout.newRibbons,[]);
});

test('Optional centering respects the chosen side, outside taps and chalk-free rules',()=>{
 for(const bare of [false,true]){
  const bout=new SoloBout();
  if(bare)bout.startCircuit(true);
  bout.walk({x:12.5,y:10});
  for(let i=0;i<250&&!bout.state.foe.warning;i++)bout.tick(20,idle);
  const marks=counterSteps(bout.state.foe.warning!);
  assert.equal(marks.length,2);
  for(const mark of marks){
   for(const dx of [.34,.52]){
    const off={x:mark.x+dx,y:mark.y};
    for(const assist of [false,true]){
     bout.tap(off,assist);
     assert.deepEqual(bout.destination?.point,!bare&&assist&&dx<.48?mark:off);
    }
   }
  }
 }
});

import {PawCourt,verdict} from '../tools/briar/paw-court.ts';
test('Paw court seats receive the same deal, pace and fresh resources on every handover',()=>{
 for(let deal=0;deal<6;deal++)for(const slow of [true,false])for(const ms of [16,33,50,80]){
  const court=new PawCourt(deal,slow);
  assert.equal(court.handOver(),false);
  const first=court.bout;
  const order=play(first,ms);
  assert.equal(order.length,4);
  assert.equal(court.finished,false);
  assert.equal(court.handOver(),true);
  assert.notEqual(first,court.bout);
  assert.equal(court.seat,2);
  assert.equal(court.bout.slow,slow);
  assert.equal(court.bout.newRibbons.length,0);
  assert.equal(play(court.bout,ms),order);
  assert.equal(court.finished,true);
  assert.equal(court.handOver(),false);
  assert.match(court.board,/^Draw/);
  assert.match(court.board,/Player 2 · Won · 2 counters · 0 hits/);
 }
});
test('Paw court resolves defeats, counters, damage and the disputed oatcake in order',()=>{
 const match=new PawCourt(0,false);
 play(match.bout,33,false);
 assert.ok(match.handOver());
 play(match.bout,33);
 assert.match(match.board,/Player 2 wins on a clear/);
 const a={win:true,counters:2,hits:1,snack:false};
 assert.match(verdict(a,{...a,hits:2,snack:true}),/Player 1 wins on fewer hits/);
 assert.match(verdict(a,{...a,snack:true}),/Player 2 wins on keeping/);
 assert.match(verdict({...a,win:false,counters:1},{...a,win:false,counters:0}),/Player 1 wins on more counters/);
 assert.throws(()=>new PawCourt(6,false));
});

import {Casebook} from '../tools/briar/casebook.ts';
test('All six cases can be sealed, retried and resumed without credit from ordinary practice',()=>{
 const book=new Casebook();
 const bout=new SoloBout();
 for(let i=0;i<6;i++){
  assert.equal(book.next,i);
  bout.startCase(i);
  const hand=play(bout,33);
  assert.match(book.record(bout)!,/New seals · 3/);
  assert.equal(book.record(bout),undefined);
  assert.equal(book.count,(i+1)*3);
  assert.ok(bout.replay());
  assert.equal(play(bout,25),hand);
  assert.match(book.record(bout)!,/upheld/);
  bout.startCase(i);
  play(bout,33,false);
  assert.match(book.record(bout)!,/adjourned/);
  assert.equal(book.count,(i+1)*3);
  bout.startShuffle(i,true);
  play(bout,33);
  assert.equal(book.record(bout),undefined);
 }
 assert.equal(book.rank,'Chief Justice of Snacks');
});
test('The casebook merges new seals, refuses bad saves and tolerates blocked writes',()=>{
 const prior=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 let raw:string|null=null;
 let blocked=false;
 try{
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
   getItem:()=>raw,setItem:(_k:string,v:string)=>{if(blocked)throw Error();raw=v;},
  }});
  const book=new Casebook();
  book.sync();
  const b=new SoloBout();
  b.startCase(2);play(b,25);book.record(b);
  assert.equal(raw,null);
  raw='100000';book.sync(true);assert.equal(raw,'107000');
  const fresh=new Casebook();fresh.sync();assert.equal(fresh.count,4);
  raw='222222';book.sync(true);assert.equal(raw,'222222');
  assert.equal(book.saved,false);
  raw=null;blocked=true;book.sync(true);assert.equal(book.count,4);
  assert.match(book.saveNote,/unavailable/);
 }finally{
  if(prior)Object.defineProperty(globalThis,'localStorage',prior);
  else Reflect.deleteProperty(globalThis,'localStorage');
 }
});

test('Best trails compare the same case and speed, ignore mixed runs and never move the live traveler',()=>{
 const race=new PaceTrail(),game=new SoloBout();
 for(let i=0;i<6;i++)for(const slow of [false,true]){
  game.setSlow(slow);
  let saw=false;
  const record=()=>{
   race.observe(game);
   const path=race.trace(game);
   if(path?.length){
    saw=true;
    assert.ok(path.length<=5);
    assert.notEqual(path.at(-1),game.state.player);
   }
  };
  game.startCase(i);
  play(game,25,true,record);
  assert.equal(saw,false);
  assert.match(race.observe(game)!,/First win/);
  const best=race.best(i,slow);
  assert.match(best,/4.4 acorns/);
  assert.equal(race.observe(game),undefined);
  game.replay();
  play(game,25,true,record);
  assert.ok(saw);assert.match(race.observe(game)!,/Best/);
  game.replay();
  play(game,25,true,()=>{race.observe(game);race.changedSpeed(game);});
  assert.match(race.observe(game)!,/No time recorded/);
  assert.equal(race.best(i,slow),best);
  game.start('bear');
  assert.equal(race.trace(game),undefined);
 }
});
