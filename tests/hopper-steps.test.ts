import assert from 'node:assert/strict';
import {test} from 'node:test';
import {freshHopper,hopperSteps,hopperLeash,stepHopper,swingFieldWeapon,type HopperMotion} from '../src/game/pumpworks-chase.ts';
import {PUMPWORKS_ROOM} from '../src/game/pumpworks-room.ts';
import {FIELD_WEAPON_IDS} from '../src/game/field-weapons.ts';
import {clearSegment} from '../src/game/world.ts';

test('Hopper sidesteps avoid the entire locked path and allow the equipped return even beside the bridge',()=>{
 let samples=0,marks=0;
 for(const origin of [{x:16,y:8},{x:14,y:11.6},{x:18,y:5.5}])
 for(const gap of [0,1.2,2.2])for(let deg=0;deg<360;deg+=15){
  const a=deg*Math.PI/180;
  const aim={x:origin.x+gap*Math.cos(a),y:origin.y+gap*Math.sin(a)};
  if(!hopperLeash(aim))continue;
  const m:HopperMotion={...freshHopper(),phase:'windup',feet:origin,origin,aim};
  for(const weapon of FIELD_WEAPON_IDS){
   samples++;
   const steps=hopperSteps(m,weapon);marks+=steps.length;
   if(origin.x===16)assert.equal(steps.length,2);
   assert.deepEqual(hopperSteps({...m,phase:'charge',feet:aim},weapon),steps);
   for(const p of steps){
    assert.ok(clearSegment('pumpworks',aim,p,PUMPWORKS_ROOM));
    let next={...m,phase:'charge'} as HopperMotion;
    for(let tick=0;tick<7&&next.phase==='charge';tick++){
     const result=stepHopper(next,p,.05);
     assert.equal(result.impact,null);
     next=result.motion;
    }
    assert.equal(swingFieldWeapon(next,p,weapon)?.hit,'counter');
   }
   for(const inactive of [{...m,contact:true},{...m,returning:true},{...m,pattern:'splash' as const},freshHopper()])
    assert.deepEqual(hopperSteps(inactive,weapon),[]);
  }
 }
 assert.ok(marks>samples);
 console.log({samples,marks});
});

test('A committed broadside interrupts in place once, without canceling contact or a chained rush',()=>{
 const origin={x:16,y:8},aim={x:16,y:10};
 const m:HopperMotion={...freshHopper(),phase:'windup',pattern:'lunge',elapsed:.55,feet:origin,origin,aim};
 for(const phase of ['windup','charge'] as const){
  const feet={x:16,y:phase==='charge'?9:8},rush={...m,phase,feet,elapsed:phase==='charge'?.14:.55};
  for(const x of [14.6,17.4]){
   const p={x,y:feet.y};
   const strike=swingFieldWeapon(rush,p,'rod')!;
   assert.equal(strike.hit,'counter');
   assert.deepEqual(strike.motion.feet,feet);
   assert.equal(strike.motion.phase,'recover');
   assert.equal(strike.motion.aim,null);
   assert.equal(swingFieldWeapon(strike.motion,p,'rod'),null);
   assert.equal(swingFieldWeapon({...strike.motion,strikeCooldown:0},p,'rod')?.hit,'strike');
   for(const excluded of [{contact:true},{guard:.1},{chained:true as const},{pattern:'splash' as const},{strikeCooldown:.1}]){
    assert.notEqual(swingFieldWeapon({...rush,...excluded},p,'rod')?.hit,'counter');
   }
   assert.notEqual(swingFieldWeapon(rush,p,'bow')?.hit,'counter');
  }
 }
 for(const p of [{x:16,y:9},{x:16,y:7},{x:16.6,y:8},{x:19,y:8}]){
  assert.notEqual(swingFieldWeapon(m,p,'rod')?.hit,'counter');
 }
 assert.equal(swingFieldWeapon({...m,elapsed:.54},{x:17.4,y:8},'rod')?.deflected,true);
});

test('Closing on the flank respects each weapon and leaves a pure sidestep for the landing',()=>{
 const origin={x:16,y:8},aim={x:16,y:9.6};
 const m:HopperMotion={...freshHopper(),phase:'windup',pattern:'lunge',elapsed:.75,feet:origin,origin,aim};
 for(const [weapon,reach] of [['rod',1.8],['pike',2.95],['maul',1.55],['blade',1.35]] as const){
  const near={x:16+reach-.01,y:8};
  assert.equal(swingFieldWeapon(m,near,weapon)?.hit,'counter');
  assert.equal(swingFieldWeapon(m,{...near,x:near.x+.02},weapon)?.hit,null);
 }
 assert.equal(swingFieldWeapon(m,{x:17.3,y:8},'pike')?.tooClose,true);
 for(const weapon of ['staff','bow','stormglass','repeater'] as const){
  assert.notEqual(swingFieldWeapon(m,{x:17.5,y:8},weapon)?.hit,'counter');
 }
 const pass={...m,phase:'charge' as const,feet:{x:16,y:9.45},elapsed:.255};
 assert.notEqual(swingFieldWeapon(pass,{x:17.26,y:9.6},'rod')?.hit,'counter');
});

import {canDrawOnReed,snapReed} from '../src/game/spring-reed.ts';
test('A straight retreat exposes the spring reed and a finished draw spends one opening',()=>{
 for(const sign of [-1,1]){
  const feet={x:16,y:8},aim={x:16+1.65*sign,y:8},back={x:16+2.85*sign,y:8};
  const m:HopperMotion={...freshHopper(),feet,aim,origin:feet,phase:'windup',elapsed:.39};
  assert.ok(canDrawOnReed(m,back));
  assert.equal(canDrawOnReed({...m,elapsed:.85},back),false);
  assert.equal(snapReed({...m,elapsed:.24},back),undefined);
  for(const bad of [aim,feet,{x:16,y:10.8},{x:back.x,y:9},{x:16+4*sign,y:8}]){
   assert.equal(snapReed(m,bad),undefined);
  }
  for(const change of [{guard:.1},{strikeCooldown:.1},{returning:true},{contact:true},{chained:true},{phase:'charge'},{pattern:'splash'},{aim:null},{origin:null}] as const){
   assert.equal(snapReed({...m,...change},back),undefined);
  }
  const split=snapReed({...m,elapsed:.81},back)!;
  assert.equal(split.reedSplit,-sign);
  assert.equal(split.counterUsed,true);
  assert.equal(split.phase,'recover');
  assert.equal(snapReed(split,back),undefined);
  assert.equal(swingFieldWeapon(split,back,'bow'),null);
  assert.equal(stepHopper({...split,elapsed:1.17},back,.05).motion.reedSplit,undefined);
  assert.deepEqual(m.aim,aim);
 }
});
