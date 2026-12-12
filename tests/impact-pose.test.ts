import {test} from 'node:test';
import assert from 'node:assert/strict';
import {impactPose} from '../src/art/impact-pose.ts';
import {FIELD_IMPACT_MS} from '../src/game/pumpworks-chase.ts';

test('the confirmed counter holds a stronger pose and settles without replaying or advancing combat',()=>{
 const hit={kind:'counter',point:{x:2,y:3},until:1000+FIELD_IMPACT_MS} as const;
 const sample=(age:number)=>impactPose(hit,1000+age,false);
 assert.equal(sample(-1),0);
 assert.equal(sample(32),1);
 assert.equal(sample(82),1);
 assert.ok(sample(50)>impactPose({...hit,kind:'strike'},1050,false));
 assert.ok(sample(220)<0);
 assert.equal(sample(330),0);
 assert.equal(sample(500),0);
 assert.equal(impactPose(hit,1040,true),0);
 assert.equal(impactPose(null,1040,false),0);
 for(const kind of ['damage','blocked','bell','shell','heal'] as const)
  assert.equal(impactPose({...hit,kind},1040,false),0);
});
