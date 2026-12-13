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
