import assert from 'node:assert/strict';
import test from 'node:test';
import {
 claimStudyPrize,DIAL_DROP_CHANCE,GUARANTEED_WIN,makeRewardStudy,recordStudyWin,
} from '../src/design/collector-reward-routes.ts';

test('Collector study awards a lucky drop only once and keeps replay results',()=>{
 const first=recordStudyWin(makeRewardStudy(),'win-1',DIAL_DROP_CHANCE/2);
 assert.equal(first.receipt.outcome,'dial');
 assert.equal(first.state.owned.dial,true);
 const second=recordStudyWin(first.state,'win-2',0);
 assert.equal(second.receipt.outcome,'salvage');
 assert.deepEqual(recordStudyWin(second.state,'win-1',0.99),{state:second.state,receipt:first.receipt});
 assert.equal(claimStudyPrize(second.state,'dial',true),second.state);
});

test('Collector study turns a streak of misses into a separate recovery award',()=>{
 let state=makeRewardStudy();
 for(let win=1;win<=GUARANTEED_WIN;win++){
  const result=recordStudyWin(state,'win-'+win,DIAL_DROP_CHANCE);
  state=result.state;
  assert.equal(state.marks,win);
  assert.equal(state.owned.dial,undefined);
  assert.equal(result.receipt.outcome,win===GUARANTEED_WIN?'recovery-ready':'mark');
  if(win<GUARANTEED_WIN)assert.equal(claimStudyPrize(state,'dial',true),state);
 }
 const capped=recordStudyWin(state,'win-extra',0);
 assert.equal(capped.receipt.outcome,'recovery-ready');
 assert.equal(capped.state.marks,GUARANTEED_WIN);
 const obtained=claimStudyPrize(capped.state,'dial',true);
 assert.equal(obtained.owned.dial,true);
 assert.equal(claimStudyPrize(obtained,'dial',true),obtained);
});

test('Forge and quest study prizes require their own objective and persist alongside the dial',()=>{
 const initial=makeRewardStudy();
 assert.equal(claimStudyPrize(initial,'lantern',false),initial);
 assert.equal(claimStudyPrize(initial,'pin',false),initial);
 const crafted=claimStudyPrize(initial,'lantern',true);
 const quest=claimStudyPrize(crafted,'pin',true);
 const dropped=recordStudyWin(quest,'first-win',0).state;
 assert.deepEqual(dropped.owned,{lantern:true,pin:true,dial:true});
 assert.deepEqual(initial.owned,{});
 assert.throws(()=>recordStudyWin(initial,'',0),RangeError);
 assert.throws(()=>recordStudyWin(initial,'test',NaN),RangeError);
 assert.equal(recordStudyWin(initial,'__proto__',0).receipt.outcome,'dial');
});
