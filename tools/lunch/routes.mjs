import assert from 'node:assert/strict';
import {DIRECTIONS,SIZE,startSwim,swim,lunchHint} from '../../src/game/lunch-break.ts';
import {HIGH} from './high-tide.mjs';

for(const pool of HIGH){
 const cells=[...pool.rocks,...pool.lunch,startSwim(pool).at];
 assert.equal(new Set(cells).size,cells.length);
 assert(cells.every(n=>Number.isInteger(n)&&n>=0&&n<SIZE*SIZE));
 // Count paths only along increasing shortest distances. Multiple
 // sandwiches can be picked up on the same stroke.
 const key=s=>[s.at,...s.left].join(',');
 const start=startSwim(pool);
 const queue=new Map([[key(start),{state:start,routes:1}]]);
 let shortest=Infinity,solutions=0;
 for(const {state,routes} of queue.values()){
  if(!state.left.length){
   shortest=Math.min(shortest,state.moves);
   if(state.moves===shortest)solutions+=routes;
   continue;
  }
  assert(lunchHint(pool,state),pool.name+' can strand a seal');
  for(const d of DIRECTIONS){
   const after=swim(pool,state,d);
   if(!after)continue;
   const old=queue.get(key(after));
   if(!old)queue.set(key(after),{state:after,routes});
   else if(old.state.moves===after.moves)old.routes+=routes;
  }
 }
 assert.equal(shortest,pool.par);
 assert.equal(solutions,1);
 console.log(pool.name,queue.size,'states, one solution in',shortest);
}
