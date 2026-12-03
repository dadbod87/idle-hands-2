import {randomUUID} from 'node:crypto';
import {HOUSING_CATALOG_VERSION} from '../src/design/housing-contract.ts';
import {RIVER_RUNNER_ID,RIVER_RUNNER_RECIPE,RIVER_RUNNER_UNLOCK} from '../src/game/river-reed-runner.ts';
import assert from 'node:assert/strict';
import test from 'node:test';
import {database,migrate} from '../server/db.ts';
import {TownStore,type TownPosition} from '../server/live-store.ts';
import {waterlinePin} from '../src/game/waterline-pin.ts';
import {CAST_MS,RIVER_SPOT_IDS,type RiverAction} from '../src/game/river-survey.ts';
import {COMMONS_STOPS} from '../src/game/town-expansion.ts';
import {explicitTestFixture,verifyDisposableNative} from './helpers/native-sql-scope.ts';

const target=process.env.IH2_TEST_DATABASE_URL;
const landing:TownPosition={room:'square',position:COMMONS_STOPS.find(stop=>stop.id==='commons-riverwalk')!.point};

test('shared Riverwalk keeps one private line, checks position/time and replays one confirmed result',{skip:!target},async()=>{
 explicitTestFixture(target,'ih2_test');
 const pool=database(target);
 const who='river-disposable-owner',neighbor='river-disposable-neighbor';
 let now=Date.UTC(2026,11,3,18);
 const store=new TownStore(pool,{now:()=>now});
 try{
  await verifyDisposableNative(pool,target,'ih2_test');
  await migrate(pool);
  const initial=await store.ensurePlayer(who),visiting=await store.ensurePlayer(neighbor);
  assert.equal(initial.riverSurvey,undefined);
  assert.equal(visiting.riverSurvey,undefined);
  const command=(id:string,expectedRevision:number,action:RiverAction,expectedPlayerId=who)=>({kind:'river-survey',id,expectedRevision,expectedPlayerId,action});
  const cast={kind:'cast',spot:'reeds'} as const;
  const pinRequest=(id:string,expectedRevision:number,wear:boolean,expectedPlayerId=who)=>
   ({kind:'wear-waterline-pin',id,expectedRevision,expectedPlayerId,wear});
  assert.equal((await store.execute(who,pinRequest('unearned-pin',initial.workshop.revision,true),landing)).ok,false);
  assert.equal((await store.execute(who,command('from-workshop',initial.workshop.revision,cast),{room:'workshop',position:{x:9,y:11}})).ok,false);
  assert.equal((await store.execute(neighbor,command('not-your-line',visiting.workshop.revision,cast),landing)).ok,false);
  const first=command('river-first',initial.workshop.revision,cast);
  const duplicates=await Promise.all([store.execute(who,first,landing),store.execute(who,first,landing)]);
  assert.ok(duplicates.every(receipt=>receipt.ok));
  assert.equal(duplicates.filter(receipt=>receipt.replayed).length,1);
  let current=duplicates[0]!;
  const survey=()=>current.snapshot.riverSurvey;
  const report=survey();
  assert.ok(report&&report!=='unavailable'&&report.cast);
  assert.deepEqual(report.cast,{spot:'reeds',readyAt:now+CAST_MS});
  assert.equal(current.snapshot.workshop.revision,initial.workshop.revision+1);
  assert.equal((await store.execute(who,{...first,action:{kind:'cast',spot:'bridge'}},landing)).ok,false);
  assert.equal((await store.snapshot(neighbor)).riverSurvey,undefined);
  const early=command('early-reel',current.revision,{kind:'reel',cast:report.cast});
  now=report.cast.readyAt-1;
  assert.equal((await store.execute(who,early,landing)).ok,false);
  now++;
  const maliciousClock=command('altered-cast',current.revision,{kind:'reel',cast:{...report.cast,readyAt:now-1}});
  assert.equal((await store.execute(who,maliciousClock,landing)).ok,false);
  const reel=command('record-line',current.revision,{kind:'reel',cast:report.cast});
  current=await store.execute(who,reel,landing);
  assert.ok(current.ok);
  assert.deepEqual(survey(),{version:1,cast:null,recorded:['reeds']});
  assert.ok((await store.execute(who,reel,landing)).replayed);
  assert.equal((await store.execute(who,command('repeated-spot',current.revision,cast),landing)).ok,false);
  for(const spot of ['bridge','riffle'] as const){
   current=await store.execute(who,command('cast-'+spot,current.revision,{kind:'cast',spot}),landing);
   assert.ok(current.ok);
   const hydrated=await new TownStore(pool,{now:()=>now}).snapshot(who);
   const line=hydrated.riverSurvey;
   assert.ok(line&&line!=='unavailable'&&line.cast);
   now=line.cast.readyAt;
   current=await store.execute(who,command('reel-'+spot,current.revision,{kind:'reel',cast:line.cast}),landing);
   assert.ok(current.ok);
  }
  assert.deepEqual(survey(),{version:1,cast:null,recorded:RIVER_SPOT_IDS});
  assert.deepEqual(waterlinePin(survey()),{owned:true,worn:false});
  assert.equal((await store.execute(who,pinRequest('other-resident-pin',current.revision,true,neighbor),landing)).ok,false);
  const wear=pinRequest('wear-earned-pin',current.revision,true);
  current=await store.execute(who,wear,landing);
  assert.ok(current.ok);
  assert.deepEqual(waterlinePin(survey()),{owned:true,worn:true});
  assert.ok((await store.execute(who,wear,landing)).replayed);
  assert.deepEqual(waterlinePin((await new TownStore(pool,{now:()=>now}).snapshot(who)).riverSurvey),{owned:true,worn:true});
  current=await store.execute(who,pinRequest('pack-earned-pin',current.revision,false),landing);
  assert.ok(current.ok);
  assert.deepEqual(waterlinePin(survey()),{owned:true,worn:false});
  assert.deepEqual(survey(),{version:1,cast:null,recorded:RIVER_SPOT_IDS});
  assert.deepEqual(current.snapshot.workshop.inventory,initial.workshop.inventory);
  assert.deepEqual(current.snapshot.workshop.owned,initial.workshop.owned);
  assert.deepEqual(current.snapshot.workshop.job,initial.workshop.job);
  assert.deepEqual(current.snapshot.scores,initial.scores);
  const bad={version:8,recorded:['reeds'],cast:null};
  await pool.query('update ih2.players set river_survey=$2 where id=$1',[neighbor,bad]);
  const refusal=await store.execute(neighbor,command('keep-unknown-saved-notebook',visiting.workshop.revision,cast,neighbor),landing);
  assert.equal(refusal.ok,false);
  assert.equal(refusal.snapshot.riverSurvey,'unavailable');
  assert.deepEqual((await pool.query('select river_survey from ih2.players where id=$1',[neighbor])).rows[0].river_survey,bad);
 }finally{
  await pool.query('delete from ih2.players where id = any($1)',[[who,neighbor]]);
  await pool.end();
 }
});

test('River Reed Runner requires the complete survey and is a single placeable indoor craft',{skip:!target},async()=>{
 explicitTestFixture(target,'ih2_test');
 const pool=database(target);
 const owner='river-runner-maker',guest='river-runner-guest';
 let now=Date.UTC(2026,11,3,19);
 const store=new TownStore(pool,{now:()=>now});
 const bench={room:'workshop',position:{x:5,y:5}} as const;
 const command=(kind:string,values:Record<string,unknown>,revision:number)=>
  ({id:randomUUID(),kind,expectedRevision:revision,...values});
 try{
  await verifyDisposableNative(pool,target,'ih2_test');
  await migrate(pool);
  const initial=await store.ensurePlayer(owner);
  await store.ensurePlayer(guest);
  await pool.query('update ih2.players set workshop=$2 where id=$1',[owner,{
   ...initial.workshop,inventory:{scrap:3,timber:3,supplies:3},
  }]);
  const act=async(kind:string,values:Record<string,unknown>,position:TownPosition=bench)=>{
   const current=await store.snapshot(owner);
   return store.execute(owner,command(kind,values,current.workshop.revision),position);
  };
  assert.ok((await act('craft',{recipe:'planter'})).ok);
  now+=5000;
  assert.ok((await act('claim',{})).ok);
  assert.ok((await act('place',{prop:'planter',slot:'south-west'})).ok);
  const before=(await store.snapshot(owner)).workshop.inventory;
  const recipe={recipe:RIVER_RUNNER_ID};
  for(const [index,spot] of RIVER_SPOT_IDS.entries()){
   const lock=await act('craft',recipe);
   assert.equal(lock.ok,false);
   assert.equal(lock.message,RIVER_RUNNER_UNLOCK);
   assert.deepEqual(lock.snapshot.workshop.inventory,before);
   const cast=await act('river-survey',{expectedPlayerId:owner,action:{kind:'cast',spot}},landing);
   assert.ok(cast.ok,cast.message);
   const line=cast.snapshot.riverSurvey;
   assert.ok(line&&line!=='unavailable'&&line.cast);
   now=line.cast.readyAt;
   const reel=await act('river-survey',{expectedPlayerId:owner,action:{kind:'reel',cast:line.cast}},landing);
   assert.ok(reel.ok,reel.message);
   assert.equal(reel.snapshot.riverSurvey&&reel.snapshot.riverSurvey!=='unavailable'&&reel.snapshot.riverSurvey.recorded.length,index+1);
  }
  assert.equal((await act('craft',recipe,landing)).ok,false);
  const afterSurvey=await store.snapshot(owner);
  const start=command('craft',recipe,afterSurvey.workshop.revision);
  const starts=await Promise.all([store.execute(owner,start,bench),store.execute(owner,start,bench)]);
  assert.ok(starts.every(receipt=>receipt.ok));
  assert.equal(starts.filter(receipt=>receipt.replayed).length,1);
  const order=starts[0]!.snapshot.workshop;
  assert.equal(order.job?.readyAt,now+RIVER_RUNNER_RECIPE.durationMs);
  assert.deepEqual(order.inventory,{...before,timber:before.timber-1,supplies:before.supplies-1});
  now+=RIVER_RUNNER_RECIPE.durationMs-1;
  assert.equal((await act('claim',{})).ok,false);
  now++;
  const made=await act('claim',{});
  assert.ok(made.ok,made.message);
  assert.equal(made.snapshot.workshop.owned[RIVER_RUNNER_ID],1);
  const nooks={...made.snapshot.workshop.placements,'south-west':null};
  const {rows:[plot]}=await pool.query('insert into ih2.plots(owner_id,level,placements) values($1,1,$2) returning id::text',
   [owner,nooks]);
  const house={room:'home',homePlotId:plot.id,position:{x:9,y:11}} as const;
  const arrange=(revision:number,area:'indoor'|'yard',slot:string)=>command('housing-arrange',{arrangement:{
   version:1,catalogVersion:HOUSING_CATALOG_VERSION,action:'place',
   to:{area,slot},prop:RIVER_RUNNER_ID,expectedRevision:revision,
  }},revision);
  assert.equal((await store.execute(owner,arrange(made.revision,'yard','front-left'),house)).ok,false);
  const guestRevision=(await store.snapshot(guest)).workshop.revision;
  assert.equal((await store.execute(guest,arrange(guestRevision,'indoor','north-west'),house)).ok,false);
  const arranged=await store.execute(owner,arrange(made.revision,'indoor','north-west'),house);
  assert.ok(arranged.ok,arranged.message);
  const visited=await new TownStore(pool,{now:()=>now}).snapshot(guest,()=>house);
  assert.equal(visited.plots.find(home=>home.id===plot.id)?.placements['north-west'],RIVER_RUNNER_ID);
  assert.equal(visited.riverSurvey,undefined);
  assert.equal((await store.snapshot(owner)).workshop.owned[RIVER_RUNNER_ID],1);
 }finally{
  await pool.query('delete from ih2.plots where owner_id=$1',[owner]);
  await pool.query('delete from ih2.players where id=any($1)',[[owner,guest]]);
  await pool.end();
 }
});
