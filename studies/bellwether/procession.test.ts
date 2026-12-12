import {sponsorLog} from './orders-fixture.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {act,empty,type State,type Move} from './coast.ts';
import {layout,packed,sponsors,boats,name} from './procession.ts';

test('5000 stowage plans have a connected answer and immovable cargo',()=>{
 const seen=new Set();
 for(let n=0;n<5000;n++){
  const {answer,clues}=layout(n);
  assert(packed(n,answer));
  seen.add(clues.join(','));
  assert(!packed(n,clues));
  assert(!packed(n,answer.slice(1)));
  for(const c of [-2,0,1,2,3]){
   const bad=[...answer];bad[clues.indexOf(c)]=(c+1)%4;
   assert(!packed(n,bad));
  }
 }
 assert(seen.size>4900);
});
test('stowage accepts another connected solution and rejects disconnected swaps',()=>{
 let alternate=false,disconnected=false;
 for(let n=0;n<50;n++){
  const {answer,clues}=layout(n);
  for(const [i,c] of clues.entries())for(const [j,d] of clues.entries()){
   if(i>=j||c!==-1||d!==-1||answer[i]===answer[j])continue;
   const copy=[...answer];[copy[i],copy[j]]=[copy[j],copy[i]];
   if(packed(n,copy))alternate=true;else disconnected=true;
  }
 }
 assert(alternate&&disconnected);
});
test('ledger sponsorship survives replay, cannot be spent twice and never takes a design',()=>{
 const {s:early}=sponsorLog(2);
 const first:Move={type:'launch',round:0,bonus:2,cells:layout(0).answer};
 assert.equal(act(early,first),early);
 const {s,moves}=sponsorLog(18);
 let state:State=s;
 assert.equal(act(s,{type:'moor',id:0}),s);
 assert.equal(act(s,{...first,bonus:-1}),s);
 assert.equal(act(s,{...first,cells:[]}),s);
 assert.equal(new Set(Array.from({length:boats},(_,i)=>name(i))).size,boats);
 for(let round=0;round<16;round++){
  const move:Move={...first,round,cells:layout(round).answer};
  const after=act(state,move);
  assert.equal(after.stock[2],state.stock[2]+1);
  assert.equal(after.fleet.moored,round%boats);
  assert.equal(act(after,move),after);
  assert.equal(act(state,move,state.rev-1),state);
  moves.push(move);state=after;
 }
 assert.equal(sponsors(18,state.fleet),0);
 assert.equal(act(state,{...first,round:16,cells:layout(16).answer}),state);
 assert.deepEqual(state.designs,s.designs);
 assert.deepEqual(JSON.parse(JSON.stringify(moves)).reduce((a:State,m:Move)=>act(a,m),empty()),state);
 assert.equal(act(act(state,{type:'moor',id:-1}),{type:'moor',id:11}).fleet.moored,11);
});
