import {z} from 'zod';
import {APPLES_PER_CIDER_BATCH,SNACK_CAP,sharedGiftPantrySchema,type OrchardPantry} from './orchard.ts';

export const CIDER_SERVINGS=2;
export const CIDER_APPLES=APPLES_PER_CIDER_BATCH;
export const CIDER_PRESS_MS=20*60_000;
export const CIDER_WINDOW_MS=4*3_600_000;

const timestamp=z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER-CIDER_WINDOW_MS);
export const ciderBatchSchema=z.object({
 id:z.uuid(),startedAt:timestamp,remaining:z.number().int().min(0).max(CIDER_SERVINGS),mine:z.boolean(),
}).strict().refine(batch=>!batch.mine||batch.remaining<CIDER_SERVINGS);
export type CiderBatch=z.infer<typeof ciderBatchSchema>;
export type CiderCommand=
 |{kind:'cider-press';expectedBatchId:string|null}
 |{kind:'cider-collect';expectedBatchId:string};
export const ciderPhase=(batch:CiderBatch|null,now:number)=>
 !batch||now>=batch.startedAt+CIDER_WINDOW_MS?'available':
 now<batch.startedAt+CIDER_PRESS_MS?'pressing':batch.remaining?'serving':'empty';

export type CiderJournalState='pressing'|'ready'|'pouch-full'|null;

export function ciderJournalStatus(
 batch:CiderBatch|undefined,pantry:OrchardPantry|'unavailable'|null|undefined,now:number,
):CiderJournalState{
 if(!batch||batch.mine||pantry==='unavailable')return null;
 const phase=ciderPhase(batch,now);
 if(phase==='pressing')return 'pressing';
 if(phase==='serving')return (pantry?.snacks??0)>=SNACK_CAP?'pouch-full':'ready';
 return null;
}

/** The batch row and pantry have to be locked together by the caller. */
export function ciderPantry(state:OrchardPantry,action:'press'|'collect',now:number,reserved=false){
 const press=action==='press';
 if(now<state.observedAt)return {ok:false,message:'The pantry clock needs to settle.'} as const;
 if(press&&state.apples<CIDER_APPLES)return {ok:false,message:'Bring '+CIDER_APPLES+' orchard apples.'} as const;
 if(!press&&state.snacks+Number(reserved)>=SNACK_CAP)
  return {ok:false,message:'Make room for one snack in your pouch.'} as const;
 const counts=state.version===2?state.cider:undefined;
 const next=sharedGiftPantrySchema.safeParse({
  ...state,version:2,observedAt:now,
  gifts:state.version===2?state.gifts:{offered:0,received:0,returned:0},
  apples:state.apples-(press?CIDER_APPLES:0),snacks:state.snacks+(press?0:1),
  cider:{pressed:(counts?.pressed??0)+Number(press),collected:(counts?.collected??0)+Number(!press)},
 });
 return next.success?{ok:true,pantry:next.data} as const:
  {ok:false,message:'The pantry could not record this batch. Everything stays where it was.'} as const;
}
