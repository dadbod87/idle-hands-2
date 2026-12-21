import {test} from 'node:test';
import assert from 'node:assert/strict';
import {act,empty,type Move} from './coast.ts';
import {readCast,shoals} from './angling.ts';

test('a unique reachable cast per tide, with no cost for a miss or reward for replay',()=>{
 let state=empty();
 const survey:Move={type:'survey',id:1};
 assert.equal(act(state,{type:'cast',id:3,round:0}),state);
 state=act(state,survey);
 const moves:Move[]=[survey];
 const stock=state.stock;
 for(let round=0;round<shoals.length;round++){
  const lanes=[1,2,3,4,5];
  const answers=lanes.filter(i=>readCast(round,i)?.caught);
  assert.equal(answers.length,1);
  for(const id of [0,6,1.5,NaN,...lanes.filter(i=>!answers.includes(i))]){
   assert.equal(act(state,{type:'cast',id,round}),state);
  }
  const move:Move={type:'cast',id:answers[0],round};
  assert.equal(act(state,move,state.rev-1),state);
  state=act(state,move);moves.push(move);
  assert.equal(state.released,round+1);
  assert.equal(act(state,move),state);
  assert.equal(state.relics,Number(round===2));
 }
 assert.deepEqual(state.stock,stock);
 assert.equal(act(state,{type:'cast',round:3,id:1}),state);
 assert.deepEqual(moves.reduce((s,m)=>act(s,m),empty()),state);
});
