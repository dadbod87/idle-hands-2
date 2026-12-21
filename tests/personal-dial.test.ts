import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import type {Pool} from 'pg';
import {CollectorDialStore} from '../server/collector-dial-store.ts';
import {freshLowerProgress,type LowerProgress} from '../src/game/lower-pumpworks.ts';
import {COLLECTOR_SALVAGE_TRAY,LOWER_ROOMS} from '../src/game/lower-pumpworks-room.ts';
import {DIAL_INTERVAL_MS} from '../src/game/collector-dial.ts';

const receipt=(n:number)=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const key='offline-fixture';
const people=Array.from({length:10},(_,i)=>'crew-bea-'+(i+1));
// Exercise the production settlement and player-bound draw with isolated in-memory rows.
// Actual database locking is covered separately by the PostgreSQL suite.
function setup(){
 const rows=new Map<string,LowerProgress>(people.map((id,i)=>[id,{...freshLowerProgress(),collectorCleared:true,collectorClaim:receipt(i+100)}]));
 const db={async connect(){return {
  release(){},
  async query(sql:string,[id,row]:[string,LowerProgress]=['',freshLowerProgress()]){
   if(sql.startsWith('select progress'))return {rows:rows.has(id)?[{progress:structuredClone(rows.get(id))}]:[]};
   if(sql.startsWith('select position'))return {rows:[{position:{room:LOWER_ROOMS[1],position:COLLECTOR_SALVAGE_TRAY.point}}]};
   if(sql.startsWith('update ih2.lower_pumpworks_outings'))rows.set(id,structuredClone(row));
   else assert(['begin','commit','rollback'].includes(sql));
   return {rows:[]};
  }
 };}};
 return {rows,store:new CollectorDialStore(db as unknown as Pool,key)};
}
test('ten personal Collector results survive retries, new arrivals and individual recovery',async()=>{
 const {rows,store}=setup();
 const outcomes=new Set<string>();
 for(let turn=0;turn<5;turn++){
  const fight={encounter:receipt(turn+1),kind:'rematch' as const,won:true,at:turn*DIAL_INTERVAL_MS};
  await Promise.all(people.map(async id=>{
   const before=rows.get(id)!;
   if(before.collectorDial?.wins.at(-1)?.outcome==='drop')return;
   const result=await store.record(id,fight);
   assert.equal(result.status,'recorded');
   const digest=createHmac('sha256',key).update(JSON.stringify(['collector-blue-enamel-dial-v1',id,fight.encounter])).digest();
   const expected=digest[0]<32?'drop':'note';
   const saved=rows.get(id)!;
   assert.equal(saved.collectorDial!.wins.at(-1)!.outcome,expected);
   outcomes.add(expected);
   assert.equal(saved.revision,before.revision+1);
   await store.record(id,fight);
   assert.deepEqual(rows.get(id),saved);
   await store.record(id,{...fight,encounter:receipt(60+turn),at:fight.at+1});
   assert.deepEqual(rows.get(id),saved);
  }));
 }
 assert.equal(outcomes.size,2);
 const unlucky=people.filter(id=>rows.get(id)!.collectorDial!.wins.at(-1)!.outcome==='note');
 assert(unlucky.length>0);
 const id=unlucky[0],others=structuredClone([...rows].filter(([k])=>k!==id));
 const far={room:'square' as const,position:{x:10,y:10}};
 assert.equal((await store.recover(id,receipt(90),5*DIAL_INTERVAL_MS,far)).status,'unavailable');
 assert.equal((await store.recover(id,receipt(90),5*DIAL_INTERVAL_MS)).status,'claimed');
 const paid=rows.get(id)!;
 await store.recover(id,receipt(90),5*DIAL_INTERVAL_MS);
 assert.deepEqual(rows.get(id),paid);
 assert.deepEqual([...rows].filter(([k])=>k!==id),others);
 assert.equal((await store.record('spectator',{kind:'rematch',at:0,won:true,encounter:receipt(1)})).status,'not-earned');
});
