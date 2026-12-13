import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SoloBout} from '../tools/briar/session.ts';
import {briarStrikeInReach,counterSteps} from '../src/game/briar-hollow.ts';

const idle={x:0,y:0};
function play(bout:SoloBout,ms:number,avoid=true){
 bout.walk({x:12.5,y:10});
 let answered=0,seen=0,order='';
 for(let t=0;t<40000&&!bout.done;t+=ms){
  bout.tick(ms,idle);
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
