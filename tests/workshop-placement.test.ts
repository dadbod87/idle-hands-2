import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorkshop,applyWorkshop} from '../src/game/live-workshop.ts';
import {workshopSources} from '../src/ui/workshop-placement.ts';

test('a workshop move uses the indicated copy even when copies remain in the bag',()=>{
 const state=createWorkshop(10);
 state.owned.stool=3;
 state.placements['north-west']=state.placements['north-middle']='stool';
 const before=structuredClone(state);
 const options=workshopSources(state,'stool',0);
 assert.deepEqual(options.map(o=>o.key),['bag','north-west','north-middle']);
 assert.deepEqual(workshopSources(state,'stool',1),options.slice(1));
 assert.deepEqual(state,before);
 const request={kind:'place',slot:'south-east',prop:'stool',id:'morning-move',expectedRevision:state.revision,fromSlot:options[2]!.key};
 const result=applyWorkshop(state,request,10);
 assert.ok(result.ok,result.message);
 assert.equal(result.state.placements['north-west'],'stool');
 assert.equal(result.state.placements['north-middle'],null);
 assert.equal(result.state.placements['south-east'],'stool');
 assert.equal(result.state.owned.stool,3);
 assert.equal(workshopSources(result.state,'stool',0).some(option=>option.key===request.fromSlot),false);
});
