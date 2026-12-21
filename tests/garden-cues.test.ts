import assert from 'node:assert/strict';
import {test} from 'node:test';
import {GARDEN_CUES,renderGardenCue} from '../src/audio/garden-cues.ts';
import {rewardCue,effectChannel,cueLane} from '../src/audio/world-sounds.ts';

test('garden taps and harvest pop have clean edges and use the activity volume',()=>{
 for(const cue of GARDEN_CUES){
  const samples=renderGardenCue(cue,22050);
  assert.deepEqual(samples,renderGardenCue(cue,22050));
  assert.ok(samples.every(n=>Number.isFinite(n)&&Math.abs(n)<.24));
  assert.ok(samples.some(n=>Math.abs(n)>.04));
  assert.ok(samples[0]===0&&samples.at(-1)===0);
  assert.equal(effectChannel(cue),'activity');
  assert.equal(cueLane(cue),'activity');
 }
 const sound=(action:string)=>rewardCue({kind:'garden',gardenAction:{action}});
 assert.equal(sound('plant'),'garden-sow');
 assert.equal(sound('harvest'),'garden-pick');
 assert.equal(sound('inspect-stake'),'stake-cut');
 assert.equal(sound('make-marker'),'marker-bind');
 assert.equal(sound('assemble-marker'),'marker-bind');
 assert.equal(sound('preview-marker'),undefined);
 const display=(marker:string|null)=>rewardCue({kind:'garden',gardenAction:{action:'display-marker',marker}});
 assert.equal(display(null),undefined);
 assert.equal(display('almost-straight'),'marker-set');
 assert.equal(sound('observe'),undefined);
 assert.equal(sound('preview-plant'),undefined);
});
