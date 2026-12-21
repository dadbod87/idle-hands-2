import test from 'node:test';
import assert from 'node:assert/strict';
import {splashExit,splashReturn,SplashGuide,lungeReturn} from '../src/game/sluice-route.ts';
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

import {overtimeStep,OVERTIME_TIMING} from '../src/game/overtime.ts';
import {hopperOpen,hopperWindow,stepHopper} from '../src/game/pumpworks-chase.ts';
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

test('Only the solo double attack gives extra return time and its meter matches the counter deadline',()=>{
 const start:HopperMotion={...freshHopper(),feet:center,phase:'recover',pattern:'splash',elapsed:.85};
 assert.equal(hopperWindow(start,false,center,OVERTIME_TIMING)?.fraction,.5);
 assert.deepEqual(hopperWindow(start,true,center,OVERTIME_TIMING),hopperWindow(start,true,center));
 const late={...start,elapsed:1.59};
 assert.equal(stepHopper(late,center,.01).motion.phase,'chase');
 const back=overtimeStep(late,center,.01).motion;
 assert.equal(swingFieldWeapon(back,center,'rod')?.hit,'counter');
 assert.ok(hopperWindow(back,false,center,OVERTIME_TIMING)!.fraction>0);
 const expired=overtimeStep({...back,elapsed:1.699},center,.01).motion;
 assert.equal(expired.phase,'chase');
 assert.equal(hopperWindow(expired,false,center,OVERTIME_TIMING),null);
 assert.equal(hopperOpen(expired),false);
});

test('Double Time locks a fresh second rush before the splash with a single opening after all three',()=>{
 for(const hz of [20,30,60,90,120]){
  let m:HopperMotion={...freshHopper(),feet:{x:14.5,y:8},phase:'chase'};
  const p={...center};
  const calls=[];
  for(let i=0;i<7*hz;i++){
   const {motion,impact}=overtimeStep(m,p,1/hz,true);
   assert.equal(impact,null);
   if(m.phase!=='windup'&&motion.phase==='windup'){
    assert.equal(motion.elapsed,0);
    calls.push(motion.pattern);
    const lock={...motion.aim!};
    if(calls.length===1)p.y+=1.2;
    if(calls.length===2){assert.deepEqual(lock,{x:16,y:9.2});p.x+=1.2;}
    if(calls.length===3){assert.deepEqual(lock,{x:16,y:9.2});p.x+=1.6;}
    assert.deepEqual(motion.aim,lock);
   }
   m=motion;
   if(m.phase==='recover')break;
   assert.equal(swingFieldWeapon(m,p,'rod')?.hit==='counter',false);
  }
  assert.deepEqual(calls,['lunge','lunge','splash']);
  assert.equal(m.phase,'recover');
  assert.equal(m.secondRush,undefined);
  assert.equal(swingFieldWeapon(m,{x:17,y:9.2},'rod')?.hit,'counter');
 }
});

import {rushCue,skimHint} from '../src/game/overtime.ts';
import {renderFieldCue} from '../src/audio/combat-cues.ts';

test('the first Double Time Skim calls a second rush before any splash instruction',()=>{
 const second={...freshHopper(),phase:'windup' as const,secondRush:true as const};
 assert.equal(rushCue(second),'double-croak');
 assert.match(skimHint(second),/new lane/);
 assert.doesNotMatch(skimHint(second),/splash/);
 const splash={...second,pattern:'splash' as const,secondRush:undefined};
 assert.equal(rushCue(splash),'splash');
 assert.match(skimHint(splash),/splash/);
 for(const rate of [22050,44100,48000]){
  const clip=renderFieldCue('double-croak',rate);
  const range=(a:number,b:number)=>clip.slice(Math.ceil(rate*a),Math.floor(rate*b));
  assert.ok(range(.01,.07).some(x=>Math.abs(x)>.05));
  assert.ok(range(.08,.097).every(x=>x===0));
  assert.ok(range(.11,.17).some(x=>Math.abs(x)>.05));
 }
});

test('after a clean lunge, return chalk respects learned reach and leaves a whole tap inside counter range',()=>{
 const open:HopperMotion={...freshHopper(),phase:'recover',pattern:'lunge',feet:center};
 const at={x:14.1,y:8};
 assert.ok(lungeReturn(open,at,'rod'));
 assert.equal(lungeReturn(open,at,'rod',22),undefined);
 for(const change of [{contact:true},{counterUsed:true},{returning:true},{phase:'charge' as const},{pattern:'splash' as const}]){
  assert.equal(lungeReturn({...open,...change},at,'rod'),undefined);
 }
 assert.equal(lungeReturn(open,{x:12,y:8},'rod'),undefined);
 for(const kit of FIELD_WEAPON_IDS)for(const marks of [0,22,200]){
  for(const feet of [center,{x:12.8,y:4.4},{x:19.1,y:12.5}]){
   const m={...open,feet};
   for(let n=0;n<24;n++)for(const r of [0,.8,1.3,1.9,2.2,3.3,4.3]){
    const start={x:feet.x+Math.cos(n*Math.PI/12)*r,y:feet.y+Math.sin(n*Math.PI/12)*r};
    if(!hopperLeash(start))continue;
    const mark=lungeReturn(m,start,kit,marks);
    if(!mark){
     if(feet===center)assert.equal(fieldReach(kit,Math.hypot(start.x-feet.x,start.y-feet.y),marks),'ready');
     continue;
    }
    for(let k=0;k<8;k++){
     const p={x:mark.x+.23*Math.cos(k*Math.PI/4),y:mark.y+.23*Math.sin(k*Math.PI/4)};
     assert.ok(hopperLeash(p)&&clearSegment('pumpworks',start,p,worlds.pumpworks));
     assert.equal(swingFieldWeapon(m,p,kit,marks)?.hit,'counter');
    }
   }
  }
 }
});

import {ventSplash,exposedCheek} from '../src/game/overtime.ts';
test('A side strike can vent the final intake once, without free damage or an extra counter',()=>{
 for(const hz of [16,30,60,90,144])for(const sign of [-1,1]){
  const aim={x:16,y:9},origin={x:16,y:7};
  const p={x:16+1.36*sign,y:9};
  let m:HopperMotion={...freshHopper(),feet:origin,origin,aim,phase:'charge'};
  for(let i=0;i<hz&&m.phase==='charge';i++)m=overtimeStep(m,p,1/hz).motion;
  assert.deepEqual(m.intake,origin);
  assert(!ventSplash(m,p,'rod'));
  for(let i=0;i<hz&&!exposedCheek(m,p,'rod');i++)m=overtimeStep(m,p,1/hz).motion;
  const popped=ventSplash(m,p,'rod')!;
  assert.equal(popped.vented,sign);
  assert.equal(popped.counterUsed,false);
  assert(!ventSplash(popped,p,'rod'));
  assert(!swingFieldWeapon(popped,p,'rod'));
  m=popped;
  for(let i=0;i<Math.ceil(.4*hz);i++){
   const step=overtimeStep(m,p,1/hz);
   assert.equal(step.impact,null);m=step.motion;
  }
  const hit=swingFieldWeapon(m,p,'rod')!;
  assert.equal(hit.hit,'counter');
  assert(!hopperOpen(hit.motion));
  m=hit.motion;
  for(let i=0;i<2*hz;i++)m=overtimeStep(m,p,1/hz).motion;
  assert.equal(m.vented,undefined);
 }
});

test('Only the last clean rush exposes the side and Smithing advances the intake without changing the escape',()=>{
 const aim={x:16,y:9},origin={x:16,y:7},p={x:14.7,y:9};
 const end:HopperMotion={...freshHopper(),feet:aim,origin,aim,phase:'charge',elapsed:.27};
 const first=overtimeStep(end,p,.04,true).motion;
 assert(first.secondRush&&!first.intake);
 const hit=overtimeStep({...end,contact:true},p,.04).motion;
 assert(!hit.intake);
 const m={...overtimeStep({...end,secondRush:true},p,.04,true).motion,elapsed:.2};
 assert(!exposedCheek(m,p,'rod'));
 assert.equal(exposedCheek(m,p,'rod',0,true),-1);
 m.elapsed=.55;
 assert.equal(exposedCheek(m,p,'blade'),-1);
 for(const at of [aim,origin,{x:16,y:10.3},{x:13,y:9},{x:12,y:9}])assert(!ventSplash(m,at,'rod'));
 for(const weapon of ['bow','staff','repeater',null] as const)assert(!ventSplash(m,p,weapon));
 for(const mod of [{chained:undefined},{guard:1},{elapsed:1.1},{counterUsed:true},{contact:true},{strikeCooldown:.1}]){
  assert(!ventSplash({...m,...mod},p,'rod'));
 }
});
