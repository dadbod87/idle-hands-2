import {test} from 'node:test';
import assert from 'node:assert/strict';
import {tideMotion} from '../src/art/tide-motion.ts';

test('the mirror clears the stone before the claw lands, then the reflected light breaks wax',()=>{
 assert.equal(tideMotion(0).strike,0);
 assert.ok(tideMotion(.17).strike<0);
 assert.equal(tideMotion(.48).hop,1);
 assert.ok(tideMotion(.48).strike<1);
 assert.equal(tideMotion(.52).strike,1);
 assert.equal(tideMotion(.53).crack,0);
 assert.ok(tideMotion(.6).splash>0);
 assert.equal(tideMotion(.71).beam,1);
 assert.ok(tideMotion(.8).crack>0);
 assert.equal(tideMotion(1).strike,0);
});

test('the hop and debris never run backwards or exceed their landing point',()=>{
 let last=tideMotion(0);
 for(let i=1;i<=100;i++){
  const pose=tideMotion(i/100);
  for(const key of ['hop','splash','beam','crack'] as const)assert.ok(pose[key]>=last[key]&&pose[key]<=1);
  last=pose;
 }
});
