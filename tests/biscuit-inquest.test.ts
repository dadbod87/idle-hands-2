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
