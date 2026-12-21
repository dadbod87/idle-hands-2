import {test} from 'node:test';
import assert from 'node:assert/strict';
import {canWindRod,canQueueHopper,resolveHopperQueue,freshHopper,stepHopper,clearOfHopper,swingFieldWeapon,type HopperMotion} from '../src/game/pumpworks-chase.ts';
import {SLUICE_STEP,SluiceStep,stepHeading} from '../src/game/sluice-step.ts';

const player={x:15,y:9},zero={x:0,y:0};
const windup=stepHopper({...freshHopper(),phase:'chase'},player,.016).motion;
test('Sluice Step clears a marked lunge and keeps a blade counter at different frame rates',()=>{
 for(const frame of [8,16,33,50]){
  const step=new SluiceStep();
  assert.ok(step.start(0,player,windup,zero));
  const end={...player};
  for(let at=0;at<SLUICE_STEP.ms;at+=frame){
   const move=step.consume(frame)!;
   end.x+=move.direction.x*move.distance;
   end.y+=move.direction.y*move.distance;
  }
  assert.equal(step.consume(50),null);
  assert.ok(clearOfHopper(windup,end));
  let m=windup;
  for(let i=0;i<120&&m.phase!=='recover';i++){
   const result=stepHopper(m,end,.016);
   assert.equal(result.impact,null);
   m=result.motion;
  }
  assert.equal(swingFieldWeapon(m,end,'blade')?.hit,'counter');
 }
});

test('Steering stays committed, cancellation discards motion and recovery has a hard boundary',()=>{
 const step=new SluiceStep();
 assert.ok(step.start(50,player,windup,{x:4,y:-3}));
 assert.deepEqual(step.consume(40)?.direction,{x:.8,y:-.6});
 assert.equal(step.start(51,player,windup,zero),false);
 step.cancel();
 assert.equal(step.consume(40),null);
 assert.equal(step.start(49+SLUICE_STEP.recoverMs,player,windup,zero),false);
 assert.ok(step.start(50+SLUICE_STEP.recoverMs,player,windup,zero));
});

test('No invulnerability, no guard stacking and no tunnelling through the east wall',()=>{
 const step=new SluiceStep();
 for(const h of [freshHopper(),{...windup,returning:true},{...windup,guard:.5}])
  assert.equal(step.start(0,player,h,zero),false);
 const splash:HopperMotion={...windup,pattern:'splash',aim:windup.feet};
 const near={x:windup.feet.x-.5,y:windup.feet.y};
 const heading=stepHeading(near,splash,zero)!;
 assert.equal(heading.x,-1);
 assert.equal(clearOfHopper(splash,{...near,x:near.x-SLUICE_STEP.distance}),false);
 assert.equal(stepHeading({x:19.1,y:4.5},windup,{x:1,y:0}),null);
});

test('Neutral Step fans inward at a corner and preserves explicit steering',()=>{
 const aim={x:12.75,y:4.35},origin={x:14,y:5.6};
 const m={...windup,aim,origin,feet:origin};
 const h=stepHeading(aim,m,zero)!;
 assert.ok(h);
 const end={x:aim.x+h.x*SLUICE_STEP.distance,y:aim.y+h.y*SLUICE_STEP.distance};
 assert.ok(clearOfHopper(m,end));
 assert.equal(swingFieldWeapon({...m,feet:aim,phase:'recover'},end,'blade')?.hit,'counter');
 assert.deepEqual(stepHeading(aim,m,{x:1,y:0}),{x:1,y:0});
});

test('Only a clean approach into reach can hold one swing for the final 180ms',()=>{
 const feet={x:15,y:10.2},landing={...windup,phase:'charge' as const,elapsed:.101};
 const pending={weapon:'rod' as const,revision:7,expires:300};
 assert.equal(canQueueHopper({...landing,elapsed:.099},feet,'rod'),false);
 assert.ok(canQueueHopper(landing,feet,'rod'));
 assert.equal(canQueueHopper(landing,feet,'bow'),false);
 assert.equal(canQueueHopper(landing,player,'rod'),false);
 assert.equal(canQueueHopper({...landing,pattern:'splash'},feet,'rod'),false);
 assert.equal(resolveHopperQueue(pending,landing,feet,20,7,'rod'),'wait');
 const open={...landing,phase:'recover' as const,aim:null,origin:null,feet:player};
 assert.equal(resolveHopperQueue(pending,open,feet,300,7,'rod'),'counter');
 assert.equal(resolveHopperQueue(pending,open,feet,301,7,'rod'),'cancel');
 assert.equal(resolveHopperQueue(pending,open,feet,200,8,'rod'),'cancel');
 assert.equal(resolveHopperQueue(pending,open,feet,200,7,'blade'),'cancel');
 assert.equal(resolveHopperQueue(pending,open,{x:15,y:11.5},200,7,'rod'),'cancel');
 for(const motion of [{...open,contact:true},{...open,counterUsed:true},{...open,guard:.1},{...open,strikeCooldown:.1}])
  assert.equal(resolveHopperQueue(pending,motion,feet,200,7,'rod'),'cancel');
});

import {canSkim} from '../src/game/sluice-step.ts';
import {overtimeStep} from '../src/game/overtime.ts';
test('Skim rewards a late step from real danger after clean contact resolution only',()=>{
 for(const hz of [16,30,60,120,144])for(const overtime of [false,true]){
  const step=new SluiceStep();
  let m={...windup,elapsed:.8};
  const p={...player};
  assert.ok(canSkim(m,p));
  assert.ok(step.start(100,m.aim!,m,zero));
  let earned=0;
  for(let f=1;f<=hz;f++){
   const stride=step.consume(1000/hz);
   if(stride){p.x+=stride.direction.x*stride.distance;p.y+=stride.direction.y*stride.distance;}
   const {motion,impact}=(overtime?overtimeStep:stepHopper)(m,p,1/hz);
   const now=100+1000*f/hz;
   if(step.resolve(m,motion,!!impact,p,now)){
    earned++;
    assert.equal(m.phase,'charge');
    assert.equal(motion.phase,overtime?'windup':'recover');
    assert.equal(step.readyAt,now);
    assert.ok(step.flashUntil>now);
    assert.equal(step.resolve(m,motion,false,p,now),false);
   }
   m=motion;
  }
  assert.equal(earned,1);
 }
});
test('An early, interrupted, braced, already safe or failed Step cannot earn a Skim',()=>{
 const late={...windup,elapsed:.9};
 const clear={x:15,y:10.26};
 assert.equal(canSkim(windup,player),false);
 assert.equal(canSkim(late,clear),false);
 assert.equal(canSkim({...late,guard:1},player),false);
 for(const reason of ['contact','guard','retreat','pause','impact','switch','same spot']){
  const step=new SluiceStep();
  step.start(100,player,late,zero);
  step.consume(120);
  const prev={...late,phase:'charge' as const,aim:reason==='switch'?{...player}:late.aim};
  const next={...late,phase:'recover' as const,guard:reason==='guard'?1:0,contact:reason==='contact',returning:reason==='retreat'};
  if(reason==='pause')step.cancel();
  assert.equal(step.resolve(prev,next,reason==='impact',reason==='same spot'?player:clear,650),false,reason);
  assert.equal(step.readyAt,1750);
 }
});

test('An early Step is spent once at recovery with held steering taking precedence',()=>{
 for(const ms of [1,60,140]){
  const s=new SluiceStep();s.readyAt=1000;
  assert.equal(s.buffer(1000-ms,player,windup,{x:1,y:0}),true);
  assert.equal(s.buffer(1000-ms,player,windup,zero),false);
  assert.equal(s.release(999,player,windup,zero),false);
  assert.ok(s.release(1000,player,windup,{x:-1,y:0}));
  assert.equal(s.consume(120)?.direction.x,-1);
  assert.equal(s.release(1001,player,windup,zero),false);
 }
});
test('A buffered Step cannot outlive its warning, a pause or a late frame',()=>{
 for(const invalid of [{aim:{...windup.aim!}},{pattern:'splash' as const},{contact:true},{guard:.1},{phase:'charge' as const},{returning:true}]){
  const s=new SluiceStep();s.readyAt=1000;
  assert.equal(s.buffer(859,player,windup,zero),false);
  assert.ok(s.buffer(870,player,windup,zero));
  assert.equal(s.release(1005,player,{...windup,...invalid},zero),false);
  assert.equal(s.buffered,false);
  assert.equal(s.readyAt,1000);
 }
 const s=new SluiceStep();s.readyAt=1000;
 assert.ok(s.buffer(910,player,windup,zero));
 s.cancel();
 assert.equal(s.buffered,false);
 assert.ok(s.buffer(950,player,windup,zero));
 assert.equal(s.release(1081,player,windup,zero),false);
 assert.equal(s.consume(1),null);
});

import {HOPPER_LEASH,hopperLeash} from '../src/game/pumpworks-chase.ts';
test('walking during a released buffered tap cannot turn a safe landing into a retreat',()=>{
 const {west,east,north,south}=HOPPER_LEASH;
 for(const [wall,dir] of [
  [{x:west,y:8},{x:-1,y:0}],[{x:east,y:8},{x:1,y:0}],
  [{x:16,y:north},{x:0,y:-1}],[{x:16,y:south},{x:0,y:1}],
 ] as const){
  const inside=(gap:number)=>({x:wall.x-dir.x*gap,y:wall.y-dir.y*gap});
  for(const [gap,held,retreat] of [[1.5,false,false],[1.5,true,true],[1.21,false,true]] as const){
   const step=new SluiceStep();
   step.readyAt=100;
   const start=inside(gap),end=inside(1.1);
   assert.ok(step.buffer(0,start,windup,dir));
   Object.assign(start,end);
   assert.ok(step.release(100,end,windup,held?dir:zero));
   let distance=0;
   for(let i=0;i<8;i++){
    const move=step.consume(16)!;
    distance+=move.distance;
    end.x+=move.distance*move.direction.x;
    end.y+=move.distance*move.direction.y;
   }
   assert.equal(hopperLeash(end),!retreat);
   assert.ok(distance>1.09);
   assert.ok(step.start(step.readyAt,player,windup,dir));
   assert.equal(step.consume(120)?.distance,SLUICE_STEP.distance);
  }
 }
});

test('Step samples the current training once per activation, including a buffered release',()=>{
 let intelligence=1;
 const step=new SluiceStep(()=>({strength:0,dexterity:0,intelligence}));
 assert.ok(step.start(10,player,windup,zero));
 step.consume(120);
 intelligence=2;
 assert.equal(step.readyAt,1560);
 assert.ok(step.buffer(1500,player,windup,zero));
 assert.ok(step.release(1560,player,windup,zero));
 assert.equal(step.readyAt,3010);
});

test('Winding the rod never moves the resident, extends reach or strikes through a reversal',()=>{
 const open:HopperMotion={...windup,phase:'recover',feet:player,origin:null,aim:null};
 const approach={x:17.25,y:9};
 const queue={weapon:'rod' as const,revision:7,expires:360,closing:2.25};
 assert.ok(canWindRod(open,approach));
 assert.equal(canWindRod(open,{x:17.66,y:9}),false);
 assert.equal(canWindRod(open,{x:16.79,y:9}),false);
 assert.equal(resolveHopperQueue(queue,open,approach,360,7,'rod'),'wait');
 assert.equal(resolveHopperQueue(queue,open,{x:16.79,y:9},360,7,'rod'),'counter');
 for(const m of [{...open,contact:true},{...open,guard:.2},{...open,counterUsed:true},
  {...open,strikeCooldown:.01},{...open,pattern:'splash' as const},windup]){
  assert.equal(canWindRod(m,approach),false);
  assert.equal(resolveHopperQueue(queue,m,{x:16.6,y:9},51,7,'rod'),'cancel');
 }
 assert.equal(resolveHopperQueue({...queue,closing:2},open,approach,1,7,'rod'),'cancel');
 assert.equal(resolveHopperQueue(queue,open,player,361,7,'rod'),'cancel');
 assert.equal(resolveHopperQueue(queue,open,player,26,8,'rod'),'cancel');
 assert.equal(resolveHopperQueue(queue,open,player,26,7,'blade'),'cancel');
});
