import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hopperWindow,SHARED_HOPPER_TIMING,braceForHopper,freshHopper,stepHopper,HOPPER_MOVEMENT} from '../src/game/pumpworks-chase.ts';

const player={x:14,y:8.3};
for(const timing of [SHARED_HOPPER_TIMING,HOPPER_MOVEMENT]){
 test('bracing on the first warning covers contact at maximum trigger range · '+timing.windupSeconds,()=>{
  for(const dt of [.016,.05,.065])for(const health of [9,4]){
   const windup=stepHopper({...freshHopper(),phase:'chase'},player,dt,health,timing).motion;
   assert.equal(windup.phase,'windup');
   let motion=braceForHopper(windup,player,timing)!;
   assert.equal(braceForHopper(motion,player),null);
   const impacts=[];
   for(let tick=0;tick<200&&motion.phase!=='recover';tick++){
    const result=stepHopper(motion,player,dt,health,timing);
    motion=result.motion;
    if(result.impact)impacts.push(result.impact);
   }
   assert.deepEqual(impacts,['braced'],'dt '+dt+' '+windup.pattern);
  }
 });
}
test('timing hints follow the current clock, stop after a counter and clear while returning',()=>{
 const m={...freshHopper(),phase:'windup' as const,elapsed:.65};
 assert.deepEqual(hopperWindow(m,true),{kind:'danger',text:'Lunge · sidestep',fraction:.5});
 assert.equal(hopperWindow({...m,pattern:'splash'},false)?.text,'Splash · move out');
 assert.equal(hopperWindow({...m,guard:1},true)?.kind,'guard');
 assert.equal(hopperWindow({...m,phase:'charge'},true)?.fraction,0);
 assert.equal(hopperWindow({...m,phase:'recover'},true)?.kind,'counter');
 assert.equal(hopperWindow({...m,phase:'recover',counterUsed:true},true),null);
 assert.equal(hopperWindow({...m,returning:true},true),null);
 assert.equal(hopperWindow(freshHopper(),true),null);
});
test('bracing before a warning still costs the normal cooldown and grants no extension',()=>{
 const guard=braceForHopper({...freshHopper(),phase:'chase'},player,SHARED_HOPPER_TIMING)!;
 assert.equal(guard.guard,HOPPER_MOVEMENT.braceSeconds);
 assert.equal(guard.braceCooldown,HOPPER_MOVEMENT.braceCooldown);
});

test('a sidestep or a cut behind clears only the remaining path and releases a clean counter',()=>{
 const start={...freshHopper(),phase:'charge' as const,origin:{x:14,y:8},feet:{x:15.5,y:8},aim:{x:16,y:8},elapsed:.27,strikeCooldown:.4};
 const behind={x:14.6,y:8},near={x:16,y:8};
 assert.equal(hopperWindow(start,true,behind)?.kind,'clear');
 assert.equal(hopperWindow(start,true,near)?.kind,'danger');
 assert.equal(hopperWindow({...start,contact:true},true,behind),null);
 for(const dt of [.016,.033,.065]){
  const escaped=stepHopper(start,behind,dt);
  assert.equal(escaped.impact,null);
  assert.equal(escaped.motion.phase,'recover');
  assert.equal(escaped.motion.strikeCooldown,0);
  for(const guard of [0,1]){
   const caught=stepHopper({...start,guard},near,dt);
   assert.equal(caught.impact,guard?'braced':'hit');
   assert.ok(caught.motion.strikeCooldown>0);
   assert.ok(stepHopper({...start,contact:true},behind,dt).motion.strikeCooldown>0);
  }
 }
});
test('splash safety uses the full radius and stepping back inside cancels the clear cue',()=>{
 const splash={...freshHopper(),pattern:'splash' as const,phase:'windup' as const,feet:player,aim:player,origin:player};
 assert.equal(hopperWindow(splash,false,{x:16.6,y:8.3})?.kind,'clear');
 assert.equal(hopperWindow(splash,false,{x:16.54,y:8.3})?.kind,'danger');
});
