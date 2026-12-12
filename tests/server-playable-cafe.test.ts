import {CABINET_ID,CABINET_RECIPE} from '../src/game/bench-furnishings.ts';
import {isDisposableNative,nativeSqlRoundTrip,verifyDisposableNative} from './helpers/native-sql-scope.ts';
import { expectedMigrationLedger } from './pg-fixture-tools.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import{spawnSync}from'node:child_process';
import{test}from'node:test';import assert from'node:assert/strict';import{randomUUID,createHash}from'node:crypto';import{Pool}from'pg';import{readFile}from'node:fs/promises';
import{migrate,localDatabaseUrl}from'../server/db.ts';import{TownStore,type TownPosition}from'../server/live-store.ts';import{createTownServer}from'../server/http.ts';
import{createWorkshop as legacyWorkshop}from'../src/game/workshop.ts';import{createWorkshop,PROP_IDS}from'../src/game/live-workshop.ts';import{tastingFixture}from'./helpers/playable-cafe.ts';import{canStand,routeTo}from'../src/game/world.ts';
const url=process.env.IH2_TEST_DATABASE_URL,H=3600_000,start=Date.UTC(2026,10,13,18),counter:TownPosition={room:'square',position:{x:30,y:22}},housing:TownPosition={room:'square',position:{x:30,y:29}};

test('current café counter is a reachable real stop, not the candidate spawn binding',()=>{assert.ok(canStand('square',counter.position));const r=routeTo('square',{x:24,y:25},counter.position);assert.ok(r.length>0);assert.notDeepEqual(counter.position,{x:24,y:25});assert.deepEqual(PROP_IDS.slice(0,9),['planter','stool','rug','lamp','crate','shelf','easel','letterbox','teapot']);});

test('registered café current PostgreSQL authority',{skip:!url},async t=>{
 const parsed=new URL(localDatabaseUrl(url));assert.equal(parsed.pathname,'/ih2_test');const pool=new Pool({connectionString:url,max:12});let now=start,store:TownStore;
 const native=isDisposableNative(parsed);
 await verifyDisposableNative(pool,url,'ih2_test');
 async function seed(id:string,count=0){await store.ensurePlayer(id,id);const f=tastingFixture(now,count);await pool.query('update ih2.players set workshop=$2,position=$3 where id=$1',[id,f.state,counter]);return f;}
 async function act(id:string,body:Record<string,unknown>,position=counter){const s=await store.snapshot(id);return store.execute(id,{id:randomUUID(),expectedRevision:s.workshop.revision,...body},position);}
 async function construct(id:string,target:string){let r=await act(id,{kind:'housing-quote',target,plotId:(await store.snapshot(id)).plot?.id??(await store.snapshot(id)).housing.nextPlotId},housing);assert.ok(r.ok,r.message);r=await act(id,{kind:'housing-confirm',quoteId:r.snapshot.housing.quote.id},housing);assert.ok(r.ok,r.message);now+=6*H;r=await act(id,{kind:'housing-finish'},housing);assert.ok(r.ok,r.message);return r;}
 const serve=(id='aster')=>act(id,{kind:'cafe-serve',presentation:'slices'});
 async function waitForSharedLock(waiting:Promise<void>,pending:Promise<unknown>){let timer:ReturnType<typeof setTimeout>|undefined;try{await Promise.race([waiting,pending.then(()=>{throw Error('Expected the controlled shared-lock wait.');}),new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(Error('Controlled shared wait timed out.')),5000);})]);}finally{if(timer)clearTimeout(timer);}}
 const raw=async(id='aster')=>(await pool.query('select workshop from ih2.players where id=$1',[id])).rows[0].workshop;
 function queuedClock(){
  let resume!:()=>void,arrive!:()=>void,first=true,pauseNext=false;
  const gate=new Promise<void>(r=>resume=r),waiting=new Promise<void>(r=>arrive=r);
  // Delay the first real SQL submission after the initial server clock sample.
  // Works for both older settlement-first and new pre-lock implementations;
  // no query/result/commit/confirmation is replaced or fabricated.
  const queuedPool={connect:async()=>{const c=await pool.connect();return new Proxy(c,{get(target,key){
   if(key==='query')return async(...args:unknown[])=>{if(pauseNext){pauseNext=false;arrive();await gate;}return Reflect.apply(target.query,target,args);};
   const v=Reflect.get(target,key,target);return typeof v==='function'?v.bind(target):v;
  }});}}as unknown as Pool;
  return{waiting,resume,store:new TownStore(queuedPool,{now:()=>{if(first){first=false;pauseNext=true;}return now;}})};
 }

 t.beforeEach(async()=>{await pool.query('drop schema if exists ih2 cascade;drop schema if exists ih2_meta cascade');await migrate(pool);now=start;store=new TownStore(pool,{now:()=>now});await seed('aster');await seed('bea');});
 try{
  await t.test('additive migration preserves the six historical checksums and only enables exact teapot maps',async()=>{
   const before=JSON.parse(await readFile('docs/evidence/IH2-111/old-migrations.json','utf8'));const rows=(await pool.query('select version,checksum from ih2_meta.migrations order by version')).rows;assert.deepEqual(rows,await expectedMigrationLedger());assert.deepEqual(Object.fromEntries(rows.slice(0,6).map(r=>[r.version,r.checksum])),before.checksums);assert.equal(rows[6].version.endsWith('_cafe_tastings.sql'),true);assert.equal((await store.snapshot('aster')).workshop.version,3);assert.equal((await store.snapshot('aster')).workshop.garden.version,4);
  });
  await t.test('legacy save migrates only with a confirmed write, all ordinary jobs/produce survive and wrong places/forged fields refuse',async()=>{
   const old=legacyWorkshop(now);old.garden.produce.radish=3;old.garden.harvested.radish=3;old.garden.planted=3;old.garden.practice=3;old.garden.firstRadishUsed=true;old.job={recipe:'bridge-kit',startedAt:now,readyAt:now+12*H};await pool.query('update ih2.players set workshop=$2 where id=$1',['aster',old]);
   assert.equal((await store.snapshot('aster')).workshop.version,3);assert.equal((await raw()).version,2);assert.equal((await act('aster',{kind:'cafe-serve',presentation:'slices'},housing)).ok,false);assert.deepEqual(await raw(),old);
   assert.equal((await act('aster',{kind:'cafe-serve',presentation:'slices',cost:0})).ok,false);const r=await serve();assert.ok(r.ok,r.message);assert.equal(r.snapshot.workshop.garden.produce.radish,2);assert.equal(r.snapshot.workshop.garden.consumed.cafe.radish,1);assert.deepEqual(r.snapshot.workshop.job,old.job);assert.equal((await raw()).version,3);
  });
  await t.test('same UUID, concurrent request and lost committed result replay once with exact cooldown',async()=>{
   const body={id:randomUUID(),expectedRevision:0,kind:'cafe-serve',presentation:'formal'};const r=await Promise.all([store.execute('aster',body,counter),store.execute('aster',body,counter)]);assert.ok(r.every(v=>v.ok));assert.equal(r.filter(v=>v.replayed).length,1);assert.equal((await raw()).garden.produce.radish,11);const before=await raw();assert.equal((await store.execute('aster',{...body,presentation:'soup'},counter)).ok,false);assert.deepEqual(await raw(),before);now+=4*H-1;assert.equal((await serve()).ok,false);now++;assert.ok((await serve()).ok);store=new TownStore(pool,{now:()=>now});assert.ok((await store.execute('aster',body,counter)).replayed);assert.equal((await raw()).cafe.totalServes,2);
  });
  await t.test('final credit and third rewards conserve both residents, one deadline and useful late progress',async()=>{
   for(let i=0;i<5;i++){await seed('helper-'+i);assert.ok((await serve('helper-'+i)).ok);}now+=4*H;for(let i=0;i<4;i++)assert.ok((await serve('helper-'+i)).ok);now+=4*H;for(let i=0;i<2;i++)assert.ok((await serve('helper-'+i)).ok);const r=await Promise.all([serve('helper-2'),serve('helper-3')]);assert.ok(r.every(v=>v.ok&&v.teapotAwarded));assert.equal(r.filter(v=>v.publicChanged).length,1);const p=(await store.snapshot('aster')).cafe;assert.equal(p.credits,12);assert.equal((await pool.query('select funded_at from ih2.cafe_project')).rows[0].funded_at,String(now));assert.equal(p.readyAt,now+4*H);now=p.readyAt!;assert.equal((await store.snapshot('aster')).cafe.phase,'open');for(let i=0;i<3;i++){const x=await serve();assert.ok(x.ok);assert.equal(x.snapshot.cafe.credits,12);now+=4*H;}assert.equal((await raw()).owned.teapot,1);const before=await raw();assert.equal((await serve()).ok,false);assert.deepEqual(await raw(),before);now+=30*24*H;store=new TownStore(pool,{now:()=>now});assert.deepEqual(await raw(),before);assert.equal((await store.snapshot('aster')).cafe.readyAt,p.readyAt);
  });
  await t.test('the third confirmed tasting unlocks a cabinet recipe without consuming its teapot',async()=>{
   const atBench:TownPosition={room:'workshop',position:{x:5,y:5}},nearNook:TownPosition={room:'workshop',position:{x:9,y:11}};
   const stocked=(await store.snapshot('aster')).workshop;
   stocked.inventory={scrap:6,timber:6,supplies:6};
   await pool.query('update ih2.players set workshop=$2 where id=$1',['aster',stocked]);
   const craft=(recipe:string)=>act('aster',{kind:'craft',recipe},atBench);
   assert.ok((await craft('planter')).ok);
   now+=5000;
   assert.ok((await act('aster',{kind:'claim'},atBench)).ok);
   assert.ok((await act('aster',{kind:'place',prop:'planter',slot:'north-west'},nearNook)).ok);
   for(let tasting=0;tasting<2;tasting++){assert.ok((await serve()).ok);now+=4*H;}
   const before=await store.snapshot('aster');
   const locked=await craft(CABINET_ID);
   assert.equal(locked.ok,false);
   assert.match(locked.message,/Brave teapot/);
   assert.deepEqual(locked.snapshot.workshop,before.workshop);
   const third=await serve();
   assert.ok(third.ok&&third.teapotAwarded);
   const ordered=await craft(CABINET_ID);
   assert.ok(ordered.ok,ordered.message);
   assert.equal(ordered.snapshot.workshop.job!.readyAt,now+CABINET_RECIPE.durationMs);
   for(const [resource,amount] of Object.entries(CABINET_RECIPE.cost)){
    const id=resource as keyof typeof CABINET_RECIPE.cost;
    assert.equal(ordered.snapshot.workshop.inventory[id],third.snapshot.workshop.inventory[id]-amount);
   }
   assert.equal((await act('aster',{kind:'claim'},atBench)).ok,false);
   now+=CABINET_RECIPE.durationMs;
   const collected=await act('aster',{kind:'claim'},atBench);
   assert.ok(collected.ok,collected.message);
   assert.equal(collected.snapshot.workshop.owned[CABINET_ID],1);
   assert.equal(collected.snapshot.workshop.owned.teapot,1);
   assert.equal(collected.snapshot.cafe.credits,third.snapshot.cafe.credits);
   const place=await act('aster',{kind:'place',slot:'north-east',prop:CABINET_ID},nearNook);
   assert.ok(place.ok,place.message);
   store=new TownStore(pool,{now:()=>now});
   assert.equal((await store.snapshot('aster')).workshop.placements['north-east'],CABINET_ID);
   assert.equal((await store.snapshot('bea')).workshop.owned[CABINET_ID],undefined);
  });
  await t.test('queued shared cafe lock samples actual commit-side time and preserves both residents, receipts and fixed cooldown',async()=>{
   const q=queuedClock(),body={id:randomUUID(),expectedRevision:0,kind:'cafe-serve',presentation:'slices'};
   const pending=q.store.execute('aster',body,counter);void pending.catch(()=>{});
   try{
    await waitForSharedLock(q.waiting,pending);now+=100;
    const neighbor=await serve('bea');assert.ok(neighbor.ok,neighbor.message);
    q.resume();const r=await pending;assert.ok(r.ok,r.message);assert.equal(r.snapshot.serverTime,now);assert.equal(r.snapshot.workshop.observedAt,now);assert.equal(r.snapshot.workshop.cafe.lastServeAt,now);assert.equal(r.snapshot.workshop.cafe.nextServeAt,now+4*H);assert.equal(r.snapshot.cafe.credits,2);
    assert.equal((await raw('aster')).garden.produce.radish,11);assert.equal((await raw('bea')).garden.produce.radish,11);
    assert.equal((await pool.query('select count(*)::int n from ih2.command_receipts')).rows[0].n,2);
    assert.ok((await store.execute('aster',body,counter)).replayed);assert.equal((await raw('aster')).garden.produce.radish,11);assert.equal((await store.snapshot('aster')).cafe.credits,2);
   }finally{q.resume();await pending.catch(()=>{});}
  });
  await t.test('actual backward cafe clock after queued lock refuses once and exact retry keeps stock and failed receipt',async()=>{
   const q=queuedClock();
   const before=await raw(),body={id:randomUUID(),expectedRevision:0,kind:'cafe-serve',presentation:'slices'},pending=q.store.execute('aster',body,counter);
   void pending.catch(()=>{});
   try{await waitForSharedLock(q.waiting,pending);now--;q.resume();const r=await pending;assert.equal(r.ok,false);assert.match(r.message,/clock.*backwards/);assert.deepEqual(await raw(),before);now=start;const replay=await store.execute('aster',body,counter);assert.ok(replay.replayed);assert.equal(replay.ok,false);assert.deepEqual(await raw(),before);assert.equal((await store.snapshot('aster')).cafe.credits,0);assert.equal((await pool.query('select count(*)::int n from ih2.command_receipts')).rows[0].n,1);}
   finally{q.resume();await pending.catch(()=>{});}
  });
  await t.test('queued cafe crossing timed openings returns both open projects and one exact historical opening event',async()=>{
   const due=now+50;await pool.query("update ih2.bridge set contributed=3,phase='building',started_at=$1,ready_at=$2,opened_at=null,grandfathered=false where id=1",[due-6*H,due]);
   await pool.query("update ih2.noticeboard set credits=6,phase='installing',started_at=$1,ready_at=$2,opened_at=null where id=1",[due-24*H,due]);
   const q=queuedClock();
   const body={id:randomUUID(),expectedRevision:0,kind:'cafe-serve',presentation:'slices'},pending=q.store.execute('aster',body,counter);void pending.catch(()=>{});
   try{await waitForSharedLock(q.waiting,pending);now+=100;q.resume();const r=await pending;assert.ok(r.ok,r.message);assert.equal(r.snapshot.serverTime,now);assert.equal(r.snapshot.workshop.observedAt,now);assert.equal(r.snapshot.bridge.phase,'open');assert.equal(r.snapshot.bridge.openedAt,due);assert.equal(r.snapshot.noticeboard.phase,'open');assert.equal(r.snapshot.noticeboard.openedAt,due);assert.equal(r.snapshot.cafe.credits,1);assert.equal(r.snapshot.workshop.garden.produce.radish,11);
    const events=(await pool.query('select id,kind,effective_at,recorded_at from ih2.project_events order by id')).rows;assert.deepEqual(events,[{id:'bridge-opened-v2',kind:'opened',effective_at:String(due),recorded_at:String(now)}]);assert.ok((await store.execute('aster',body,counter)).replayed);assert.deepEqual((await pool.query('select id,kind,effective_at,recorded_at from ih2.project_events order by id')).rows,events);
   }finally{q.resume();await pending.catch(()=>{});}
  });
  await t.test('injected receipt failure rolls back private state, public credit and migration then same request retries',async()=>{
   const before=await raw(),body={id:randomUUID(),expectedRevision:0,kind:'cafe-serve',presentation:'slices'};await pool.query("create function ih2.reject_paid_receipt() returns trigger language plpgsql as $$begin raise exception 'isolated paid receipt failure';end$$;create trigger reject_paid_receipt before insert on ih2.command_receipts for each row execute function ih2.reject_paid_receipt()");await assert.rejects(()=>store.execute('aster',body,counter),/isolated paid receipt/);assert.deepEqual(await raw(),before);assert.equal((await store.snapshot('aster')).cafe.credits,0);await pool.query('drop function ih2.reject_paid_receipt() cascade');assert.ok((await store.execute('aster',body,counter)).ok);assert.ok((await store.execute('aster',body,counter)).replayed);
  });
  await t.test('one physical teapot moves through rental, starter and both expanded nooks without duplicates or visitor edits',async()=>{
   const f=await seed('aster',2);await pool.query('update ih2.cafe_project set credits=credits+1 where id=1');await pool.query('update ih2.cafe_project set credits=credits+1 where id=1');assert.ok((await serve()).teapotAwarded);let s=await raw();s.bridgeKits=40;await pool.query('update ih2.players set workshop=$2 where id=$1',['aster',s]);
   const rental:TownPosition={room:'workshop',position:{x:9,y:11}};assert.ok((await act('aster',{kind:'place',prop:'teapot',slot:'north-west'},rental)).ok);assert.ok((await construct('aster','pocket-cottage-1')).ok);const id=(await store.snapshot('aster')).plot!.id;assert.equal((await act('aster',{kind:'edit-plot',plotId:id,action:'place',prop:'teapot',slot:'north-west'},housing)).ok,false);assert.ok((await act('aster',{kind:'remove',slot:'north-west'},rental)).ok);assert.ok((await act('aster',{kind:'edit-plot',plotId:id,action:'place',prop:'teapot',slot:'north-west'},housing)).ok);assert.ok((await construct('aster','pocket-cottage-2')).ok);
   for(const [slot,fromSlot]of [['workroom-north','north-west'],['workroom-south','workroom-north']] as const)assert.ok((await act('aster',{kind:'edit-plot',plotId:id,action:'place',prop:'teapot',slot,fromSlot},housing)).ok);
   assert.equal((await act('bea',{kind:'edit-plot',plotId:id,action:'remove',slot:'workroom-south'},housing)).ok,false);const final=await store.snapshot('aster');assert.equal(final.workshop.owned.teapot,1);assert.equal(final.plot!.workroomPlacements['workroom-south'],'teapot');assert.equal(Object.values(final.workshop.placements).filter(x=>x==='teapot').length,0);assert.equal(Object.values(final.plot!.placements).filter(x=>x==='teapot').length,0);await assert.rejects(()=>pool.query("update ih2.plots set workroom_placements=workroom_placements||'{\"intruder\":\"teapot\"}'::jsonb where id=$1",[id]));
  });
  await t.test('real current HTTP rejects cached5/6 before state access and uses validated live feet rather than stale checkpoint',async()=>{
   await pool.query('update ih2.players set position=$2 where id=$1',['aster',{room:'square',position:{x:24,y:25}}]);const app=createTownServer({pool,secret:'isolated-playable-cafe-http-test-key-111',now:()=>now,port:0,allowedOrigins:['http://127.0.0.1:4208']});const base='http://127.0.0.1:'+await app.listen();try{
    for(const schema of ['5','6'])for(const route of ['snapshot','events?schema='+schema,'login','command']){const r=await fetch(base+'/api/town/'+route,{method:['login','command'].includes(route)?'POST':'GET',headers:{Origin:'http://127.0.0.1:4208','X-IH2-Schema':schema,'Content-Type':'application/json'},...(['login','command'].includes(route)?{body:'{}'}:{})});assert.equal(r.status,426);}
    const login=await fetch(base+'/api/town/login',{method:'POST',headers:{Origin:'http://127.0.0.1:4208','X-IH2-Schema':TOWN_SCHEMA,'Content-Type':'application/json'},body:JSON.stringify({fixtureId:'aster'})});assert.equal(login.status,200);const cookie=login.headers.get('set-cookie')!.split(';')[0],initial=(await login.json()).snapshot;assert.equal(initial.workshop.version,3);assert.equal(initial.cafe.credits,0);assert.deepEqual(Object.keys(initial.cafe).sort(),['credits','phase','readyAt']);const post=(route:string,b:unknown)=>fetch(base+'/api/town/'+route,{method:'POST',headers:{Origin:'http://127.0.0.1:4208','X-IH2-Schema':TOWN_SCHEMA,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify(b)});
    for(let i=1;i<=12;i++){now+=250;const position={x:24+i*.5,y:25-i*.25};const moved=await post('movement',{room:'square',position});assert.equal(moved.status,200,await moved.text());}await pool.query('update ih2.players set position=$2 where id=$1',['aster',{room:'square',position:{x:24,y:25}}]);const raw={id:randomUUID(),expectedRevision:initial.workshop.revision,kind:'cafe-serve',presentation:'slices'};const r=await(await post('command',raw)).json();assert.ok(r.ok,r.message);assert.equal(r.snapshot.workshop.garden.produce.radish,11);assert.deepEqual(r.snapshot.position.position,{x:30,y:22});const again=await(await post('command',raw)).json();assert.ok(again.replayed);assert.equal(again.snapshot.workshop.cafe.totalServes,1);assert.equal(again.snapshot.cafe.credits,1);
   }finally{await app.close();}
  });
  await t.test('current populated cafe dump and restore preserve the paid UUID, fixed opening, queued work and placed teapot',async()=>{
   const container=process.env.IH2_PG_CONTAINER;if(!native){if(!container)throw Error('Current recovery proof requires the isolated PostgreSQL container.');assert.match(container,/^[a-zA-Z0-9_-]+$/);}
   await seed('aster',2);let state=await raw();state.observedAt=now;state.job={recipe:'bridge-kit',startedAt:now,readyAt:now+12*H};await pool.query('update ih2.players set workshop=$2 where id=$1',['aster',state]);
   for(let i=0;i<11;i++)await pool.query('update ih2.cafe_project set credits=credits+1 where id=1');const body={id:randomUUID(),expectedRevision:state.revision,kind:'cafe-serve',presentation:'slices'};assert.ok((await store.execute('aster',body,counter)).teapotAwarded);assert.ok((await act('aster',{kind:'place',prop:'teapot',slot:'north-west'},{room:'workshop',position:{x:9,y:11}})).ok);
   const before=await store.snapshot('aster'),stored=await raw(),checks=(await pool.query('select * from ih2_meta.migrations order by version')).rows;
   const name='ih2_cafe_live_restore';if(!(await pool.query('select 1 from pg_database where datname=$1',[name])).rowCount)await pool.query('create database '+name);
   const target=new URL(url!);target.pathname='/'+name;const restored=new Pool({connectionString:target.href});try{
    await verifyDisposableNative(restored,target.href,name);
    await restored.query('drop schema if exists ih2 cascade;drop schema if exists ih2_meta cascade');
    if(native)nativeSqlRoundTrip(url!,target.href,['ih2','ih2_meta']);
    else{
    const dump=spawnSync('docker',['exec',container!,'pg_dump','-U','ih2','-d','ih2_test','--schema=ih2','--schema=ih2_meta','--no-owner','--no-acl'],{encoding:'utf8',maxBuffer:8*1024*1024});assert.equal(dump.status,0,dump.stderr);
    const load=spawnSync('docker',['exec','-i',container!,'psql','-v','ON_ERROR_STOP=1','-U','ih2','-d',name],{encoding:'utf8',input:dump.stdout,maxBuffer:8*1024*1024});assert.equal(load.status,0,load.stderr);
    }
    const recovered=new TownStore(restored,{now:()=>now});assert.deepEqual((await restored.query("select workshop from ih2.players where id='aster'")).rows[0].workshop,stored);assert.deepEqual((await restored.query('select * from ih2_meta.migrations order by version')).rows,checks);assert.deepEqual((await recovered.snapshot('aster')).cafe,before.cafe);assert.equal((await recovered.snapshot('aster')).workshop.placements['north-west'],'teapot');assert.ok((await recovered.execute('aster',body,counter)).replayed);now+=4*H;assert.equal((await recovered.snapshot('aster')).cafe.phase,'open');assert.equal((await recovered.snapshot('aster')).workshop.job!.readyAt,stored.job.readyAt);
   }finally{await restored.end();}
  });
  await t.test('mixed or damaged current tuples remain raw and read-only',async()=>{
   const s=await raw();for(const bad of [{...s,version:99},{...s,cafe:undefined},{...s,garden:{...s.garden,version:3}}]){await pool.query('update ih2.players set workshop=$2 where id=$1',['aster',bad]);const before=await raw();await assert.rejects(()=>store.snapshot('aster'),/validation/);assert.deepEqual(await raw(),before);}
  });
 }finally{await pool.end();}
});
