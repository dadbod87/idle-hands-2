import assert from 'node:assert/strict';
import {test} from 'node:test';
import {hollowScore,hollowMix} from '../src/audio/hollow-score.ts';

test('two synchronized woodland stems loop without discontinuities, duck during tells and mute together',()=>{
 const {tune,beat}=hollowScore(22050);
 assert.equal(tune.length,beat.length);
 assert.equal(tune.length,338688);
 for(const clip of [tune,beat]){
  assert.ok(clip.some(sample=>Math.abs(sample)>.01));
  assert.ok(clip.every(sample=>Number.isFinite(sample)&&Math.abs(sample)<.12));
  assert.ok(Math.abs(clip.at(-1)!-clip[0])<.003);
 }
 assert.deepEqual(hollowMix('silent'),[0,0]);
 assert.equal(hollowMix('trail')[1],0);
 for(const [i,gain] of hollowMix('warning').entries())assert.ok(gain<hollowMix('fight')[i]!);
});

import {renderFieldCue} from '../src/audio/combat-cues.ts';

test('a single short first-dodge tap leaves room for the next warning',()=>{
 for(const rate of [22050,44100,48000]){
  const tap=renderFieldCue('pair-step',rate);
  assert.ok(tap.length/rate<.12);
  assert.equal(Math.abs(tap[0]!),0);
  assert.equal(tap.at(-1),0);
  assert.ok(tap.every(v=>Number.isFinite(v)&&Math.abs(v)<.13));
  assert.ok(tap.some(v=>Math.abs(v)>.05));
  assert.ok(tap.length<renderFieldCue('opening',rate).length);
 }
});
