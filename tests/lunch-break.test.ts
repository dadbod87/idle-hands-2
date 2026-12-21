import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DIRECTIONS,POOLS,SIZE,lunchHint,startSwim,swim} from '../src/game/lunch-break.ts';

test('Lunch Break is solvable at par on every board with no wall clipping, wrapping or consumed scenery',()=>{
 for(const pool of POOLS){
  const before=JSON.stringify(pool);
  let state=startSwim(pool);
  assert.equal(new Set([state.at,...pool.lunch,...pool.rocks]).size,1+pool.rocks.length+pool.lunch.length);
  for(let i=0;i<pool.par;i++){
   const direction=lunchHint(pool,state);
   assert(direction,pool.name);
   const next=swim(pool,state,direction);
   assert(next);
   const vertical=direction==='up'||direction==='down';
   if(vertical)assert.equal(state.at%SIZE,next.at%SIZE);
   else assert.equal(Math.floor(state.at/SIZE),Math.floor(next.at/SIZE));
   assert(!pool.rocks.includes(next.at));
   assert.equal(swim(pool,next,direction),null);
   state=next;
  }
  assert.equal(state.left.length,0);
  assert.equal(state.moves,pool.par);
  assert.equal(lunchHint(pool,state),null);
  assert.equal(JSON.stringify(pool),before);
  for(const dir of DIRECTIONS)assert.equal(swim(pool,state,dir),null);
 }
});
test('Pass over food to collect it, stop at a rock, and allow a fresh board after a detour',()=>{
 const pool=POOLS[1],initial=startSwim(pool);
 assert.equal(swim(pool,initial,'left'),null);
 assert.equal(swim(pool,initial,'up')?.at,17);
 const end=swim(pool,{at:3,left:[8],moves:6},'down');
 assert.deepEqual(end,{at:23,left:[],moves:7});
 assert.deepEqual(startSwim(pool),initial);
 assert.equal(lunchHint({...pool,rocks:[17,21,23]},initial),null);
});

import {resumePool} from '../src/game/lunch-break.ts';
test('A pool can resume and undo legal strokes but a malformed bookmark never supplies a board',()=>{
 const turn=resumePool('1:ru');
 assert.equal(turn.round,1);
 assert.equal(turn.state.moves,2);
 assert.equal(turn.history.length,2);
 assert.deepEqual(turn.history[1],resumePool('1:r').state);
 assert.deepEqual(resumePool('0:ul').state.left,[]);
 for(const value of [null,'5:u','1:uu','0:l','0:ulr','0:lr','1:x','1:'+'ud'.repeat(257)]){
  assert.deepEqual(resumePool(value),resumePool('0:'));
 }
});
