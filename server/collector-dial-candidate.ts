import {createHmac} from 'node:crypto';
import type {Pool} from 'pg';
import {
 dialProgress,observeDialWin,recoverDial,type DialLedger,type ObservedFight,
} from '../src/design/collector-award-contract.ts';
import {COLLECTOR_SALVAGE_TRAY,LOWER_ROOMS,LOWER_WORLDS} from '../src/game/lower-pumpworks-room.ts';
import {clearSegment} from '../src/game/world.ts';
import {distance,lowerProgressSchema} from '../src/game/lower-pumpworks.ts';
import type {TownPosition} from './live-store.ts';

/** Isolated storage proof. The live combat and town routes do not call this. */
export class CollectorDialCandidate {
 private readonly pool:Pool;
 private readonly key:string;
 constructor(pool:Pool,key:string){
  this.pool=pool;this.key=key;
 }

 record(playerId:string,confirmedFight:ObservedFight){
  return this.settle(playerId,false,state=>observeDialWin(state,confirmedFight,()=>{
   const bytes=createHmac('sha256',this.key).update(
    JSON.stringify(['collector-blue-enamel-dial-v1',playerId,confirmedFight.encounter]),
   ).digest();
   return bytes[0]/256;
  }));
 }

 recover(playerId:string,request:string,serverAt:number){
  return this.settle(playerId,true,(state,position)=>{
   const room=LOWER_ROOMS[1],tray=COLLECTOR_SALVAGE_TRAY.point;
   const nearby=position?.room===room&&distance(position.position,tray)<=1.4&&
    clearSegment(room,position.position,tray,LOWER_WORLDS[room]);
   return recoverDial(state,{request,at:serverAt,atRecoveryDesk:nearby});
  });
 }

 private async settle<Outcome extends {state:DialLedger;status:string}>(
  playerId:string,needsPosition:boolean,choose:(state:DialLedger,position:TownPosition|undefined)=>Outcome,
 ){
  const client=await this.pool.connect();
  try{
   await client.query('begin');
   // Recovery uses the same player-then-outing lock order as dungeon salvage.
   const position=needsPosition?(await client.query<{position:TownPosition}>(
    'select position from ih2.players where id=$1 for update',[playerId],
   )).rows[0]?.position:undefined;
   const result=await client.query<{progress:unknown}>(
    'select progress from ih2.lower_pumpworks_outings where player_id=$1 for update',[playerId],
   );
   const current=result.rows[0]&&lowerProgressSchema.parse(result.rows[0].progress);
   if(!current?.collectorClaim){
    await client.query('commit');
    return {status:'not-earned'} as const;
   }
   const state:DialLedger=current.collectorDial??{version:1,wins:[]};
   const {state:next,...outcome}=choose(state,position);
   if(next!==state){
    const progress=lowerProgressSchema.parse({...current,collectorDial:next,revision:current.revision+1});
    await client.query('update ih2.lower_pumpworks_outings set progress=$2 where player_id=$1',[playerId,progress]);
   }
   await client.query('commit');
   return {...outcome,progress:dialProgress(next)};
  }catch(error){
   await client.query('rollback');
   throw error;
  }finally{client.release();}
 }
}
