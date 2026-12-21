import assert from 'node:assert/strict';
import {cafeFixture} from './cafe.ts';
import {serveLocalCafeCandidate} from '../../src/game/cafe-candidate.ts';
import {arrangeRoom,roomDesigns,designProgress} from '../../src/game/room-plans.ts';
import {RECIPES,RESOURCE_IDS,RECIPE_IDS,applyWorkshop,loadWorkshop} from '../../src/game/live-workshop.ts';

export function furnishAllDesigns(){
 let state=cafeFixture(3);
 for(const [index,design] of roomDesigns.entries()){
  const {missing}=arrangeRoom(state,design.layout);
  if(index===0)assert.equal(missing.length,0);
  for(const prop of missing){
   if(prop==='apothecary-cabinet'){
    for(let i=0;i<3;i++){
     const meal=serveLocalCafeCandidate(state,{expectedRevision:state.revision,presentation:'formal'},state.observedAt+14400000);
     assert.ok(meal.ok,meal.message);state=meal.state;
    }
    assert.equal(state.owned.teapot,1);
   }
   const id=RECIPE_IDS.find(r=>r===prop)!;
   const act=(command:Record<string,unknown>,time=state.observedAt)=>{
    const out=applyWorkshop(state,{...command,id:'furnish-'+state.revision,expectedRevision:state.revision},time);
    assert.ok(out.ok,out.message);state=out.state;
   };
   for(const resource of RESOURCE_IDS){
    if(state.inventory[resource]<RECIPES[id].cost[resource])act({kind:'gather',resource},state.observedAt+86400000);
   }
   act({kind:'craft',recipe:id});
   act({kind:'claim'},state.job!.readyAt);
  }
  const owned=structuredClone(state.owned);
  for(let i=0;i<12;i++){
   const move=arrangeRoom(state,design.layout).moves[0];
   if(!move)break;
   const result=applyWorkshop(state,{...move,id:'design-'+index+'-'+i,expectedRevision:state.revision},state.observedAt);
   assert.ok(result.ok,design.name+' '+result.message);
   const saved=loadWorkshop(JSON.parse(JSON.stringify(result.state)),state.observedAt);
   assert.equal(saved.recovered,false,design.name);
   state=saved.state;
   assert.deepEqual(state.owned,owned);
  }
  assert.equal(designProgress(state,design),6);
 }
 return state;
}
