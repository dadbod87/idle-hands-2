// Traverse each full solo build in sequence with real field saves. Counters
// are assumed to land. This exercise tests progression, not player timing.
import assert from 'node:assert/strict';
import {readPumpworks,savePumpworks,soloTrainingPoints} from '../../src/game/pumpworks.ts';
import {trainingPlans,trainingRoute,previewTraining} from '../../src/game/training-preview.ts';
import {allocatedPoints,trainingHealth} from '../../src/game/adventurer-attributes.ts';

const tally={routes:0,writes:0,stale:0,combatRefusals:0,refunds:0};
const depth=Number(process.argv[2]??1);
assert.ok(Number.isInteger(depth)&&depth>=1&&depth<=4);
let raw=null;
const storage={getItem:()=>raw,setItem:(_,value)=>{raw=value;}};
function load(){
 const read=readPumpworks(storage);
 assert.ok(read.ok,read.message);
 return read.state;
}
function submit(action,place){
 const old=raw;
 const reply=savePumpworks(storage,old,action,place,1000);
 assert.ok(reply.ok,action+' '+reply.message);
 tally.writes++;
 const state=load();
 assert.equal(reply.state.revision,state.revision);
 assert.ok(allocatedPoints(state.training)<=soloTrainingPoints(state));
 assert.ok(state.health<=trainingHealth(state.training));
 const fresh=raw;
 assert.equal(savePumpworks(storage,old,action,place,1001).ok,false);
 assert.equal(raw,fresh);
 tally.stale++;
 return state;
}
function build(goal){
 let state=load();
 const earned=soloTrainingPoints(state);
 const plan=trainingRoute(state,earned,goal,true);
 assert.ok(plan);
 for(const action of plan.actions){
  assert.ok(previewTraining(state,earned,action,true));
  if(action.startsWith('untrain'))tally.refunds++;
  state=submit(action,'training');
 }
 assert.equal(allocatedPoints(state.training),earned);
 for(const k of Object.keys(goal))assert.equal(state.training[k]??0,goal[k]);
}
function fight(wet=false){
 let s=submit('begin','arena');
 const last=raw;
 assert.equal(savePumpworks(storage,raw,'train-strength','training',1002).ok,false);
 assert.equal(last,raw);
 tally.combatRefusals++;
 if(wet)s=submit('guard','arena');
 while(s.fight)s=submit('counter','arena');
 return s;
}
function revisit(left){
 const before=raw;
 for(const choice of trainingPlans(3)){
  raw=before;
  submit('double-time','bench');
  build(choice);
  const s=fight(left%2===0);
  assert.equal(s.timeCard,left===depth&&left%2===0?'double':'spotless');
  if(left===1){
   assert.equal(s.timeCard,'spotless');
   tally.routes++;
  }else revisit(left-1);
 }
}
submit('issue','locker');
fight();
submit('report','desk');
const survey=raw;
for(const first of trainingPlans(1))for(const shiftFirst of [false,true]){
 raw=survey;
 build(first);
 submit(shiftFirst?'overtime':'rematch','bench');
 fight();
 const second=raw;
 for(const choice of trainingPlans(2)){
  raw=second;
  build(choice);
  submit(shiftFirst?'rematch':'overtime','bench');
  fight();
  assert.equal(soloTrainingPoints(load()),3);
  revisit(depth);
 }
 console.log(JSON.stringify({first,shiftFirst,depth,...tally}));
}
assert.equal(tally.routes,36*7**depth);
