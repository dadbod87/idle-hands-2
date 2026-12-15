import {test} from 'node:test';
import assert from 'node:assert/strict';
import {brookLevel,streamSamples} from '../src/audio/brook.ts';

test('the same current runs under both bridge landings, with a quiet edge',()=>{
 assert.equal(brookLevel('square',{x:25.5,y:12.6}),1);
 assert.equal(brookLevel('trail',{x:9,y:22}),1);
 assert.equal(brookLevel('workshop',{x:9,y:22}),0);
 assert.equal(brookLevel('square'),0);
 assert.equal(brookLevel('trail',{x:9,y:NaN}),0);
 let last=1;
 for(let i=0;i<=90;i++){
  const level=brookLevel('trail',{x:9,y:24-i/10});
  assert.ok(level<=last&&last-level<=.0625);
  last=level;
 }
 assert.equal(last,0);
});

test('the water loop is audible, bounded and joins at zero',()=>{
 const pcm=streamSamples();
 assert.equal(pcm.length,72000);
 assert.ok(!pcm[0]&&!pcm.at(-1));
 assert.ok(pcm.every(s=>Math.abs(s)<1));
 const rms=Math.sqrt(pcm.reduce((sum,s)=>sum+s*s,0)/pcm.length);
 assert.ok(rms>.08&&rms<.22);
});
