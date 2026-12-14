// Exercise all permutations of six different pieces, including one empty
// space, against a chosen room. Each individual move must survive a reload.
import assert from 'node:assert/strict';
import {furnishAllDesigns} from '../../tests/helpers/furnish.ts';
import {arrangeRoom,roomDesigns} from '../../src/game/room-plans.ts';
import {applyWorkshop,loadWorkshop,PLACEMENT_SLOTS} from '../../src/game/live-workshop.ts';
const base=furnishAllDesigns();
const pool=[...Object.keys(base.owned).filter(k=>base.owned[k]===1),null];
const limit=Number(process.argv[2]??100);
assert.ok(Number.isSafeInteger(limit)&&limit>0);
const n=PLACEMENT_SLOTS.length;
const max=Array.from({length:n},(_,i)=>pool.length-i).reduce((a,b)=>a*b);
for(const [design,{layout}] of roomDesigns.entries()){
 const histogram=Array(13).fill(0);
 let moves=0;
 for(let i=0;i<Math.min(max,limit);i++){
  const left=pool.slice();
  let code=i;
  const placements=Object.fromEntries(PLACEMENT_SLOTS.map(({id})=>{
   const pos=code%left.length;
   code=Math.floor(code/left.length);
   return [id,left.splice(pos,1)[0]];
  }));
  let state={...base,placements};
  let steps=0;
  for(;;){
   const route=arrangeRoom(state,layout);
   const move=route.moves[0];
   if(!move)break;
   assert.ok(++steps<=12);
   const reply=applyWorkshop(state,{...move,id:'design-run-'+i+'-'+steps,expectedRevision:state.revision},state.observedAt);
   assert.ok(reply.ok,reply.message);
   const restored=loadWorkshop(JSON.parse(JSON.stringify(reply.state)),state.observedAt);
   assert.ok(!restored.recovered);
   state=restored.state;
   assert.deepEqual(state.inventory,base.inventory);
   assert.deepEqual(state.owned,base.owned);
  }
  assert.deepEqual(state.placements,layout);
  histogram[steps]++;moves+=steps;
  if((i+1)%25000===0||i+1===Math.min(max,limit))
   console.log(JSON.stringify({design,max,checked:i+1,moves,histogram}));
 }
}
