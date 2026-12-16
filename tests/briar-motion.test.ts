import assert from 'node:assert/strict';
import {test} from 'node:test';
import {hollowGait,bailiffBeat,counterRecoil,sweepTrail} from '../src/art/hollow-motion.ts';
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

test('six distinct warning beats lead into a quieter signing loop with static alternatives',()=>{
 const beats=(phase:string,reduced=false)=>new Set(Array.from({length:2100},(_,ms)=>bailiffBeat(phase,ms,1620-ms,reduced)));
 assert.equal(beats('warning').size,6);
 assert.equal(beats('cleared').size,5);
 for(const phase of ['patrol','chase','warning','opening','cleared'])assert.deepEqual([...beats(phase,true)],[0]);
});


test('the pursuit gait follows distance across frame rates and stops during a planted recovery',()=>{
 const foot=(x:number)=>({phase:'chase' as const,position:{x,y:10}});
 const still={stride:0,cycle:0,look:0};
 for(const n of [1,2,5,10,16,25]){
  let gait=still;
  for(let i=1;i<=n;i++)gait=hollowGait(foot((i-1)*.25/n),foot(i*.25/n),gait.cycle,false);
  assert.equal(gait.stride,2);
  assert.equal(gait.look,1);
  assert.deepEqual(hollowGait(foot(.25),foot(.25),gait.cycle,false),still);
 }
 assert.deepEqual(hollowGait(null,foot(1),.6,false),still);
 assert.deepEqual(hollowGait(foot(1),foot(4),.6,false),still);
 assert.deepEqual(hollowGait({...foot(1),phase:'warning'},foot(1.4),.6,false),still);
 assert.deepEqual(hollowGait(foot(1),{...foot(1.1),phase:'opening'},.6,false),still);
 const retreat=hollowGait(foot(1),{...foot(.65),phase:'returning'},0,false);
 assert.equal(retreat.look,-1);
 assert.equal(retreat.stride,2);
 assert.equal(hollowGait(foot(1),foot(.75),0,true).stride,0);
});

import {proofFlight} from '../src/art/hollow-motion.ts';
test('the signed proof takes one arc to the roller and settles immediately with reduced motion',()=>{
 const atPress={travel:1,lift:0,turn:0,scale:1};
 assert.deepEqual(proofFlight(300,false),{travel:0,lift:0,turn:0,scale:.48});
 assert.equal(proofFlight(790,false).lift,77);
 let last=0;
 for(let ms=0;ms<1300;ms+=10){
  const pose=proofFlight(ms,false);
  assert(pose.travel>=last&&pose.travel<=1);
  last=pose.travel;
  assert.deepEqual(proofFlight(ms,true),atPress);
 }
 assert.deepEqual(proofFlight(1170,false),atPress);
 assert.deepEqual(proofFlight(Infinity,false),atPress);
});
