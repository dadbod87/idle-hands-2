import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hartFootwork} from '../src/phaser/StormhartActor.ts';

test('Stormhart plants both front feet at full extension and braces without sliding',()=>{
 const still={reach:0,near:0,far:0,nearLift:0,farLift:0};
 for(const time of [0,300,630,1200,1210,1800])assert.deepEqual(hartFootwork(time,true,false),still);
 const first=hartFootwork(700,true,false);
 assert.ok(first.nearLift>0&&first.farLift===0);
 const next=hartFootwork(840,true,false);
 assert.ok(next.nearLift===0&&next.farLift>0);
 const planted=hartFootwork(910,true,false);
 assert.equal(planted.near,21);assert.equal(planted.far,16);
 assert.equal(planted.nearLift,0);assert.equal(planted.farLift,0);
 assert.equal(hartFootwork(880,true,false).reach,1);
 for(let ms=0;ms<=1800;ms+=5){
  const pose=hartFootwork(ms,true,false);
  assert.ok(pose.reach>=0&&pose.reach<=1);
  assert.ok(pose.nearLift>=0&&pose.nearLift<=9&&pose.farLift>=0&&pose.farLift<=6.5);
  assert.deepEqual(hartFootwork(ms,false,false),still);
  assert.deepEqual(hartFootwork(ms,true,true),still);
 }
});
