import test from 'node:test';
import assert from 'node:assert/strict';
import {splashExit,splashReturn,SplashGuide} from '../src/game/sluice-route.ts';
import {freshHopper,clearOfHopper,hopperLeash,swingFieldWeapon,HOPPER_LEASH,type HopperMotion} from '../src/game/pumpworks-chase.ts';
import {clearSegment,worlds,type Point} from '../src/game/world.ts';
import {FIELD_WEAPON_IDS,fieldReach} from '../src/game/field-weapons.ts';
const center={x:16,y:8};
const warning=(p:Point):HopperMotion=>({...freshHopper(),phase:'windup',pattern:'splash',origin:p,feet:p,aim:p});
test('An exit stays fixed during the attack, disappears on clearance and resets between splashes',()=>{
 const guide=new SplashGuide(),m=warning(center);
 const start=guide.exit(m,{x:15,y:8})!;
 assert.ok(start.x<16);
 assert.equal(guide.exit({...m,phase:'charge'},{x:16,y:9}),start);
 assert.equal(guide.exit(m,start),undefined);
 assert.equal(guide.exit(m,center),start);
 assert.equal(guide.exit({...m,phase:'recover'},center),undefined);
 assert.ok(guide.exit(m,{x:17,y:8})!.x>16);
 assert.equal(guide.exit({...m,contact:true},center),undefined);
 assert.equal(guide.exit({...m,returning:true},center),undefined);
 assert.equal(guide.exit({...m,pattern:'lunge'},center),undefined);
 assert.equal(guide.exit(m,{x:12,y:8}),undefined);
 assert.equal(splashReturn(m,start,'rod'),undefined);
 assert.equal(splashReturn({...m,phase:'recover',contact:true},start,'rod'),undefined);
 assert.equal(splashReturn({...m,phase:'recover',counterUsed:true},start,'rod'),undefined);
});

test('Splash exits leave room for imprecise taps and counter chalk is in range across the chamber',()=>{
 const b=HOPPER_LEASH;
 for(let i=0;i<=8;i++)for(let j=0;j<=10;j++)for(let k=0;k<24;k++){
  const p={x:b.west+(b.east-b.west)*i/8,y:b.north+(b.south-b.north)*j/10};
  const m=warning(p);
  const feet={x:p.x+Math.cos(k*Math.PI/12)*1.3,y:p.y+Math.sin(k*Math.PI/12)*1.3};
  if(!hopperLeash(feet))continue;
  const mark=splashExit(m,feet);
  assert.ok(mark);
  for(let n=0;n<12;n++){
   const tap={x:mark.x+.35*Math.cos(n*Math.PI/6),y:mark.y+.35*Math.sin(n*Math.PI/6)};
   assert.ok(clearOfHopper(m,tap));
   assert.ok(clearSegment('pumpworks',feet,tap,worlds.pumpworks));
  }
  const open:HopperMotion={...m,phase:'recover',origin:null,aim:null};
  for(const kit of FIELD_WEAPON_IDS){
   const spot=splashReturn(open,mark,kit);
   const range=fieldReach(kit,Math.hypot(mark.x-p.x,mark.y-p.y));
   assert.equal(!!spot,range==='out-of-range');
   if(spot){
    assert.ok(clearSegment('pumpworks',mark,spot,worlds.pumpworks));
    assert.equal(swingFieldWeapon(open,spot,kit)?.hit,'counter');
   }
  }
 }
});

import {overtimeStep} from '../src/game/overtime.ts';
import {hopperOpen} from '../src/game/pumpworks-chase.ts';
test('Overtime has two distinct threats with no opening until the splash resolves',()=>{
 for(const hz of [16,30,60,90,144]){
  const stay={x:16,y:8};
  let m:HopperMotion={...freshHopper(),feet:{x:16,y:6.5},phase:'chase'};
  const seen:string[]=[];
  const hits:string[]=[];
  for(let i=0;i<4*hz&&!hopperOpen(m);i++){
   const {motion,impact}=overtimeStep(m,stay,1/hz);
   if(impact)hits.push(impact);
   if(motion.phase!==m.phase)seen.push(motion.phase+'/'+motion.pattern);
   m=motion;
  }
  assert.deepEqual(hits,['hit','splash']);
  assert.deepEqual(seen,['windup/lunge','charge/lunge','windup/splash','charge/splash','recover/splash']);
  assert.equal(swingFieldWeapon(m,stay,'rod')?.hit,'counter');
 }
});
