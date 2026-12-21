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

import {wavePose} from '../src/phaser/GesturePose.ts';

test('a wave lifts and settles the arm, with the hand leading the turn',()=>{
 const rest={upper:0,lower:0,palm:0};
 assert.deepEqual(wavePose(WAVE_VISIBLE_MS,false),rest);
 assert.deepEqual(wavePose(0,false),rest);
 const held=wavePose(100,true);
 for(let ms=0;ms<=WAVE_VISIBLE_MS;ms+=125)assert.deepEqual(wavePose(ms,true),held);
 assert.ok(held.upper>Math.PI/2&&held.lower>2.9);
 const out=wavePose(1750,false),back=wavePose(1250,false);
 assert.ok(out.palm-back.palm>out.lower-back.lower);
 assert.ok(out.lower-back.lower>out.upper-back.upper);
 assert.ok(out.upper>back.upper);
});

test('every greeting settles and has a single static pose for reduced motion',()=>{
 for(const kind of ['cheer','salute','point','toast','shrug'] as const){
  const held=wavePose(100,true,kind);
  for(let ms=0;ms<=WAVE_VISIBLE_MS;ms+=125)assert.deepEqual(wavePose(ms,true,kind),held);
  for(const remaining of [0,WAVE_VISIBLE_MS])
   assert.deepEqual(wavePose(remaining,false,kind),{upper:0,lower:0,palm:0});
 }
 assert.ok(wavePose(1500,false,'cheer').upper>wavePose(1125,false,'cheer').upper);
 assert.ok(wavePose(1500,false,'salute').palm>Math.PI);
 assert.deepEqual(wavePose(1500,false,'salute'),wavePose(900,false,'salute'));
});

test('the toast raises the wrist, a shrug lifts the palms and pointing extends left',()=>{
 const toast=wavePose(1500,true,'toast'),shrug=wavePose(1500,true,'shrug');
 assert.ok(toast.upper>Math.PI/2&&toast.lower>3);
 assert.ok(shrug.upper<Math.PI/2&&shrug.lower>Math.PI/2);
 const point=wavePose(1500,true,'point');
 assert.ok(Object.values(point).every(angle=>Math.abs(angle-Math.PI/2)<.01));
});
