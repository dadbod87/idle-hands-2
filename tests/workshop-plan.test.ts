import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createWorkshop,INDOOR_PROPS,PLACEMENT_SLOTS} from '../src/game/live-workshop.ts';
import {proposedFurniture} from '../src/ui/workshop-plan.ts';

test('room previews use only the chosen copy and never write the live layout',()=>{
 for(const item of INDOOR_PROPS){
  const live=createWorkshop(12345).placements;
  live['north-west']=item;
  live['north-middle']=item;
  const original=structuredClone(live);
  Object.freeze(live);
  for(const {id} of PLACEMENT_SLOTS){
   const copied=proposedFurniture(live,id,item,'bag')!;
   const moved=proposedFurniture(live,id,item,'north-west')!;
   const count=(room:typeof live)=>Object.values(room).filter(p=>p===item).length;
   assert.equal(count(copied),live[id]?1:3);
   assert.equal(count(moved),live[id]?1:2);
   if(!live[id]){
    assert.equal(moved['north-middle'],item);
    assert.equal(moved['north-west'],null);
    assert.equal(proposedFurniture(live,id,item,'south-west'),undefined);
    assert.equal(proposedFurniture(live,id,item,''),undefined);
   }
   assert.deepEqual(live,original);
  }
 }
});

test('yard-only furniture cannot appear as an indoor proposal',()=>{
 const room=createWorkshop(12345).placements;
 assert.equal(proposedFurniture(room,'north-east','committee-wind-chime','bag'),undefined);
});
