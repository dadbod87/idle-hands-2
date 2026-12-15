import {test} from 'node:test';
import assert from 'node:assert/strict';
import {TerrainWindow,windowFor} from '../tools/wilderness/window.mjs';

test('a missing visible neighbor wins over speculative mounted travel',()=>{
 assert.deepEqual(windowFor(34,15,10).slice(0,3),[1,0,2]);
 assert.deepEqual(windowFor(62,-15,10).slice(0,3),[1,2,0]);
});
test('a failed load stalls only the affected boundary, permits retreat and cannot spin',()=>{
 const cache=new TerrainWindow(),disposed=[];
 let requests=0;
 const build=k=>{
  if(k===1&&requests++===0)throw Error('unavailable');
  return {key:k};
 };
 const travel=(x,v,t)=>cache.update(x,v,6,t,build,tile=>disposed.push(tile.key));
 assert(travel(15,5,0));
 assert(travel(16,5,20));
 assert.equal(cache.failures,1);
 assert(travel(16,5,40));
 assert(cache.cells.has(-1));
 assert(!travel(27,5,100));
 assert(travel(24,-5,120));
 assert.equal(requests,1);
 assert(travel(27,5,1100));
 assert.equal(requests,2);
 cache.clear(tile=>disposed.push(tile.key));
 cache.clear(tile=>disposed.push(tile.key));
 assert.deepEqual(disposed.sort(),[-1,0,1]);
 assert.equal(cache.releases,cache.builds);
 assert.equal(cache.retryAt.size,0);
});
test('rapid reversal reuses an already painted surface before the return cache expires',()=>{
 const cache=new TerrainWindow(),release=()=>{},build=k=>({key:k});
 for(let t=0;t<10;t++)cache.update(15,5,6,t,build,release);
 const original=cache.cells.get(0).value;
 cache.update(80,15,6,500,build,release);
 cache.update(15,-15,6,900,build,release);
 assert.equal(cache.cells.get(0).value,original);
 cache.update(80,15,6,5000,build,release);
 assert(!cache.cells.has(0));
});
