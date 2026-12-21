import {randomInt} from 'node:crypto';
import type {Pool} from 'pg';
import {z} from 'zod';
import {emptyStorm,stormView,fightStorm,MOVES,awaken,attune,SIGILS,type Storm,type StormPlace} from '../src/game/stormhart.ts';

const command=z.union([
 z.object({action:z.enum(['attune','awaken']),sigil:z.enum(SIGILS),revision:z.number().int().nonnegative()}).strict(),
 z.object({
 hunt:z.number().int().positive(),beat:z.number().int().nonnegative(),move:z.enum(MOVES)
}).strict()]);

export async function openStorm(pool:Pool,name:(key:string)=>string){
 await pool.query('create table if not exists ih2_company.storm (singleton boolean primary key check(singleton),state jsonb not null)');
 await pool.query('insert into ih2_company.storm(singleton,state) values(true,$1) on conflict do nothing',[emptyStorm()]);
 const read=async():Promise<Storm>=>(await pool.query('select state from ih2_company.storm where singleton')).rows[0].state;
 let storm=await read();
 return {
  stormView:(id:string,now:number)=>stormView(storm,id,now,name),
  async stormMove(id:string,location:StormPlace,now:number,payload:unknown){
   const input=command.parse(payload);
   const before=storm;
   const next='action' in input?(input.action==='awaken'?awaken:attune)(before,id,location,now,input.sigil,input.revision):fightStorm(before,id,location,now,input,()=>randomInt(10000)/10000);
   if(!next)return false;
   const saved=await pool.query('update ih2_company.storm set state=$1 where singleton and state=$2::jsonb',[next,before]);
   const confirmed=saved.rowCount===1?next:await read();
   if(confirmed.version>storm.version)storm=confirmed;
   return saved.rowCount===1;
  }
 };
}
