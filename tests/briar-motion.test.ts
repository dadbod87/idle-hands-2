import assert from 'node:assert/strict';
import {test} from 'node:test';
import {counterRecoil,sweepTrail} from '../src/art/hollow-motion.ts';
import {SWEEP_HALF_ANGLE} from '../src/game/lower-pumpworks.ts';

test('the moving sweep stays inside the locked fan and disappears by impact',()=>{
 let angle=-SWEEP_HALF_ANGLE;
 for(let left=210;left>0;left--){
  const pose=sweepTrail(left,false)!;
  assert.ok(pose.tip>=angle&&pose.tip<=SWEEP_HALF_ANGLE);
  assert.ok(pose.tail>=-SWEEP_HALF_ANGLE&&pose.tail<=pose.tip);
  assert.equal(sweepTrail(left,true),null);
  angle=pose.tip;
 }
 for(const left of [211,0,-5])assert.equal(sweepTrail(left,false),null);
});
test('recoil tips away from the counter and returns to neutral without moving the feet',()=>{
 const idle={turn:0,dip:0};
 for(let t=1;t<185;t++){
  const right=counterRecoil(t,1,false),left=counterRecoil(t,-1,false);
  assert.ok(right.turn>0&&right.turn<.085&&right.dip>0&&right.dip<.08);
  assert.equal(right.turn,-left.turn);
  assert.deepEqual(counterRecoil(t,1,true),idle);
 }
 assert.deepEqual(counterRecoil(185,1,false),idle);
});
