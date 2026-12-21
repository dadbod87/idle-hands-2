import assert from 'node:assert/strict';
import {applyWorkshop,createWorkshop,RECIPES,RESOURCE_IDS} from '../../src/game/live-workshop.ts';

// A synthetic workshop built entirely with accepted commands. Advance its
// isolated clock between jobs. Keep the last paid job available for claim.
export function veteranWorkshop(){
 let now=1_700_000_000_000,state=createWorkshop(now);
 const act=(input:object)=>{
  const result=applyWorkshop(state,{...input,id:'guild-job-'+state.revision,expectedRevision:state.revision},now);
  assert.ok(result.ok,result.message);
  state=result.state;
 };
 for(let n=0;n<120;n++){
  now+=86400000;
  const recipe=n%2?'bridge-kit':'planter';
  for(const resource of RESOURCE_IDS){
   if(state.inventory[resource]<RECIPES[recipe].cost[resource])act({kind:'gather',resource});
  }
  act({kind:'craft',recipe});
  now=state.job!.readyAt;
  if(n===119)break;
  act({kind:'claim'});
  if(n===0)act({kind:'place',slot:'north-west',prop:'planter'});
 }
 return state;
}
