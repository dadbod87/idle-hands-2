import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {test} from 'node:test';
import {database,migrate} from '../server/db.ts';
import {TownStore} from '../server/live-store.ts';
import {CIDER_APPLES,CIDER_PRESS_MS,CIDER_WINDOW_MS,ciderJournalStatus,ciderPantry,ciderPhase,type CiderCommand} from '../src/game/cider-court-batch.ts';
import {CANOPY_BUILD_MS,CANOPY_KITS} from '../src/game/valley-court.ts';
import {VALLEY_PRINT_STOP_ID} from '../src/game/valley-print.ts';
import {MOSSBANK_AWARDS} from '../src/game/mossbank.ts';
import {newOrchard,orchardAction,sharedGiftPantrySchema,SNACK_CAP} from '../src/game/orchard.ts';
import {transferSnack} from '../src/game/snack-shelf.ts';
import {worlds} from '../src/game/world.ts';
import {isDisposableNative,verifyDisposableNative} from './helpers/native-sql-scope.ts';

const target=process.env.IH2_TEST_DATABASE_URL;
if(target){
 const url=new URL(target);
 const ci=url.port==='5432'&&process.env.CI==='true'&&/^[a-f0-9]{12,64}$/.test(process.env.IH2_PG_CONTAINER??'');
 assert.ok(url.hostname==='127.0.0.1'&&url.pathname==='/ih2_test'&&!url.search&&!url.hash&&(ci||isDisposableNative(url)));
}

test('Cider batches conserve the orchard ledger and respect an outgoing parcel slot',()=>{
 const now=10_000,ready={...newOrchard(),picked:4,apples:4};
 const press=ciderPantry(ready,'press',now);
 assert.ok(press.ok);
 assert.equal(press.pantry.apples,0);
 assert.equal(press.pantry.picked,CIDER_APPLES);
 assert.equal(ciderPantry(press.pantry,'press',now).ok,false);
 const collect=ciderPantry(press.pantry,'collect',now+CIDER_PRESS_MS);
 assert.ok(collect.ok);
 assert.equal(collect.pantry.snacks,1);
 const offered=transferSnack(collect.pantry,'offer',now+CIDER_PRESS_MS,false);
 assert.ok(offered.ok);
 const returned=transferSnack(offered.state,'reclaim',now+CIDER_PRESS_MS,true);
 assert.ok(returned.ok);
 const tasted=orchardAction(returned.state,{kind:'taste'},now+CIDER_PRESS_MS);
 assert.ok(tasted.ok);
 assert.equal(tasted.state.snacks,0);
 assert.equal(tasted.state.cider?.collected,1);
 assert.equal(sharedGiftPantrySchema.safeParse({...tasted.state,apples:CIDER_APPLES}).success,false);
 const full={...newOrchard(),picked:4,packed:2,snacks:2};
 assert.equal(ciderPantry(full,'collect',now,true).ok,false);
 assert.equal(ciderPantry(full,'collect',now,false).ok,true);
});

test('Cider Journal changes at the press and expiry boundaries, including an empty pantry',()=>{
 const batch={id:randomUUID(),startedAt:1_000,remaining:2,mine:false};
 const readyAt=batch.startedAt+CIDER_PRESS_MS;
 const endsAt=batch.startedAt+CIDER_WINDOW_MS;
 assert.equal(ciderJournalStatus(batch,null,readyAt-1),'pressing');
 assert.equal(ciderJournalStatus(batch,null,readyAt),'ready');
 assert.equal(ciderJournalStatus(batch,{...newOrchard(),snacks:SNACK_CAP},readyAt),'pouch-full');
 assert.equal(ciderJournalStatus(batch,'unavailable',readyAt),null);
 assert.equal(ciderJournalStatus({...batch,remaining:1,mine:true},null,readyAt),null);
 assert.equal(ciderJournalStatus({...batch,remaining:0},null,readyAt),null);
 assert.equal(ciderJournalStatus(batch,null,endsAt),null);
});

test('One open court batches conserved apples and serves two residents once under contention',
 {skip:!target,timeout:20_000},async()=>{
 const pool=database(target);
 const suffix=randomUUID().slice(0,6),ids=['giver','guest','last','outsider'].map(role=>'cider-'+role+'-'+suffix);
 const [giver,guest,last,outsider]=ids as [string,string,string,string];
 let now=Date.UTC(2026,11,4,16);
 const store=new TownStore(pool,{now:()=>now});
 const point=worlds['hidden-valley'].stops.find(stop=>stop.id===VALLEY_PRINT_STOP_ID)!.point;
 const court={room:'hidden-valley',position:point} as const;
 const townSquare={room:'square',position:{x:30,y:22}} as const;
 const data=(player:string,input:CiderCommand,expectedRevision:number,expectedPlayerId=player)=>({
  id:randomUUID(),...input,expectedPlayerId,expectedRevision,
 });
 const press={kind:'cider-press',expectedBatchId:null} as const;
 const execute=(player:string,input:CiderCommand,revision=0)=>store.execute(player,data(player,input,revision),court);
 const pantry=()=>({...newOrchard(),picked:CIDER_APPLES,apples:CIDER_APPLES});
 let priorCourt:{credits:number;started_at:string|null;ready_at:string|null}|undefined;
 try{
  await verifyDisposableNative(pool,target!,'ih2_test');
  await migrate(pool);
  priorCourt=(await pool.query('select credits,started_at,ready_at from ih2.valley_court where id=1')).rows[0];
  await pool.query('delete from ih2.valley_court where id=1');
  await pool.query('insert into ih2.valley_court(id,credits) values(1,0)');
  for(const id of ids){
   await store.ensurePlayer(id,id);
   await pool.query('update ih2.players set orchard=$2 where id=$1',[id,pantry()]);
   if(id!==outsider)for(const award of Object.values(MOSSBANK_AWARDS))
    await pool.query('insert into ih2.quest_awards(player_id,quest_id,content_version) values($1,$2,1)',[id,award]);
   await store.savePosition(id,id===outsider?townSquare:court);
  }
  assert.match((await execute(giver,press)).message,/canopy is open/);
  await pool.query('delete from ih2.valley_court where id=1');
  await pool.query('insert into ih2.valley_court(id,credits,started_at,ready_at) values(1,$1,$2,$3)',
   [CANOPY_KITS,now-CANOPY_BUILD_MS,now]);
  assert.equal((await execute(outsider,press)).ok,false);
  assert.equal((await store.execute(giver,data(giver,press,0),townSquare)).ok,false);
  assert.equal((await store.execute(guest,data(guest,press,0,giver),court)).ok,false);

  const first=data(giver,press,0);
  await pool.query(`create function ih2.qa_fail_cider_pantry() returns trigger language plpgsql as
   $$begin raise exception 'isolated cider pantry failure';end$$;
   create trigger qa_fail_cider_pantry before update of orchard on ih2.players
   for each row execute function ih2.qa_fail_cider_pantry()`);
  try{
   await assert.rejects(store.execute(giver,first,court),/isolated cider pantry failure/);
   assert.equal((await store.snapshot(giver)).ciderBatch,undefined);
   assert.equal((await store.snapshot(giver)).orchard?.hasOwnProperty('cider'),false);
  }finally{await pool.query('drop trigger qa_fail_cider_pantry on ih2.players; drop function ih2.qa_fail_cider_pantry()');}
  const race=await Promise.all([store.execute(giver,first,court),execute(guest,press)]);
  assert.equal(race.filter(result=>result.ok).length,1);
  const winner=race[0]!.ok?giver:guest;
  const funded=(await store.snapshot(winner)).ciderBatch!;
  assert.equal(funded.remaining,2);
  assert.equal(funded.mine,false);
  assert.deepEqual(Object.keys(funded).sort(),['id','mine','remaining','startedAt']);
  const donated=(await store.snapshot(winner)).orchard;
  assert.ok(donated&&donated!=='unavailable');
  assert.equal(donated.apples,0);
  assert.equal((await store.snapshot(outsider)).ciderBatch,undefined);
  const claim={kind:'cider-collect',expectedBatchId:funded.id} as const;
  now=funded.startedAt+CIDER_PRESS_MS-1;
  assert.equal((await execute(last,claim)).ok,false);
  now++;
  assert.equal(ciderPhase(funded,now),'serving');
  const peers=[giver,guest,last];
  const requests=await Promise.all(peers.map(async id=>data(id,claim,(await store.snapshot(id)).workshop.revision)));
  const results=await Promise.all(peers.map((id,index)=>store.execute(id,requests[index],court)));
  assert.equal(results.filter(result=>result.ok).length,2);
  const firstWinner=results.findIndex(result=>result.ok);
  const replay=await store.execute(peers[firstWinner]!,requests[firstWinner],court);
  assert.ok(replay.ok&&replay.replayed);
  assert.equal(replay.snapshot.ciderBatch?.remaining,0);
  assert.equal(replay.snapshot.ciderBatch?.mine,true);
  const sameResident=await execute(peers[firstWinner]!,claim,replay.revision);
  assert.equal(sameResident.ok,false);
  const restarted=new TownStore(pool,{now:()=>now});
  assert.deepEqual((await restarted.snapshot(peers[firstWinner]!)).orchard,replay.snapshot.orchard);
  assert.equal(ciderPhase(funded,funded.startedAt+CIDER_WINDOW_MS),'available');
  now=funded.startedAt+CIDER_WINDOW_MS;
  assert.equal((await execute(last,claim,(await store.snapshot(last)).workshop.revision)).ok,false);
 }finally{
  await pool.query("update ih2.cider_court_batch set batch_id=null,started_at=null,observed_at=0,collectors='{}' where id=1");
  if(priorCourt){
   await pool.query('delete from ih2.valley_court where id=1');
   await pool.query('insert into ih2.valley_court(id,credits,started_at,ready_at) values(1,$1,$2,$3)',
    [priorCourt.credits,priorCourt.started_at,priorCourt.ready_at]);
  }
  await pool.query('delete from ih2.players where id=any($1)',[ids]);
  await pool.end();
 }
});
