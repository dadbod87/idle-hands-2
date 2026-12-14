import {test} from 'node:test';
import assert from 'node:assert/strict';
import {freshHopper,HOPPER_MOVEMENT,SHARED_HOPPER_TIMING,type HopperMotion} from '../src/game/pumpworks-chase.ts';
import {hopperStride,hopperTell} from '../src/phaser/HopperTell.ts';

const base:HopperMotion={...freshHopper(),origin:{x:15,y:9},aim:{x:17,y:9},phase:'windup',pattern:'lunge'};
test('the hopper coils toward the locked lane and releases over the charge on each clock',()=>{
 for(const shared of [false,true]){
  const end=(shared?SHARED_HOPPER_TIMING:HOPPER_MOVEMENT).windupSeconds;
  const pose=(elapsed:number)=>hopperTell({...base,elapsed},false,shared)!;
  assert.equal(pose(0).height,1);
  assert.equal(pose(end/2).pressure,.5);
  assert.equal(pose(end).pressure,1);
  assert.ok(pose(end).height<pose(end/2).height);
  assert.equal(pose(end).angle,.13);
  assert.equal(hopperTell({...base,aim:{x:14,y:9},elapsed:end},false,shared)?.angle,-.13);
  const rush={...base,phase:'charge' as const};
  assert.deepEqual(hopperTell(rush,false,shared),pose(end));
  assert.equal(hopperTell({...rush,elapsed:HOPPER_MOVEMENT.chargeSeconds},false,shared)?.pressure,0);
 }
});

test('still fin and cheek poses stay distinct until contact and never indicate a retreat or an opening',()=>{
 for(const pattern of ['lunge','splash'] as const){
  const m={...base,pattern};
  const still={pattern,pressure:1,angle:0,height:1};
  assert.deepEqual(hopperTell(m,true,false),still);
  assert.deepEqual(hopperTell({...m,phase:'charge',elapsed:.2},true,true),still);
  for(const change of [{origin:null},{aim:null},{phase:'recover' as const},{returning:true},{contact:true}]){
   assert.equal(hopperTell({...m,...change},false,false),undefined);
  }
 }
});

import {hopperBar,clearOpeningCorner} from '../src/art/combat-readout.ts';
test('a sidestep behind the hopper cannot put its health meter across the traveler’s head',()=>{
 for(let x=90;x<=210;x+=2)for(let y=60;y<181;y+=2){
  const bar=hopperBar(150,180,x,y,0);
  assert.ok(bar.y>=0);
  assert.ok(bar.y+9<=y-62||bar.y>=y+3||Math.abs(bar.x-x)>=46);
 }
 assert.deepEqual(hopperBar(150,180,150,180,0),{x:150,y:100});
});

import {hopperFlight} from '../src/phaser/HopperTell.ts';
test('the hopper leaves its shadow on the floor, compresses on landing and yields to a counter',()=>{
 const leap:HopperMotion={...base,phase:'charge',elapsed:HOPPER_MOVEMENT.chargeSeconds/2};
 const land:HopperMotion={...base,phase:'recover',elapsed:.06};
 const still={lift:0,settle:0,shade:1};
 const apex=hopperFlight(leap,false);
 assert.equal(apex.lift,16);
 assert.ok(apex.shade<.7);
 assert.deepEqual(hopperFlight({...leap,pattern:'splash'},false),still);
 assert.ok(hopperFlight(land,false).settle>.5);
 for(const m of [leap,land,{...leap,phase:'chase' as const}])assert.deepEqual(hopperFlight(m,true),still);
 for(const m of [{...land,counterUsed:true},{...land,elapsed:.16},{...land,pattern:'splash' as const}])
  assert.deepEqual(hopperFlight(m,false),still);
});

test('opening brackets clear the resident without hiding the whole counter cue',()=>{
 for(let px=-80;px<=80;px++)for(let py=-90;py<=90;py++){
  let visible=0;
  for(const side of [-1,1])for(const row of [-1,1]){
   const x=side*43,y=-32+row*24;
   if(!clearOpeningCorner(x,y,side,row,px,py))continue;
   visible++;
   for(let i=0;i<=11;i++){
    assert.ok(Math.abs(x-i*side-px)>24||y<py-65||y>py+5);
    assert.ok(Math.abs(x-px)>24||y-row*Math.min(i,10)<py-65||y-row*Math.min(i,10)>py+5);
   }
  }
  assert.ok(visible>=2);
 }
 assert.equal(clearOpeningCorner(-43,-8,-1,1,-35,21),false);
});

test('chasing pushes off, tucks at the apex and reaches to land before the next bound',()=>{
 const chase={...freshHopper(),phase:'chase' as const};
 for(const cycle of [0,1,2])for(const [time,frame] of [[.05,0],[.24,3],[.5,4],[.8,5],[.95,0]]){
  const m={...chase,elapsed:(time+cycle)*Math.PI/7.5};
  assert.equal(hopperStride(m,false),frame);
  assert.equal(hopperStride(m,true),0);
  if(frame===4)assert.ok(hopperFlight(m,false).lift>6.99);
  for(const phase of ['idle','windup','charge','recover'] as const)assert.equal(hopperStride({...m,phase},false),0);
 }
});

import {hopperOpening,landingSpray} from '../src/phaser/HopperTell.ts';
import {OVERTIME_TIMING} from '../src/game/overtime.ts';

test('opening edges follow the actual solo, shared or overtime recovery',()=>{
 for(const [shared,overtime,seconds] of [[false,false,HOPPER_MOVEMENT.restSeconds],[true,false,SHARED_HOPPER_TIMING.restSeconds],[false,true,OVERTIME_TIMING.restSeconds]] as const){
  const m:HopperMotion={...base,phase:'recover',elapsed:seconds/2};
  assert.deepEqual(hopperOpening(m,shared,overtime),{horizontal:5.5,vertical:5});
  assert.equal(hopperOpening({...m,counterUsed:true},shared,overtime),undefined);
  assert.equal(hopperOpening(base,shared,overtime),undefined);
  assert.equal(hopperOpening({...m,returning:true},shared,overtime),undefined);
 }
});
test('a landing sheds water after danger, never on a reduced-motion view or a new rush',()=>{
 const m:HopperMotion={...base,phase:'recover',elapsed:.21};
 assert.equal(landingSpray(m,true),undefined);
 assert.equal(landingSpray({...m,elapsed:.42},false),undefined);
 assert.equal(landingSpray({...m,phase:'charge'},false),undefined);
 assert.equal(landingSpray({...base,secondRush:true},false),undefined);
 assert.equal(landingSpray(m,false)?.lift,13);
 assert.equal(landingSpray({...m,pattern:'splash'},false)?.lift,24);
});
