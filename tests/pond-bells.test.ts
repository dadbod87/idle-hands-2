import {test} from 'node:test';
import assert from 'node:assert/strict';
import {POND_NOTES,pitch,renderPondBell} from '../src/audio/pond-bells.ts';

test('pond bells have distinct pitches, bounded gain and silent endpoints',()=>{
 for(const rate of [22050,44100,48000])for(const note of POND_NOTES){
  const data=renderPondBell(note,rate);
  assert.equal(Math.abs(data[0]),0);
  assert.equal(Math.abs(data.at(-1)!),0);
  assert(data.every(x=>Number.isFinite(x)&&Math.abs(x)<.15));
  const energies=POND_NOTES.map(n=>{
   let real=0,imag=0;
   for(let i=0;i<data.length;i++){
    const angle=2*Math.PI*pitch(n)*i/rate;
    real+=data[i]*Math.cos(angle);imag+=data[i]*Math.sin(angle);
   }
   return Math.hypot(real,imag);
  });
  const main=energies.splice(POND_NOTES.indexOf(note),1)[0];
  assert(main>10*Math.max(...energies));
 }
});

import {renderPicnicChorus} from '../src/audio/pond-bells.ts';
import {refrain} from '../src/game/pond-pavilion.ts';
test('pavilion encore begins on the right and plays five bell strikes with headroom',()=>{
 for(const rate of [22050,44100,48000]){
  const mix=renderPicnicChorus(refrain,rate);
  const first=renderPondBell('pond-high',rate);
  assert.equal(mix.length,Math.round(.23*rate)*4+first.length);
  assert.ok(mix.every(s=>Number.isFinite(s)&&Math.abs(s)<.2));
  assert.ok(mix[0]===0&&mix.at(-1)===0);
  assert.ok(Math.abs(mix[100]-.8*first[100])<.00001);
 }
});
