import{busyGuidanceFixture}from'./helpers/busy-guidance.ts';import{test}from'node:test';import{spawnSync}from'node:child_process';import{fixturePgTool}from'./pg-fixture-tools.ts';import assert from'node:assert/strict';import{randomUUID}from'node:crypto';import{Pool}from'pg';import{migrate,localDatabaseUrl}from'../server/db.ts';import{TownStore,type TownPosition}from'../server/live-store.ts';import{OUTING_STOPS,type OutingIntent}from'../src/game/outing.ts';import{mkdirSync,writeFileSync}from'node:fs';
const url=process.env.IH2_TEST_DATABASE_URL;
test('outing shared: trusted ownership/location, atomic private journal, replay, ordinary writers and restored persistence',{skip:!url},async()=>{
 const u=new URL(localDatabaseUrl(url));assert.equal(u.pathname,'/ih2_test');assert.notEqual(u.port,'55432');const pool=new Pool({connectionString:url});let now=Date.UTC(2026,10,17,12),store=new TownStore(pool,{now:()=>now});
 try{await pool.query('drop schema if exists ih2 cascade;drop schema if exists ih2_meta cascade');await migrate(pool);for(const id of['aster','bea'])await store.ensurePlayer(id);await pool.query("update ih2.players set workshop=$1 where id='aster'",[busyGuidanceFixture(now)]);
 const at=(station:string):TownPosition=>({room:'square',position:{...OUTING_STOPS.find(s=>s.id===station)!.point}});
 const command=async(id:string,a:OutingIntent,station:string,uuid=randomUUID())=>{const s=await store.snapshot(id);return store.execute(id,{kind:'outing',id:uuid,expectedRevision:s.workshop.revision,outingAction:a},at(station));};
 const before=await store.snapshot('aster');assert.ok(before.workshop.job&&before.workshop.carpentry.job);assert.equal(before.outing.active,null);const started=await command('aster',{action:'start',tool:'brace'},'outing-desk');assert.ok(started.ok);let s=started.snapshot;const runId=s.outing.active!.id;
 assert.equal((await command('bea',{action:'cross',runId},'outing-crossing')).ok,false);assert.equal((await command('aster',{action:'cross',runId},'outing-desk')).ok,false);assert.equal((await command('aster',{action:'finish',runId},'outing-desk')).ok,false);
 await command('aster',{action:'cross',runId},'outing-crossing');await command('aster',{action:'align',runId,direction:'west'},'outing-post');await command('aster',{action:'pin',runId},'outing-post');await command('aster',{action:'secure',runId},'outing-post');
 s=await store.snapshot('aster');const finish={kind:'outing',id:'same-finish',expectedRevision:s.workshop.revision,outingAction:{action:'finish',runId}};const pair=await Promise.all([store.execute('aster',finish,at('outing-desk')),store.execute('aster',finish,at('outing-desk'))]);assert.ok(pair.every(r=>r.ok));assert.equal(pair.filter(r=>r.replayed).length,1);
 const replay=await store.execute('aster',finish,{room:'workshop',position:{x:9,y:11}});assert.ok(replay.ok&&replay.replayed);assert.equal(replay.snapshot.outing.journal.length,1);for(const k of ['inventory','owned','stats','bridgeKits','job','garden','carpentry']as const)assert.deepEqual(replay.snapshot.workshop[k],before.workshop[k]);assert.equal((await store.execute('aster',{...finish,outingAction:{action:'leave',runId}},at('outing-desk'))).ok,false);assert.equal((await command('aster',{action:'finish',runId},'outing-desk')).ok,false);
 const journal=structuredClone(replay.snapshot.outing),marker=before.workshop.garden.markers.find(v=>v!==before.workshop.garden.selectedMarker)!,ordinary=await store.execute('aster',{kind:'garden',gardenAction:{action:'display-marker',marker},id:'ordinary-after-outing',expectedRevision:replay.snapshot.workshop.revision},{room:'square',position:{x:20,y:36.5}});assert.ok(ordinary.ok);assert.deepEqual(ordinary.snapshot.outing,journal);assert.deepEqual(ordinary.snapshot.workshop.owned,before.workshop.owned);assert.deepEqual(ordinary.snapshot.workshop.garden,{...before.workshop.garden,selectedMarker:marker});assert.deepEqual(ordinary.snapshot.workshop.inventory,before.workshop.inventory);assert.deepEqual(ordinary.snapshot.workshop.job,before.workshop.job);assert.deepEqual(ordinary.snapshot.workshop.carpentry,before.workshop.carpentry);
 await pool.query("create function ih2.fail_outing() returns trigger language plpgsql as $$begin raise exception 'outing-save-failure';end$$;create trigger fail_outing before update on ih2.players for each row execute function ih2.fail_outing()");
 const st=await store.snapshot('aster'),payload={kind:'outing',id:'rollback-start',expectedRevision:st.workshop.revision,outingAction:{action:'start',tool:'rope'}};await assert.rejects(()=>store.execute('aster',payload,at('outing-desk')),/outing-save-failure/);assert.deepEqual((await store.snapshot('aster')).outing,st.outing);assert.equal((await pool.query("select count(*)::int n from ih2.command_receipts where command_id='rollback-start'")).rows[0].n,0);await pool.query('drop function ih2.fail_outing() cascade');assert.ok((await store.execute('aster',payload,at('outing-desk'))).ok);
 store=new TownStore(pool,{now:()=>now});s=await store.snapshot('aster');assert.equal(s.outing.active!.variant,'soft-bank');assert.deepEqual(s.outing.journal,journal.journal);assert.equal((await store.snapshot('bea')).outing.journal.length,0);
 const dump=fixturePgTool('pg_dump',url!,['--format=custom','--no-owner']);
 if(!(await pool.query("select 1 from pg_database where datname='ih2_outing_restore'")).rowCount)await pool.query('create database ih2_outing_restore');
 const restoredUrl=new URL(url!);restoredUrl.pathname='/ih2_outing_restore';const restored=new Pool({connectionString:restoredUrl.href});
 try{await restored.query('drop schema if exists ih2 cascade;drop schema if exists ih2_meta cascade');fixturePgTool('pg_restore',restoredUrl.href,['--no-owner','--exit-on-error'],dump);await migrate(restored);assert.deepEqual(await new TownStore(restored,{now:()=>now}).snapshot('aster'),s);
 const child=spawnSync(process.execPath,['--experimental-strip-types','--input-type=module','-e',"import{TownStore}from'./server/live-store.ts';import{database}from'./server/db.ts';const p=database(process.argv[1]);try{console.log(JSON.stringify(await new TownStore(p,{now:()=>Number(process.argv[2])}).snapshot('aster')));}finally{await p.end();}",restoredUrl.href,String(now)],{encoding:'utf8'});assert.equal(child.status,0,child.stderr);assert.deepEqual(JSON.parse(child.stdout),JSON.parse(JSON.stringify(s)));
 }finally{await restored.end();}
 mkdirSync('test-results/server',{recursive:true});writeFileSync('test-results/server/current-outing.dump',dump);
 mkdirSync('test-results/server',{recursive:true});writeFileSync('test-results/server/outing-authority.json',JSON.stringify({syntheticOnly:true,legalElapsedBusyFullOwnedFixture:true,ownerLocationGuards:true,semanticOnceOnly:true,exactPayloadReplayBeforeContext:true,atomicRollbackAndSameIdRetry:true,ordinaryWritersPreservePrivateOuting:true,freshStorePreservesActiveAndJournal:true,populatedDumpRestoreAndFreshNodeProcessExact:true,tenMigrations:(await pool.query('select count(*)::int n from ih2_meta.migrations')).rows[0].n===10},null,2));
 }finally{await pool.end();}
});

test('two ordinary woodland repairs unlock cosmetic boots and a retry never changes holdings',
 {skip:!url},async()=>{
 const u=new URL(localDatabaseUrl(url));assert.equal(u.pathname,'/ih2_test');assert.notEqual(u.port,'55432');
 const pool=new Pool({connectionString:url});
 let now=Date.UTC(2026,11,2,23),store=new TownStore(pool,{now:()=>now});
 const resident='boots-ember',visitor='boots-birch';
 const station=(id:string):TownPosition=>({room:'square',position:OUTING_STOPS.find(stop=>stop.id===id)!.point});
 const run=async(a:OutingIntent,where:string)=>{
  now++;
  const s=await store.snapshot(resident);
  const result=await store.execute(resident,{kind:'outing',id:randomUUID(),expectedRevision:s.workshop.revision,outingAction:a},station(where));
  assert.ok(result.ok,result.message);
  return result.snapshot;
 };
 try{
  await migrate(pool);
  await store.ensurePlayer(resident);
  await store.ensurePlayer(visitor);
  const request={kind:'wear-mosswalk-boots',wear:true,expectedPlayerId:resident};
  const tryFit=async(id:string)=>{
   const snapshot=await store.snapshot(id);
   return store.execute(id,{...request,id:randomUUID(),expectedRevision:snapshot.workshop.revision},station('outing-desk'));
  };
  assert.equal((await tryFit(resident)).ok,false);
  for(const tool of ['brace','rope'] as const){
   const runId=(await run({action:'start',tool},'outing-desk')).outing.active!.id;
   await run({action:'cross',runId},'outing-crossing');
   await run({action:'align',direction:'west',runId},'outing-post');
   await run({action:'pin',runId},'outing-post');
   await run({action:'secure',runId},'outing-post');
   const recorded=await run({action:'finish',runId},'outing-desk');
   assert.equal(recorded.mosswalkBoots?.owned,tool==='rope'?true:undefined);
  }
  assert.equal((await tryFit(visitor)).ok,false);
  const before=await store.snapshot(resident);
  const equip={...request,id:randomUUID(),expectedRevision:before.workshop.revision};
  const pair=await Promise.all([store.execute(resident,equip,station('outing-desk')),store.execute(resident,equip,station('outing-desk'))]);
  assert.ok(pair.every(result=>result.ok));
  assert.equal(pair.filter(result=>result.replayed).length,1);
  store=new TownStore(pool,{now:()=>now});
  const current=await store.snapshot(resident);
  assert.deepEqual(current.mosswalkBoots,{owned:true,worn:true});
  assert.deepEqual(current.workshop.inventory,before.workshop.inventory);
  assert.deepEqual(current.outing,before.outing);
  assert.equal((await store.snapshot(visitor)).mosswalkBoots,undefined);
  const packed=await store.execute(resident,{...equip,wear:false,id:randomUUID(),expectedRevision:current.workshop.revision},station('outing-desk'));
  assert.ok(packed.ok,packed.message);
  assert.deepEqual(packed.snapshot.mosswalkBoots,{owned:true,worn:false});
 }finally{
  await pool.query('delete from ih2.outings where player_id=$1',[resident]);
  await pool.query('delete from ih2.players where id=any($1)',[[resident,visitor]]);
  await pool.end();
 }
});
