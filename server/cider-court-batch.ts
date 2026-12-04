import {randomUUID} from 'node:crypto';
import type {PoolClient} from 'pg';
import {CIDER_SERVINGS,ciderBatchSchema,ciderPantry,ciderPhase,type CiderCommand} from '../src/game/cider-court-batch.ts';
import {newOrchard,type OrchardPantry} from '../src/game/orchard.ts';
import {snackSlotHeld} from './snack-shelf.ts';

type BatchRow={batch_id:string|null;started_at:string|null;observed_at:string;collectors:string[];canopy_at:string|null};

/** TownStore holds this resident and applies the returned pantry in the same SQL transaction. */
export async function writeCiderBatch(client:PoolClient,residentId:string,pantry:OrchardPantry|'unavailable'|null,
 command:CiderCommand,now:()=>number){
 const before=now();
 const {rows:[row]}=await client.query<BatchRow>(
  `select b.batch_id,b.started_at,b.observed_at,b.collectors,v.ready_at as canopy_at
   from ih2.cider_court_batch b cross join ih2.valley_court v where b.id=1 and v.id=1 for update of b`);
 if(!row)throw new Error('The cider press record could not be opened.');
 const at=now();
 const refuse=(message:string)=>({ok:false as const,message});
 if(at<before||at<Number(row.observed_at))return refuse('The press clock needs to settle.');
 if(row.canopy_at===null||Number(row.canopy_at)>at)return refuse('Wait until the Cider court canopy is open.');
 if(command.expectedBatchId!==row.batch_id)return refuse('The batch changed. Review the press again.');
 if(pantry==='unavailable')return refuse('The orchard record could not be read.');
 const batch=row.batch_id===null?null:ciderBatchSchema.parse({id:row.batch_id,startedAt:Number(row.started_at),
  remaining:CIDER_SERVINGS-row.collectors.length,mine:row.collectors.includes(residentId)});
 const phase=ciderPhase(batch,at);
 if(command.kind==='cider-press'){
  if(phase!=='available')return refuse('Wait for the current batch window to end.');
  const update=ciderPantry(pantry??newOrchard(),'press',at);
  if(!update.ok)return update;
  await client.query("update ih2.cider_court_batch set batch_id=$1,started_at=$2,observed_at=$2,collectors='{}' where id=1",
   [randomUUID(),at]);
  return {...update,at,message:'Batch pressed. Two orchard snacks will be ready in 20 minutes.'};
 }
 if(!batch||phase!=='serving')return refuse(phase==='pressing'?'The batch is still pressing.':'No shared snack is ready.');
 if(batch.mine)return refuse('You already packed one from this batch.');
 const update=ciderPantry(pantry??newOrchard(),'collect',at,await snackSlotHeld(client,residentId));
 if(!update.ok)return update;
 await client.query('update ih2.cider_court_batch set collectors=array_append(collectors,$1),observed_at=$2 where id=1',
  [residentId,at]);
 return {...update,at,message:'Orchard snack packed. The apples have been given a new assignment.'};
}
