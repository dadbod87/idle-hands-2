import {test} from 'node:test';
import assert from 'node:assert/strict';
import {biscuitDeed,biscuitKey,biscuitProgress,inquiries,testimony} from '../src/game/biscuit-inquest.ts';

test('the biscuit tin needs all six actual signatures and all three findings for the current resident',()=>{
 assert.equal(inquiries.length*2,testimony.length);
 assert.notEqual(biscuitKey('Pip'),biscuitKey('Pip:2'));
 for(let mask=0;mask<64;mask++){
  const signed=Array.from({length:6},(_,i)=>Boolean(mask&(1<<i)));
  const firstMissing=signed.indexOf(false);
  for(const record of ['','1','10','102']){
   const expected=Math.min(record.length,firstMissing<0?3:Math.floor(firstMissing/2));
   const progress=biscuitProgress(signed,record);
   assert.equal(progress.solved,expected);
   assert.equal(biscuitDeed(signed,record).earned,expected===3);
   assert.ok(progress.missing.every(i=>!signed[i]));
  }
  for(const wrong of ['wrong','1021','01','201','102\n',null]){
   assert.equal(biscuitProgress(signed,wrong).solved,0);
  }
 }
});

import {guestRecollection} from '../src/game/biscuit-inquest.ts';
test('town guest stories require their own signature and only remember supported rulings',()=>{
 for(const [id,seat] of [['courier',0],['caretaker',2],['clerk',3]] as const){
  const all=Array<boolean>(6).fill(true);
  assert.equal(guestRecollection(id,all.map((_,i)=>i!==seat),'102'),undefined);
  const stories=['','1','10','102'].map(raw=>guestRecollection(id,all,raw)!);
  assert.equal(new Set(stories.map(s=>s.line)).size,4);
  assert.deepEqual(stories.map(s=>s.closed),[false,false,false,true]);
  assert.deepEqual(guestRecollection(id,all,'999'),stories[0]);
  all[1]=false;
  const prior=guestRecollection(id,all,'102')!;
  assert.equal(prior.line,stories[0].line);
  assert.deepEqual(prior.missing,[1]);
  assert.equal(prior.closed,false);
 }
 assert.equal(guestRecollection('cafe',Array(6).fill(true),'102'),undefined);
});

import {biscuitNest} from '../src/art/biscuit-nest.ts';
test('the final tin contains six sleepers and no external assets',()=>{
 const art=biscuitNest();
 assert.equal(art,biscuitNest());
 assert.deepEqual(Array.from(art.matchAll(/data-sleeper="(\d+)"/g),m=>Number(m[1])),[0,1,2,3,4,5]);
 assert.doesNotMatch(art,/NaN|undefined|<script|<image|href=|url\(/);
});
