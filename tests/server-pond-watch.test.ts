import assert from 'node:assert/strict';
import test from 'node:test';
import {database,migrate} from '../server/db.ts';
import {TownStore,type TownPosition} from '../server/live-store.ts';
import {completePondWatch,POND_WATCH,POND_WATCH_IDS,type PondWatchId} from '../src/game/pond-watch.ts';
import {explicitTestFixture,verifyDisposableNative} from './helpers/native-sql-scope.ts';

const target=process.env.IH2_TEST_DATABASE_URL;

test('Pond Watch requires each real shore and only an earned displayed print is visible to a visitor',{skip:!target},async()=>{
 explicitTestFixture(target,'ih2_test');
 const pool=database(target);
 const who='pond-authority-kettle',visitor='pond-authority-visitor';
 const store=new TownStore(pool,{now:()=>Date.UTC(2026,11,3,18)});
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
 }finally{
  if(plotId)await pool.query('delete from ih2.plots where id=$1',[plotId]);
  await pool.query('delete from ih2.players where id = any($1)',[[who,visitor]]);
  await pool.end();
 }
});
