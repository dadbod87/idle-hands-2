import assert from 'node:assert/strict';
import test from 'node:test';
import {randomUUID} from 'node:crypto';
import {POND_CHIME_ID,POND_CHIME_RECIPE,POND_CHIME_UNLOCK,YARD_ONLY_FURNISHING} from '../src/game/bench-furnishings.ts';
import {HOUSING_CATALOG_VERSION} from '../src/design/housing-contract.ts';
import {worlds} from '../src/game/world.ts';
import {database,migrate} from '../server/db.ts';
import {TownStore,type TownPosition} from '../server/live-store.ts';
import {completePondWatch,POND_WATCH,POND_WATCH_IDS,type PondWatchId} from '../src/game/pond-watch.ts';
import {explicitTestFixture,verifyDisposableNative} from './helpers/native-sql-scope.ts';

const target=process.env.IH2_TEST_DATABASE_URL;

test('Pond Watch verifies all three shores, private progress and earned home decorations',{skip:!target},async()=>{
 explicitTestFixture(target,'ih2_test');
 const pool=database(target);
 const who='pond-authority-kettle',visitor='pond-authority-visitor';
 let now=Date.UTC(2026,11,3,18);
 const store=new TownStore(pool,{now:()=>now});
 const bench={room:'workshop',position:worlds.workshop.stops.find(stop=>stop.id==='bench')!.point} as const;
 const chime=(revision:number,id=randomUUID())=>({kind:'craft',recipe:POND_CHIME_ID,id,expectedRevision:revision});
 let plotId:string|undefined;
 try{
  await verifyDisposableNative(pool,target,'ih2_test');
  await migrate(pool);
  const initial=await store.ensurePlayer(who),guest=await store.ensurePlayer(visitor);
  assert.equal(initial.pondWatch,undefined);
  assert.equal(guest.pondWatch,undefined);
  plotId=(await pool.query('insert into ih2.plots(owner_id,level,placements) values($1,2,$2) returning id::text',[who,initial.workshop.placements])).rows[0].id;
  const home:TownPosition={room:'home-expanded',homePlotId:plotId,position:{x:9,y:11}};
  const shore=(id:PondWatchId):TownPosition=>({room:'square',position:POND_WATCH[id].point});
  const observe=(id:string,expectedRevision:number,observation:PondWatchId,choice:string,expectedPlayerId=who)=>
   ({kind:'pond-watch',id,expectedRevision,observation,choice,expectedPlayerId});
  const display=(id:string,expectedRevision:number,slot:'entry'|'workroom',keepsake:'pond-print'|null='pond-print')=>
   ({kind:'display-home-keepsake',id,expectedRevision,plotId,slot,keepsake});
  assert.equal((await store.execute(who,display('unearned-print',initial.workshop.revision,'entry'),home)).ok,false);
  assert.equal((await store.execute(who,observe('far-shore',initial.workshop.revision,'pond-reeds','Moorhen'),shore('pond-water'))).ok,false);
  assert.equal((await store.execute(visitor,observe('wrong-resident',guest.workshop.revision,'pond-reeds','Moorhen'),shore('pond-reeds'))).ok,false);
  assert.equal((await store.execute(who,observe('wrong-clue',initial.workshop.revision,'pond-reeds','Dragonfly'),shore('pond-reeds'))).ok,false);
  const locked=await store.execute(who,chime(initial.workshop.revision),bench);
  assert.equal(locked.ok,false);
  assert.equal(locked.message,POND_CHIME_UNLOCK);
  assert.deepEqual(locked.snapshot.workshop.inventory,initial.workshop.inventory);
  let revision=initial.workshop.revision;
  for(const landmark of POND_WATCH_IDS){
   const command=observe('study-'+landmark,revision,landmark,POND_WATCH[landmark].answer);
   const reply=await store.execute(who,command,shore(landmark));
   assert.ok(reply.ok,reply.message);
   assert.ok((await store.execute(who,command,shore(landmark))).replayed);
   revision=reply.revision;
  }
  const notebook=await store.snapshot(who);
  assert.ok(completePondWatch(notebook.pondWatch));
  assert.equal((await store.snapshot(visitor)).pondWatch,undefined);
  assert.equal((await store.snapshot(visitor)).plots.find(p=>p.id===plotId)?.wallDisplay,undefined);
  await store.savePosition(visitor,home);
  await store.savePosition(who,home);
  assert.equal((await store.execute(visitor,display('visitor-cannot-place',guest.workshop.revision,'entry'),home)).ok,false);
  const shown=await store.execute(who,display('show-print',revision,'entry'),home);
  assert.ok(shown.ok,shown.message);
  assert.equal((await store.snapshot(visitor)).plots.find(p=>p.id===plotId)?.wallDisplay,'pond-print');
  const moved=await store.execute(who,display('move-print',shown.revision,'workroom'),home);
  assert.ok(moved.ok,moved.message);
  const visit=(await store.snapshot(visitor)).plots.find(p=>p.id===plotId);
  assert.equal(visit?.wallDisplay,undefined);
  assert.equal(visit?.workroomDisplay,'pond-print');
  const removed=await store.execute(who,display('remove-print',moved.revision,'workroom',null),home);
  assert.ok(removed.ok);
  assert.ok(completePondWatch(removed.snapshot.pondWatch));
  assert.deepEqual(removed.snapshot.workshop.inventory,initial.workshop.inventory);
  assert.deepEqual(removed.snapshot.workshop.job,initial.workshop.job);
  assert.deepEqual(removed.snapshot.scores,initial.scores);
  await pool.query('update ih2.players set workshop=$2 where id=$1',[who,{
   ...removed.snapshot.workshop,inventory:{scrap:5,timber:5,supplies:5},
  }]);
  const ordinary=async(kind:string,fields:Record<string,unknown>={})=>{
   const state=(await store.snapshot(who)).workshop;
   return store.execute(who,{kind,id:randomUUID(),expectedRevision:state.revision,...fields},bench);
  };
  assert.ok((await ordinary('craft',{recipe:'planter'})).ok);
  now+=5000;
  assert.ok((await ordinary('claim')).ok);
  const lesson=await ordinary('place',{prop:'planter',slot:'south-west'});
  assert.ok(lesson.ok);
  const prior=lesson.snapshot.workshop.inventory,job=chime(lesson.revision);
  const replies=await Promise.all([store.execute(who,job,bench),store.execute(who,job,bench)]);
  assert.ok(replies.every(reply=>reply.ok));
  assert.equal(replies.filter(reply=>reply.replayed).length,1);
  const started=replies[0]!.snapshot.workshop;
  assert.deepEqual(started.inventory,{scrap:prior.scrap-2,timber:prior.timber-1,supplies:prior.supplies-1});
  assert.equal(started.job?.readyAt,now+POND_CHIME_RECIPE.durationMs);
  now=started.job!.readyAt-1;
  assert.equal((await ordinary('claim')).ok,false);
  now++;
  const collected=await ordinary('claim');
  assert.equal(collected.snapshot.workshop.owned[POND_CHIME_ID],1);
  const arrange=(rev:number,area:'yard'|'indoor',slot:string)=>({
   kind:'housing-arrange',id:randomUUID(),expectedRevision:rev,arrangement:{version:1,catalogVersion:HOUSING_CATALOG_VERSION,
    expectedRevision:rev,action:'place',to:{area,slot},prop:POND_CHIME_ID},
  });
  assert.equal((await store.execute(who,arrange(collected.revision,'indoor','north-west'),home)).message,YARD_ONLY_FURNISHING);
  assert.equal((await store.execute(visitor,arrange(guest.workshop.revision,'yard','front-left'),home)).ok,false);
  const placed=await store.execute(who,arrange(collected.revision,'yard','front-left'),home);
  assert.ok(placed.ok,placed.message);
  assert.equal((await store.execute(who,arrange(placed.revision,'yard','front-right'),home)).ok,false);
  const reloaded=await new TownStore(pool,{now:()=>now}).snapshot(visitor,()=>home);
  assert.equal(reloaded.plots.find(plot=>plot.id===plotId)?.yard?.['front-left'],POND_CHIME_ID);
  assert.equal(reloaded.pondWatch,undefined);
 }finally{
  if(plotId)await pool.query('delete from ih2.plots where id=$1',[plotId]);
  await pool.query('delete from ih2.players where id = any($1)',[[who,visitor]]);
  await pool.end();
 }
});
