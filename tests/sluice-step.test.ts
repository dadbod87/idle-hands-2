import {test} from 'node:test';
import assert from 'node:assert/strict';
import {canQueueHopper,resolveHopperQueue,freshHopper,stepHopper,clearOfHopper,swingFieldWeapon,type HopperMotion} from '../src/game/pumpworks-chase.ts';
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
