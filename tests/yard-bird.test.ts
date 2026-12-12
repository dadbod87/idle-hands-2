import assert from 'node:assert/strict';
import {test} from 'node:test';
import {baseBirdPose,writeBirdPose} from '../src/art/yard-bird.ts';

test('A perched bird uses a bounded and repeatable porch movement',()=>{
 const pose=baseBirdPose();
 const defaultPose=baseBirdPose();
 writeBirdPose(pose,0,1,true);
 assert.deepEqual(pose,defaultPose);
 writeBirdPose(pose,8300-913,1,true);
 assert.ok(pose.x>0&&pose.x<=22&&pose.y<0&&pose.y>=-15);
 assert.ok(pose.frame>0);
 const flying={...pose};
 writeBirdPose(pose,8300-913,1,true);
 assert.deepEqual(pose,flying);
 writeBirdPose(pose,8300-913,1,false);
 assert.deepEqual(pose,defaultPose);
 writeBirdPose(pose,9430-913,1,true);
 assert.deepEqual(pose,defaultPose);
});
