import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hollowFinish} from '../src/art/hollow-finish.ts';
import {renderFieldCue} from '../src/audio/combat-cues.ts';
import {cueLane} from '../src/audio/world-sounds.ts';

test('Briar defeat settles on the anchor at every frame rate and reduced motion skips debris',()=>{
 for(const moss of [false,true]){
  for(const step of [8,16,34,50,90]){
   let t=0,landed=false;
   for(;t<720;t+=step){
    const frame=hollowFinish(t,moss,false);
    if(landed)assert.ok(frame.fallen);
    landed=frame.fallen;
    assert.ok(frame.lift>=0&&frame.lift<=4&&frame.dip>=0&&frame.dip<=1);
    assert.ok(frame.scatter>=0&&frame.scatter<=1);
   }
   assert.ok(landed);
   const end=hollowFinish(t,moss,false);
   assert.ok(end.done&&end.fallen&&!end.dip&&!end.scatter&&!end.lift);
   assert.ok(Math.abs(end.tilt)<1e-8);
   assert.deepEqual(end,hollowFinish(0,moss,true));
  }
 }
});
test('the last impact coexists with the swing without clipping',()=>{
 for(const rate of [22050,44100,48000]){
  const swing=renderFieldCue('swing',rate);
  for(const sound of ['stamp','seedpod'] as const){
   assert.notEqual(cueLane(sound),cueLane('swing'));
   const audio=renderFieldCue(sound,rate);
   assert.ok(audio.every((sample,i)=>Math.abs(sample+(swing[i]??0))<.3));
   assert.ok(audio.some(sample=>Math.abs(sample)>.05));
   assert.ok(!audio[0]&&!audio.at(-1));
  }
 }
});
