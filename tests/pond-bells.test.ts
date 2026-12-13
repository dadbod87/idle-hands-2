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
