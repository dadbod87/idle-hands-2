import type {PoolClient} from 'pg';
import {z} from 'zod';
import {savedKerchiefDye,tailor,tailoringActionSchema,tailoringSchema} from '../src/game/tailoring.ts';

const commandSchema=z.object({
 id:z.string().regex(/^[a-zA-Z0-9:_-]{1,80}$/),expectedRevision:z.number().int().min(0).max(1_000_000),
 kind:z.literal('tailoring'),action:tailoringActionSchema,expectedPlayerId:z.string().min(1).max(32).optional(),
}).strict();
type Time=string|number;
type Row={
 started_at:Time;ready_at:Time;collected_at:Time|null;worn:unknown;dye:unknown;tie:unknown;
 edging_started_at?:Time|null;edging_ready_at?:Time|null;edging_collected_at?:Time|null;gold_edge?:boolean;
 workshop_coat?:unknown;
 rain_cape?:unknown;
 market_shirt?:unknown;
 work_trousers?:unknown;
 copperwork_gloves?:unknown;
 catalog_apron?:unknown;
 practice_marks?:number;
 hanging_started_at?:Time|null;hanging_ready_at?:Time|null;hanging_collected_at?:Time|null;
};
export function tailoringFromRow(row:Row|null){
 return row?tailoringSchema.parse({
  startedAt:Number(row.started_at),readyAt:Number(row.ready_at),
  collectedAt:row.collected_at===null?null:Number(row.collected_at),worn:row.worn,dye:row.dye,tie:row.tie,
  ...(row.edging_started_at==null?{}:{edging:{startedAt:Number(row.edging_started_at),readyAt:Number(row.edging_ready_at),
   collectedAt:row.edging_collected_at==null?null:Number(row.edging_collected_at)}}),
  ...(row.gold_edge?{goldEdge:true}:{}),
  ...(row.workshop_coat==null?{}:{coat:row.workshop_coat}),
  ...(row.rain_cape==null?{}:{cape:row.rain_cape}),
  ...(row.market_shirt==null?{}:{shirt:row.market_shirt}),
  ...(row.work_trousers==null?{}:{trousers:row.work_trousers}),
  ...(row.copperwork_gloves==null?{}:{gloves:row.copperwork_gloves}),
  ...(row.catalog_apron==null?{}:{apron:row.catalog_apron}),
  ...(row.practice_marks?{practiceMarks:row.practice_marks}:{}),
  ...(row.hanging_started_at==null?{}:{hanging:{startedAt:Number(row.hanging_started_at),readyAt:Number(row.hanging_ready_at),
   collectedAt:row.hanging_collected_at==null?null:Number(row.hanging_collected_at)}}),
 }):null;
}

export async function readTailoring(client:PoolClient,id:string){
 const {rows}=await client.query<Row>('select started_at,ready_at,collected_at,worn,dye,tie,edging_started_at,edging_ready_at,edging_collected_at,gold_edge,hanging_started_at,hanging_ready_at,hanging_collected_at,workshop_coat,rain_cape,market_shirt,work_trousers,copperwork_gloves,catalog_apron,practice_marks from ih2.tailored_kerchiefs where player_id=$1',[id]);
 return tailoringFromRow(rows[0]??null);
}

/** The caller holds the player's row lock and owns the command receipt. */
export async function writeTailoring(client:PoolClient,id:string,raw:unknown,atTable:boolean,supplies:number,now:number,catalogFurnishings:number){
 const request=commandSchema.safeParse(raw);
 if(!request.success)return {ok:false as const,message:'That sewing request is invalid.'};
 const {action,expectedPlayerId}=request.data;
 if((expectedPlayerId!==undefined||['start-coat','collect-coat','style-coat','start-cape','collect-cape','style-cape','start-shirt','collect-shirt','wear-shirt','dye-shirt','start-trousers','collect-trousers','wear-trousers','dye-trousers','start-gloves','collect-gloves','wear-gloves','dye-gloves','start-apron','collect-apron','wear-apron'].includes(action.kind))&&expectedPlayerId!==id)
  return {ok:false as const,message:'The active resident changed. No sewing order was moved.'};
 if(action.kind.startsWith('start')){
  const pending=await client.query<{jerkin:boolean;dressing:boolean}>(
   "select state->'jerkin'->>'phase'='working' as jerkin, state->'fieldDressing'->>'phase'='working' as dressing from ih2.field_outings where player_id=$1",[id],
  );
  if(pending.rows[0]?.jerkin)return {ok:false as const,message:'Collect the Hedgehide Jerkin before starting another sewing order.'};
  if(pending.rows[0]?.dressing)return {ok:false as const,message:'Collect the Field dressing before starting another sewing order.'};
 }
 const before=await readTailoring(client,id);
 const applied=tailor(before,action,atTable,supplies,now,catalogFurnishings);
 if(!applied.ok)return applied;
 const {state}=applied;
 // Each of these collections is final and validated by tailor. Commit the
 // mark with the completed garment and the caller's command receipt.
 if(action.kind==='collect'||action.kind.startsWith('collect-'))
  state.practiceMarks=(state.practiceMarks??0)+1;
 tailoringSchema.parse(state);
 if(before===null){
  await client.query('insert into ih2.tailored_kerchiefs(player_id,started_at,ready_at) values($1,$2,$3)',[id,state.startedAt,state.readyAt]);
 }else{
  await client.query(`update ih2.tailored_kerchiefs set collected_at=$2,worn=$3,dye=$4,tie=$5,
    edging_started_at=$6,edging_ready_at=$7,edging_collected_at=$8,gold_edge=$9,
    hanging_started_at=$10,hanging_ready_at=$11,hanging_collected_at=$12,workshop_coat=$13,rain_cape=$14,market_shirt=$15,work_trousers=$16,copperwork_gloves=$17,catalog_apron=$18,practice_marks=$19 where player_id=$1`,
   [id,state.collectedAt,state.worn,savedKerchiefDye(state),state.tie??'knot',state.edging?.startedAt??null,
    state.edging?.readyAt??null,state.edging?.collectedAt??null,!!state.goldEdge,
    state.hanging?.startedAt??null,state.hanging?.readyAt??null,state.hanging?.collectedAt??null,state.coat??null,state.cape??null,state.shirt??null,state.trousers??null,state.gloves??null,state.apron??null,state.practiceMarks??0]);
 }
 return applied;
}
