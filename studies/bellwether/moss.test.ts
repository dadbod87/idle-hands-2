import test from 'node:test';
import assert from 'node:assert/strict';
import {act,empty,type Move} from './coast.ts';
import {sponsorLog} from './orders-fixture.ts';
import {arrived,budget,par,route,trailCost,trees} from './moss.ts';

test('Mossbank needs the chart and a ledger, then rejects jumps, early delivery and unearned plants',()=>{
 const s=sponsorLog(1).s;
 for(const locked of [empty(),{...s,book:0},{...s,survey:[0,1]}])assert.equal(act(locked,{type:'trail',id:1}),locked);
 for(const m of [{type:'plant',id:0},{type:'trail',id:11},{type:'trail',id:1.5},{type:'rewind'},{type:'deliver',roll:0,round:0}] as Move[])assert.equal(act(s,m),s);
 const step=act(s,{type:'trail',id:1});
 assert.equal(act(step,{type:'trail',id:2},s.rev),step);
 assert.deepEqual(act(step,{type:'rewind'}).moss,s.moss);
 assert.deepEqual(act(step,{type:'restart'}).moss,s.moss);
});
test('All 10 routes remain solvable, pay once, guarantee a full collection under worst rolls and replay',()=>{
 const log=sponsorLog(1);
 let s=log.s;
 const doIt=(m:Move)=>{const next=act(s,m);assert.notEqual(next,s);log.moves.push(m);s=next};
 for(let r=0;r<30;r++){
  const path=route(r);
  assert.equal(trailCost(r,path),par(r));
  assert(par(r)<=budget(r));
  for(const id of path.slice(1))doIt({type:'trail',id});
  assert(arrived(s.moss.path,r));
  const delivery={type:'deliver',round:r,roll:99} as const;
  for(const roll of [-1,100,1.1])assert.equal(act(s,{...delivery,roll}),s);
  assert.equal(act(s,{...delivery,round:r+1}),s);
  const stock=s.stock[r%3];
  doIt(delivery);
  assert.equal(s.stock[r%3],stock+1);
  assert.equal(act(s,delivery),s);
  if(!r)assert.equal(s.moss.planted,0);
  if(r===20)assert.equal(new Set(s.moss.seeds).size,trees.length);
 }
 doIt({type:'plant',id:5});
 assert.equal(s.moss.best,30);
 assert.deepEqual(log.moves.reduce((state,m)=>act(state,m),empty()),s);
});
test('Fog charges before shifting, light cannot go negative and the last move is reversible',()=>{
 let s=sponsorLog(1).s;
 for(let i=0;i<15;i++){
  const n=act(s,{type:'trail',id:i%2?0:1});
  if(n===s)break;
  s=n;
 }
 assert(trailCost(0,s.moss.path)<=budget(0));
 assert(s.moss.path.length<=budget(0)+1);
 assert.notEqual(act(s,{type:'rewind'}),s);
});

test('Only delivered detours are inked. A full journal grants a reversible estate carving once.',()=>{
 let s=sponsorLog(1).s;
 assert.equal(act(s,{type:'owl',show:true}),s);
 const off=act(s,{type:'trail',id:4});
 assert.deepEqual(act(off,{type:'rewind'}).moss.sketches,[]);
 for(let r=0;r<10;r++){
  for(const id of route(r).slice(1))s=act(s,{type:'trail',id});
  s=act(s,{type:'deliver',round:r,roll:99});
  if(!r)assert.deepEqual(s.moss.sketches,[5,7]);
  if(r===6){
   assert.equal(s.moss.owl,true);
   s=act(s,{type:'owl',show:false});
  }
 }
 assert.equal(new Set(s.moss.sketches).size,10);
 assert.equal(s.moss.sketches.length,10);
 assert.equal(s.moss.owl,false);
 assert.equal(act(s,{type:'owl',show:true}).moss.owl,true);
});
