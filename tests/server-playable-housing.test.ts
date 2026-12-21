import {TIDE_AWARDS,tideMarks} from '../src/game/quay.ts';
import {CREW_CARD,RIVER_CREW_AWARD} from '../src/game/river-crew.ts';
import {freshLowerProgress} from '../src/game/lower-pumpworks.ts';
import {BRIAR_PRINT_AWARD,BRIAR_WIN_AWARD,MOSSWARD_WIN_AWARD} from '../src/game/briar-print.ts';
import {BOOT_RACK_ID,BOOT_RACK_RECIPE} from '../src/game/bench-furnishings.ts';
import {BENCH_ID,BENCH_RECIPE} from '../src/game/two-person-bench.ts';
import {TIMEKEEPER_ID,TIMEKEEPER_RECIPE} from '../src/game/workshop-timekeeper.ts';
import{expectedMigrationLedger,fixturePgTool}from'./pg-fixture-tools.ts';import{spawnSync}from'node:child_process';import{mkdirSync,writeFileSync}from'node:fs';
import{test}from'node:test';import assert from'node:assert/strict';import{randomUUID}from'node:crypto';import{Pool,type QueryResult}from'pg';import{migrate,localDatabaseUrl}from'../server/db.ts';import{TownStore,type TownPosition}from'../server/live-store.ts';import{HOUSING_CATALOG_VERSION,type Occupant}from'../src/design/housing-contract.ts';import{housingWorld}from'../src/game/housing-world.ts';import{canStand}from'../src/game/world.ts';
const url=process.env.IH2_TEST_DATABASE_URL,H=3600_000,registry:TownPosition={room:'square',position:{x:30,y:29}},rental:TownPosition={room:'workshop',position:{x:9,y:11}};
test('playable housing current inventory and durable construction',{skip:!url},async t=>{
 assert.equal(new URL(localDatabaseUrl(url)).pathname,'/ih2_test');const pool=new Pool({connectionString:url,max:12});let now=Date.UTC(2026,10,16),occupants:Occupant[]=[],store:TownStore;
 t.beforeEach(async()=>{await pool.query('drop schema if exists ih2 cascade;drop schema if exists ih2_meta cascade');await migrate(pool);now=Date.UTC(2026,10,16);occupants=[];store=new TownStore(pool,{now:()=>now,occupants:()=>occupants});for(const id of['aster','bea']){const s=await store.ensurePlayer(id);s.workshop.bridgeKits=48;s.workshop.owned.planter=1;await pool.query('update ih2.players set workshop=$2 where id=$1',[id,s.workshop]);}});
 const act=async(id:string,action:Record<string,unknown>,at=registry)=>{const s=await store.snapshot(id);return store.execute(id,{id:randomUUID(),expectedRevision:s.workshop.revision,...action},at);};
 const quote=async(id='aster',target='pocket-cottage-1',plotId?:string)=>{const s=await store.snapshot(id);const r=await act(id,{kind:'housing-quote',target,plotId:plotId??s.plot?.id??s.housing.nextPlotId});assert.ok(r.ok,r.message);return r.snapshot.housing.quote;};
 const confirm=async(id='aster',target='pocket-cottage-1')=>{const q=await quote(id,target);const raw={kind:'housing-confirm',quoteId:q.id,id:randomUUID(),expectedRevision:q.revision};const r=await store.execute(id,raw,registry);assert.ok(r.ok,r.message);return{r,raw};};
 const finish=async()=>{now+=6*H;const r=await act('aster',{kind:'housing-finish'});assert.ok(r.ok,r.message);return r;};
 try{
 await t.test('pin an earned fence without moving the planter, reject forged or stale edits and resume automatic',async()=>{
  await confirm();await finish();
  const before=await store.snapshot('aster'),plotId=before.plot!.id;
  const raw={kind:'housing-fence',plotId,finish:'rail',expectedRevision:before.workshop.revision,id:randomUUID()};
  assert.equal(before.plot!.fenceFinish,undefined);
  for(const finish of ['brass','unlisted','toString']){
   assert.equal((await act('aster',{kind:'housing-fence',plotId,finish})).ok,false);
  }
  assert.equal((await act('bea',{kind:'housing-fence',plotId,finish:'rail'})).ok,false);
  assert.equal((await act('aster',{kind:'housing-fence',plotId,finish:'rail'},rental)).ok,false);
  const result=await store.execute('aster',raw,registry);
  assert.ok(result.ok,result.message);
  assert.equal((await store.execute('aster',raw,registry)).replayed,true);
  assert.equal((await store.execute('aster',{...raw,id:randomUUID(),finish:null},registry)).ok,false);
  const visitor=new TownStore(pool,{now:()=>now});
  assert.equal((await visitor.snapshot('bea')).plots.find(p=>p.id===plotId)?.fenceFinish,'rail');
  const pinned=await store.snapshot('aster');
  assert.equal(pinned.workshop.revision,before.workshop.revision+1);
  assert.deepEqual(pinned.workshop.owned,before.workshop.owned);
  assert.deepEqual(pinned.plot!.yard,before.plot!.yard);
  assert.ok((await act('aster',{kind:'housing-fence',plotId,finish:null})).ok);
  assert.equal((await visitor.snapshot('bea')).plots.find(p=>p.id===plotId)?.fenceFinish,undefined);
 });
 await t.test('review is free, old shortcuts refuse, fixed paid deadline and late finish preserve rental/ordinary work',async()=>{const before=await store.snapshot('aster');assert.equal((await act('aster',{kind:'claim-plot'})).ok,false);const q=await quote();assert.equal(q.totalKits,12);assert.deepEqual((await store.snapshot('aster')).workshop,before.workshop);const {r,raw}=await confirm();assert.equal(r.snapshot.plot,null);assert.equal(r.snapshot.workshop.bridgeKits,36);const ready=r.snapshot.housing.build.readyAt;assert.equal((await act('aster',{kind:'housing-finish'})).ok,false);const replay=await store.execute('aster',raw,registry);assert.ok(replay.replayed);assert.equal(replay.snapshot.workshop.bridgeKits,36);now+=7*24*H;const done=await act('aster',{kind:'housing-finish'});assert.ok(done.ok,done.message);assert.equal(done.snapshot.plot!.planId,'pocket-cottage-1');assert.equal(done.snapshot.plot!.level,1);assert.equal(done.snapshot.housing.build,null);assert.equal((await pool.query('select (build->>\'readyAt\')::bigint as at from ih2.housing_builds')).rows[0].at,String(ready));});
 await t.test('expired, foreign, forged and stale quotes never spend; latest review is exact even at identical clock',async()=>{const q=await quote();const second=await quote('aster','garden-studio-2');assert.equal(second.target,'garden-studio-2');assert.equal((await act('bea',{kind:'housing-confirm',quoteId:q.id})).ok,false);assert.equal((await act('aster',{kind:'housing-confirm',quoteId:q.id,price:0})).ok,false);now+=120000;assert.equal((await act('aster',{kind:'housing-confirm',quoteId:q.id})).ok,false);const fresh=await quote();await act('aster',{kind:'place',slot:'north-west',prop:'planter'},rental);assert.equal((await act('aster',{kind:'housing-confirm',quoteId:fresh.id})).ok,false);assert.equal((await store.snapshot('aster')).workshop.bridgeKits,48);});
 await t.test('two owners reserve one reviewed address once, loser keeps all kits',async()=>{const a=await quote('aster','pocket-cottage-1','1'),b=await quote('bea','porch-house-1','1');const rows=await Promise.all([act('aster',{kind:'housing-confirm',quoteId:a.id}),act('bea',{kind:'housing-confirm',quoteId:b.id})]);assert.equal(rows.filter(r=>r.ok).length,1);assert.deepEqual(rows.map(r=>r.snapshot.workshop.bridgeKits).sort(),[36,48]);assert.equal((await pool.query('select count(*)::int n from ih2.housing_builds')).rows[0].n,1);});
 await t.test('receipt interruption rolls back debit, reservation and paid history',async()=>{const q=await quote();await pool.query(`create function ih2.fail_housing_receipt() returns trigger language plpgsql as $$ begin if new.command_id='interrupted-build' then raise exception 'fixture interruption'; end if;return new;end $$;create trigger fail_housing_receipt before insert on ih2.command_receipts for each row execute function ih2.fail_housing_receipt()`);const raw={id:'invalid-non-uuid',expectedRevision:q.revision,kind:'housing-confirm',quoteId:q.id}; // Invalid non-UUID is refused before debit.
 assert.equal((await store.execute('aster',raw,registry)).ok,false);const command={...raw,id:randomUUID()};await pool.query(`drop trigger fail_housing_receipt on ih2.command_receipts;create or replace function ih2.fail_housing_receipt() returns trigger language plpgsql as $$ begin if new.result->>'message' like 'Builders booked.%' then raise exception 'fixture interruption'; end if;return new;end $$;create trigger fail_housing_receipt before insert on ih2.command_receipts for each row execute function ih2.fail_housing_receipt()`);await assert.rejects(()=>store.execute('aster',command,registry),/fixture interruption/);assert.equal((await store.snapshot('aster')).workshop.bridgeKits,48);assert.equal((await pool.query('select count(*)::int n from ih2.housing_builds')).rows[0].n,0);await pool.query('drop trigger fail_housing_receipt on ih2.command_receipts');assert.ok((await store.execute('aster',command,registry)).ok);});
 await t.test('an invalid pending build rolls back ordinary work before its response commits',async()=>{
  const {r}=await confirm();
  const command={kind:'gather',resource:'scrap',id:randomUUID(),expectedRevision:r.revision};
  const site:TownPosition={room:'square',position:{x:21,y:30}};
  const original=r.snapshot.housing.build!;
  const malformed={...original,readyAt:original.startedAt-1};
  let receiptWritten=false;
  let responseReads=0;
  const interrupted=new TownStore({
   connect:async()=>{
    const client=await pool.connect();
    return {
     query:async(sql:string,values?:unknown[]):Promise<QueryResult>=>{
      const result=await client.query(sql,values);
      if(sql.includes('insert into ih2.command_receipts'))receiptWritten=true;
      if(receiptWritten&&sql.includes('from ih2.players resident')){
       responseReads++;
       const stored=result.rows[0];
       return {...result,rows:[{...stored,housing:{...stored.housing,build:malformed}}]};
      }
      return result;
     },
     release:()=>client.release(),
    };
   },
  } as unknown as Pool,{now:()=>now});
  await assert.rejects(()=>interrupted.execute('aster',command,site),/Construction history or fixed deadline is invalid/);
  assert.equal(responseReads,1);
  const saved=(await pool.query('select workshop from ih2.players where id=$1',['aster'])).rows[0].workshop;
  const receipt=await pool.query('select result from ih2.command_receipts where player_id=$1 and command_id=$2',['aster',command.id]);
  assert.deepEqual(saved,r.snapshot.workshop);
  assert.equal(receipt.rowCount,0);
  assert.deepEqual((await pool.query('select build from ih2.housing_builds where id=$1',[original.id])).rows[0].build,original);
  const recovered=await store.execute('aster',command,site);
  assert.ok(recovered.ok,recovered.message);
  assert.equal(recovered.snapshot.workshop.inventory.scrap,6);
  assert.deepEqual(recovered.snapshot.housing.build,original);
 });
 await t.test('yard/rental/ordinary and expanded nooks share current owned copies; visitors cannot edit',async()=>{await confirm();const done=await finish(),id=done.snapshot.plot!.id;const arrange={kind:'housing-arrange',arrangement:{version:1,catalogVersion:HOUSING_CATALOG_VERSION,expectedRevision:done.revision,action:'place',to:{area:'yard',slot:'front-left'},prop:'planter'}};assert.ok((await act('aster',arrange)).ok);assert.equal((await act('aster',{kind:'place',prop:'planter',slot:'north-west'},rental)).ok,false);assert.equal((await act('aster',{kind:'edit-plot',plotId:id,action:'place',prop:'planter',slot:'north-west'})).ok,false);assert.equal((await act('bea',arrange)).ok,false);const current=await store.snapshot('aster');assert.equal(current.workshop.owned.planter,1);assert.equal(current.plot!.yard!['front-left'],'planter');assert.equal('workshop'in (await store.snapshot('bea')).plots[0],false);});
 await t.test('a verified bench craft persists and publishes only the placed furnishing',async()=>{
  await confirm();
  await finish();
  const stocked=await store.snapshot('aster');
  stocked.workshop.inventory={scrap:4,timber:6,supplies:6};
  await pool.query('update ih2.players set workshop=$2 where id=$1',['aster',stocked.workshop]);
  const atBench:TownPosition={room:'workshop',position:{x:5,y:5}};
  assert.ok((await act('aster',{kind:'craft',recipe:'planter'},atBench)).ok);
  now+=5000;
  assert.ok((await act('aster',{kind:'claim'},atBench)).ok);
  assert.ok((await act('aster',{kind:'place',prop:'planter',slot:'north-west'},rental)).ok);
  assert.equal((await act('aster',{kind:'craft',recipe:BENCH_ID})).ok,false);
  const ordered=await act('aster',{kind:'craft',recipe:BENCH_ID},atBench);
  assert.ok(ordered.ok,ordered.message);
  assert.equal(ordered.snapshot.workshop.job!.readyAt,now+BENCH_RECIPE.durationMs);
  assert.equal((await act('aster',{kind:'claim'},atBench)).ok,false);
  now+=BENCH_RECIPE.durationMs;
  const collected=await act('aster',{kind:'claim'},atBench);
  assert.ok(collected.ok,collected.message);
  const plot=collected.snapshot.plot!;
  const arrange={kind:'housing-arrange',arrangement:{version:1,catalogVersion:HOUSING_CATALOG_VERSION,
   expectedRevision:collected.revision,action:'place',to:{area:'indoor',slot:'north-middle'},prop:BENCH_ID}};
  assert.equal((await store.snapshot('bea')).plots.find(p=>p.id===plot.id)?.placements['north-middle'],null);
  assert.equal((await act('bea',arrange)).ok,false);
  const placed=await act('aster',arrange);
  assert.ok(placed.ok,placed.message);
  store=new TownStore(pool,{now:()=>now});
  const owner=await store.snapshot('aster'),visitor=await store.snapshot('bea');
  assert.equal(owner.workshop.owned[BENCH_ID],1);
  assert.equal(visitor.workshop.owned[BENCH_ID],undefined);
  assert.equal(visitor.plots.find(p=>p.id===plot.id)?.placements['north-middle'],BENCH_ID);
  assert.equal((await act('aster',{kind:'place',prop:BENCH_ID,slot:'south-west'},rental)).ok,false);
  assert.equal(owner.workshop.owned[BOOT_RACK_ID],undefined);
  const rackOrder=await act('aster',{kind:'craft',recipe:BOOT_RACK_ID},atBench);
  assert.ok(rackOrder.ok,rackOrder.message);
  assert.deepEqual(rackOrder.snapshot.workshop.inventory,{
   scrap:owner.workshop.inventory.scrap,
   timber:owner.workshop.inventory.timber-1,
   supplies:owner.workshop.inventory.supplies-1,
  });
  assert.equal(rackOrder.snapshot.workshop.job?.readyAt,now+BOOT_RACK_RECIPE.durationMs);
  assert.equal((await act('aster',{kind:'craft',recipe:BENCH_ID},atBench)).ok,false);
  now+=BOOT_RACK_RECIPE.durationMs;
  const packedRack=await act('aster',{kind:'claim'},atBench);
  assert.equal(packedRack.snapshot.workshop.owned[BOOT_RACK_ID],1);
  const rackArrangement={...arrange.arrangement,expectedRevision:packedRack.revision,
   to:{area:'indoor',slot:'south-east'},prop:BOOT_RACK_ID};
  const rackPlaced=await act('aster',{...arrange,arrangement:rackArrangement});
  assert.ok(rackPlaced.ok,rackPlaced.message);
  const seen=await new TownStore(pool,{now:()=>now}).snapshot('bea');
  const nooks=seen.plots.find(p=>p.id===plot.id)?.placements;
  assert.equal(nooks?.['north-middle'],BENCH_ID);
  assert.equal(nooks?.['south-east'],BOOT_RACK_ID);
 });
 await t.test('a workshop clock respects the crafting deadline and publishes only an indoor placement',async()=>{
  await confirm();
  await finish();
  await confirm('aster','garden-studio-2');
  await finish();
  const stocked=await store.snapshot('aster');
  stocked.workshop.inventory={scrap:4,timber:5,supplies:6};
  await pool.query('update ih2.players set workshop=$2 where id=$1',['aster',stocked.workshop]);
  const atBench:TownPosition={room:'workshop',position:{x:5,y:5}};
  const craft=(recipe:string)=>act('aster',{kind:'craft',recipe},atBench);
  assert.equal((await craft(TIMEKEEPER_ID)).ok,false);
  assert.ok((await craft('planter')).ok);
  now+=5000;
  assert.ok((await act('aster',{kind:'claim'},atBench)).ok);
  assert.ok((await act('aster',{kind:'place',prop:'planter',slot:'north-west'},rental)).ok);
  const before=await store.snapshot('aster');
  const order=await craft(TIMEKEEPER_ID);
  assert.ok(order.ok,order.message);
  assert.deepEqual(order.snapshot.workshop.inventory,{
   scrap:before.workshop.inventory.scrap-1,timber:before.workshop.inventory.timber-1,
   supplies:before.workshop.inventory.supplies-1,
  });
  assert.equal(order.snapshot.workshop.job?.readyAt,now+TIMEKEEPER_RECIPE.durationMs);
  now+=TIMEKEEPER_RECIPE.durationMs-1;
  assert.equal((await act('aster',{kind:'claim'},atBench)).ok,false);
  now++;
  const collect=await act('aster',{kind:'claim'},atBench);
  assert.ok(collect.ok,collect.message);
  assert.equal(collect.snapshot.workshop.owned[TIMEKEEPER_ID],1);
  const arrangement={version:1,catalogVersion:HOUSING_CATALOG_VERSION,expectedRevision:collect.revision,
   action:'place',to:{area:'yard',slot:'front-left'},prop:TIMEKEEPER_ID};
  assert.equal((await act('aster',{kind:'housing-arrange',arrangement})).ok,false);
  const indoor={...arrangement,to:{area:'indoor',slot:'north-middle'}};
  assert.equal((await act('bea',{kind:'housing-arrange',arrangement:indoor})).ok,false);
  const placed=await act('aster',{kind:'housing-arrange',arrangement:indoor});
  assert.ok(placed.ok,placed.message);
  const visitor=await new TownStore(pool,{now:()=>now}).snapshot('bea');
  assert.equal(visitor.workshop.owned[TIMEKEEPER_ID],undefined);
  assert.equal(visitor.plots.find(p=>p.id===placed.snapshot.plot!.id)?.placements['north-middle'],TIMEKEEPER_ID);
 });
 await t.test('a woodland print belongs to one resident and may move between durable home frames',async()=>{
  await confirm('aster','garden-studio-2');
  const build=await finish();
  const home=build.snapshot.plot!;
  const inside:TownPosition={room:'home-expanded',homePlotId:home.id,position:{x:9,y:11}};
  const display={kind:'display-home-keepsake',plotId:home.id,keepsake:'briar-print',slot:'entry'};
  const plaque={...display,keepsake:'mossward-plaque'};
  await store.savePosition('aster',inside);
  assert.match((await act('aster',plaque,inside)).message,/Pass the Mossward drill/);
  assert.equal((await act('aster',display,inside)).ok,false);
  assert.deepEqual(await store.saveBriarPrint('aster'),{eligible:false,firstPrint:false});
  const wins=await Promise.all([store.recordBriarWin('aster'),store.recordBriarWin('aster')]);
  assert.equal(wins.filter(Boolean).length,1);
  const restarted=new TownStore(pool,{now:()=>now});
  assert.ok((await restarted.snapshot('aster')).quest.awarded.includes(BRIAR_WIN_AWARD));
  assert.ok(!(await restarted.snapshot('bea')).quest.awarded.includes(BRIAR_WIN_AWARD));
  const drills=await Promise.all([store.recordBriarWin('aster','mossward'),restarted.recordBriarWin('aster','mossward')]);
  assert.equal(drills.filter(Boolean).length,1);
  assert.equal((await restarted.snapshot('aster')).quest.awarded.filter(id=>id===MOSSWARD_WIN_AWARD).length,1);
  assert.equal((await restarted.snapshot('bea')).quest.awarded.includes(MOSSWARD_WIN_AWARD),false);
  assert.equal((await act('aster',display,inside)).ok,false);
  assert.deepEqual(await restarted.saveBriarPrint('bea'),{eligible:false,firstPrint:false});
  const grants=await Promise.all([restarted.saveBriarPrint('aster'),store.saveBriarPrint('aster')]);
  assert.ok(grants.every(grant=>grant.eligible));
  assert.equal(grants.filter(grant=>grant.firstPrint).length,1);
  assert.equal((await store.snapshot('aster')).quest.awarded.filter(id=>id===BRIAR_PRINT_AWARD).length,1);
  assert.equal((await act('bea',display,inside)).ok,false);
  const placed=await act('aster',display,inside);
  assert.ok(placed.ok,placed.message);
  assert.equal((await store.snapshot('bea')).plots.find(plot=>plot.id===home.id)?.wallDisplay,undefined);
  await store.savePosition('bea',inside);
  const visible=await store.snapshot('bea');
  assert.equal(visible.plots.find(plot=>plot.id===home.id)?.wallDisplay,'briar-print');
  assert.ok(!visible.quest.awarded.includes(BRIAR_PRINT_AWARD));
  const moved=await act('aster',{...display,slot:'workroom'},inside);
  assert.ok(moved.ok,moved.message);
  const stored=(await new TownStore(pool,{now:()=>now}).snapshot('aster')).plot;
  assert.equal(stored?.workroomDisplay,'briar-print');
  assert.equal(stored?.wallDisplay,undefined);
  assert.equal((await act('bea',plaque,inside)).ok,false);
  const hung=await act('aster',plaque,inside);
  assert.ok(hung.ok,hung.message);
  const touring=await restarted.snapshot('bea');
  const seen=touring.plots.find(plot=>plot.id===home.id);
  assert.equal(seen?.wallDisplay,'mossward-plaque');
  assert.equal(seen?.workroomDisplay,'briar-print');
  assert.equal(touring.quest.awarded.includes(MOSSWARD_WIN_AWARD),false);
  assert.ok((await act('aster',{...plaque,keepsake:null},inside)).ok);
  assert.equal((await restarted.snapshot('bea')).plots.find(plot=>plot.id===home.id)?.wallDisplay,undefined);
  assert.ok((await restarted.snapshot('aster')).quest.awarded.includes(MOSSWARD_WIN_AWARD));
 });
 await t.test('Three bells at dusk is private until an owner hangs the earned print',async()=>{
  await confirm('aster','garden-studio-2');
  const home=(await finish()).snapshot.plot!;
  const inside:TownPosition={room:'home-expanded',homePlotId:home.id,position:{x:9,y:11}};
  const display={kind:'display-home-keepsake',plotId:home.id,keepsake:'quay-print',slot:'entry'};
  await store.savePosition('aster',inside);
  const other=()=>store.snapshot('bea').then(s=>s.plots.find(p=>p.id===home.id));
  for(const award of Object.values(TIDE_AWARDS)){
   const denied=await act('aster',display,inside);
   assert.equal(denied.ok,false);
   assert.match(denied.message,/all three tide marks/);
   await pool.query('insert into ih2.quest_awards(player_id,quest_id,content_version) values($1,$2,1)',['aster',award]);
  }
  assert.equal((await other())?.wallDisplay,undefined);
  assert.equal((await act('bea',display,inside)).ok,false);
  assert.ok((await act('aster',display,inside)).ok);
  assert.equal((await other())?.wallDisplay,undefined);
  await store.savePosition('bea',inside);
  assert.equal((await other())?.wallDisplay,'quay-print');
  assert.ok((await act('aster',{...display,slot:'workroom'},inside)).ok);
  const visit=await new TownStore(pool,{now:()=>now}).snapshot('bea');
  const viewed=visit.plots.find(p=>p.id===home.id);
  assert.equal(viewed?.wallDisplay,undefined);
  assert.equal(viewed?.workroomDisplay,'quay-print');
  assert.deepEqual(tideMarks(visit.quest.awarded),[]);
  assert.ok((await act('aster',{...display,slot:'workroom',keepsake:null},inside)).ok);
  assert.equal((await other())?.workroomDisplay,undefined);
  assert.equal(tideMarks((await store.snapshot('aster')).quest.awarded).length,3);
  // A restored frame without the full owner's ledger cannot leak a print.
  await pool.query('delete from ih2.quest_awards where player_id=$1 and quest_id=$2',['aster',TIDE_AWARDS.lamp]);
  await pool.query('update ih2.plots set keepsake=$1 where id=$2',['quay-print',home.id]);
  assert.equal((await other())?.wallDisplay,undefined);
 });
 await t.test('a stamped Riverwalk card is visible only after its owner chooses a home frame',async()=>{
  await confirm('aster','garden-studio-2');
  const home=(await finish()).snapshot.plot!;
  const inside:TownPosition={room:'home-expanded',homePlotId:home.id,position:{x:9,y:11}};
  const display={kind:'display-home-keepsake',plotId:home.id,keepsake:CREW_CARD.id,slot:'entry'};
  await store.savePosition('aster',inside);
  assert.match((await act('aster',display,inside)).message,/Stamp your Riverwalk crew card/);
  // The separate crew suite earns both stamps through paired gauge commands.
  await pool.query('insert into ih2.quest_awards(player_id,quest_id,content_version) values($1,$2,1)',
   ['aster',RIVER_CREW_AWARD]);
  assert.equal((await act('bea',display,inside)).ok,false);
  assert.ok((await act('aster',display,inside)).ok);
  const other=()=>store.snapshot('bea').then(s=>s.plots.find(p=>p.id===home.id));
  assert.equal((await other())?.wallDisplay,undefined);
  await store.savePosition('bea',inside);
  assert.equal((await other())?.wallDisplay,CREW_CARD.id);
  assert.ok((await act('aster',{...display,slot:'workroom'},inside)).ok);
  const restarted=new TownStore(pool,{now:()=>now});
  const visit=await restarted.snapshot('bea');
  assert.equal(visit.plots.find(p=>p.id===home.id)?.wallDisplay,undefined);
  assert.equal(visit.plots.find(p=>p.id===home.id)?.workroomDisplay,CREW_CARD.id);
  assert.ok(!visit.quest.awarded.includes(RIVER_CREW_AWARD));
  assert.ok((await act('aster',{...display,slot:'workroom',keepsake:null},inside)).ok);
  assert.equal((await other())?.workroomDisplay,undefined);
  assert.ok((await restarted.snapshot('aster')).quest.awarded.includes(RIVER_CREW_AWARD));
 });
 await t.test('the Filter mite key only becomes public after its owner confirms a home display',async()=>{
  await confirm('aster','garden-studio-2');
  const home=(await finish()).snapshot.plot!;
  const inside:TownPosition={room:'home-expanded',homePlotId:home.id,position:{x:9,y:11}};
  const display={kind:'display-home-keepsake',plotId:home.id,keepsake:'filter-mite-key',slot:'entry'};
  await store.savePosition('aster',inside);
  assert.equal((await act('aster',display,inside)).ok,false);
  // The combat suite separately collects this valid receipt through the live HTTP action.
  await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2)',
   ['aster',{...freshLowerProgress(),miteCleared:true,miteKeyClaim:randomUUID()}]);
  assert.equal((await store.snapshot('aster')).filterMiteKeyOwned,true);
  const privateToOwner=await store.snapshot('bea');
  assert.equal(privateToOwner.filterMiteKeyOwned,undefined);
  assert.equal(privateToOwner.plots.find(plot=>plot.id===home.id)?.wallDisplay,undefined);
  assert.equal((await act('bea',display,inside)).ok,false);
  assert.ok((await act('aster',display,inside)).ok);
  assert.equal((await store.snapshot('bea')).plots.find(plot=>plot.id===home.id)?.wallDisplay,undefined);
  await store.savePosition('bea',inside);
  const visitor=await store.snapshot('bea');
  assert.equal(visitor.filterMiteKeyOwned,undefined);
  assert.equal(visitor.plots.find(plot=>plot.id===home.id)?.wallDisplay,'filter-mite-key');
  assert.ok((await act('aster',{...display,slot:'workroom'},inside)).ok);
  const moved=(await new TownStore(pool,{now:()=>now}).snapshot('bea')).plots.find(plot=>plot.id===home.id);
  assert.equal(moved?.wallDisplay,undefined);
  assert.equal(moved?.workroomDisplay,'filter-mite-key');
 });
 await t.test('completion waits for trusted exterior occupants and retained interior positions remain safe',async()=>{await confirm();await finish();await confirm('aster','garden-studio-2');now+=6*H;occupants=[{districtId:'1',point:{x:9,y:10}}];const refused=await act('aster',{kind:'housing-finish'});assert.equal(refused.ok,false);assert.equal(refused.snapshot.plot!.planId,'pocket-cottage-1');occupants=[];const done=await act('aster',{kind:'housing-finish'});assert.ok(done.ok,done.message);assert.equal(done.snapshot.plot!.level,2);assert.equal((await act('bea',{kind:'housing-finish'})).ok,false);const geometry=housingWorld(done.snapshot.plots,'1');assert.equal(canStand('neighborhood',{x:6,y:6.5}),false);assert.ok(canStand('neighborhood',{x:6,y:6.5},geometry));assert.equal(canStand('neighborhood',{x:9,y:10},geometry),false);});
 await t.test('paid build/history survive fresh service; SQL deadline changes refuse',async()=>{const {r}=await confirm('aster','garden-studio-2');const before=(await pool.query('select * from ih2.housing_builds')).rows;store=new TownStore(pool,{now:()=>now});assert.deepEqual((await store.snapshot('aster')).housing.build,r.snapshot.housing.build);await assert.rejects(()=>pool.query(`update ih2.housing_builds set build=jsonb_set(build,'{readyAt}','0')`),/immutable/);assert.deepEqual((await pool.query('select * from ih2.housing_builds')).rows,before);assert.ok((await finish()).ok);});
 await t.test('active paid build, queued job and all current fields survive populated dump/restore and a fresh process',async()=>{
  await confirm('aster','garden-studio-2');const original=await store.snapshot('aster');original.workshop.inventory={scrap:3,timber:2,supplies:1};await pool.query('update ih2.players set workshop=$2 where id=$1',['aster',original.workshop]);const atBench:TownPosition={room:'workshop',position:{x:5,y:5}};assert.ok((await act('aster',{kind:'craft',recipe:'planter'},atBench)).ok);const before=await store.snapshot('aster'),raw=(await pool.query('select * from ih2.housing_builds')).rows,checks=(await pool.query('select * from ih2_meta.migrations order by version')).rows;assert.deepEqual(checks,await expectedMigrationLedger());
  if(!(await pool.query("select 1 from pg_database where datname='ih2_housing_live_restore'")).rowCount)await pool.query('create database ih2_housing_live_restore');const u=new URL(url!);u.pathname='/ih2_housing_live_restore';const restored=new Pool({connectionString:u.href});const dump=fixturePgTool('pg_dump',url!,['--format=custom','--no-owner']);
  try{await restored.query('drop schema if exists ih2 cascade;drop schema if exists ih2_meta cascade');fixturePgTool('pg_restore',u.href,['--no-owner','--exit-on-error'],dump);await migrate(restored);const after=await new TownStore(restored,{now:()=>now}).snapshot('aster');assert.deepEqual(after,before);assert.deepEqual((await restored.query('select * from ih2.housing_builds')).rows,raw);assert.deepEqual((await restored.query('select * from ih2_meta.migrations order by version')).rows,checks);const child=spawnSync(process.execPath,['--experimental-strip-types','tools/prove-live-housing.ts',u.href,String(now)],{encoding:'utf8'});assert.equal(child.status,0,child.stderr);assert.deepEqual(JSON.parse(child.stdout),{housing:before.housing,workshop:before.workshop,plot:before.plot});mkdirSync('test-results/server',{recursive:true});writeFileSync('test-results/server/current-housing.dump',dump);writeFileSync('test-results/server/current-housing.json',JSON.stringify({fixtureOnly:true,activePaidBuildAndQueuedJob:true,populatedDumpRestoreAndFreshProcess:true,migrationLedgerMatchesCurrentFiles:true,migrationCount:checks.length,currentOwnerAndQuoteBuildReceiptFieldsExact:true,oldSevenImmutable:true},null,2)+'\n');
  }finally{await restored.end();}
 });
 }finally{await pool.end();}
});
