import {test} from 'node:test';
import assert from 'node:assert/strict';
import {threadStitches} from '../src/art/blue-thread.ts';

test('the blue thread follows each turn and stays anchored as the player moves',()=>{
 const path=[{x:3,y:0},{x:3,y:0},{x:3,y:5}];
 const a=threadStitches({x:0,y:0},path);
 const b=threadStitches({x:.5,y:0},path);
 assert.ok(a.some(s=>s.dx===1)&&a.some(s=>s.dy===1));
 for(const s of b){
  const orig=a.find(t=>t.index===s.index)!;
  assert.ok(Math.hypot(orig.point.x-s.point.x,orig.point.y-s.point.y)<.00001);
  assert.ok(s.point.x===3||s.point.y===0);
 }
});
test('walking guides stay off the feet, off the endpoint, and bounded on long routes',()=>{
 const feet={x:0,y:0};
 for(const path of [[],[feet],[feet,{x:1,y:0}]])assert.deepEqual(threadStitches(feet,path),[]);
 const walk=threadStitches(feet,[{x:120,y:90}]);
 assert.ok(walk.length>5&&walk.length<=12);
 assert.ok(walk.every(s=>s.distance>=.849&&s.distance<=10));
});
