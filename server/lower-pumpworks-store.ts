import {randomUUID} from 'node:crypto';
import {lowerRecoverySchema,recoveryItem} from '../src/game/lower-recovery.ts';
import type {FieldPrevention} from '../src/game/stormglass-caster.ts';
import {FIRST_AID_CHECKPOINT} from '../src/game/shared-field.ts';
import type {Pool,PoolClient} from 'pg';
import {RESOURCE_IDS, STORAGE_LIMIT, isCurrentWorkshop, loadWorkshop} from '../src/game/live-workshop.ts';
import {orchardAction} from '../src/game/orchard.ts';
import {COLLECTOR_SALVAGE, freshLowerProgress, lowerProgressSchema, LOWER_LOOT, type LowerClaim, type LowerProgress} from '../src/game/lower-pumpworks.ts';
import type {FieldWeapon} from '../src/game/field-weapons.ts';
import {applyDungeonContact,consumeDungeonFieldDressing,consumeDungeonOatcake,recordDungeonPractice,restoreDungeonOatcake,restoreDungeonFieldDressing} from './field-store.ts';
import type {LowerRoom} from '../src/game/lower-pumpworks-room.ts';
import type {TownPosition} from './live-store.ts';
import {orchardSnapshot} from './orchard-command.ts';

export class LowerSalvageBlocked extends Error {}

export class LowerWorksStore {
  private readonly pool:Pool;
  constructor(pool:Pool){this.pool=pool;}
  async load(playerId:string):Promise<LowerProgress>{
    const result=await this.pool.query('select progress from ih2.lower_pumpworks_outings where player_id=$1',[playerId]);
    return result.rowCount?lowerProgressSchema.parse(result.rows[0].progress):freshLowerProgress();
  }
  async loadOuting(playerId:string){
    const {rows}=await this.pool.query(
      'select p.orchard,d.progress from ih2.players p left join ih2.lower_pumpworks_outings d on d.player_id=p.id where p.id=$1',
      [playerId],
    );
    const row=rows[0];
    if(!row)throw new Error('Missing resident for the lower works.');
    const pantry=orchardSnapshot(row.orchard);
    return {
      progress:row.progress?lowerProgressSchema.parse(row.progress):freshLowerProgress(),
      orchardSnacks:pantry&&pantry!=='unavailable'?pantry.snacks:0,
    };
  }

  private async saveProgress(client:PoolClient,playerId:string,before:LowerProgress,next:LowerProgress){
    const result=before.revision===0
      ?await client.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2) on conflict do nothing',[playerId,next])
      :await client.query("update ih2.lower_pumpworks_outings set progress=$2 where player_id=$1 and (progress->>'revision')::int=$3",[playerId,next,before.revision]);
    if(result.rowCount!==1)throw new Error('The saved dungeon progress changed. Retry with the current view.');
  }

  async takeDamage(playerId:string,before:LowerProgress,baseDamage:number,maxHealth:number,position:TownPosition,landing:TownPosition,prevention:FieldPrevention=0,now?:number){
    const client=await this.pool.connect();
    try{
      await client.query('begin');
      // Potential defeat needs the resident row first, before the gear and dungeon rows.
      if(before.revision===0||before.health<=baseDamage){
        const {rows}=await client.query('select position from ih2.players where id=$1 for update',[playerId]);
        if(rows[0]?.position?.room!==position.room)throw new Error('The resident already left the dungeon room.');
      }
      const contemplated=now!==undefined&&before.health<=baseDamage&&(!before.recovery||before.recovery.receipt)
        ?lowerRecoverySchema.safeParse({id:randomUUID(),room:position.room,point:position.position,fellAt:now,receipt:null}):null;
      const newDrop=contemplated?.success?contemplated.data:undefined;
      const contact=await applyDungeonContact(client,playerId,baseDamage,before.health,prevention,newDrop?.id);
      const defeated=before.health<=contact.damage;
      const health=defeated?maxHealth:before.health-contact.damage;
      const progress=lowerProgressSchema.parse({...before,health,revision:before.revision+1,
        ...(contact.dropped&&newDrop?{recovery:{...newDrop,...(contact.dropped==='field-dressing'?{item:contact.dropped}:{})}}:{})});
      await this.saveProgress(client,playerId,before,progress);
      if(defeated){
        const moved=await client.query('update ih2.players set position=$2,updated_at=now() where id=$1',[playerId,contact.firstAid?FIRST_AID_CHECKPOINT:landing]);
        if(moved.rowCount!==1)throw new Error('Missing resident checkpoint.');
      }
      await client.query('commit');
      return {progress,defeated,...contact};
    }catch(error){
      await client.query('rollback');
      throw error;
    }finally{client.release();}
  }

  async recoverPack(playerId:string,before:LowerProgress,room:LowerRoom,request:string){
    if(!before.recovery||before.recovery.receipt)return null;
    const next=lowerProgressSchema.parse({...before,revision:before.revision+1,
      recovery:{...before.recovery,receipt:request}});
    const client=await this.pool.connect();
    try{
      await client.query('begin');
      const {rows}=await client.query('select position from ih2.players where id=$1 for update',[playerId]);
      if(rows[0]?.position?.room!==room){
        await client.query('rollback');
        return null;
      }
      const restored=recoveryItem(before.recovery)==='oatcake'
        ?await restoreDungeonOatcake(client,playerId)
        :await restoreDungeonFieldDressing(client,playerId,before.recovery.id);
      if(!restored){
        await client.query('rollback');
        return null;
      }
      await this.saveProgress(client,playerId,before,next);
      await client.query('commit');
      return next;
    }catch(error){
      await client.query('rollback');
      throw error;
    }finally{client.release();}
  }

  async eatOrchardSnack(playerId:string,before:LowerProgress,room:LowerRoom,health:number,
    receipt:NonNullable<LowerProgress['orchardSnackReceipt']>){
    const next=lowerProgressSchema.parse({...before,health,orchardSnackReceipt:receipt,revision:before.revision+1});
    const client=await this.pool.connect();
    try{
      await client.query('begin');
      // The same resident lock used by pantry, workshop and parcel commands.
      const {rows}=await client.query('select orchard,workshop,position from ih2.players where id=$1 for update',[playerId]);
      const row=rows[0];
      const pantry=row?orchardSnapshot(row.orchard):null;
      const workshop=row?loadWorkshop(row.workshop,receipt.at):null;
      if(row?.position?.room!==room||!pantry||pantry==='unavailable'||!workshop||workshop.recovered||
          workshop.state.revision>=1_000_000||receipt.at<workshop.state.observedAt){
        await client.query('rollback');
        return null;
      }
      const action=orchardAction(pantry,{kind:'taste'},receipt.at);
      if(!action.ok){await client.query('rollback');return null;}
      const state={...workshop.state,revision:workshop.state.revision+1,observedAt:receipt.at,
        lastMessage:'A packed orchard snack was eaten in Lower Pumpworks.'};
      if(!isCurrentWorkshop(state))throw new Error('The pantry debit failed workshop validation.');
      await client.query('update ih2.players set orchard=$2,workshop=$3,updated_at=now() where id=$1',[playerId,action.state,state]);
      await this.saveProgress(client,playerId,before,next);
      await client.query('commit');
      return {progress:next,orchardSnacks:action.state.snacks};
    }catch(error){
      await client.query('rollback');
      throw error;
    }finally{client.release();}
  }

  async useDressing(playerId:string,before:LowerProgress,room:LowerRoom,health:number,
    receipt:NonNullable<LowerProgress['dressingReceipt']>){
    const next=lowerProgressSchema.parse({...before,health,dressingReceipt:receipt,revision:before.revision+1});
    const client=await this.pool.connect();
    try{
      await client.query('begin');
      const {rows}=await client.query('select position from ih2.players where id=$1 for update',[playerId]);
      if(rows[0]?.position?.room!==room||!await consumeDungeonFieldDressing(client,playerId)){
        await client.query('rollback');
        return null;
      }
      await this.saveProgress(client,playerId,before,next);
      await client.query('commit');
      return next;
    }catch(error){
      await client.query('rollback');
      throw error;
    }finally{client.release();}
  }

  async advance(playerId:string, before:LowerProgress, patch:Partial<LowerProgress>, options:{
    position?:TownPosition;
    claim?:{kind:LowerClaim;at:number};
    salvage?:{at:number};
    training?:{weapon:FieldWeapon;earned:number};
    eat?:true;
  }={}){
    const next=lowerProgressSchema.parse({...before,...patch,revision:before.revision+1});
    const client=await this.pool.connect();
    try{
      await client.query('begin');
      // Town commands also lock the player first. Stock and a claim commit together.
      const award=options.claim??options.salvage;
      if(award){
        const loot=options.claim?LOWER_LOOT[options.claim.kind]:COLLECTOR_SALVAGE;
        const row=(await client.query('select workshop,position from ih2.players where id=$1 for update',[playerId])).rows[0];
        if(options.salvage&&row?.position?.room!=='pumpworks-sluice')
          throw new LowerSalvageBlocked('Return to the salvage tray before collecting.');

        if(!row)throw new Error('Missing resident for the Stores claim.');
        const loaded=loadWorkshop(row.workshop,award.at);
        if(loaded.recovered)throw new Error('Workshop stock could not be verified.');
        const state=loaded.state;
        if(award.at<state.observedAt)throw new Error('The clock could not confirm this chest. Try again.');
        const free=STORAGE_LIMIT-RESOURCE_IDS.reduce((total,id)=>total+state.inventory[id],0);
        const stock=RESOURCE_IDS.reduce((total,id)=>total+loot.stock[id],0);
        if(options.salvage&&state.revision>=1_000_000)
          throw new LowerSalvageBlocked('The town cannot add to this Bag right now. Your Scrap will wait.');
        if(free<stock || state.revision>=1_000_000){
          await client.query('rollback');
          return null;
        }
        for(const id of RESOURCE_IDS)state.inventory[id]+=loot.stock[id];
        state.revision++;
        state.lastMessage=loot.name+' · '+loot.reward+' collected.';
        if(!isCurrentWorkshop(state))throw new Error('The Stores award failed workshop validation.');
        await client.query('update ih2.players set workshop=$2,updated_at=now() where id=$1',[playerId,state]);
      }
      if(options.position){
        const moved=await client.query('update ih2.players set position=$2,updated_at=now() where id=$1',[playerId,options.position]);
        if(moved.rowCount!==1)throw new Error('Missing resident checkpoint.');
      }
      const practice=options.training
        ?await recordDungeonPractice(client,playerId,options.training.weapon,options.training.earned)
        :null;
      if(options.eat&&!await consumeDungeonOatcake(client,playerId)){
        await client.query('rollback');
        return null;
      }
      await this.saveProgress(client,playerId,before,next);
      await client.query('commit');
      return {progress:next,practice};
    }catch(error){
      await client.query('rollback');
      throw error;
    }finally{
      client.release();
    }
  }
}
