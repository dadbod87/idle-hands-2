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

test('a delayed response cannot overwrite a second visit or resurrect a discarded region',async()=>{
 const cache=new TerrainWindow(),pending=[],disposed=[];
 const release=x=>disposed.push(x);
 const build=(key,signal)=>new Promise(resolve=>pending.push({key,signal,resolve}));
 const travel=(x,t)=>cache.update(x,5,6,t,build,release);
 assert(!travel(15,0));
 assert(!travel(90,50));
 assert(pending[0].signal.aborted);
 assert(!travel(15,100));
 assert.equal(pending[0].key,pending[2].key);
 pending[2].resolve('second');
 pending[0].resolve('first');
 await Promise.resolve();
 assert(travel(15,120));
 assert.equal(cache.cells.get(0).value,'second');
 assert.deepEqual(disposed,['first']);
 cache.clear(release);
 pending[1].resolve('late');
 await Promise.resolve();
 assert.equal(cache.pending.size,0);
 assert.equal(cache.cells.size,0);
 assert.deepEqual(disposed,['first','second','late']);
});
test('a hung load times out, a failed retry backs off and a recovered surface is installed once',async()=>{
 const cache=new TerrainWindow(),attempts=[],disposed=[];
 const load=(key,signal)=>{
  if(key!==1)return key;
  attempts.push(signal);
  if(attempts.length===1)return new Promise(()=>{});
  if(attempts.length===2)return Promise.reject(Error('interruption'));
  return Promise.resolve(key);
 };
 const travel=t=>cache.update(30,15,6,t,load,v=>disposed.push(v));
 assert(!travel(0));assert(!travel(10));assert(!travel(3010));
 assert(attempts[0].aborted);
 assert(!travel(4009));assert.equal(attempts.length,1);
 assert(!travel(4010));await Promise.resolve();assert(!travel(4020));
 assert.equal(cache.failures,2);
 assert(!travel(5019));assert.equal(attempts.length,2);
 assert(!travel(5020));await Promise.resolve();assert(travel(5040));
 assert.equal(cache.cells.get(1).value,1);
 assert.equal(attempts.length,3);
});
test('clearing while a decoded surface awaits installation frees it once',async()=>{
 const cache=new TerrainWindow(),released=[];
 const release=x=>released.push(x);
 cache.update(16,5,6,0,async key=>key,release);
 await Promise.resolve();
 cache.clear(release);cache.clear(release);
 assert.deepEqual(released,[0]);
 assert.equal(cache.discarded,1);
});

test('a rebuilt road edge shares tree roots and grades into each adjacent landscape',async()=>{
 const {vergeTrees,vergeColor,side,end}=await import('../tools/wilderness/window.mjs');
 for(let k=1;k*side<end;k++){
  const edge=k*side*22;
  const overlaps=tree=>Math.abs(tree.x-edge)<=48;
  const west=vergeTrees(edge-side*22,edge).filter(overlaps);
  const east=vergeTrees(edge,edge+side*22).filter(overlaps);
  assert.deepEqual(east,west);
  for(let dx=-7;dx<=7;dx+=1/16){
   const a=vergeColor(k*side+dx),b=vergeColor(k*side+dx+1/16);
   assert(a.every((value,i)=>Math.abs(value-b[i])<=1));
  }
 }
});

test('a shrinking surface budget preserves the old view until the destination is ready',()=>{
 const cache=new TerrainWindow(),disposed=[];
 const travel=(x,t)=>cache.update(x,15,10,t,key=>key===10&&t<6000?null:key,k=>disposed.push(k));
 for(let i=0;i<6;i++)travel(32,i*20);
 assert(cache.cells.size>3);
 cache.budget=2;
 assert.equal(travel(326,4000),false);
 assert(cache.cells.has(0)&&cache.cells.has(1));
 assert(!disposed.includes(0)&&!disposed.includes(1));
 assert.equal(travel(326,6100),false); // One decoded cell per frame.
 assert(cache.cells.has(0)&&cache.cells.has(1));
 assert(travel(326,6110));
 assert(travel(326,6120));
 assert.equal(cache.cells.size,2);
 assert(cache.cells.has(9)&&cache.cells.has(10));
 assert.equal(disposed.length,new Set(disposed).size);
});
