import assert from 'node:assert/strict';
import test from 'node:test';
import {createWorkshop,PLACEMENT_SLOTS} from '../src/game/live-workshop.ts';
import {arrangeRoom,parsePlan,planKey,type Layout} from '../src/game/room-plans.ts';

test('Furniture plans reject corrupt or unknown objects and separate residents',()=>{
 const layout=createWorkshop(0).placements;
 const raw={name:'Seat tax',layout};
 assert.deepEqual(parsePlan(JSON.stringify(raw)),raw);
 for(const value of ['{','null',JSON.stringify({...raw,name:''}),JSON.stringify({...raw,layout:{}}),
  JSON.stringify({...raw,layout:{...layout,'north-west':'unknown'}})])assert.equal(parsePlan(value),null);
 assert.notEqual(planKey('town',1),planKey('town',2));
 assert.notEqual(planKey('town',1),planKey('solo',1));
});

test('Every rearrangement preserves matched copies, frees cycles and fits actual ownership',()=>{
 const state=createWorkshop(0);
 const props=['stool','lamp','stool','crate','shelf',null] as const;
 Object.assign(state.owned,{stool:2,lamp:1,crate:1,shelf:1});
 const layout=(ids:readonly Layout[keyof Layout][])=>Object.fromEntries(PLACEMENT_SLOTS.map(({id},i)=>[id,ids[i]])) as Layout;
 const visit=(chosen:typeof props[number][],left:typeof props[number][])=>{
  if(left.length){
   left.forEach((p,i)=>visit([...chosen,p],left.filter((_,j)=>i!==j)));
   return;
  }
  const goal=layout(chosen);
  for(const start of [layout(props),layout([...props].reverse()),state.placements]){
   const room={...start};
   const {moves,missing}=arrangeRoom({...state,placements:room},goal);
   assert.deepEqual(missing,[]);
   assert.ok(moves.length<=12);
   for(const move of moves){
    assert.notEqual(room[move.slot],goal[move.slot]);
    if(move.kind==='remove')room[move.slot]=null;
    else{
     assert.equal(room[move.slot],null);
     if(move.fromSlot){
      assert.equal(room[move.fromSlot],move.prop);
      assert.notEqual(goal[move.fromSlot],move.prop);
      room[move.fromSlot]=null;
     }
     room[move.slot]=move.prop;
     assert.ok(Object.values(room).filter(p=>p===move.prop).length<=(state.owned[move.prop]??0));
    }
   }
   assert.deepEqual(room,goal);
  }
 };
 visit([], [...props]);
 state.owned.stool=1;
 assert.deepEqual(arrangeRoom(state,layout(props)),{moves:[],missing:['stool']});
});

import {applyWorkshop,isCurrentWorkshop,loadWorkshop} from '../src/game/live-workshop.ts';
test('A full-room swap survives a reload after every command and refuses a stale revision',()=>{
 let state=createWorkshop(10);
 const owned={stool:3,lamp:3};
 Object.assign(state.owned,owned);
 const goal={...state.placements};
 PLACEMENT_SLOTS.forEach(({id},i)=>{
  state.placements[id]=i%2?'stool':'lamp';
  goal[id]=i%2?'lamp':'stool';
 });
 assert.ok(isCurrentWorkshop(state));
 const original=structuredClone(state);
 let steps=0;
 while(steps<12){
  const move=arrangeRoom(state,goal).moves[0];
  if(!move)break;
  const request={...move,id:'restore-layout-'+steps,expectedRevision:state.revision};
  const result=applyWorkshop(state,request,10);
  assert.ok(result.ok,result.message);
  const stale=applyWorkshop(result.state,{...request,id:request.id+'-other'},10);
  assert.equal(stale.ok,false);
  const loaded=loadWorkshop(JSON.parse(JSON.stringify(result.state)),10);
  assert.equal(loaded.recovered,false);
  state=loaded.state;
  assert.deepEqual(state.owned,original.owned);
  assert.deepEqual(state.inventory,original.inventory);
  steps++;
 }
 assert.deepEqual(state.placements,goal);
 assert.ok(steps>=7&&steps<=12);
});

import {furnishAllDesigns} from './helpers/furnish.ts';
test('Each suggested room can be assembled one confirmed move at a time and reloaded',()=>{
 furnishAllDesigns();
});
