import type {Pool,PoolClient} from 'pg';
import {z} from 'zod';
import {applyPumpworks,freshPumpworks,pumpworksRecordSchema,type PumpworksAction,type PumpworksPlace,type PumpworksState} from '../src/game/pumpworks.ts';
import {PUMPWORKS_SAFE_BENCH} from '../src/game/pumpworks-room.ts';
import {equippedFieldWeapon,type FieldWeapon} from '../src/game/field-weapons.ts';
import {practiceGain} from '../src/game/weapon-practice.ts';

const receiptSchema=z.object({id:z.uuid(),request:z.string().max(350),message:z.string().max(500)}).strict();
export type FieldReceipt=z.infer<typeof receiptSchema>;
export type FieldRecord={state:PumpworksState;receipts:FieldReceipt[];saved:boolean};

async function lockedFieldState(db:PoolClient,id:string){
 const {rows}=await db.query('select state from ih2.field_outings where player_id=$1 for update',[id]);
 return rows[0]?pumpworksRecordSchema.parse(rows[0].state):null;
}

/** Lower Pumpworks awards practice in the same transaction as a first clear. */
export async function recordDungeonPractice(
 db:PoolClient,id:string,weapon:FieldWeapon,action:'strike'|'counter',
){
 const state=await lockedFieldState(db,id);
 if(!state||equippedFieldWeapon(state)!==weapon)throw new FieldWriteConflict();
 const before=state.weaponPractice?.[weapon]??0;
 const marks=state.revision>=100_000?before:practiceGain(before,action);
 if(marks>before){
  const next=pumpworksRecordSchema.parse({
   ...state,revision:state.revision+1,weaponPractice:{...state.weaponPractice,[weapon]:marks},
  });
  await db.query('update ih2.field_outings set state=$2 where player_id=$1',[id,next]);
 }
 return {marks,gained:marks-before};
}

export async function consumeDungeonOatcake(db:PoolClient,id:string){
 const state=await lockedFieldState(db,id);
 if(!state||state.satchel!=='carried'||state.oatcake!=='packed'||state.revision>=100_000)return false;
 const next=pumpworksRecordSchema.parse({...state,revision:state.revision+1,oatcake:'used'});
 await db.query('update ih2.field_outings set state=$2 where player_id=$1',[id,next]);
 return true;
}

// A confirmed result and its receipt occupy the same row. Ordinary town inventory
// and workshop revisions are independent of field contact.
export class FieldStore {
 private pool:Pool;
 constructor(pool:Pool){this.pool=pool;}

 // Appearance should still work when there is no field record or a legacy
 // record cannot load. It never reads action receipts or starts an encounter.
 async readOutfitState(id:string):Promise<PumpworksState|undefined>{
  const {rows}=await this.pool.query('select state from ih2.field_outings where player_id=$1',[id]);
  const parsed=pumpworksRecordSchema.safeParse(rows[0]?.state);
  return parsed.success?parsed.data:undefined;
 }

 async read(id:string):Promise<FieldRecord>{
  const {rows}=await this.pool.query('select state, receipts from ih2.field_outings where player_id=$1',[id]);
  if(!rows[0])return {state:freshPumpworks(),receipts:[],saved:false};
  return {state:pumpworksRecordSchema.parse(rows[0].state),receipts:z.array(receiptSchema).max(24).parse(rows[0].receipts),saved:true};
 }

 async apply(id:string,current:FieldRecord,action:PumpworksAction,place:PumpworksPlace,now:number,receipt?:Omit<FieldReceipt,'message'>){
  const applied=applyPumpworks(current.state,action,place,now);
  if(!applied.ok)return applied;
  const {state,message}=applied;
  const receipts=receipt?[...current.receipts,{...receipt,message}].slice(-24):current.receipts;
  const encoded=JSON.stringify(pumpworksRecordSchema.parse(state));
  const save=current.saved
   ?'update ih2.field_outings set state=$2,receipts=$3 where player_id=$1 and (state->>\'revision\')::int=$4'
   :'insert into ih2.field_outings(player_id,state,receipts) values($1,$2,$3) on conflict do nothing';
  const values=[id,encoded,JSON.stringify(receipts),...(current.saved?[current.state.revision]:[])];
  if(applied.returnToBed){
   const db=await this.pool.connect();
   try{
    await db.query('begin');
    if(!(await db.query(save,values)).rowCount)throw new FieldWriteConflict();
    if(!(await db.query("update ih2.players set position=$2,updated_at=now() where id=$1 and position->>'room'='pumpworks'",
      [id,{room:'pumpworks',position:PUMPWORKS_SAFE_BENCH}])).rowCount)throw new FieldWriteConflict();
    await db.query('commit');
   }catch(error){await db.query('rollback');throw error;}finally{db.release();}
  }else if(!(await this.pool.query(save,values)).rowCount)throw new FieldWriteConflict();
  return {...applied,record:{state,receipts,saved:true}};
 }
}

export class FieldWriteConflict extends Error {
 constructor(){super('The field record changed. Reload the confirmed outing.');}
}
