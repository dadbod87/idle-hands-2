import {test} from 'node:test';
import assert from 'node:assert/strict';
import {headingOutside,nearBridge,bridgeCrossing,approach,arrivalStep,arrivalPose} from '../src/game/door-approach.ts';
import {hingedDoor} from '../src/audio/door.ts';
import {AUDIO_RATE,renderAccent} from '../src/design/audio-sketch.ts';

test('a door prepares ahead, responds to the doorstep and reverses without a timer',()=>{
 const front={x:19.5,y:21.5};
 const pose=(x:number,y:number,t=0,reduced=false)=>approach({x,y},front,t,60,reduced);
 assert.deepEqual(pose(19,25),{warm:true,opening:0});
 assert.deepEqual(pose(19,20),{warm:false,opening:0});
 assert.equal(pose(22,22).opening,0);
 let open=0;
 for(let i=0;i<7;i++)open=pose(20,22,open).opening;
 assert.equal(open,1);
 for(const elapsed of [16,33,70,1000])assert.equal(approach(front,front,open,elapsed,false).opening,1);
 const backing=pose(20,24,open).opening;
 assert(backing>0&&backing<1);
 assert(pose(20,22,backing).opening>backing);
 assert.equal(pose(20,22,0,true).opening,1);
 assert.equal(pose(20,24,1,true).opening,0);
 assert.equal(approach(front,front,.4,NaN,false).opening,.4);
});

test('a latch and hinge add distinct accents to the door within the original voice',()=>{
 const knock=renderAccent('door'),mix=hingedDoor(knock,AUDIO_RATE);
 assert.equal(mix.length,knock.length);
 assert(mix.every(n=>Math.abs(n)<.281));
 assert(Math.abs(mix[0])+Math.abs(mix.at(-1)!)<.00001);
 for(const [from,to] of [[.012,.04],[.058,.08],[.18,.32]]){
  const heard=mix.some((n,i)=>i/AUDIO_RATE>=from&&i/AUDIO_RATE<to&&Math.abs(n-.73*knock[i])>.025);
  assert(heard);
 }
});

test('only a supported crossing adds a last step, independent of progress or movement',()=>{
 for(const [from,to,at,sign] of [
  ['square','garden',{x:9,y:14},1],
  ['garden','square',{x:17,y:36.3},-1],
  ['square','trail',{x:9,y:22},1],
  ['trail','square',{x:25.5,y:12.6},-1],
  ['square','workshop',{x:9,y:11},1],
  ['workshop','square',{x:19.5,y:22.3},-1],
  ['square','lodging',{x:6.4,y:6.3},1],
  ['lodging','square',{x:10.5,y:21.7},-1],
 ] as const){
  const step=arrivalStep(from,to,at)!;
  assert(step&&step.duration<400);
  let last=Infinity;
  for(let t=0;t<step.duration;t+=8){
   const {offset,distance}=arrivalPose(step,at,t)!;
   assert.equal(Math.sign(offset),sign);
   assert(Math.abs(offset)<last);
   assert(Math.abs(distance+Math.abs(offset)-Math.abs(step.dy))<1e-6);
   last=Math.abs(offset);
  }
  assert.equal(arrivalPose(step,at,step.duration),undefined);
  assert.equal(arrivalPose(step,{x:at.x+.05,y:at.y},1),undefined);
  assert.equal(arrivalStep(from,to,{x:at.x,y:at.y+1}),undefined);
 }
 assert.equal(arrivalStep('pumpworks','lodging',{x:6.4,y:6.3}),undefined);
 assert.equal(arrivalStep('lodging','lodging',{x:6.4,y:6.3}),undefined);
});

test('only the walkable bridge approach prepares Inkwood and only its crossing sounds the boards',()=>{
 assert(nearBridge({x:24,y:13}));
 assert(nearBridge({x:25.5,y:16.5}));
 for(const [x,y] of [[25.5,10],[25.5,18],[21,13],[29,13]])assert(!nearBridge({x,y}));
 assert(bridgeCrossing('square','trail'));
 assert(bridgeCrossing('trail','square'));
 assert(!bridgeCrossing('trail','moonpool'));
 assert(!bridgeCrossing('trail','trail'));
 assert(!bridgeCrossing('workshop','square'));
});

test('walking straight through either end of the bridge is distinct from inspecting it',async()=>{
 const {bridgeStride}=await import('../src/game/door-approach.ts');
 const north={x:0,y:-1},south={x:0,y:1};
 assert.equal(bridgeStride('square',{x:25.5,y:12},north),'trail-gate');
 assert.equal(bridgeStride('trail',{x:9,y:24},south),'trail-exit');
 assert.equal(bridgeStride('square',{x:25.5,y:12.25},north),undefined);
 assert.equal(bridgeStride('trail',{x:9,y:22},south),undefined);
 assert.equal(bridgeStride('square',{x:25.5,y:12},south),undefined);
 assert.equal(bridgeStride('trail',{x:9,y:24},north),undefined);
 for(const dir of [{x:1,y:-1},{x:1,y:0},{x:0,y:0}])assert.equal(bridgeStride('square',{x:25.5,y:12},dir),undefined);
 assert.equal(bridgeStride('square',{x:24,y:12},north),undefined);
 assert.equal(bridgeStride('workshop',{x:9,y:24},south),undefined);
});

test('look ahead along walking and faster trajectories without triggering a door from the street',async()=>{
 const {northbound,headingToBridge}=await import('../src/game/door-approach.ts');
 const lane={x:25.5,y:19.25};
 assert.ok(!nearBridge(lane));
 assert.ok(headingToBridge(lane,0,-.08,5));
 for(const [dx,dy] of [[0,0],[0,.08],[1,0],[.05,-.08],[NaN,-.08]]){
  assert.ok(!headingToBridge(lane,dx,dy,5));
 }
 const rider={x:24,y:26};
 assert.ok(!headingToBridge(rider,.01,-.1,5));
 assert.ok(headingToBridge(rider,.01,-.1,10));
 assert.ok(!northbound(lane,0,-.1,Infinity,{x:25.5,y:12}));
 assert.equal(approach(lane,{x:25.5,y:12},0,100,true).opening,0);
});

test('only a southbound step near the workshop exit prepares the square',()=>{
 assert(headingOutside({x:7,y:8},.01));
 assert(!headingOutside({x:7,y:8},0));
 assert(!headingOutside({x:9,y:12},-.1));
 assert(!headingOutside({x:9,y:4},.5));
 assert(!headingOutside({x:14,y:10},.5));
});
