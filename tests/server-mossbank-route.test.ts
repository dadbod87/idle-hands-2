import assert from 'node:assert/strict';
import {test} from 'node:test';
import {randomUUID} from 'node:crypto';
import {TRELLIS_ID,TRELLIS_RECIPE} from '../src/game/bench-furnishings.ts';
import {HOUSING_CATALOG_VERSION} from '../src/design/housing-contract.ts';
import {worlds} from '../src/game/world.ts';
import {realpathSync} from 'node:fs';
import {database,migrate} from '../server/db.ts';
import {createTownServer} from '../server/http.ts';
import {TownStore} from '../server/live-store.ts';
import {MOSSBANK_ENTRY,MOSSBANK_FRONT,MOSSBANK_INKWOOD_FRONT,MOSSBANK_STOPS} from '../src/game/mossbank-room.ts';
import {MOSSBANK_VALLEY_FRONT,VALLEY_ENTRY,VALLEY_STOPS} from '../src/game/hidden-valley-room.ts';
import {PUMPWORKS_ENTRY} from '../src/game/pumpworks-room.ts';
import {MOSSBANK_AWARDS,mossbankFromAwards} from '../src/game/mossbank.ts';
import {GRAFT_MS,VALLEY_GRAFT_STOP_ID,graftReady,newValleyGraft} from '../src/game/valley-graft.ts';
import {VALLEY_PRESS_AWARD,VALLEY_PRINT_STOP_ID,ownsFirstPressing} from '../src/game/valley-print.ts';
import {CANOPY_BUILD_MS,CANOPY_KITS,valleyCourtPhase} from '../src/game/valley-court.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';

const target=process.env.IH2_TEST_DATABASE_URL;
const disposable=process.env.IH2_GLASSHOUSE_TEMP_DATA;
if(target){
 const url=new URL(target);
 const ci=url.port==='5432'&&process.env.CI==='true'&&/^[a-f0-9]{12,64}$/.test(process.env.IH2_PG_CONTAINER??'');
 const local=url.port==='55434'&&process.env.IH2_PG_CONTAINER==='idle-hands-2-cafe-candidate-pg';
 const native=url.port==='56371'&&disposable&&/^\/(?:private\/)?tmp\/ih2-new-db\.[a-zA-Z0-9]+\/data$/.test(disposable);
 assert.ok(url.hostname==='127.0.0.1'&&url.pathname==='/ih2_test'&&!url.search&&!url.hash&&(ci||local||native),
  'Use the dedicated disposable town test database.');
}

async function disposablePool(){
 const pool=database(target);
 try{
  if(disposable&&new URL(target!).port==='56371'){
   const verified=await pool.query("select current_setting('data_directory') as directory, current_database() as name");
   assert.equal(verified.rows[0].name,'ih2_test');
   assert.equal(realpathSync(verified.rows[0].directory),realpathSync(disposable));
  }
  return pool;
 }catch(error){await pool.end();throw error;}
}
test('Shared travel reaches Mossbank through the restored Inkwood road and checkpoints the exact return', {skip:!target,timeout:22000}, async()=>{
 const pool=await disposablePool();
 let app:ReturnType<typeof createTownServer>|undefined;
 const streams:AbortController[]=[];
 let now=Date.UTC(2026,10,25,18);
 const front={room:'trail',position:MOSSBANK_INKWOOD_FRONT} as const;
 const arrival={room:'mossbank',position:MOSSBANK_ENTRY} as const;
 const orchard={room:'square',position:MOSSBANK_FRONT} as const;
 try{
  await pool.query('drop schema if exists ih2 cascade;drop schema if exists ih2_meta cascade');
  await migrate(pool);
  const store=new TownStore(pool,{now:()=>now});
  await store.ensurePlayer('aster','Aster');
  await assert.rejects(store.savePosition('aster',arrival),/restored Inkwood bridge/);
  await pool.query("update ih2.bridge set contributed=3,phase='open',grandfathered=true where id=1");
  await store.ensurePlayer('bea','Bea');
  await store.ensurePlayer('casey','Casey');
  await store.savePosition('aster',front);
  await store.savePosition('bea',orchard);
  await store.savePosition('casey',front);
  app=createTownServer({pool,secret:'isolated-mossbank-road-synthetic-signing-key',now:()=>now,port:0});
  const origin='http://127.0.0.1:'+await app.listen();
  const headers={Origin:origin,'X-IH2-Schema':TOWN_SCHEMA,'Content-Type':'application/json'};
  const request=(path:string,body:unknown,cookie?:string)=>fetch(origin+'/api/town/'+path,{
   method:'POST',headers:{...headers,...(cookie?{Cookie:cookie}:{})},body:JSON.stringify(body),
  });
  async function login(fixtureId:string){
   const response=await request('login',{fixtureId});
   assert.equal(response.status,200);
   return response.headers.get('set-cookie')!.split(';',1)[0];
  }
  async function connect(cookie:string){
   const controller=new AbortController();streams.push(controller);
   const response=await fetch(origin+'/api/town/events?schema='+TOWN_SCHEMA,{
    headers:{Cookie:cookie},signal:controller.signal,
   });
   assert.equal(response.status,200);
   // Headers can reach the test before the stream joins the town roster.
   // The first frame proves the connection is registered for proximity checks.
   const reader=response.body!.getReader();
   try{
    const frame=await reader.read();
    assert.ok(!frame.done&&frame.value.byteLength>0);
   }finally{reader.releaseLock();}
  }
  const aster=await login('aster'),bea=await login('bea'),casey=await login('casey');
  assert.equal((await request('movement',arrival,bea)).status,409);
  assert.deepEqual((await store.snapshot('bea')).position,orchard);
  assert.equal((await request('movement',{...arrival,position:{x:9,y:22}},aster)).status,409);
  assert.equal((await request('movement',{room:'pumpworks',position:PUMPWORKS_ENTRY},aster)).ok,false);
  assert.deepEqual((await store.snapshot('aster')).position,front);
  const enter=await request('movement',arrival,aster);
  assert.equal(enter.status,200);
  assert.deepEqual((await enter.json()).position,arrival);
  assert.deepEqual((await store.snapshot('aster')).position,arrival);
  await connect(aster);await connect(bea);
  const isolation=await request('wave',{},aster);
  assert.equal(isolation.status,409);
  assert.equal((await isolation.json()).message,'A wave needs another resident in Mossbank.');
  assert.equal((await request('movement',arrival,casey)).status,200);
  await connect(casey);
  const revision=(await store.snapshot('aster')).workshop.revision;
  const greeting=await request('wave',{},aster);
  assert.equal(greeting.status,200);
  assert.ok((await greeting.json()).waveUntil>now);
  assert.equal((await request('wave',{},aster)).status,429);
  assert.equal((await store.snapshot('aster')).workshop.revision,revision);
  assert.equal((await request('movement',front,aster)).status,409);
  now+=250;
  assert.equal((await request('movement',{room:'mossbank',position:{x:4,y:27.4}},aster)).status,200);
  assert.equal((await request('movement',front,aster)).status,200);
  assert.deepEqual((await store.snapshot('aster')).position,front);
  assert.equal(app.metrics.positionCheckpoints,3);
 }finally{
  for(const controller of streams)controller.abort();
  await app?.close();
  await pool.end();
 }
});

test('The shared survey grants one private swatch with revision, station and replay checks', {skip:!target,timeout:22000},async()=>{
 const pool=await disposablePool();
 const now=Date.UTC(2026,10,25,18);
 const store=new TownStore(pool,{now:()=>now});
 const marker=(id:string)=>({room:'mossbank',position:MOSSBANK_STOPS.find(stop=>stop.id===id)!.point} as const);
 const mill=marker('mossbank-mill'),flume=marker('mossbank-flume'),windrow=marker('mossbank-windrow');
 try{
  await pool.query('drop schema if exists ih2 cascade;drop schema if exists ih2_meta cascade');
  await migrate(pool);
  await pool.query("update ih2.bridge set contributed=3,phase='open',grandfathered=true where id=1");
  const first=await store.ensurePlayer('aster','Aster');
  await store.ensurePlayer('bea','Bea');
  const plotId:string=(await pool.query('insert into ih2.plots(owner_id,level,placements) values($1,1,$2) returning id::text',
   ['aster',first.workshop.placements])).rows[0].id;
  const inside={room:'home',homePlotId:plotId,position:{x:9,y:11}} as const;
  const display={kind:'display-home-keepsake',keepsake:'alder-swatch',plotId};
  const unearned=await store.execute('aster',{...display,id:'unearned-swatch',expectedRevision:0},inside);
  assert.equal(unearned.ok,false);
  assert.match(unearned.message,/Finish Wren’s survey/);
  const dto=(id:string,action:string,expectedRevision:number)=>({id,kind:'mossbank-survey',action,expectedRevision});
  const bad=await store.execute('aster',dto('survey-too-far','join',0),{room:'square',position:MOSSBANK_FRONT});
  assert.equal(bad.ok,false);
  const join=dto('survey-join','join',0);
  const accepted=await store.execute('aster',join,mill);
  assert.equal(accepted.ok,true);
  assert.equal((await store.execute('aster',join,mill)).replayed,true);
  assert.equal((await store.execute('aster',dto('survey-before-notes','finish',accepted.revision),mill)).ok,false);
  const concurrent=await Promise.all([
   store.execute('aster',dto('survey-flume-1','flume',accepted.revision),flume),
   store.execute('aster',dto('survey-flume-2','flume',accepted.revision),flume),
  ]);
  assert.equal(concurrent.filter(entry=>entry.ok).length,1);
  const written=concurrent.find(entry=>entry.ok)!;
  assert.equal((await store.execute('aster',dto('survey-wrong-marker','windrow',written.revision),flume)).ok,false);
  const noted=await store.execute('aster',dto('survey-windrow','windrow',written.revision),windrow);
  assert.equal(noted.ok,true);
  const finish=dto('survey-finish','finish',noted.revision);
  const complete=await store.execute('aster',finish,mill);
  assert.equal(complete.ok,true);
  assert.equal((await store.execute('aster',finish,mill)).replayed,true);
  assert.equal((await store.execute('aster',dto('second-swatch','finish',complete.revision),mill)).ok,false);
  assert.equal(mossbankFromAwards(complete.snapshot.quest.awarded)?.finished,true);
  assert.deepEqual(complete.snapshot.workshop.inventory,first.workshop.inventory);
  assert.deepEqual(complete.snapshot.workshop.owned,first.workshop.owned);
  const elsewhere=await new TownStore(pool,{now:()=>now}).snapshot('aster');
  assert.equal(mossbankFromAwards(elsewhere.quest.awarded)?.finished,true);
  assert.equal(mossbankFromAwards((await store.snapshot('bea')).quest.awarded)?.joined,false);
  const exact=await pool.query('select count(*)::int as count from ih2.quest_awards where player_id=$1 and quest_id=$2',['aster',MOSSBANK_AWARDS.finish]);
  assert.equal(exact.rows[0].count,1);
  await store.savePosition('aster',inside);
  const mounted=await store.execute('aster',{...display,id:'display-swatch',expectedRevision:complete.revision},inside);
  assert.equal(mounted.ok,true,mounted.message);
  assert.equal(mounted.snapshot.plot?.wallDisplay,'alder-swatch');
  assert.equal((await store.snapshot('bea')).plots.find(plot=>plot.id===plotId)?.wallDisplay,undefined);
  await store.savePosition('bea',inside);
  assert.equal((await store.snapshot('bea')).plots.find(plot=>plot.id===plotId)?.wallDisplay,'alder-swatch');
  assert.equal(mossbankFromAwards((await store.snapshot('bea')).quest.awarded)?.finished,false);
  const cannotRemove=await store.execute('bea',{...display,keepsake:null,id:'guest-take-frame',expectedRevision:0},inside);
  assert.equal(cannotRemove.ok,false);
  const removed=await store.execute('aster',{...display,keepsake:null,id:'owner-take-frame',expectedRevision:mounted.revision},inside);
  assert.equal(removed.ok,true,removed.message);
  assert.equal((await store.snapshot('bea')).plots.find(plot=>plot.id===plotId)?.wallDisplay,undefined);
  assert.equal(mossbankFromAwards(removed.snapshot.quest.awarded)?.finished,true);
 }finally{await pool.end();}
});

test('The shared ridge road uses resident survey rights and fixed checkpoints in both directions',
 {skip:!target,timeout:18000},async()=>{
 const pool=await disposablePool();
 let app:ReturnType<typeof createTownServer>|undefined;
 const streams:AbortController[]=[];
 const residents=[{id:'valley-aster',name:'Aster'},{id:'valley-bea',name:'Bea'},{id:'valley-casey',name:'Casey'}];
 const [aster,bea,casey]=residents.map(person=>person.id) as [string,string,string];
 let now=Date.UTC(2026,10,30,18),transportAt=0,origin='';
 const store=new TownStore(pool,{now:()=>now});
 const road={room:'mossbank',position:MOSSBANK_VALLEY_FRONT} as const;
 const valley={room:'hidden-valley',position:VALLEY_ENTRY} as const;
 const cookies=new Map<string,string>();
 async function post(id:string,path:string,body:unknown){
  return fetch(origin+'/api/town/'+path,{method:'POST',headers:{
   Origin:origin,'X-IH2-Schema':TOWN_SCHEMA,'Content-Type':'application/json',Cookie:cookies.get(id)??'',
  },body:JSON.stringify(body)});
 }
 async function start(){
  app=createTownServer({pool,secret:'isolated-hidden-valley-checkpoint-fixture-key',now:()=>now,
   transportNow:()=>transportAt+=150,port:0,fixtureResidents:residents});
  origin='http://127.0.0.1:'+await app.listen();
  for(const {id} of residents){
   const reply=await post(id,'login',{fixtureId:id});
   assert.equal(reply.status,200);
   cookies.set(id,reply.headers.get('set-cookie')!.split(';',1)[0]!);
  }
  return app;
 }
 async function connect(id:string){
  const stream=new AbortController();streams.push(stream);
  const response=await fetch(origin+'/api/town/events?schema='+TOWN_SCHEMA,{
   headers:{Cookie:cookies.get(id)!},signal:stream.signal,
  });
  assert.equal(response.status,200);
  const seen:string[][]=[];
  void (async()=>{
   const decoder=new TextDecoder();
   let pending='';
   for await(const part of response.body!){
    pending+=decoder.decode(part,{stream:true});
    let edge:number;
    while((edge=pending.indexOf('\n\n'))!==-1){
     const frame=pending.slice(0,edge);
     pending=pending.slice(edge+2);
     if(frame.startsWith('event: presence\n'))seen.push(JSON.parse(frame.split('\ndata: ')[1]!).map((peer:{id:string})=>peer.id));
    }
   }
  })().catch(()=>{});
  return seen;
 }
 try{
  await migrate(pool);
  await pool.query("update ih2.bridge set contributed=3,phase='open',grandfathered=true where id=1");
  for(const person of residents){
   const {workshop}=await store.ensurePlayer(person.id,person.name);
   if(person.id!==bea){
    let revision=workshop.revision;
    for(const [action,stopId] of [
     ['join','mossbank-mill'],['windrow','mossbank-windrow'],['flume','mossbank-flume'],['finish','mossbank-mill'],
    ] as const){
     const feet=MOSSBANK_STOPS.find(stop=>stop.id===stopId)!.point;
     const result=await store.execute(person.id,{id:person.id+'-'+action,kind:'mossbank-survey',action,expectedRevision:revision},
      {room:'mossbank',position:feet});
     assert.equal(result.ok,true,result.message);
     revision=result.revision;
    }
   }
   await store.savePosition(person.id,road);
  }
  const beforeAster=(await store.snapshot(aster)).workshop;
  const firstApp=await start();
  const refused=await post(bea,'movement',valley);
  assert.equal(refused.status,409);
  assert.match((await refused.json()).message,/Finish Wren’s Mossbank survey/);
  assert.deepEqual((await store.snapshot(bea)).position,road);
  const wrong={...valley,position:{x:VALLEY_ENTRY.x+.5,y:VALLEY_ENTRY.y}};
  assert.equal((await post(aster,'movement',wrong)).status,409);
  const entry=await post(aster,'movement',valley);
  assert.equal(entry.status,200);
  assert.deepEqual((await entry.json()).position,valley);
  assert.deepEqual((await store.snapshot(aster)).position,valley);
  const asterPresence=await connect(aster);
  await connect(bea);
  const alone=await post(aster,'wave',{});
  assert.equal(alone.status,409);
  assert.match((await alone.json()).message,/another resident in Hidden Valley/);
  assert.equal((await post(casey,'movement',valley)).status,200);
  const caseyPresence=await connect(casey);
  assert.equal((await post(aster,'wave',{})).status,200);
  for(let i=0;i<20&&!asterPresence.some(state=>state.length);i++)
   await new Promise(resolve=>setTimeout(resolve,30));
  assert.deepEqual(asterPresence.at(-1),[casey]);

  for(const controller of streams)controller.abort();
  await firstApp.close();
  app=undefined;
  await start();
  assert.deepEqual((await store.snapshot(aster)).position,valley);
  assert.deepEqual((await store.snapshot(casey)).position,valley);
  assert.equal((await post(aster,'movement',road)).status,409);
  now+=250;
  const nearExit={room:'hidden-valley',position:{x:4.05,y:35.5}};
  assert.equal((await post(aster,'movement',nearExit)).status,200);
  const returnTrip=await post(aster,'movement',road);
  assert.equal(returnTrip.status,200);
  assert.deepEqual((await returnTrip.json()).position,road);
  assert.deepEqual((await store.snapshot(aster)).position,road);
  assert.deepEqual((await store.snapshot(aster)).workshop,beforeAster);
  assert.ok(caseyPresence.every(names=>!names.includes(bea)));
 }finally{
  for(const controller of streams)controller.abort();
  await app?.close();
  await pool.end();
 }
});

test('A saved graft has one private choice, a fixed deadline and an atomic receipt',
 {skip:!target,timeout:12000},async()=>{
 const pool=await disposablePool();
 const aster='orchard-aster',bea='orchard-bea';
 let now=Date.UTC(2026,10,30,18);
 const store=new TownStore(pool,{now:()=>now});
 const stop=VALLEY_STOPS.find(site=>site.id===VALLEY_GRAFT_STOP_ID)!;
 const house={room:'hidden-valley',position:stop.point} as const;
 const draft=(id:string,expectedRevision:number,variety:string)=>({id,kind:'valley-graft',expectedRevision,variety});
 const survey=async(id:string)=>{
  let revision=(await store.snapshot(id)).workshop.revision;
  for(const [action,site] of [
   ['join','mossbank-mill'],['windrow','mossbank-windrow'],['flume','mossbank-flume'],['finish','mossbank-mill'],
  ] as const){
   const position=MOSSBANK_STOPS.find(stop=>stop.id===site)!.point;
   const outcome=await store.execute(id,{id:id+'-'+action,expectedRevision:revision,kind:'mossbank-survey',action},
    {room:'mossbank',position});
   assert.equal(outcome.ok,true,outcome.message);
   revision=outcome.revision;
  }
  return revision;
 };
 try{
  await migrate(pool);
  await pool.query("update ih2.bridge set contributed=3,phase='open',grandfathered=true where id=1");
  await store.ensurePlayer(aster,'Aster');
  await store.ensurePlayer(bea,'Bea');
  const unfinished=await store.execute(bea,draft('no-survey-graft',0,'candlewick'),house);
  assert.equal(unfinished.ok,false);
  assert.match(unfinished.message,/Finish Wren’s Mossbank survey/);
  const rev=await survey(aster);
  const away={room:'hidden-valley',position:VALLEY_ENTRY} as const;
  const tooFar=await store.execute(aster,draft('far-graft',rev,'candlewick'),away);
  assert.equal(tooFar.ok,false);
  const invalid=await store.execute(aster,draft('bad-graft',rev,'unknown'),house);
  assert.equal(invalid.ok,false);
  await store.savePosition(aster,house);
  const previous=(await store.snapshot(aster)).workshop;
  const first=draft('graft-candlewick',rev,'candlewick'),second=draft('graft-rivergreen',rev,'rivergreen');
  await pool.query(`create function ih2.qa_graft_failure() returns trigger language plpgsql as
   $$begin raise exception 'isolated graft receipt failure';end$$;
   create trigger qa_graft_failure before update of workshop on ih2.players
   for each row when (old.id='orchard-aster') execute function ih2.qa_graft_failure()`);
  try{
   await assert.rejects(store.execute(aster,first,house),/isolated graft receipt failure/);
   const unchanged=await store.snapshot(aster);
   assert.equal(unchanged.valleyGraft,undefined);
   assert.deepEqual(unchanged.workshop,previous);
  }finally{
   await pool.query('drop trigger qa_graft_failure on ih2.players; drop function ih2.qa_graft_failure()');
  }
  const attempts=await Promise.all([store.execute(aster,first,house),store.execute(aster,second,house)]);
  assert.equal(attempts.filter(attempt=>attempt.ok).length,1);
  const winner=attempts[0].ok?first:second;
  const saved=await store.snapshot(aster);
  const graft=saved.valleyGraft;
  assert.ok(graft);
  assert.equal(graft.variety,winner.variety);
  assert.equal(graft.readyAt,now+GRAFT_MS);
  assert.equal(saved.workshop.revision,rev+1);
  assert.deepEqual(saved.workshop.inventory,previous.inventory);
  assert.deepEqual(saved.workshop.owned,previous.owned);
  assert.equal((await store.execute(aster,winner,away)).replayed,true);
  assert.equal((await store.execute(aster,{...winner,variety:'inkspotted'},house)).ok,false);
  assert.equal((await store.execute(aster,draft('another-graft',saved.workshop.revision,'inkspotted'),house)).ok,false);
  await survey(bea);
  await store.savePosition(bea,house);
  assert.equal((await store.snapshot(bea)).valleyGraft,undefined);
  now=graft.readyAt-1;
  let after=await new TownStore(pool,{now:()=>now}).snapshot(aster);
  assert.deepEqual(after.valleyGraft,graft);
  assert.equal(graftReady(after.valleyGraft!,after.serverTime),false);
  now++;
  after=await new TownStore(pool,{now:()=>now}).snapshot(aster);
  assert.deepEqual(after.valleyGraft,graft);
  assert.equal(graftReady(after.valleyGraft!,after.serverTime),true);
  assert.deepEqual(after.workshop,saved.workshop);
 }finally{await pool.end();}
});

test('The First Pressing pays one cosmetic after the deadline and only a chosen display is visible',
 {skip:!target,timeout:10000},async()=>{
 const pool=await disposablePool();
 const owner='pressing-aster',visitor='pressing-bea';
 let now=Date.UTC(2026,10,30,18);
 const store=new TownStore(pool,{now:()=>now});
 const stop=VALLEY_STOPS.find(site=>site.id===VALLEY_PRINT_STOP_ID)!;
 const press={room:'hidden-valley',position:stop.point} as const;
 try{
  await migrate(pool);
  const fresh=await store.ensurePlayer(owner,'Aster');
  await store.ensurePlayer(visitor,'Bea');
  const plotId:string=(await pool.query(
   'insert into ih2.plots(owner_id,level,placements) values($1,1,$2) returning id::text',[owner,fresh.workshop.placements],
  )).rows[0].id;
  const home={room:'home',homePlotId:plotId,position:{x:9,y:11}} as const;
  const display={id:'display-pressing',kind:'display-home-keepsake',plotId,keepsake:'cider-print'};
  assert.equal((await store.execute(owner,{...display,id:'display-before-pressing',expectedRevision:0},home)).ok,false);
  const graft=newValleyGraft('inkspotted',now);
  assert.ok(graft.success);
  await pool.query('update ih2.players set valley_graft=$2 where id=$1',[owner,graft.data]);
  now=graft.data.readyAt-1;
  const command={id:'first-pressing',kind:'valley-press',expectedRevision:0};
  const early=await store.execute(owner,{...command,id:'early-pressing'},press);
  assert.equal(early.ok,false);
  assert.match(early.message,/graft establish/);
  now++;
  assert.equal((await store.execute(owner,{...command,id:'remote-pressing'},home)).ok,false);
  await pool.query(`create function ih2.qa_press_failure() returns trigger language plpgsql as
   $$begin raise exception 'isolated pressing receipt failure';end$$;
   create trigger qa_press_failure before update of workshop on ih2.players
   for each row when (old.id='pressing-aster') execute function ih2.qa_press_failure()`);
  try{
   await assert.rejects(store.execute(owner,command,press),/isolated pressing receipt failure/);
   const before=await store.snapshot(owner);
   assert.equal(ownsFirstPressing(before.quest.awarded),false);
   assert.equal(before.workshop.revision,0);
  }finally{
   await pool.query('drop trigger qa_press_failure on ih2.players; drop function ih2.qa_press_failure()');
  }
  const claimed=await store.execute(owner,command,press);
  assert.equal(claimed.ok,true);
  assert.equal(ownsFirstPressing(claimed.snapshot.quest.awarded),true);
  assert.deepEqual(claimed.snapshot.workshop.inventory,fresh.workshop.inventory);
  assert.deepEqual(claimed.snapshot.workshop.owned,fresh.workshop.owned);
  assert.equal((await store.execute(owner,command,press)).replayed,true);
  assert.equal((await store.execute(owner,{...command,id:'extra-pressing',expectedRevision:claimed.revision},press)).ok,false);
  const count=await pool.query('select count(*)::int as total from ih2.quest_awards where player_id=$1 and quest_id=$2',[owner,VALLEY_PRESS_AWARD]);
  assert.equal(count.rows[0].total,1);
  const canDisplay=await store.execute(owner,{...display,expectedRevision:claimed.revision},home);
  assert.equal(canDisplay.ok,true);
  assert.equal(canDisplay.snapshot.plot?.wallDisplay,'cider-print');
  assert.equal((await store.snapshot(visitor)).plots.find(plot=>plot.id===plotId)?.wallDisplay,undefined);
  await store.savePosition(visitor,home);
  const inside=await store.snapshot(visitor);
  assert.equal(inside.plots.find(plot=>plot.id===plotId)?.wallDisplay,'cider-print');
  assert.equal(inside.valleyGraft,undefined);
  assert.equal(ownsFirstPressing(inside.quest.awarded),false);
  assert.equal((await store.execute(visitor,{...display,id:'guest-removal',keepsake:null,expectedRevision:0},home)).ok,false);
  assert.equal((await store.execute(owner,{...display,id:'take-down-pressing',keepsake:null,expectedRevision:canDisplay.revision},home)).ok,true);
  assert.equal((await store.snapshot(visitor)).plots.find(plot=>plot.id===plotId)?.wallDisplay,undefined);
  assert.equal(ownsFirstPressing((await store.snapshot(owner)).quest.awarded),true);
 }finally{await pool.end();}
});

test('First Pressing unlocks a conserved pine-and-marigold trellis for yards', {skip:!target,timeout:12000},async()=>{
 const pool=await disposablePool();
 const owner='trellis-aster',visitor='trellis-bea';
 let now=Date.UTC(2026,10,30,18);
 const store=new TownStore(pool,{now:()=>now});
 const bench={room:'workshop',position:worlds.workshop.stops.find(site=>site.id==='bench')!.point} as const;
 const press={room:'hidden-valley',position:VALLEY_STOPS.find(site=>site.id===VALLEY_PRINT_STOP_ID)!.point} as const;
 try{
  await migrate(pool);
  const {workshop}=await store.ensurePlayer(owner,'Aster');
  await store.ensurePlayer(visitor,'Bea');

  workshop.carpentry.lessonAt=now;
  workshop.carpentry.saw.owned=true;
  Object.assign(workshop.carpentry.pine,{available:3,carried:3,gathered:3});
  Object.assign(workshop.garden,{practice:2,planted:2});
  workshop.garden.produce.marigold=2;
  workshop.garden.harvested.marigold=2;
  const graft=newValleyGraft('inkspotted',now);
  assert.ok(graft.success);
  await pool.query('update ih2.players set workshop=$2,valley_graft=$3 where id=$1',[owner,workshop,graft.data]);
  const plotId:string=(await pool.query(
   'insert into ih2.plots(owner_id,level,placements) values($1,1,$2) returning id::text',[owner,workshop.placements],
  )).rows[0].id;
  const home={room:'home',homePlotId:plotId,position:{x:9,y:11}} as const;
  const craft={id:'trellis-craft',kind:'craft',recipe:TRELLIS_ID};
  const locked=await store.execute(owner,{...craft,id:'trellis-locked',expectedRevision:0},bench);
  assert.equal(locked.ok,false);
  assert.match(locked.message,/First Pressing/);
  assert.deepEqual(locked.snapshot.workshop.inventory,workshop.inventory);
  assert.equal(locked.snapshot.workshop.carpentry.pine.carried,3);
  assert.equal(locked.snapshot.workshop.garden.produce.marigold,2);

  now=graft.data.readyAt;
  const pressed=await store.execute(owner,{id:'trellis-pressing',kind:'valley-press',expectedRevision:0},press);
  assert.ok(pressed.ok,pressed.message);
  const ordered=await store.execute(owner,{...craft,expectedRevision:pressed.revision},bench);
  assert.ok(ordered.ok,ordered.message);
  assert.equal(ordered.snapshot.workshop.job?.readyAt,now+TRELLIS_RECIPE.durationMs);
  assert.deepEqual(ordered.snapshot.workshop.inventory,workshop.inventory);
  assert.equal(ordered.snapshot.workshop.carpentry.pine.carried,1);
  assert.equal(ordered.snapshot.workshop.carpentry.trellisPine,2);
  assert.equal(ordered.snapshot.workshop.garden.produce.marigold,1);
  assert.equal(ordered.snapshot.workshop.garden.consumed.trellisMarigolds,1);
  assert.equal(ordered.snapshot.workshop.garden.harvested.marigold,2);
  assert.equal((await store.execute(owner,{...craft,expectedRevision:pressed.revision},bench)).replayed,true);
  const collect={id:'trellis-collect',kind:'claim',expectedRevision:ordered.revision};
  now+=TRELLIS_RECIPE.durationMs-1;
  assert.equal((await store.execute(owner,{...collect,id:'trellis-early'},bench)).ok,false);
  now++;
  const collected=await store.execute(owner,collect,bench);
  assert.ok(collected.ok,collected.message);
  assert.equal(collected.snapshot.workshop.owned[TRELLIS_ID],1);
  assert.equal((await store.execute(owner,collect,bench)).replayed,true);
  const arrange=(area:'yard'|'indoor'|'rental',slot:string,revision:number,from?:string)=>({
   id:randomUUID(),kind:'housing-arrange',expectedRevision:revision,
   arrangement:{version:1,catalogVersion:HOUSING_CATALOG_VERSION,expectedRevision:revision,
    action:'place',prop:TRELLIS_ID,to:{area,slot},...(from?{from:{area:'yard',slot:from}}:{})},
  });
  for(const area of ['indoor','rental'] as const){
   const indoors=await store.execute(owner,arrange(area,'north-west',collected.revision),home);
   assert.equal(indoors.ok,false);
   assert.match(indoors.message,/outdoors/);
  }
  const placed=await store.execute(owner,arrange('yard','front-left',collected.revision),home);
  assert.ok(placed.ok,placed.message);
  assert.equal((await store.execute(owner,arrange('yard','front-right',placed.revision),home)).ok,false);
  const moved=await store.execute(owner,arrange('yard','front-right',placed.revision,'front-left'),home);
  assert.ok(moved.ok,moved.message);
  assert.equal(moved.snapshot.plot?.yard?.['front-left'],null);
  assert.equal(moved.snapshot.workshop.owned[TRELLIS_ID],1);
  assert.deepEqual(moved.snapshot.workshop.inventory,collected.snapshot.workshop.inventory);
  const guest=await store.snapshot(visitor);
  assert.equal(guest.plots.find(plot=>plot.id===plotId)?.yard?.['front-right'],TRELLIS_ID);
  const short=await store.execute(owner,{...craft,id:'trellis-short',expectedRevision:moved.revision},bench);
  assert.equal(short.ok,false);
  assert.match(short.message,/Need 1 pine bundle/);
  assert.equal(short.snapshot.workshop.garden.produce.marigold,1);
  assert.equal(short.snapshot.workshop.job,null);
  assert.equal(guest.workshop.owned[TRELLIS_ID],undefined);
  assert.equal(ownsFirstPressing(guest.quest.awarded),false);
 }finally{await pool.end();}
});

test('Residents fund one court canopy with conserved kits, a fair final race and a fixed opening',
 {skip:!target,timeout:12000},async()=>{
 const pool=await disposablePool();
 const aster='canopy-aster',bea='canopy-bea',visitor='canopy-visitor';
 let now=Date.UTC(2026,10,30,20);
 const store=new TownStore(pool,{now:()=>now});
 const stop=VALLEY_STOPS.find(site=>site.id===VALLEY_PRINT_STOP_ID)!;
 const court={room:'hidden-valley',position:stop.point} as const;
 const payload=(id:string,expectedRevision:number)=>({id,expectedRevision,kind:'valley-court'});
 const submit=async(id:string,label:string)=>{
  const before=await store.snapshot(id);
  return store.execute(id,payload(label,before.workshop.revision),court);
 };
 try{
  await migrate(pool);
  await pool.query("update ih2.bridge set contributed=3,phase='open',grandfathered=true where id=1");
  await store.ensurePlayer(visitor,'Visitor');
  for(const [id,name] of [[aster,'Aster'],[bea,'Bea']] as const){
   const {workshop}=await store.ensurePlayer(id,name);
   workshop.inventory.timber=6;
   workshop.inventory.supplies=6;
   await pool.query('update ih2.players set workshop=$2 where id=$1',[id,workshop]);
   let revision=workshop.revision;
   for(const [action,site] of [
    ['join','mossbank-mill'],['windrow','mossbank-windrow'],['flume','mossbank-flume'],['finish','mossbank-mill'],
   ] as const){
    const position=MOSSBANK_STOPS.find(stop=>stop.id===site)!.point;
    const saved=await store.execute(id,{id:id+'-'+action,expectedRevision:revision,kind:'mossbank-survey',action},
     {room:'mossbank',position});
    assert.equal(saved.ok,true,saved.message);
    revision=saved.revision;
   }
   await store.savePosition(id,court);
  }
  assert.equal((await submit(visitor,'unearned-kit')).ok,false);
  assert.equal((await store.snapshot(visitor)).valleyCourt,undefined);
  const initial=await store.snapshot(aster);
  assert.deepEqual(initial.valleyCourt,{credits:0,startedAt:null,readyAt:null});
  const ordinary=initial.workshop.inventory;
  await pool.query(`create function ih2.qa_canopy_failure() returns trigger language plpgsql as
   $$begin raise exception 'isolated canopy receipt failure';end$$;
   create trigger qa_canopy_failure before update of workshop on ih2.players
   for each row when (old.id='canopy-aster') execute function ih2.qa_canopy_failure()`);
  try{
   await assert.rejects(submit(aster,'first-kit'),/isolated canopy receipt failure/);
   assert.deepEqual((await store.snapshot(aster)).valleyCourt,initial.valleyCourt);
   assert.deepEqual((await store.snapshot(aster)).workshop,initial.workshop);
  }finally{
   await pool.query('drop trigger qa_canopy_failure on ih2.players; drop function ih2.qa_canopy_failure()');
  }
  const first=payload('first-kit',initial.workshop.revision);
  assert.equal((await store.execute(aster,first,court)).ok,true);
  const replay=await store.execute(aster,first,court);
  assert.equal(replay.replayed,true);
  assert.equal(replay.snapshot.valleyCourt?.credits,1);
  assert.equal(replay.snapshot.workshop.inventory.timber,ordinary.timber-1);
  for(let kit=1;kit<CANOPY_KITS-1;kit++){
   now+=1000;
   assert.equal((await submit(kit%2?bea:aster,'kit-'+kit)).ok,true);
  }
  assert.equal((await store.snapshot(aster)).valleyCourt?.credits,CANOPY_KITS-1);
  const before=await Promise.all([store.snapshot(aster),store.snapshot(bea)]);
  now+=1000;
  const final=await Promise.all([submit(aster,'last-aster'),submit(bea,'last-bea')]);
  assert.equal(final.filter(result=>result.ok).length,1);
  const installed=(await store.snapshot(aster)).valleyCourt!;
  assert.deepEqual(installed,{credits:CANOPY_KITS,startedAt:now,readyAt:now+CANOPY_BUILD_MS});
  for(const [index,id] of [aster,bea].entries()){
   const actual=(await store.snapshot(id)).workshop;
   const debit=final[index].ok?1:0;
   assert.equal(actual.inventory.timber,before[index].workshop.inventory.timber-debit);
   assert.equal(actual.inventory.supplies,before[index].workshop.inventory.supplies-debit);
   assert.equal(actual.inventory.scrap,before[index].workshop.inventory.scrap);
  }
  assert.equal((await submit(bea,'already-funded')).ok,false);
  now=installed.readyAt!-1;
  const restart=new TownStore(pool,{now:()=>now});
  assert.equal(valleyCourtPhase((await restart.snapshot(aster)).valleyCourt!,now),'installing');
  now++;
  assert.equal(valleyCourtPhase((await restart.snapshot(aster)).valleyCourt!,now),'open');
  assert.deepEqual((await restart.snapshot(aster)).valleyCourt,installed);
  assert.equal((await pool.query("select relrowsecurity from pg_class where oid='ih2.valley_court'::regclass")).rows[0].relrowsecurity,true);
 }finally{await pool.end();}
});

import {MARKS,QUAY_ENTRY,QUAY_FORK,STEPS,TIDE_MARKS,tideMarks} from '../src/game/quay.ts';

test('The coast is an ordinary returnable public road. Only the resident at a mark can record it.',{skip:!target,timeout:22000},async()=>{
 const pool=await disposablePool();
 let app:ReturnType<typeof createTownServer>|undefined;
 try{
  await pool.query('drop schema if exists ih2 cascade;drop schema if exists ih2_meta cascade');
  await migrate(pool);
  const store=new TownStore(pool);
  await store.ensurePlayer('aster','Aster');
  await store.ensurePlayer('bea','Bea');
  const entry={room:'quay',position:QUAY_ENTRY} as const;
  const fork={room:'mossbank',position:QUAY_FORK} as const;
  await assert.rejects(store.savePosition('aster',entry),/restored Inkwood bridge/);
  await pool.query("update ih2.bridge set contributed=3,phase='open',grandfathered=true where id=1");
  await store.savePosition('aster',fork);
  await store.savePosition('bea',{room:'quay',position:STEPS.point});
  app=createTownServer({pool,secret:'isolated-quay-walk-synthetic-signing-key',port:0});
  const origin='http://127.0.0.1:'+await app.listen();
  const request=(path:string,body:unknown,cookie='')=>fetch(origin+'/api/town/'+path,{
   method:'POST',headers:{Origin:origin,'X-IH2-Schema':TOWN_SCHEMA,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify(body),
  });
  const login=async(fixtureId:string)=>(await request('login',{fixtureId})).headers.get('set-cookie')!.split(';')[0];
  const a=await login('aster'),b=await login('bea');
  assert.equal((await request('movement',{...entry,position:TIDE_MARKS.lamp.point},a)).status,409);
  assert.equal((await request('movement',entry,a)).status,200);
  assert.deepEqual((await store.snapshot('aster')).position,entry);
  assert.equal((await request('movement',fork,a)).status,409);
  assert.equal((await request('movement',fork,b)).status,200);
  assert.deepEqual((await store.snapshot('bea')).position,fork);
  const before=(await store.snapshot('aster')).workshop;
  let expectedRevision=before.revision;
  const dto=(mark:string)=>({id:randomUUID(),kind:'quay-mark',mark,expectedRevision,expectedPlayerId:'aster'});
  assert.equal((await store.execute('aster',dto('lamp'),entry)).ok,false);
  assert.equal((await store.execute('aster',dto('wall'),fork)).ok,false);
  assert.equal((await store.execute('aster',dto('chart'),entry)).ok,false);
  for(const mark of ['rope','lamp','wall'] as const){
   const feet={room:'quay',position:TIDE_MARKS[mark].point} as const;
   assert.equal((await store.execute('aster',{...dto(mark),expectedPlayerId:'bea'},feet)).ok,false);
   const one=dto(mark),two=dto(mark);
   const attempts=await Promise.all([one,two].map(c=>store.execute('aster',c,feet)));
   assert.equal(attempts.filter(x=>x.ok).length,1);
   const replay=await store.execute('aster',attempts[0].ok?one:two,feet);
   assert.equal(replay.replayed,true);
   assert.equal(replay.ok,true);
   expectedRevision++;
   assert.equal((await store.execute('aster',dto(mark),feet)).ok,false);
  }
  const after=await new TownStore(pool).snapshot('aster');
  assert.deepEqual(tideMarks(after.quest.awarded),MARKS);
  assert.deepEqual(tideMarks((await store.snapshot('bea')).quest.awarded),[]);
  assert.equal(after.workshop.revision,expectedRevision);
  assert.deepEqual(after.workshop.inventory,before.inventory);
  assert.deepEqual(after.workshop.job,before.job);
 }finally{await app?.close();await pool.end();}
});

import {glassProgress} from '../src/game/salt-glass.ts';
test('salt glass stays private and fits once at Iona’s counter after both finds',{skip:!target,timeout:22000},async()=>{
 const pool=await disposablePool();
 try{
  await pool.query('drop schema if exists ih2 cascade;drop schema if exists ih2_meta cascade');
  await migrate(pool);
  const store=new TownStore(pool);
  for(const id of ['aster','bea'])await store.ensurePlayer(id,id);
  await pool.query("update ih2.bridge set contributed=3,phase='open',grandfathered=true where id=1");
  const feet=(mark:typeof MARKS[number])=>({room:'quay',position:TIDE_MARKS[mark].point} as const);
  const before=(await store.snapshot('aster')).workshop;
  let expectedRevision=before.revision;
  const dto=(step:string,turns?:number[])=>({id:randomUUID(),kind:'salt-glass',step,expectedRevision,expectedPlayerId:'aster',...(turns?{turns}:{})});
  assert(!(await store.execute('aster',dto('amber'),feet('wall'))).ok);
  for(const mark of MARKS){
   const result=await store.execute('aster',{id:randomUUID(),kind:'quay-mark',expectedRevision,expectedPlayerId:'aster',mark},feet(mark));
   assert(result.ok);expectedRevision++;
  }
  const fit=()=>dto('shade',[3,1,2,3]);
  assert(!(await store.execute('aster',dto('sea'),feet('wall'))).ok);
  assert(!(await store.execute('aster',{...dto('sea'),expectedPlayerId:'bea'},feet('rope'))).ok);
  assert(!(await store.execute('aster',dto('sea',[1]),feet('rope'))).ok);
  assert((await store.execute('aster',dto('sea'),feet('rope'))).ok);expectedRevision++;
  assert(!(await store.execute('aster',fit(),feet('lamp'))).ok);
  assert(!(await store.execute('aster',dto('sea'),feet('rope'))).ok);
  assert((await store.execute('aster',dto('amber'),feet('wall'))).ok);expectedRevision++;
  assert(!(await store.execute('aster',dto('shade',[3,1,2,2]),feet('lamp'))).ok);
  assert(!(await store.execute('aster',fit(),feet('wall'))).ok);
  const attempts=[fit(),fit()];
  const receipts=await Promise.all(attempts.map(cmd=>store.execute('aster',cmd,feet('lamp'))));
  assert.equal(receipts.filter(r=>r.ok).length,1);
  const replay=await store.execute('aster',attempts[receipts.findIndex(r=>r.ok)],feet('lamp'));
  assert(replay.ok&&replay.replayed);
  expectedRevision++;
  assert(!(await store.execute('aster',fit(),feet('lamp'))).ok);
  const after=await new TownStore(pool).snapshot('aster');
  assert(glassProgress(after.quest.awarded).made);
  assert(!glassProgress((await store.snapshot('bea')).quest.awarded).made);
  assert.equal(after.workshop.revision,expectedRevision);
  for(const field of ['job','inventory','owned','skills'] as const)
   assert.deepEqual(after.workshop[field],before[field]);
 }finally{await pool.end();}
});
