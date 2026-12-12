import type {PoolClient} from 'pg';
import {randomUUID} from 'node:crypto';
import {CREW_CARD,RIVER_CREW_AWARD,RIVER_CREW_WINDOW,RIVER_GAUGES,type CrewSide} from '../src/game/river-crew.ts';
import {clearSegment} from '../src/game/world.ts';
import type {TownPosition} from './live-store.ts';

type CrewAction='read'|'cancel'|'claim';
type CrewResult={message:string;ok:false}|{message:string;ok:true;at:number;publicChanged:boolean};
type Request={
 id:string;side:CrewSide;action:CrewAction;position:TownPosition;
 now:()=>number;priorClock:number;
 confirmed?:(id:string)=>TownPosition|null;
};
const reject=(message:string):CrewResult=>({message,ok:false});
export function atCrewGauge(position:TownPosition|null|undefined,side:CrewSide){
 const gauge=RIVER_GAUGES[side].point;
 return !!position&&position.room==='square'&&Math.hypot(position.position.x-gauge.x,position.position.y-gauge.y)<=1.4
  &&clearSegment('square',position.position,gauge);
}

async function completed(client:PoolClient,id:string){
 return !!(await client.query(
  'select 1 from ih2.river_crew_readings where completed_at is not null and (first_resident=$1 or partner_resident=$1) limit 1',
  [id],
 )).rowCount;
}

export async function applyCrewReading(client:PoolClient,request:Request):Promise<CrewResult>{
 const {id,side,action,position}=request;
 if(!atCrewGauge(position,side))return reject('Walk to the '+RIVER_GAUGES[side].name.toLowerCase()+' first.');
 // This lock serializes the active reading only. Partner progress and player rows stay untouched.
 await client.query('select pg_advisory_xact_lock(88402042)');
 const now=request.now();
 if(now<request.priorClock)return reject('The river clock moved backwards. Your notes are safe.');
 const accepted=(message:string,publicChanged=false):CrewResult=>({message,ok:true,at:now,publicChanged});
 if(action==='claim'){
  if(!await completed(client,id))return reject('Take a paired reading before stamping a crew card.');
  const award=await client.query(
   'insert into ih2.quest_awards(player_id,quest_id,content_version) values($1,$2,1) on conflict do nothing returning quest_id',
   [id,RIVER_CREW_AWARD],
  );
  return award.rowCount?accepted(CREW_CARD.name+' added to your Journal.'):reject('Your crew card is already in the Journal.');
 }
 const {rows:[pending]}=await client.query<{
   id:string;started_at:string;first_resident:string;first_side:CrewSide;
  }>('select id::text,started_at,first_resident,first_side from ih2.river_crew_readings where completed_at is null');
 if(action==='cancel'){
  if(!pending||pending.first_resident!==id||pending.first_side!==side)return reject('Your flag is already down.');
  await client.query('delete from ih2.river_crew_readings where id=$1',[pending.id]);
  return accepted('Reading flag lowered.',true);
 }
 if(pending&&now<Number(pending.started_at))return reject('That reading has not started yet.');
 if(pending&&now<Number(pending.started_at)+RIVER_CREW_WINDOW){
  const first=request.confirmed?request.confirmed(pending.first_resident):
   (await client.query<{position:TownPosition}>('select position from ih2.players where id=$1',[pending.first_resident])).rows[0]?.position;
  if(atCrewGauge(first,pending.first_side)){
   if(pending.first_resident===id)return reject('Your flag is already up. Wait for another resident at the opposite gauge.');
   if(pending.first_side===side)return reject('Walk to the opposite gauge to take the paired reading.');
   if(await completed(client,id)&&await completed(client,pending.first_resident))
    return reject('You both have crew cards. Bring a new reader for the next reading.');
   await client.query('update ih2.river_crew_readings set partner_resident=$2,completed_at=$3 where id=$1',
    [pending.id,id,now]);
   return accepted('Both gauges read. Your crew cards are ready at either gauge.',true);
  }
 }
 if(pending)await client.query('delete from ih2.river_crew_readings where id=$1',[pending.id]);
 await client.query(
  'insert into ih2.river_crew_readings(id,first_resident,first_side,started_at) values($1,$2,$3,$4)',
  [randomUUID(),id,side,now],
 );
 return accepted('Flag raised. Another resident can read the opposite gauge for one minute.',true);
}
