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
