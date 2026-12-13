import {test} from 'node:test';
import assert from 'node:assert/strict';
import {paperWindow,verdict} from '../tools/briar/press.ts';

test('the woodland print uses the centered playable area on portrait and landscape',()=>{
 for(const [width,height] of [[1280,670],[320,452],[667,375],[390,600],[2048,1536]] as const){
  const {x,y,w,h}=paperWindow(width,height);
  assert.ok(Math.abs(x+w/2-width/2)<1e-7);
  assert.ok(Math.abs(y+h/2-height/2)<1e-7);
  assert.ok(Math.abs(w/h-448/464)<1e-7);
  assert.ok(x>=-1e-6&&y>=-1e-6);
  assert.ok(Math.min(x,y)<1e-6);
 }
});
test('unsigned court commentary changes with the win',()=>{
 assert.equal(new Set(['Bailiff','Mossward','Appeal','Final appeal'].map(name=>verdict(name+' · Untouched'))).size,4);
 assert.match(verdict('Mossward · Won with a scratch'),/scratches/);
});

import {acornChime} from '../tools/briar/acorn-chime.ts';

test('The press distinguishes shuffled bouts and the four acorn knocks rise without clipping',()=>{
 assert.match(verdict('Acorn audit · Untouched'),/squirrel/);
 assert.match(verdict('Paw shuffle · Won'),/short paw/);
 for(const rate of [22050,44100,48000,96000]){
  let prior=0;
  for(const count of [1,2,3,4]){
   const clip=acornChime(count,rate);
   assert.equal(clip[0],0);
   assert.equal(clip.at(-1),0);
   assert.ok(clip.every(v=>Math.abs(v)<.09));
   const cycles=clip.filter((v,i)=>i&&v>0&&clip[i-1]!<=0).length;
   assert.ok(cycles>prior);
   prior=cycles;
  }
 }
});
