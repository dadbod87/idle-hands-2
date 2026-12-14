import {isFieldDressingAction} from '../src/game/field-dressing.ts';
import {MOSSBANK_AWARDS} from '../src/game/mossbank.ts';
import type {FieldPrevention} from '../src/game/stormglass-caster.ts';
import type {Pool,PoolClient} from 'pg';
import {z} from 'zod';
import {earnedFieldCertificate} from '../src/game/outing.ts';
import {isJerkinStationAction} from '../src/game/hedgehide-jerkin.ts';
import {sewingJob} from '../src/game/tailoring.ts';
import {privateOuting} from './outing.ts';
import {readTailoring} from './tailoring.ts';
import {armorCondition} from '../src/game/armor-condition.ts';
import {isTrainingAction,trainingHealth,trainingMana,trainingPoints} from '../src/game/adventurer-attributes.ts';
import {isCurrentWorkshop,loadWorkshop,type WorkshopState} from '../src/game/live-workshop.ts';
import {lowerProgressSchema} from '../src/game/lower-pumpworks.ts';
import {applyPumpworks,fieldMaterialCost,MAX_FIELD_REVISION,equippedArmor,fieldArmor,resolveArmorContact,freshPumpworks,pumpworksRecordSchema,type PumpworksAction,type PumpworksPlace,type PumpworksState} from '../src/game/pumpworks.ts';
import {FIRST_AID_CHECKPOINT} from '../src/game/shared-field.ts';
import {equippedFieldWeapon,type FieldWeapon} from '../src/game/field-weapons.ts';
import {advanceWeaponPractice,practiceReport,practiceRewards} from '../src/game/weapon-practice.ts';

const receiptSchema=z.object({id:z.uuid(),request:z.string().max(350),message:z.string().max(500)}).strict();
export type FieldReceipt=z.infer<typeof receiptSchema>;
export type FieldRecord={state:PumpworksState;receipts:FieldReceipt[];saved:boolean};

async function lockedFieldState(db:PoolClient,id:string){
 const {rows}=await db.query('select state from ih2.field_outings where player_id=$1 for update',[id]);
 return rows[0]?pumpworksRecordSchema.parse(rows[0].state):null;
}

/** Lower Pumpworks awards practice in the same transaction as a first clear. */
export async function recordDungeonPractice(
 db:PoolClient,id:string,weapon:FieldWeapon,earned:number,
){
 const state=await lockedFieldState(db,id);
 if(!state||equippedFieldWeapon(state)!==weapon)throw new FieldWriteConflict();
 const before=state.weaponPractice?.[weapon]??0;
 const marks=state.revision>=MAX_FIELD_REVISION?before:advanceWeaponPractice(before,earned);
 if(marks>before){
  const next=pumpworksRecordSchema.parse({
   ...state,revision:state.revision+1,weaponPractice:{...state.weaponPractice,[weapon]:marks},
  });
  await db.query('update ih2.field_outings set state=$2 where player_id=$1',[id,next]);
 }
 const rewards=marks>before?practiceRewards(state.weaponPractice,{...state.weaponPractice,[weapon]:marks}):[];
 return {marks,gained:marks-before,rewards};
}

export async function consumeDungeonOatcake(db:PoolClient,id:string){
 const state=await lockedFieldState(db,id);
 if(!state||state.satchel!=='carried'||state.oatcake!=='packed'||state.revision>=MAX_FIELD_REVISION)return false;
 const next=pumpworksRecordSchema.parse({...state,revision:state.revision+1,oatcake:'used'});
 await db.query('update ih2.field_outings set state=$2 where player_id=$1',[id,next]);
 return true;
}

export async function restoreDungeonOatcake(db:PoolClient,id:string){
 const state=await lockedFieldState(db,id);
 if(!state||state.satchel!=='carried'||state.oatcake!=='used'||state.recovering||state.revision>=MAX_FIELD_REVISION)return false;
 const restored=pumpworksRecordSchema.parse({...state,revision:state.revision+1,oatcake:'packed'});
 await db.query('update ih2.field_outings set state=$2 where player_id=$1',[id,restored]);
 return true;
}

export async function consumeDungeonFieldDressing(db:PoolClient,id:string){
 const state=await lockedFieldState(db,id);
 if(!state||state.fieldDressing?.phase!=='packed'||state.recovering||state.revision>=MAX_FIELD_REVISION)return false;
 const next=pumpworksRecordSchema.parse({...state,revision:state.revision+1,fieldDressing:undefined});
 await db.query('update ih2.field_outings set state=$2 where player_id=$1',[id,next]);
 return true;
}

export async function restoreDungeonFieldDressing(db:PoolClient,id:string,dropId:string){
 const state=await lockedFieldState(db,id);
 if(!state||state.fieldDressing?.phase!=='dropped'||state.fieldDressing.dropId!==dropId||
    state.recovering||state.revision>=MAX_FIELD_REVISION)return false;
 const restored=pumpworksRecordSchema.parse({...state,revision:state.revision+1,fieldDressing:{phase:'packed'}});
 await db.query('update ih2.field_outings set state=$2 where player_id=$1',[id,restored]);
 return true;
}

export async function applyDungeonContact(db:PoolClient,id:string,baseDamage:number,health:number,prevention:FieldPrevention,dropId?:string){
 const stored=await lockedFieldState(db,id);
 const before=stored??freshPumpworks();
 const contact=resolveArmorContact(before,baseDamage);
 const damage=Math.max(0,contact.damage-prevention);
 // Reserve the final field revision for getting up from the bed.
 const firstAid=damage>=health&&before.revision<MAX_FIELD_REVISION-1;
 const worn=before.revision<MAX_FIELD_REVISION&&contact.conditions!==before.armorCondition;
 // Leave revisions for getting up and recovering one carried supply.
 const canDrop=!!dropId&&firstAid&&before.revision<MAX_FIELD_REVISION-2;
 const dropped=canDrop?(before.oatcake==='packed'&&before.satchel==='carried'?'oatcake':
  before.fieldDressing?.phase==='packed'?'field-dressing':null):null;
 const changed=worn||firstAid;
 const after=changed?pumpworksRecordSchema.parse({
  ...before,revision:before.revision+1,armorCondition:worn?contact.conditions:before.armorCondition,
  ...(firstAid?{health:0,recovering:true,fight:null}:{}),
  ...(dropped==='oatcake'?{oatcake:'used' as const}:{}),
  ...(dropped==='field-dressing'?{fieldDressing:{phase:'dropped',dropId}}:{}),
 }):before;
 if(changed){
  if(stored)await db.query('update ih2.field_outings set state=$2 where player_id=$1',[id,after]);
  else await db.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[id,after]);
 }
 const equipped=equippedArmor(after);
 return {damage,armor:fieldArmor(after),condition:equipped?armorCondition(after.armorCondition,equipped):null,changed,firstAid,dropped};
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
  const training=isTrainingAction(action);
  const sewing=isJerkinStationAction(action)||isFieldDressingAction(action);
  const collectorPattern=action==='start-plate'||action==='start-night-lantern';
  const repeaterPattern=action==='start-repeater';
  const stormglassPattern=action==='start-stormglass';
  const cost=fieldMaterialCost(action);
  const initial=training||sewing||collectorPattern||repeaterPattern||stormglassPattern?null:applyPumpworks(current.state,action,place,now,{wear:true,connected:true});
  if(initial&&!initial.ok)return initial;
  const client=training||sewing||collectorPattern||cost||initial?.returnToBed?await this.pool.connect():null;
  const db=client??this.pool;
  try{
   let earnedTraining=0,knowsJerkin=false,knowsPlate=false,knowsRepeater=false,knowsStormglass=false,sewingBusy=false;
   let paidWorkshop:WorkshopState|undefined;
   if(client){
    await client.query('begin');
    // All mutations which also need the resident row take that lock first.
    const {rows}=await client.query('select position,workshop from ih2.players where id=$1 for update',[id]);
    const resident=rows[0];
    const requiredRoom=training||sewing?'workshop':'pumpworks';
    if(resident?.position?.room!==requiredRoom)throw new FieldWriteConflict();
    if(action==='start-jerkin'){
     knowsJerkin=earnedFieldCertificate((await privateOuting(client,id)).journal);
    }
    if(action==='start-jerkin'||action==='start-field-dressing')sewingBusy=!!sewingJob(await readTailoring(client,id));
    if(training||cost){
     const workshop=loadWorkshop(resident.workshop,now);
     if(workshop.recovered)throw new FieldWriteConflict();
     if(training||collectorPattern||repeaterPattern){
      const {rows}=await client.query(
       "select (progress->>'collectorClaim') is not null as earned, (progress->>'archiveClaim') is not null as archive_earned from ih2.lower_pumpworks_outings where player_id=$1",[id],
      );
      knowsPlate=rows[0]?.earned===true;
      knowsRepeater=rows[0]?.archive_earned===true;
      if(training)earnedTraining=trainingPoints(current.state.reported,workshop.state.commission.completedAt!==null,knowsPlate);
     }
     if(stormglassPattern)knowsStormglass=(await client.query(
      'select 1 from ih2.quest_awards where player_id=$1 and quest_id=$2',[id,MOSSBANK_AWARDS.finish],
     )).rowCount===1;
     if(cost){
      const state=workshop.state;
      const pine=cost.pine??0;
      if(pine&&(state.carpentry.pine.carried<pine||state.carpentry.pikePine)){
       await client.query('rollback');
       return {ok:false as const,message:'Bring one prepared Pine bundle for the shaft.'};
      }
      if(state.inventory.scrap<cost.scrap||state.inventory.supplies<cost.supplies||
        state.revision>=1_000_000||now<state.observedAt){
       await client.query('rollback');
       return {ok:false as const,message:'Check that you have the quoted materials.'};
      }
      if(cost.pine){
       state.carpentry.pine.carried-=cost.pine;
       state.carpentry.pine.spent+=cost.pine;
       state.carpentry.pikePine=cost.pine;
      }
      state.inventory.scrap-=cost.scrap;
      state.inventory.supplies-=cost.supplies;
      state.revision++;
      state.observedAt=now;
      state.lastMessage=sewing?'Materials used at the sewing table.':'Materials used at the field forge.';
      if(!isCurrentWorkshop(state))throw new FieldWriteConflict();
      paidWorkshop=state;
     }
    }
   }
   const applied=initial??applyPumpworks(current.state,action,place,now,{earnedTraining,knowsJerkin,knowsPlate,knowsRepeater,knowsStormglass,sewingBusy,wear:true,connected:true});
   if(!applied.ok){
    if(client)await client.query('rollback');
    return applied;
   }
   const {state}=applied;
   const message=action==='strike'||action==='counter'?
    practiceReport(applied.message,practiceRewards(current.state.weaponPractice,state.weaponPractice)):applied.message;
   const receipts=receipt?[...current.receipts,{...receipt,message}].slice(-24):current.receipts;
   const encoded=JSON.stringify(pumpworksRecordSchema.parse(state));
   const save=current.saved
    ?'update ih2.field_outings set state=$2,receipts=$3 where player_id=$1 and (state->>\'revision\')::int=$4'
    :'insert into ih2.field_outings(player_id,state,receipts) values($1,$2,$3) on conflict do nothing';
   const values=[id,encoded,JSON.stringify(receipts),...(current.saved?[current.state.revision]:[])];
   if(!(await db.query(save,values)).rowCount)throw new FieldWriteConflict();
   if(client&&paidWorkshop){
    if(!(await client.query('update ih2.players set workshop=$2,updated_at=now() where id=$1',[id,paidWorkshop])).rowCount)
     throw new FieldWriteConflict();
   }
   if(client&&applied.returnToBed){
    if(!(await client.query('update ih2.players set position=$2,updated_at=now() where id=$1',[id,FIRST_AID_CHECKPOINT])).rowCount)
     throw new FieldWriteConflict();
   }
   const healthCap=trainingHealth(state.training);
   const manaCap=trainingMana(state.training);
   if(client&&training&&(healthCap<trainingHealth(current.state.training)||manaCap<trainingMana(current.state.training))){
    const progressRow=(await client.query(
     'select progress from ih2.lower_pumpworks_outings where player_id=$1 for update',[id],
    )).rows[0];
    if(progressRow){
     const previous=lowerProgressSchema.parse(progressRow.progress);
     const health=Math.min(previous.health,healthCap);
     const mana=previous.mana===undefined?undefined:Math.min(previous.mana,manaCap);
     if(health!==previous.health||mana!==previous.mana){
      const next=lowerProgressSchema.parse({...previous,health,mana,revision:previous.revision+1});
      await client.query('update ih2.lower_pumpworks_outings set progress=$2 where player_id=$1',[id,next]);
     }
    }
   }
   if(client)await client.query('commit');
   return {...applied,message,record:{state,receipts,saved:true}};
  }catch(error){
   if(client)await client.query('rollback');
   throw error;
  }finally{client?.release();}
 }
}

export class FieldWriteConflict extends Error {
 constructor(){super('The field record changed. Reload the confirmed outing.');}
}
