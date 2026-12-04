import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {test} from 'node:test';
import {database,migrate} from '../server/db.ts';
import {TownStore} from '../server/live-store.ts';
import {freshLowerProgress} from '../src/game/lower-pumpworks.ts';
import {KILN_SCREEN_ID,KILN_SCREEN_RECIPE,KILN_SCREEN_UNLOCK} from '../src/game/kiln-screen.ts';
import {HOUSING_CATALOG_VERSION} from '../src/design/housing-contract.ts';
import {worlds} from '../src/game/world.ts';
import {isDisposableNative,verifyDisposableNative} from './helpers/native-sql-scope.ts';

const target=process.env.IH2_TEST_DATABASE_URL;
if(target){
 const url=new URL(target);
 const ci=url.port==='5432'&&process.env.CI==='true'&&/^[a-f0-9]{12,64}$/.test(process.env.IH2_PG_CONTAINER??'');
 assert.ok(url.hostname==='127.0.0.1'&&url.pathname==='/ih2_test'&&!url.search&&!url.hash&&(ci||isDisposableNative(url)));
}

test('A locked Kiln Screen recipe spends nothing, then one saved chest pattern yields one visible furnishing',
 {skip:!target,timeout:12_000},async()=>{
 const pool=database(target);
 const suffix=randomUUID().slice(0,6);
 const owner='kiln-maker-'+suffix,guest='kiln-guest-'+suffix;
 let now=Date.UTC(2026,11,4,20);
 const store=new TownStore(pool,{now:()=>now});
 const bench={room:'workshop',position:worlds.workshop.stops.find(s=>s.id==='bench')!.point} as const;
 const act=async(kind:string,fields:Record<string,unknown>={})=>{
  const before=await store.snapshot(owner);
  return store.execute(owner,{kind,id:randomUUID(),expectedRevision:before.workshop.revision,...fields},bench);
 };
 try{
  await verifyDisposableNative(pool,target!,'ih2_test');
  await migrate(pool);
  const initial=await store.ensurePlayer(owner,'Patchwork Maker');
  await store.ensurePlayer(guest,'Patchwork Visitor');
  await pool.query('update ih2.players set workshop=$2 where id=$1',[owner,{
   ...initial.workshop,inventory:{scrap:3,timber:3,supplies:3},
  }]);
  assert.ok((await act('craft',{recipe:'planter'})).ok);
  now+=5000;
  assert.ok((await act('claim')).ok);
  const homed=await act('place',{prop:'planter',slot:'south-west'});
  assert.ok(homed.ok);
  const prior=homed.snapshot.workshop.inventory;
  const locked=await act('craft',{recipe:KILN_SCREEN_ID});
  assert.equal(locked.message,KILN_SCREEN_UNLOCK);
  assert.deepEqual(locked.snapshot.workshop.inventory,prior);
  await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2)',[owner,{
   ...freshLowerProgress(),revision:1,kilnClaim:randomUUID(),
  }]);
  assert.equal((await store.snapshot(owner)).kilnScreenPattern,true);
  assert.equal((await store.snapshot(guest)).kilnScreenPattern,undefined);
  const id=randomUUID(),command={kind:'craft',recipe:KILN_SCREEN_ID,id,expectedRevision:homed.revision};
  const pair=await Promise.all([store.execute(owner,command,bench),store.execute(owner,command,bench)]);
  assert.ok(pair.every(result=>result.ok));
  assert.equal(pair.filter(result=>result.replayed).length,1);
  const started=pair[0]!.snapshot.workshop;
  assert.deepEqual(started.inventory,{...prior,timber:prior.timber-2,supplies:prior.supplies-1});
  assert.equal(started.job?.readyAt,now+KILN_SCREEN_RECIPE.durationMs);
  now=started.job!.readyAt-1;
  assert.equal((await act('claim')).ok,false);
  now++;
  const made=await act('claim');
  assert.ok(made.ok);
  assert.equal(made.snapshot.workshop.owned[KILN_SCREEN_ID],1);
  const nooks={...made.snapshot.workshop.placements,'south-west':null};
  const {rows:[plot]}=await pool.query('insert into ih2.plots(owner_id,level,placements) values($1,1,$2) returning id::text',
   [owner,nooks]);
  const house={room:'home',homePlotId:plot.id,position:{x:9,y:11}} as const;
  const arrange=(revision:number,slot:string)=>({kind:'housing-arrange',id:randomUUID(),expectedRevision:revision,arrangement:{
   version:1,catalogVersion:HOUSING_CATALOG_VERSION,action:'place',
   to:{area:'indoor',slot},prop:KILN_SCREEN_ID,expectedRevision:revision,
  }});
  assert.equal((await store.execute(guest,arrange(0,'north-west'),house)).ok,false);
  const arranged=await store.execute(owner,arrange(made.revision,'north-west'),house);
  assert.ok(arranged.ok,arranged.message);
  assert.equal((await store.execute(owner,arrange(arranged.revision,'north-east'),house)).ok,false);
  const visited=await new TownStore(pool,{now:()=>now}).snapshot(guest,()=>house);
  assert.equal(visited.plots.find(home=>home.id===plot.id)?.placements['north-west'],KILN_SCREEN_ID);
  assert.equal(visited.kilnScreenPattern,undefined);
 }finally{
  await pool.query('delete from ih2.plots where owner_id=$1',[owner]);
  await pool.query('delete from ih2.players where id=any($1)',[[owner,guest]]);
  await pool.end();
 }
});
