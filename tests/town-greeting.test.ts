import {test} from 'node:test';
import assert from 'node:assert/strict';
import {wristAngle} from '../src/phaser/TownGreeting.ts';
import {WAVE_VISIBLE_MS} from '../src/game/town-wave.ts';

test('a short greeting follows the room clock and holds still with reduced motion',()=>{
 const start=wristAngle(WAVE_VISIBLE_MS,false);
 const sample=(step:number)=>wristAngle(WAVE_VISIBLE_MS*(1-step/12),false);
 assert.equal(sample(12),start);
 for(const n of [1,5,9]){
  assert.ok(sample(n)>start);
  assert.ok(sample(n+2)<start);
 }
 for(let ms=-1000;ms<WAVE_VISIBLE_MS+1000;ms+=25){
  assert.equal(wristAngle(ms,true),start);
  assert.ok(Math.abs(wristAngle(ms,false)-start)<=.34001);
 }
});
