import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Tumble,seatedPose} from '../tools/briar/sit-down.ts';

test('The traveler catches the fall, settles and never loops in reduced motion',()=>{
 const first=seatedPose(0);
 const caught=seatedPose(296),landed=seatedPose(378),end=seatedPose(920);
 assert.equal(caught.hand,67);
 assert.ok(first.hip<caught.hip&&caught.hip<landed.hip);
 assert.ok(landed.cap-landed.head<end.cap-end.head);
 assert.ok(end.foot>end.hip&&end.hip>end.knee);
 assert.deepEqual(seatedPose(0,true),end);
 assert.deepEqual(seatedPose(2000),end);
 assert.equal(end.dust,0);
});
test('The final frame is cached until a new bout, including multiple handovers',()=>{
 let clears=0,visible=false;
 const ink=new Proxy({}, {get(_,name){return (...args)=>{
  if(name==='setVisible')visible=args[0];
  if(name==='clear')clears++;
  for(const arg of args)assert.ok(typeof arg==='boolean'||Number.isFinite(arg),String(name));
  return ink;
 };}});
 const actor=new Tumble(ink);
 const feet={x:320,y:400};
 for(const reduced of [false,true,false]){
  const start=clears;
  for(let t=0;t<=1100;t+=10)actor.paint(true,t,feet,reduced);
  assert.equal(visible,true);
  assert.equal(clears-start,reduced?1:93);
  actor.paint(false,0,feet,reduced);
  assert.equal(visible,false);
  assert.equal(clears-start,reduced?2:94);
 }
});
