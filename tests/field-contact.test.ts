import assert from 'node:assert/strict';
import test from 'node:test';
import {applyPumpworks,freshPumpworks,type PumpworksState,type PumpworksAction} from '../src/game/pumpworks.ts';
import {contactAmount,contactText} from '../src/game/field-contact.ts';
import {freshHopper,stepHopper,hopperLeash,swingAtHopper,type FieldImpactKind} from '../src/game/pumpworks-chase.ts';

const start:PumpworksState={...freshPumpworks(),fight:{health:9},rod:'equipped',oatcake:'packed',satchel:'carried'};
function label(action:PumpworksAction,kind:FieldImpactKind,change:Partial<PumpworksState>={}){
 const before={...start,...change};
 const result=applyPumpworks(before,action,'arena',1000);
 assert.ok(result.ok);
 return contactText({kind,amount:contactAmount(kind,before,result.state),point:{x:14,y:9},until:1400});
}
test('Field labels account for armor, brace, fatal contact and capped healing',()=>{
 assert.equal(label('hit','damage'),'−3 HP');
 assert.equal(label('hit','damage',{vest:'equipped'}),'−2 HP');
 assert.equal(label('guard','blocked'),'Braced −1');
 assert.equal(label('hit','damage',{health:1}),'−1 HP');
 assert.equal(label('eat','heal',{health:7}),'+1 HP');
});
test('Only actual damage counts, and losing pursuit never looks like a kill',()=>{
 assert.equal(label('strike','strike'),'−1');
 assert.equal(label('counter','counter'),'Counter −4');
 assert.equal(label('counter','counter',{fight:{health:2}}),'Counter −2');
 assert.equal(label('retreat','strike'),undefined);
 assert.equal(label('retreat','shell'),'Deflected');
 assert.equal(label('retreat','miss'),'Miss');
 assert.equal(label('retreat','bell'),undefined);
});
test('Lunges settle inside the chamber and leave the player room to counter at every corner',()=>{
 for(const x of [12.75,19.15])for(const y of [4.35,12.6]){
  const player={x,y};
  let foe={...freshHopper(),feet:player};
  let hits=0;
  for(let i=0;i<60&&foe.phase!=='recover';i++){
   const step=stepHopper(foe,player,.05);
   foe=step.motion;
   if(step.impact)hits++;
  }
  assert.equal(hits,1);
  assert.ok(hopperLeash(foe.feet));
  assert.ok(Math.hypot(foe.feet.x-x,foe.feet.y-y)>1.15);
  assert.equal(swingAtHopper(foe,player,true)?.hit,'counter');
 }
});

import {HOPPER_MOVEMENT,type HopperMotion} from '../src/game/pumpworks-chase.ts';
import {rushLanding} from '../src/game/pursuit.ts';

test('a spent lunge springs back to the same shoulder without a last-frame jump',()=>{
 const aim={x:16,y:8};
 const gap=(a:typeof aim,b:typeof aim)=>Math.hypot(a.x-b.x,a.y-b.y);
 for(const guard of [0,1])for(const dt of [1/120,1/60,1/30,.05,.055,.065]){
  for(const length of [0,.5,1.5,2.25])for(let i=0;i<16;i++){
   const angle=i*Math.PI/8;
   const origin={x:aim.x+length*Math.cos(angle),y:aim.y+length*Math.sin(angle)};
   const landing=rushLanding(origin,aim,aim,hopperLeash,1.28);
   let m:HopperMotion={...freshHopper(),phase:'charge',origin,aim,feet:origin,guard};
   let hit=0,frames=0;
   for(let tick=0;tick<40&&m.phase==='charge';tick++){
    const result=stepHopper(m,aim,dt),next=result.motion;
    assert.ok(gap(next.feet,m.feet)<=dt*17+1e-8);
    if(result.impact){
     assert.equal(result.impact,guard?'braced':'hit');
     const reaches=length*(1-next.elapsed/HOPPER_MOVEMENT.chargeSeconds);
     assert.ok(reaches<=HOPPER_MOVEMENT.impactRadius+1e-8);
     if(tick)assert.ok(gap(m.feet,aim)>HOPPER_MOVEMENT.impactRadius-1e-8);
     hit++;
    }
    if(m.contact){
     assert.ok(gap(next.feet,landing)<=gap(m.feet,landing)+1e-8);
     assert.ok(hopperLeash(next.feet));
     if(next.phase==='charge'){
      assert.deepEqual(next.aim,aim);
      assert.ok(swingAtHopper(next,aim,true)?.deflected);
      frames++;
     }
    }
    m=next;
   }
   assert.equal(hit,1);
   assert.ok(frames>0);
   assert.deepEqual(m.feet,landing);
   assert.equal(m.rebound,undefined);
   assert.equal(m.phase,'recover');
   assert.equal(swingAtHopper(m,aim,true)?.hit,'counter');
  }
 }
});

test('crossing the centerline after contact cannot flip the Hopper to the other shoulder',()=>{
 const origin={x:16,y:6},aim={x:16,y:8};
 for(const guard of [0,1])for(const dt of [1/120,1/60,1/30,.05])for(const side of [-1,1]){
  const near={x:aim.x+side*.015,y:aim.y},far={x:aim.x-side*.015,y:aim.y};
  const landing=rushLanding(origin,aim,near,hopperLeash,1.28);
  let m:HopperMotion={...freshHopper(),phase:'charge',origin,aim,feet:origin,guard};
  let hits=0;
  for(let frame=0;frame<40&&m.phase==='charge';frame++){
   const player=m.elapsed+dt>=HOPPER_MOVEMENT.chargeSeconds?far:near;
   const {motion,impact}=stepHopper(m,player,dt);
   if(impact)hits++;
   assert.ok(Math.hypot(motion.feet.x-m.feet.x,motion.feet.y-m.feet.y)<17*dt,'overshot the rebound');
   m=motion;
  }
  assert.equal(hits,1);
  assert.deepEqual(m.feet,landing);
  assert.equal(m.rebound,undefined);
  assert.equal(swingAtHopper(m,far,true)?.hit,'counter');
 }
});
