import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {test} from 'node:test';
import {database,migrate} from '../server/db.ts';
import {TownStore,type TownPosition} from '../server/live-store.ts';
import {CREW_SIDES,RIVER_CREW_AWARD,RIVER_CREW_WINDOW,RIVER_GAUGES,type CrewSide} from '../src/game/river-crew.ts';
import {newRiverSurvey} from '../src/game/river-survey.ts';
import {canStand,routeTo} from '../src/game/world.ts';
import {isDisposableNative,verifyDisposableNative} from './helpers/native-sql-scope.ts';

const url=process.env.IH2_TEST_DATABASE_URL;
if(url){
 const target=new URL(url);
 const container=process.env.IH2_PG_CONTAINER??'';
 const ci=target.port==='5432'&&process.env.CI==='true'&&/^[a-f0-9]{12,64}$/.test(container);
 const local=target.port==='55434'&&container==='idle-hands-2-cafe-candidate-pg';
 assert.ok(target.hostname==='127.0.0.1'&&target.pathname==='/ih2_test'&&!target.search&&!target.hash&&(ci||local||isDisposableNative(target)));
}

test('Both crew gauges sit on the dry bank and have a playable walking route',()=>{
 for(const side of CREW_SIDES){
  const gauge=RIVER_GAUGES[side];
  assert.ok(canStand('square',gauge.point));
  assert.ok(routeTo('square',{x:70,y:17},gauge.point).length>0);
 }
});

test('A real paired reading requires two opposite confirmed feet and grants one stamp per resident',
 {skip:!url,timeout:15_000},async()=>{
 const pool=database(url),suffix=randomUUID().slice(0,8);
 const west='crew-west-'+suffix,east='crew-east-'+suffix,guest='crew-watch-'+suffix;
 let time=Date.UTC(2026,11,4,20);
 const feet=new Map<string,TownPosition>(),store=new TownStore(pool,{now:()=>time,crewPosition:id=>feet.get(id)??null});
 const square=(side:CrewSide)=>({room:'square',position:RIVER_GAUGES[side].point}) as const;
 const set=async(id:string,side:CrewSide)=>{
  const at=square(side);feet.set(id,at);await store.savePosition(id,at);return at;
 };
 const command=async(id:string,side:CrewSide,action:'read'|'cancel'|'claim',position=square(side))=>{
  const expectedRevision=(await store.snapshot(id)).workshop.revision;
  return store.execute(id,{id:randomUUID(),kind:'riverwalk-crew',side,action,expectedPlayerId:id,expectedRevision},position);
 };
 try{
  await verifyDisposableNative(pool,url!,'ih2_test');
  await migrate(pool);
  await pool.query('delete from ih2.river_crew_readings where completed_at is null');
  const w=await store.ensurePlayer(west,'Upstream reader');
  await store.ensurePlayer(east,'Downstream reader');
  await store.ensurePlayer(guest,'Visitor');
  await set(west,'upstream');await set(east,'downstream');await set(guest,'upstream');
  assert.match((await command(guest,'upstream','read')).message,/survey observation/);
  for(const id of [west,east])await pool.query('update ih2.players set river_survey=$2 where id=$1',
   [id,{...newRiverSurvey(),recorded:['reeds']}]);
  assert.match((await command(west,'downstream','read',square('upstream'))).message,/Walk to/);
  const hold=await command(west,'upstream','read');
  assert.ok(hold.ok,hold.message);
  assert.equal(hold.snapshot.riverCrew?.hold?.mine,true);
  assert.equal((await store.snapshot(east)).riverCrew?.hold?.side,'upstream');
  assert.equal((await command(west,'upstream','read')).ok,false);
  await set(east,'upstream');
  assert.match((await command(east,'upstream','read')).message,/opposite gauge/);
  await set(east,'downstream');

  // An expired or absent first reader never receives a result from the waiting role.
  feet.delete(west);
  const replacement=await command(east,'downstream','read');
  assert.ok(replacement.ok,replacement.message);
  assert.equal(replacement.snapshot.riverCrew?.hold?.mine,true);
  assert.equal((await store.snapshot(west)).riverCrew?.own,'unrecorded');
  time+=RIVER_CREW_WINDOW;
  await set(west,'upstream');
  const next=await command(west,'upstream','read');
  assert.ok(next.ok,next.message);
  assert.equal(next.snapshot.riverCrew?.hold?.mine,true);
  assert.equal(next.snapshot.riverCrew?.own,'unrecorded');

  const pair=await command(east,'downstream','read');
  assert.ok(pair.ok,pair.message);
  assert.equal(pair.snapshot.riverCrew?.own,'ready');
  assert.equal((await store.snapshot(west)).riverCrew?.own,'ready');
  assert.equal((await store.snapshot(guest)).riverCrew,undefined);
  assert.deepEqual((await store.snapshot(west)).workshop.inventory,w.workshop.inventory);
  const receipts=await Promise.all([command(west,'upstream','claim'),command(east,'downstream','claim')]);
  assert.ok(receipts.every(item=>item.ok&&item.snapshot.quest.awarded.includes(RIVER_CREW_AWARD)));
  assert.equal((await command(west,'upstream','claim')).ok,false);
  assert.equal((await new TownStore(pool,{now:()=>time}).snapshot(east)).riverCrew?.own,'earned');
  assert.ok((await command(west,'upstream','read')).ok);
  assert.match((await command(east,'downstream','read')).message,/both have crew cards/);
  assert.ok((await command(west,'upstream','cancel')).ok);
 }finally{
  await pool.query('delete from ih2.river_crew_readings where first_resident=any($1) or partner_resident=any($1)',[[west,east,guest]]);
  await pool.query('delete from ih2.players where id=any($1)',[[west,east,guest]]);
  await pool.end();
 }
});
