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

import {hollowFooting} from '../src/art/hollow-count.ts';
import {RUSH_RADIUS,briarThreat} from '../src/game/briar-hollow.ts';

test('footing tracks the current boots and the actual locked sweep and round rush ends until impact',()=>{
 const from={x:12,y:8},target={x:12,y:10};
 for(const kind of ['sweep','lunge'] as const){
  const warning={from,target,kind};
  const foe={phase:'warning',position:from,health:7,warning,until:1000} as const;
  for(const x of [10,11.3,12,12.7,13.2,14])for(const y of [7.8,8.4,9,10,10.25,11]){
   const feet={x,y};
   assert.equal(hollowFooting(foe,feet,999),briarThreat(feet,warning)?'inside':'clear');
  }
  if(kind==='lunge'){
   assert.equal(hollowFooting(foe,{x:12,y:10+RUSH_RADIUS-.01},999),'inside');
   assert.equal(hollowFooting(foe,{x:12,y:10+RUSH_RADIUS+.01},999),'clear');
  }
  assert.equal(hollowFooting(foe,target,1000),'none');
  assert.equal(hollowFooting(foe,{x:12,y:30},999),'none');
  assert.equal(hollowFooting({...foe,phase:'opening'},target,999),'none');
 }
});
