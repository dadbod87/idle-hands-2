// Run all occupied/empty combinations for up to four ordinary furniture types.
// Each case starts in a different arrangement, confirms one move at a time, then reloads.
import assert from 'node:assert/strict';
import {createWorkshop,loadWorkshop,applyWorkshop,PLACEMENT_SLOTS} from '../../src/game/live-workshop.ts';
import {arrangeRoom} from '../../src/game/room-plans.ts';
const seeds=Number(process.argv[2]??1);
assert.ok(Number.isInteger(seeds)&&seeds>=1&&seeds<=100);
const props=['stool','lamp','shelf','crate',null];
const room=n=>Object.fromEntries(PLACEMENT_SLOTS.map(({id},i)=>[id,props[Math.floor(n/(props.length**i))%props.length]]));
const base=createWorkshop(10);
for(const p of props)if(p)base.owned[p]=6;
for(let seed=0;seed<seeds;seed++){
 const histogram=Array(13).fill(0);
 let moves=0;
 for(let n=0;n<props.length**6;n++){
  const target=room(n);
  let state={...base,placements:room((7919*n+467*seed+983)%15625)};
  let steps=0;
  for(;;){
   const move=arrangeRoom(state,target).moves[0];
   if(!move)break;
   assert.ok(++steps<=12);
   const response=applyWorkshop(state,{...move,id:'study-'+n+'-'+steps,expectedRevision:state.revision},10);
   assert.ok(response.ok,response.message);
   const reload=loadWorkshop(JSON.parse(JSON.stringify(response.state)),10);
   assert.ok(!reload.recovered);
   state=reload.state;
   assert.deepEqual(state.owned,base.owned);
   assert.deepEqual(state.inventory,base.inventory);
  }
  assert.deepEqual(state.placements,target);
  histogram[steps]++;moves+=steps;
 }
 console.log(JSON.stringify({seed,targets:15625,moves,histogram}));
}
