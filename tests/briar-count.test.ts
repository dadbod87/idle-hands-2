import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hollowCount} from '../src/art/hollow-count.ts';
import {briarWindupMs} from '../src/game/briar-hollow.ts';

test('Each warning sheds one pair per beat, with a shared final 240 ms and no lingering impact marker',()=>{
 for(const kind of ['sweep','lunge'] as const){
  const span=briarWindupMs(kind==='sweep');
  for(const delta of [1000/144,16,33,50,100]){
   const counts=new Set<number>();
   for(let ms=span;ms>0;ms-=delta)counts.add(hollowCount(kind,ms));
   assert.deepEqual([...counts],[4,3,2,1]);
  }
  assert.equal(hollowCount(kind,240.001),2);
  assert.equal(hollowCount(kind,240),1);
  for(const time of [0,-1,Infinity,NaN])assert.equal(hollowCount(kind,time),0);
 }
 assert.equal(hollowCount(undefined,99),0);
});
