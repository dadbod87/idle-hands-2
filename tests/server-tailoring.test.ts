import {FIELD_DRESSING_TIME} from '../src/game/field-dressing.ts';
import {FIELD_HEALTH,freshPumpworks} from '../src/game/pumpworks.ts';
import {freshLowerProgress,miteOrigin} from '../src/game/lower-pumpworks.ts';
import {LOWER_ROOMS,START} from '../src/game/lower-pumpworks-room.ts';
import {CollectorDialStore} from '../server/collector-dial-store.ts';
import {LowerWorksOuting} from '../server/lower-pumpworks-outing.ts';
import {LowerWorksStore} from '../server/lower-pumpworks-store.ts';
import {APRON_COST,APRON_MS} from '../src/game/catalog-apron.ts';
import {BOOT_RACK_ID,BOOT_RACK_RECIPE} from '../src/game/bench-furnishings.ts';
import {BENCH_ID,BENCH_RECIPE} from '../src/game/two-person-bench.ts';
import {GLOVES_COST,GLOVES_MS,wornGloves} from '../src/game/copperwork-gloves.ts';
import {TROUSERS_MS,wornTrousers} from '../src/game/work-trousers.ts';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {realpathSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {database,migrate} from '../server/db.ts';
import {TownStore} from '../server/live-store.ts';
import {FieldStore,applyDungeonContact} from '../server/field-store.ts';
import {SharedField} from '../server/field-outing.ts';
import {createOuting} from '../src/game/outing.ts';
import {WARD_PREVENTION} from '../src/game/adventurer-attributes.ts';
import {JERKIN_ORDER_MS} from '../src/game/hedgehide-jerkin.ts';
import type {SharedFieldAction} from '../src/game/shared-field.ts';
import {tailoringFromRow} from '../server/tailoring.ts';
import {EDGING_COST,NOTICE_HANGING_COST,NOTICE_HANGING_MS,SEWING_TABLE,TAILOR_MS,tailoringRank,wornWorkshopOuterwear,type TailoringAction} from '../src/game/tailoring.ts';

import {WORKSHOP_COAT_COST,WORKSHOP_COAT_MS} from '../src/game/workshop-coat.ts';
import {RAIN_CAPE_COST,RAIN_CAPE_MS,wornRainCape} from '../src/game/rain-cape.ts';
import {FINISHING_MS} from '../src/game/trade-practice.ts';
import {SURVEY_IDS} from '../src/game/fieldwork.ts';

const target=process.env.IH2_TEST_DATABASE_URL;
const disposable=process.env.IH2_GLASSHOUSE_TEMP_DATA;
if(target){
 const url=new URL(target);
 const ci=url.port==='5432'&&process.env.CI==='true'&&/^[a-f0-9]{12,64}$/.test(process.env.IH2_PG_CONTAINER??'');
 const local=url.port==='55434'&&process.env.IH2_PG_CONTAINER==='idle-hands-2-cafe-candidate-pg';
 const native=url.port==='56371'&&disposable&&/^\/(?:private\/)?tmp\/ih2-new-db\.[a-zA-Z0-9]+\/data$/.test(disposable);
 assert.ok(url.hostname==='127.0.0.1'&&url.pathname==='/ih2_test'&&!url.search&&!url.hash&&(ci||local||native));
}

test('Connected sewing keeps one paid order, preserves a busy bench, then settles one gold edging order and saves the outfit privately',{skip:!target,timeout:20000},async()=>{
 const pool=database(target);
 let now=Date.UTC(2026,10,25,18);
 const suffix=randomUUID().slice(0,8),owner='sewer-'+suffix,guest='guest-'+suffix;
 const store=new TownStore(pool,{now:()=>now});
 const table={room:'workshop',position:SEWING_TABLE.point} as const;
 const street={room:'square',position:{x:24,y:25}} as const;
 const request=(id:string,action:TailoringAction,expectedRevision:number)=>({id,kind:'tailoring',action,expectedRevision});
 try{
  if(disposable&&new URL(target!).port==='56371'){
   const result=await pool.query("select current_setting('data_directory') as directory, current_database() as name");
   assert.equal(result.rows[0].name,'ih2_test');
   assert.equal(realpathSync(result.rows[0].directory),realpathSync(disposable));
  }
  await migrate(pool);
  const original=await store.ensurePlayer(owner,'Fictional tailor');
  await store.ensurePlayer(guest,'Fictional neighbor');
  const busy={recipe:'bridge-kit',startedAt:now,readyAt:now+12*3600_000};
  const state={...original.workshop,job:busy,inventory:{...original.workshop.inventory,supplies:2}};
  await pool.query('update ih2.players set workshop=$2 where id=$1',[owner,state]);
  assert.equal((await store.execute(owner,request('offsite',{kind:'start'},0),street)).ok,false);
  const originalStart=request('sew-first',{kind:'start'},0);
  const concurrent=await Promise.all([
   store.execute(owner,originalStart,table),
   store.execute(owner,request('sew-second',{kind:'start'},0),table),
  ]);
  assert.equal(concurrent.filter(reply=>reply.ok).length,1);
  const accepted=concurrent.find(reply=>reply.ok)!;
  const exact=concurrent[0].ok?originalStart:request('sew-second',{kind:'start'},0);
  assert.equal((await store.execute(owner,exact,table)).replayed,true);
  assert.equal(accepted.snapshot.workshop.inventory.supplies,1);
  assert.deepEqual(accepted.snapshot.workshop.job,busy);
  assert.equal(accepted.snapshot.tailoring?.readyAt,now+TAILOR_MS);
  assert.equal((await store.snapshot(guest)).tailoring,null);
  const early=await store.execute(owner,request('collect-early',{kind:'collect'},accepted.revision),table);
  assert.equal(early.ok,false);
  assert.equal(early.snapshot.tailoring?.practiceMarks,undefined);
  now+=TAILOR_MS;
  const collect=request('collect-exact',{kind:'collect'},accepted.revision);
  assert.equal((await store.execute(owner,request('collect-offsite',{kind:'collect'},accepted.revision),street)).ok,false);
  const collected=await store.execute(owner,collect,table);
  assert.equal(collected.ok,true);
  assert.equal((await store.execute(owner,collect,table)).replayed,true);
  assert.equal(collected.snapshot.tailoring?.collectedAt,now);
  assert.equal(collected.snapshot.tailoring?.practiceMarks,1);
  const wear=await store.execute(owner,request('wear-cloth',{kind:'wear',color:'indigo'},collected.revision),street);
  assert.equal(wear.ok,true);
  assert.equal(wear.snapshot.tailoring?.worn,'indigo');
  assert.deepEqual(wear.snapshot.workshop.job,busy);
  const pack=request('pack-cloth',{kind:'style',dye:'indigo',wear:false,tie:'wrap'},wear.revision);
  const packed=await store.execute(owner,pack,street);
  assert.equal(packed.ok,true);
  assert.equal((await store.execute(owner,pack,street)).replayed,true);
  assert.equal(packed.snapshot.tailoring?.worn,'none');
  assert.equal(packed.snapshot.tailoring?.dye,'indigo');
  assert.equal(packed.snapshot.tailoring?.tie,'wrap');
  assert.equal(packed.snapshot.tailoring?.practiceMarks,1);
  assert.equal((await store.snapshot(guest)).tailoring,null);
  assert.equal(tailoringRank(packed.snapshot.tailoring),1);
  // Rehearse the forward migration over an existing, dyed legacy garment.
  const legacy=await pool.connect();
  try{
   await legacy.query('begin');
   await legacy.query(`alter table ih2.tailored_kerchiefs drop constraint tailored_notice_hanging_check, drop constraint tailored_gold_edging_lifecycle,
    drop column edging_started_at,drop column edging_ready_at,drop column edging_collected_at,drop column gold_edge`);
   await legacy.query(await readFile(new URL('../supabase/migrations/20261125202042_tailored_gold_edging.sql',import.meta.url),'utf8'));
   const after=(await legacy.query('select * from ih2.tailored_kerchiefs where player_id=$1',[owner])).rows[0];
   assert.equal(after.gold_edge,false);
   assert.deepEqual(tailoringFromRow(after),packed.snapshot.tailoring);
   await legacy.query('alter table ih2.tailored_kerchiefs drop column practice_marks');
   await legacy.query(await readFile(new URL('../supabase/migrations/20261204182952_garment_practice_marks.sql',import.meta.url),'utf8'));
   const previousClothes=(await legacy.query('select * from ih2.tailored_kerchiefs where player_id=$1',[owner])).rows[0];
   const restored=tailoringFromRow(previousClothes);
   assert.equal(restored?.practiceMarks,undefined);
   assert.equal(restored?.collectedAt,collected.snapshot.tailoring?.collectedAt);
   assert.equal(restored?.dye,'indigo');
   assert.equal(restored?.tie,'wrap');
  }finally{await legacy.query('rollback');legacy.release();}
  const goldStyle={kind:'style',dye:'indigo',wear:true,tie:'wrap',goldEdge:true} as const;
  assert.equal((await store.execute(owner,request('locked-edge',goldStyle,packed.revision),street)).ok,false);
  const edgeStart=request('edge-start',{kind:'start-edging'},packed.revision);
  assert.equal((await store.execute(owner,request('edge-offsite',{kind:'start-edging'},packed.revision),street)).ok,false);
  await pool.query(`create function ih2.test_gold_edging_receipt_failure() returns trigger language plpgsql as
   $$begin raise exception 'isolated gold edging receipt failure';end$$;
   create trigger test_gold_edging_receipt_failure before insert on ih2.command_receipts
   for each row when (new.command_id='edge-start') execute function ih2.test_gold_edging_receipt_failure()`);
  try{
   await assert.rejects(store.execute(owner,edgeStart,table),/isolated gold edging receipt failure/);
   const after=await store.snapshot(owner);
   assert.equal(after.workshop.inventory.supplies,1);
   assert.equal(after.tailoring?.edging,undefined);
  }finally{await pool.query('drop function ih2.test_gold_edging_receipt_failure() cascade');}
  const edge=await store.execute(owner,edgeStart,table);
  assert.equal(edge.ok,true);
  assert.equal((await store.execute(owner,edgeStart,table)).replayed,true);
  assert.equal(edge.snapshot.workshop.inventory.supplies,1-EDGING_COST);
  assert.equal(edge.snapshot.tailoring?.edging?.readyAt,now+FINISHING_MS);
  assert.deepEqual(edge.snapshot.workshop.job,busy);
  assert.equal(tailoringRank(edge.snapshot.tailoring),1);
  assert.equal((await store.execute(owner,request('second-edge',{kind:'start-edging'},edge.revision),table)).ok,false);
  await assert.rejects(pool.query('update ih2.tailored_kerchiefs set gold_edge=true where player_id=$1',[owner]),
   {code:'23514',constraint:'tailored_gold_edging_lifecycle'});
  now+=FINISHING_MS-1;
  const edgeCollect=request('edge-collect',{kind:'collect-edging'},edge.revision);
  assert.equal((await store.execute(owner,request('edge-early',{kind:'collect-edging'},edge.revision),table)).ok,false);
  now++;
  assert.equal((await store.execute(owner,request('edge-collect-away',{kind:'collect-edging'},edge.revision),street)).ok,false);
  await pool.query(`create function ih2.test_practice_receipt_failure() returns trigger language plpgsql as
   $$begin raise exception 'isolated practice receipt failure';end$$;
   create trigger test_practice_receipt_failure before insert on ih2.command_receipts
   for each row when (new.command_id='edge-collect') execute function ih2.test_practice_receipt_failure()`);
  try{
   await assert.rejects(store.execute(owner,edgeCollect,table),/isolated practice receipt failure/);
   const unchanged=await store.snapshot(owner);
   assert.equal(unchanged.tailoring?.edging?.collectedAt,null);
   assert.equal(unchanged.tailoring?.practiceMarks,1);
  }finally{await pool.query('drop function ih2.test_practice_receipt_failure() cascade');}
  const replies=await Promise.all([store.execute(owner,edgeCollect,table),store.execute(owner,edgeCollect,table)]);
  assert.equal(replies.filter(reply=>reply.replayed).length,1);
  const edged=replies.find(reply=>!reply.replayed)!;
  assert.equal(edged.snapshot.tailoring?.practiceMarks,2);
  assert.equal(replies.find(reply=>reply.replayed)!.snapshot.tailoring?.practiceMarks,2);
  assert.equal(edged.ok,true);
  assert.equal((await store.execute(owner,edgeCollect,table)).replayed,true);
  assert.equal(tailoringRank(edged.snapshot.tailoring),2);
  const style=await store.execute(owner,request('gold-style',goldStyle,edged.revision),street);
  assert.equal(style.ok,true);
  assert.equal(style.snapshot.tailoring?.goldEdge,true);
  assert.equal(style.snapshot.tailoring?.tie,'wrap');
  const putAway=await store.execute(owner,request('pack-edged',{kind:'wear',color:'none'},style.revision),street);
  assert.equal(putAway.snapshot.tailoring?.goldEdge,true);
  const remove=await store.execute(owner,request('remove-edge',{...goldStyle,wear:false,goldEdge:false},putAway.revision),street);
  assert.equal(remove.ok,true);
  assert.equal(remove.snapshot.tailoring?.goldEdge,undefined);
  assert.equal(remove.snapshot.tailoring?.practiceMarks,2);
  assert.equal(tailoringRank(remove.snapshot.tailoring),2);
  assert.equal((await store.snapshot(guest)).tailoring,null);
  const restarted=await new TownStore(pool,{now:()=>now}).snapshot(owner);
  assert.deepEqual(restarted.tailoring,remove.snapshot.tailoring);
  assert.deepEqual(restarted.workshop.job,busy);
  assert.equal(restarted.workshop.inventory.supplies,0);
  const sql=await pool.query('select count(*)::int as count from ih2.tailored_kerchiefs where player_id=$1',[owner]);
  assert.equal(sql.rows[0].count,1);
 }finally{await pool.end();}
});

test('An earned sewn hanging can be shared at home and opens an independent workshop coat',{skip:!target,timeout:20000},async()=>{
 const pool=database(target);
 let now=Date.UTC(2026,10,30,19);
 const run=randomUUID().slice(0,8),owner='tailor-'+run,visitor='visitor-'+run;
 const store=new TownStore(pool,{now:()=>now});
 const table={room:'workshop',position:SEWING_TABLE.point} as const;
 const elsewhere={room:'square',position:{x:24,y:25}} as const;
 try{
  if(disposable&&new URL(target!).port==='56371'){
   const result=await pool.query("select current_setting('data_directory') as directory, current_database() as name");
   assert.equal(result.rows[0].name,'ih2_test');
   assert.equal(realpathSync(result.rows[0].directory),realpathSync(disposable));
  }
  await migrate(pool);
  const first=await store.ensurePlayer(owner,'Fictional wall tailor');
  await store.ensurePlayer(visitor,'Fictional visitor');
  const current={...first.workshop,inventory:{...first.workshop.inventory,supplies:6},sketches:[...SURVEY_IDS]};
  await pool.query('update ih2.players set workshop=$2 where id=$1',[owner,current]);
  const grant=await pool.query('insert into ih2.plots(owner_id,level,placements) values($1,1,$2) returning id::text',[owner,first.workshop.placements]);
  const plotId=grant.rows[0].id;
  const home={room:'home',homePlotId:plotId,position:{x:9,y:11}} as const;
  const craft=(kind:TailoringAction['kind'],expectedRevision:number,position:Parameters<TownStore['execute']>[2]=table,id:string=randomUUID())=>
   store.execute(owner,{kind:'tailoring',action:{kind},expectedRevision,id,expectedPlayerId:owner},position);
  const hang=(keepsake:'notice-hanging'|null,expectedRevision:number)=>store.execute(owner,
   {kind:'display-home-keepsake',id:randomUUID(),keepsake,plotId,expectedRevision},home);
  assert.equal((await craft('start-hanging',0)).ok,false);
  assert.equal((await hang('notice-hanging',0)).ok,false);
  const firstOrder=await craft('start',0);
  assert.ok(firstOrder.ok);
  now+=TAILOR_MS;
  const firstCollect=await craft('collect',firstOrder.revision);
  assert.ok(firstCollect.ok);
  const secondOrder=await craft('start-edging',firstCollect.revision);
  assert.ok(secondOrder.ok);
  now+=FINISHING_MS;
  const secondCollect=await craft('collect-edging',secondOrder.revision);
  assert.ok(secondCollect.ok);
  assert.equal(tailoringRank(secondCollect.snapshot.tailoring),2);
  assert.equal((await craft('start-hanging',secondCollect.revision,elsewhere)).ok,false);
  await pool.query(`create function ih2.test_hanging_receipt_failure() returns trigger language plpgsql as
   $$begin raise exception 'isolated wall hanging receipt failure';end$$;
   create trigger test_hanging_receipt_failure before insert on ih2.command_receipts
   for each row when (new.command_id='hanging-start') execute function ih2.test_hanging_receipt_failure()`);
  try{
   await assert.rejects(craft('start-hanging',secondCollect.revision,table,'hanging-start'),/isolated wall hanging receipt failure/);
   const stored=await store.snapshot(owner);
   assert.equal(stored.workshop.inventory.supplies,4);
   assert.equal(stored.tailoring?.hanging,undefined);
  }finally{await pool.query('drop function ih2.test_hanging_receipt_failure() cascade');}
  const pending=await craft('start-hanging',secondCollect.revision,table,'hanging-start');
  assert.ok(pending.ok);
  assert.equal((await craft('start-hanging',secondCollect.revision,table,'hanging-start')).replayed,true);
  assert.equal(pending.snapshot.workshop.inventory.supplies,6-2-NOTICE_HANGING_COST);
  assert.equal(pending.snapshot.tailoring?.hanging?.readyAt,now+NOTICE_HANGING_MS);
  assert.equal((await hang('notice-hanging',pending.revision)).ok,false);
  now+=NOTICE_HANGING_MS-1;
  assert.equal((await craft('collect-hanging',pending.revision)).ok,false);
  now++;
  const earned=await craft('collect-hanging',pending.revision,table,'collect-wall-hanging');
  assert.ok(earned.ok);
  assert.equal((await craft('collect-hanging',pending.revision,table,'collect-wall-hanging')).replayed,true);
  assert.equal((await craft('collect-hanging',earned.revision)).ok,false);
  assert.equal(tailoringRank(earned.snapshot.tailoring),3);
  assert.equal(earned.snapshot.tailoring?.hanging?.collectedAt,now);
  assert.equal(earned.snapshot.tailoring?.worn,'none');

  await store.savePosition(visitor,home);
  const seen=()=>store.snapshot(visitor);
  assert.equal((await seen()).plots.find(plot=>plot.id===plotId)?.wallDisplay,undefined);
  assert.equal((await seen()).tailoring,null);
  const shown=await hang('notice-hanging',earned.revision);
  assert.ok(shown.ok);
  assert.equal((await seen()).plots.find(plot=>plot.id===plotId)?.wallDisplay,'notice-hanging');
  assert.equal((await seen()).tailoring,null);
  const hidden=await hang(null,shown.revision);
  assert.ok(hidden.ok);
  assert.equal((await seen()).plots.find(plot=>plot.id===plotId)?.wallDisplay,undefined);
  assert.equal(tailoringRank((await store.snapshot(owner)).tailoring),3);
  assert.equal((await craft('start-coat',hidden.revision,elsewhere)).ok,false);
  const wrongOwner=await store.execute(owner,{kind:'tailoring',id:randomUUID(),expectedRevision:hidden.revision,
    expectedPlayerId:visitor,action:{kind:'start-coat'}},table);
  assert.match(wrongOwner.message,/active resident changed/);
  assert.equal((await store.snapshot(owner)).workshop.inventory.supplies,WORKSHOP_COAT_COST);
  await pool.query(`create function ih2.test_coat_receipt_failure() returns trigger language plpgsql as
   $$begin raise exception 'isolated coat receipt failure';end$$;
   create trigger test_coat_receipt_failure before insert on ih2.command_receipts
   for each row when (new.command_id='coat-start') execute function ih2.test_coat_receipt_failure()`);
  try{
   await assert.rejects(craft('start-coat',hidden.revision,table,'coat-start'),/isolated coat receipt failure/);
   const stored=await store.snapshot(owner);
   assert.equal(stored.workshop.inventory.supplies,WORKSHOP_COAT_COST);
   assert.equal(stored.tailoring?.coat,undefined);
  }finally{await pool.query('drop function ih2.test_coat_receipt_failure() cascade');}
  const coat=await craft('start-coat',hidden.revision,table,'coat-start');
  assert.ok(coat.ok,coat.message);
  assert.equal(coat.snapshot.workshop.inventory.supplies,0);
  assert.equal(coat.snapshot.tailoring?.coat?.readyAt,now+WORKSHOP_COAT_MS);
  assert.equal((await craft('start-coat',hidden.revision,table,'coat-start')).replayed,true);
  now+=WORKSHOP_COAT_MS-1;
  assert.equal((await craft('collect-coat',coat.revision)).ok,false);
  now++;
  const sewn=await craft('collect-coat',coat.revision,table,'coat-collect');
  assert.ok(sewn.ok,sewn.message);
  assert.equal((await craft('collect-coat',coat.revision,table,'coat-collect')).replayed,true);
  assert.equal(tailoringRank(sewn.snapshot.tailoring),4);
  assert.equal(sewn.snapshot.tailoring?.coat?.wear,false);
  const style=(expectedRevision:number,dye:'reed'|'plum',wear:boolean)=>store.execute(owner,{
   kind:'tailoring',id:randomUUID(),expectedRevision,expectedPlayerId:owner,action:{kind:'style-coat',dye,wear},
  },elsewhere);
  const styled=await style(sewn.revision,'plum',true);
  assert.ok(styled.ok,styled.message);
  assert.equal(styled.snapshot.tailoring?.coat?.dye,'plum');
  assert.equal(styled.snapshot.tailoring?.coat?.wear,true);
  assert.equal(styled.snapshot.tailoring?.worn,'none');
  const packed=await style(styled.revision,'plum',false);
  assert.ok(packed.ok);
  assert.equal((await store.snapshot(owner)).tailoring?.coat?.dye,'plum');
  assert.equal((await store.snapshot(owner)).tailoring?.coat?.wear,false);
  assert.equal((await seen()).tailoring,null);

  const display=(keepsake:'naturalist'|'notice-hanging'|null,slot:'entry'|'workroom',expectedRevision:number,id:string=randomUUID(),player=owner,
   location:Parameters<TownStore['execute']>[2]=home)=>store.execute(player,{kind:'display-home-keepsake',id,keepsake,slot,plotId,expectedRevision},location);
  const locked=await display('naturalist','workroom',packed.revision);
  assert.equal(locked.ok,false);
  assert.match(locked.message,/Expand this home/);
  await pool.query('update ih2.plots set level=2 where id=$1',[plotId]);
  const expanded={...home,room:'home-expanded'} as const;
  await store.savePosition(owner,expanded);
  await store.savePosition(visitor,expanded);
  const walls=async(player:string)=>{
   const {plots}=await store.snapshot(player);
   const plot=plots.find(item=>item.id===plotId);
   return [plot?.wallDisplay??plot?.keepsake,plot?.workroomDisplay];
  };
  const entry=await display('naturalist','entry',packed.revision,'gallery-entry',owner,expanded);
  assert.ok(entry.ok,entry.message);
  const second=await display('notice-hanging','workroom',entry.revision,'gallery-workroom',owner,expanded);
  assert.ok(second.ok,second.message);
  assert.equal((await display('notice-hanging','workroom',entry.revision,'gallery-workroom',owner,expanded)).replayed,true);
  assert.deepEqual(await walls(owner),['naturalist','notice-hanging']);
  assert.deepEqual(await walls(visitor),['naturalist','notice-hanging']);
  const denied=await display(null,'workroom',(await seen()).workshop.revision,'gallery-denied',visitor,expanded);
  assert.equal(denied.ok,false);
  assert.match(denied.message,/Only the owner/);
  await assert.rejects(pool.query('update ih2.plots set workroom_keepsake=keepsake where id=$1',[plotId]),/expanded_home_display_pair/);
  const moved=await display('notice-hanging','entry',second.revision,'gallery-move',owner,expanded);
  assert.ok(moved.ok,moved.message);
  assert.match(moved.message,/moved to the entry display/);
  assert.deepEqual(await walls(visitor),['notice-hanging',undefined]);
  assert.equal((await display('naturalist','workroom',second.revision,'gallery-stale',owner,expanded)).ok,false);
  const restored=await display('naturalist','workroom',moved.revision,'gallery-restored',owner,expanded);
  assert.ok(restored.ok,restored.message);
  await store.savePosition(visitor,elsewhere);
  assert.deepEqual(await walls(visitor),[undefined,undefined]);
  const other=await pool.query('insert into ih2.plots(owner_id,level,placements) values($1,2,$2) returning id::text',
   [visitor,(await seen()).workshop.placements]);
  await store.savePosition(visitor,{...expanded,homePlotId:other.rows[0].id});
  assert.deepEqual(await walls(visitor),[undefined,undefined]);
  assert.deepEqual(await walls(owner),['notice-hanging','naturalist']);

 }finally{await pool.end();}
});

test('A Rain Clerk’s Cape uses the sewing queue and retains a private packed dye',
 {skip:!target,timeout:15000},async()=>{
 const pool=database(target);
 const second=database(target);
 let now=Date.UTC(2026,11,2,22);
 const owner='rain-cape-tailor',neighbor='rain-cape-observer';
 const firstTown=new TownStore(pool,{now:()=>now});
 const secondTown=new TownStore(second,{now:()=>now});
 const table={room:'workshop',position:SEWING_TABLE.point} as const;
 const street={room:'square',position:{x:24,y:25}} as const;
 const request=(action:TailoringAction,expectedRevision:number,expectedPlayerId=owner)=>
  ({kind:'tailoring',id:randomUUID(),action,expectedRevision,expectedPlayerId});
 try{
  if(disposable&&new URL(target!).port==='56371'){
   const result=await pool.query("select current_setting('data_directory') as directory, current_database() as name");
   assert.equal(result.rows[0].name,'ih2_test');
   assert.equal(realpathSync(result.rows[0].directory),realpathSync(disposable));
  }
  await migrate(pool);
  const resident=await firstTown.ensurePlayer(owner,'Fictional Cape Tailor');
  await firstTown.ensurePlayer(neighbor,'Fictional Cape Observer');
  await pool.query('update ih2.players set workshop=$2 where id=$1',[
   owner,{...resident.workshop,inventory:{...resident.workshop.inventory,supplies:6}},
  ]);
  const send=(action:TailoringAction,revision:number)=>firstTown.execute(owner,request(action,revision),table);
  assert.equal((await send({kind:'start-cape'},0)).ok,false);
  const kerchief=await send({kind:'start'},0);
  assert.ok(kerchief.ok,kerchief.message);
  now+=TAILOR_MS;
  const collected=await send({kind:'collect'},kerchief.revision);
  assert.ok(collected.ok,collected.message);
  const edging=await send({kind:'start-edging'},collected.revision);
  assert.ok(edging.ok,edging.message);
  now+=FINISHING_MS;
  const edged=await send({kind:'collect-edging'},edging.revision);
  assert.ok(edged.ok,edged.message);
  assert.equal((await firstTown.execute(owner,request({kind:'start-cape'},edged.revision),street)).ok,false);
  assert.equal((await firstTown.execute(owner,request({kind:'start-cape'},edged.revision,neighbor),table)).ok,false);
  const begin=request({kind:'start-cape'},edged.revision);
  const rival=request({kind:'start-hanging'},edged.revision);
  // One resident may have two browser tabs. The shared revision settles only one order.
  const starts=await Promise.all([firstTown.execute(owner,begin,table),secondTown.execute(owner,begin,table)]);
  assert.ok(starts.every(start=>start.ok));
  assert.equal(starts.filter(start=>start.replayed).length,1);
  const staged=await firstTown.snapshot(owner);
  assert.deepEqual(staged.tailoring?.cape,{startedAt:now,readyAt:now+RAIN_CAPE_MS,collectedAt:null,dye:'storm',wear:false});
  assert.equal((await secondTown.execute(owner,rival,table)).ok,false);
  assert.equal((await send({kind:'start-hanging'},staged.workshop.revision)).ok,false);
  assert.equal(staged.workshop.inventory.supplies,4-RAIN_CAPE_COST);
  now+=RAIN_CAPE_MS-1;
  assert.equal((await send({kind:'collect-cape'},staged.workshop.revision)).ok,false);
  now++;
  const finished=await send({kind:'collect-cape'},staged.workshop.revision);
  assert.ok(finished.ok,finished.message);
  assert.equal(wornRainCape(finished.snapshot.tailoring?.cape),undefined);
  const style=request({kind:'style-cape',dye:'mulberry',wear:true},finished.revision);
  const dyed=await firstTown.execute(owner,style,street);
  assert.ok(dyed.ok,dyed.message);
  assert.equal(wornRainCape(dyed.snapshot.tailoring?.cape),'mulberry');
  assert.equal((await secondTown.execute(owner,style,street)).replayed,true);
  const packed=await firstTown.execute(owner,request({kind:'style-cape',dye:'mulberry',wear:false},dyed.revision),street);
  assert.ok(packed.ok,packed.message);
  assert.equal(packed.snapshot.tailoring?.cape?.dye,'mulberry');
  assert.equal(wornRainCape(packed.snapshot.tailoring?.cape),undefined);
  assert.equal(packed.snapshot.tailoring?.coat,undefined);
  assert.equal((await secondTown.snapshot(neighbor)).tailoring,null);
  assert.equal(packed.snapshot.workshop.inventory.supplies,4-RAIN_CAPE_COST);
 }finally{
  await pool.query('delete from ih2.players where id=any($1)',[[owner,neighbor]]);
  await Promise.all([pool.end(),second.end()]);
 }
});

test('Market shirt pays once, collects at the server deadline and keeps its saved fit', {skip:!target,timeout:15000},async()=>{
 const {MARKET_SHIRT_MS}=await import('../src/game/market-shirt.ts');
 const owner='market-shirt-tailor',peer='market-shirt-peer';
 const pool=database(target);
 let now=Date.UTC(2026,11,3,16);
 const store=new TownStore(pool,{now:()=>now});
 const table={room:'workshop',position:SEWING_TABLE.point} as const;
 const street={room:'square',position:{x:24,y:25}} as const;
 const request=(action:TailoringAction,expectedRevision:number,expectedPlayerId=owner)=>
  ({kind:'tailoring',id:randomUUID(),action,expectedRevision,expectedPlayerId});
 try{
  if(disposable&&new URL(target!).port==='56371'){
   const result=await pool.query("select current_setting('data_directory') as directory, current_database() as name");
   assert.equal(result.rows[0].name,'ih2_test');
   assert.equal(realpathSync(result.rows[0].directory),realpathSync(disposable));
  }
  await migrate(pool);
  const resident=await store.ensurePlayer(owner,'Fictional Shirt Tailor');
  await store.ensurePlayer(peer,'Fictional Shirt Observer');
  await pool.query('update ih2.players set workshop=$2 where id=$1',[
   owner,{...resident.workshop,inventory:{...resident.workshop.inventory,supplies:3}},
  ]);
  const first=await store.execute(owner,request({kind:'start'},0),table);
  assert.ok(first.ok,first.message);
  now+=TAILOR_MS;
  const unlocked=await store.execute(owner,request({kind:'collect'},first.revision),table);
  assert.ok(unlocked.ok,unlocked.message);
  assert.equal(unlocked.snapshot.tailoring?.shirt,undefined);
  const buy=request({kind:'start-shirt'},unlocked.revision);
  assert.equal((await store.execute(owner,request({kind:'start-shirt'},unlocked.revision,peer),table)).ok,false);
  assert.equal((await store.execute(owner,request({kind:'start-shirt'},unlocked.revision),street)).ok,false);
  const starts=await Promise.all([store.execute(owner,buy,table),store.execute(owner,buy,table)]);
  assert.ok(starts.every(result=>result.ok),JSON.stringify(starts.map(result=>result.message)));
  assert.equal(starts.filter(result=>result.replayed).length,1);
  const pending=await store.snapshot(owner);
  assert.equal(pending.workshop.inventory.supplies,1);
  assert.equal(pending.tailoring?.shirt?.readyAt,now+MARKET_SHIRT_MS);
  assert.equal((await store.execute(owner,request({kind:'start-edging'},pending.workshop.revision),table)).ok,false);
  now+=MARKET_SHIRT_MS-1;
  assert.equal((await store.execute(owner,request({kind:'collect-shirt'},pending.workshop.revision),table)).ok,false);
  now++;
  const collected=await store.execute(owner,request({kind:'collect-shirt'},pending.workshop.revision),table);
  assert.ok(collected.ok,collected.message);
  assert.equal(collected.snapshot.tailoring?.shirt?.wear,false);
  const fitted=await store.execute(owner,request({kind:'wear-shirt',wear:true},collected.revision),street);
  assert.ok(fitted.ok,fitted.message);
  const dye=request({kind:'dye-shirt',dye:'indigo'},fitted.revision);
  assert.equal((await store.execute(owner,request({kind:'dye-shirt',dye:'moss'},fitted.revision),street)).ok,false);
  assert.equal((await store.execute(owner,request({kind:'dye-shirt',dye:'moss'},fitted.revision,peer),table)).ok,false);
  const dyed=await store.execute(owner,dye,table);
  assert.ok(dyed.ok,dyed.message);
  assert.equal((await store.execute(owner,dye,table)).replayed,true);
  const restarted=await new TownStore(pool,{now:()=>now}).snapshot(owner);
  assert.equal(restarted.tailoring?.shirt?.wear,true);
  assert.equal(restarted.tailoring?.shirt?.dye,'indigo');
  assert.equal(restarted.workshop.inventory.supplies,1);
  assert.equal((await store.snapshot(peer)).tailoring,null);
  assert.equal(fitted.snapshot.workshop.inventory.supplies,1);
 }finally{
  await pool.query('delete from ih2.players where id=any($1)',[[owner,peer]]);
  await pool.end();
 }
});

test('Woodland armor shares the physical sewing table, survives paid retries and uses real dungeon condition', {skip:!target,timeout:15_000},async()=>{
 const owner='jerkin-tailor',pool=database(target);
 let now=Date.UTC(2026,11,3,16);
 const store=new TownStore(pool,{now:()=>now});
 const fieldStore=new FieldStore(pool),field=new SharedField(fieldStore,'isolated-woodland-armor');
 const table={room:'workshop',position:SEWING_TABLE.point} as const;
 const afar={room:'square',position:{x:24,y:25}} as const;
 const intent=(action:SharedFieldAction,revision:number)=>
  ({id:randomUUID(),revision,kind:'station' as const,action,expectedPlayerId:owner});
 try{
  if(disposable&&new URL(target!).port==='56371'){
   const result=await pool.query("select current_setting('data_directory') as directory, current_database() as name");
   assert.equal(result.rows[0].name,'ih2_test');
   assert.equal(realpathSync(result.rows[0].directory),realpathSync(disposable));
  }
  await migrate(pool);
  const {workshop}=await store.ensurePlayer(owner,'Fictional Woodland Tailor');
  await store.savePosition(owner,table);
  workshop.inventory.scrap=2;
  workshop.inventory.supplies=5;
  await pool.query('update ih2.players set workshop=$2 where id=$1',[owner,workshop]);
  assert.equal((await field.input(owner,afar,intent('start-jerkin',0),now,true)).ok,false);
  const locked=await field.input(owner,table,intent('start-jerkin',0),now,true);
  assert.equal(locked.ok,false);
  assert.match(locked.message,/both woodland repairs/);
  assert.deepEqual((await store.snapshot(owner)).workshop.inventory,workshop.inventory);
  const journal={...createOuting(now),runs:2,revision:12,journal:[
   {id:'wind-repair',variant:'wind',route:'main',finishedAt:now},
   {id:'bank-repair',variant:'soft-bank',route:'detour',finishedAt:now},
  ]};
  await pool.query('insert into ih2.outings(player_id,state) values($1,$2)',[owner,journal]);
  const sewing=(kind:'start'|'collect'|'start-shirt',expectedRevision:number)=>
   store.execute(owner,{id:randomUUID(),kind:'tailoring',expectedRevision,expectedPlayerId:owner,action:{kind}},table);
  const first=await sewing('start',0);
  assert.ok(first.ok,first.message);
  assert.match((await field.input(owner,table,intent('start-jerkin',0),now,true)).message,/current sewing order/);
  now+=TAILOR_MS;
  const unlock=await sewing('collect',first.revision);
  assert.ok(unlock.ok,unlock.message);
  const order=intent('start-jerkin',0),started=await field.input(owner,table,order,now,true);
  assert.ok(started.ok,started.message);
  assert.equal((await field.input(owner,table,order,now,true)).replayed,true);
  const paid=await store.snapshot(owner);
  assert.deepEqual(paid.workshop.inventory,{scrap:1,timber:0,supplies:2});
  assert.match((await sewing('start-shirt',paid.workshop.revision)).message,/Collect the Hedgehide Jerkin/);
  const due=now+JERKIN_ORDER_MS;
  assert.equal(started.view.state.jerkin?.readyAt,due);
  now=due-1;
  assert.equal((await field.input(owner,table,intent('collect-jerkin',started.view.state.revision),now,true)).ok,false);
  now++;
  const packed=await field.input(owner,table,intent('collect-jerkin',started.view.state.revision),now,true);
  assert.ok(packed.ok,packed.message);
  assert.equal(packed.view.state.jerkin?.phase,'packed');
  const equipped=await field.input(owner,table,intent('equip-jerkin',packed.view.state.revision),now,true);
  assert.ok(equipped.ok,equipped.message);
  assert.equal(equipped.view.state.jerkin?.phase,'equipped');
  const hit=async(raw:number,ward=false)=>{
   const client=await pool.connect();
   try{
    await client.query('begin');
    const result=await applyDungeonContact(client,owner,raw,8,ward?1:0);
    await client.query('commit');
    return result;
   }catch(error){await client.query('rollback');throw error;}finally{client.release();}
  };
  const mite=await hit(2);
  assert.equal(mite.damage,1);
  assert.deepEqual(mite.condition,{current:35,ceiling:36});
  const collector=await hit(3,true);
  assert.equal(collector.damage,Math.max(0,2-WARD_PREVENTION));
  assert.deepEqual(collector.condition,{current:32,ceiling:36});
  for(let hitCount=0;hitCount<6;hitCount++)await hit(2);
  field.invalidate(owner);
  const worn=await fieldStore.read(owner);
  assert.equal(worn.state.armorCondition?.jerkin?.current,26);
  const mend=intent('mend-jerkin',worn.state.revision);
  const repaired=await field.input(owner,table,mend,now,true);
  assert.ok(repaired.ok,repaired.message);
  assert.equal((await field.input(owner,table,mend,now,true)).replayed,true);
  const reread=await new FieldStore(pool).read(owner);
  assert.deepEqual(reread.state.armorCondition?.jerkin,{current:27,ceiling:27});
  assert.equal(reread.state.jerkin?.phase,'equipped');
  assert.equal((await store.snapshot(owner)).workshop.inventory.supplies,1);
 }finally{
  await pool.query('delete from ih2.outings where player_id=$1',[owner]);
  await pool.query('delete from ih2.players where id=$1',[owner]);
  await pool.end();
 }
});

test('Work trousers can run alongside the bench and keep their own saved fit and color',{skip:!target,timeout:15_000},async()=>{
 const pool=database(target);
 const id='work-trouser-tailor',other='work-trouser-visitor';
 let now=Date.UTC(2026,11,3,18);
 const store=new TownStore(pool,{now:()=>now});
 const table={room:'workshop',position:SEWING_TABLE.point} as const;
 const street={room:'square',position:{x:24,y:25}} as const;
 const command=(action:TailoringAction,revision:number,expectedPlayerId=id)=>
  ({kind:'tailoring',id:randomUUID(),action,expectedRevision:revision,expectedPlayerId});
 try{
  if(disposable&&new URL(target!).port==='56371'){
   const result=await pool.query("select current_setting('data_directory') as directory,current_database() as name");
   assert.equal(result.rows[0].name,'ih2_test');
   assert.equal(realpathSync(result.rows[0].directory),realpathSync(disposable));
  }
  await migrate(pool);
  const resident=await store.ensurePlayer(id);
  await store.ensurePlayer(other);
  const bench={recipe:'bridge-kit',startedAt:now,readyAt:now+12*3600_000};
  const setup={...resident.workshop,job:bench,inventory:{...resident.workshop.inventory,supplies:3}};
  await pool.query('update ih2.players set workshop=$2 where id=$1',[id,setup]);
  const send=(action:TailoringAction,revision:number,position:typeof table|typeof street=table)=>
   store.execute(id,command(action,revision),position);
  assert.equal((await send({kind:'start-trousers'},0)).ok,false);
  const kerchief=await send({kind:'start'},0);
  assert.ok(kerchief.ok,kerchief.message);
  now+=TAILOR_MS;
  const unlocked=await send({kind:'collect'},kerchief.revision);
  assert.ok(unlocked.ok,unlocked.message);
  assert.equal(unlocked.snapshot.tailoring?.trousers,undefined);
  assert.equal((await send({kind:'start-trousers'},unlocked.revision,street)).ok,false);
  assert.equal((await store.execute(id,command({kind:'start-trousers'},unlocked.revision,other),table)).ok,false);
  const start=command({kind:'start-trousers'},unlocked.revision);
  const duplicates=await Promise.all([store.execute(id,start,table),store.execute(id,start,table)]);
  assert.ok(duplicates.every(reply=>reply.ok),duplicates.map(reply=>reply.message).join('\n'));
  assert.equal(duplicates.filter(reply=>reply.replayed).length,1);
  const pending=await store.snapshot(id);
  assert.equal(pending.workshop.inventory.supplies,1);
  assert.equal(pending.tailoring?.trousers?.readyAt,now+TROUSERS_MS);
  assert.deepEqual(pending.workshop.job,bench);
  assert.equal((await send({kind:'start-shirt'},pending.workshop.revision)).ok,false);
  assert.equal((await send({kind:'wear-trousers',wear:true},pending.workshop.revision,street)).ok,false);
  now+=TROUSERS_MS-1;
  assert.equal((await send({kind:'collect-trousers'},pending.workshop.revision)).ok,false);
  now++;
  const collected=await send({kind:'collect-trousers'},pending.workshop.revision);
  assert.ok(collected.ok,collected.message);
  const dyed=await send({kind:'dye-trousers',dye:'brick'},collected.revision);
  assert.ok(dyed.ok,dyed.message);
  assert.equal(wornTrousers(dyed.snapshot.tailoring?.trousers),undefined);
  assert.equal((await send({kind:'dye-trousers',dye:'oat'},dyed.revision,street)).ok,false);
  const worn=await send({kind:'wear-trousers',wear:true},dyed.revision,street);
  assert.ok(worn.ok,worn.message);
  const restarted=await new TownStore(pool,{now:()=>now}).snapshot(id);
  assert.equal(wornTrousers(restarted.tailoring?.trousers),'brick');
  assert.equal(restarted.tailoring?.shirt,undefined);
  assert.equal((await store.snapshot(other)).tailoring,null);
  const packed=await send({kind:'wear-trousers',wear:false},worn.revision,street);
  assert.ok(packed.ok,packed.message);
  assert.equal(packed.snapshot.tailoring?.trousers?.dye,'brick');
  assert.equal(wornTrousers(packed.snapshot.tailoring?.trousers),undefined);
  assert.equal(packed.snapshot.workshop.inventory.supplies,1);
  assert.deepEqual(packed.snapshot.workshop.job,bench);
 }finally{
  await pool.query('delete from ih2.players where id=any($1)',[[id,other]]);
  await pool.end();
 }
});

test('Copperwork Gloves require confirmed gold edging and survive collection, dye and wear without duplicate charges',{skip:!target,timeout:15_000},async()=>{
 const pool=database(target);
 const id='copperwork-glove-tailor',other='copperwork-glove-neighbor';
 let now=Date.UTC(2026,11,3,17);
 const store=new TownStore(pool,{now:()=>now});
 const table={room:'workshop',position:SEWING_TABLE.point} as const;
 const street={room:'square',position:{x:24,y:25}} as const;
 const command=(action:TailoringAction,revision:number,expectedPlayerId=id)=>
  ({kind:'tailoring',id:randomUUID(),action,expectedRevision:revision,expectedPlayerId});
 const send=(action:TailoringAction,revision:number,position:typeof table|typeof street=table)=>
  store.execute(id,command(action,revision),position);
 try{
  await migrate(pool);
  const resident=await store.ensurePlayer(id);
  await store.ensurePlayer(other);
  const job={recipe:'bridge-kit',startedAt:now,readyAt:now+12*3600_000};
  await pool.query('update ih2.players set workshop=$2 where id=$1',[id,{
   ...resident.workshop,job,inventory:{...resident.workshop.inventory,supplies:5},
  }]);
  assert.equal((await send({kind:'start-gloves'},0)).ok,false);
  const kerchief=await send({kind:'start'},0);
  assert.ok(kerchief.ok,kerchief.message);
  now+=TAILOR_MS;
  const cut=await send({kind:'collect'},kerchief.revision);
  assert.ok(cut.ok,cut.message);
  assert.equal((await send({kind:'start-gloves'},cut.revision)).ok,false);
  const edging=await send({kind:'start-edging'},cut.revision);
  assert.ok(edging.ok,edging.message);
  now+=FINISHING_MS;
  const gold=await send({kind:'collect-edging'},edging.revision);
  assert.ok(gold.ok,gold.message);
  assert.equal((await send({kind:'start-gloves'},gold.revision,street)).ok,false);
  assert.equal((await store.execute(id,command({kind:'start-gloves'},gold.revision,other),table)).ok,false);
  const start=command({kind:'start-gloves'},gold.revision);
  const duplicates=await Promise.all([store.execute(id,start,table),store.execute(id,start,table)]);
  assert.ok(duplicates.every(reply=>reply.ok));
  assert.equal(duplicates.filter(reply=>reply.replayed).length,1);
  const pending=await store.snapshot(id);
  assert.equal(pending.workshop.inventory.supplies,gold.snapshot.workshop.inventory.supplies-GLOVES_COST);
  assert.equal(pending.tailoring?.gloves?.readyAt,now+GLOVES_MS);
  assert.deepEqual(pending.workshop.job,job);
  assert.equal((await send({kind:'start-trousers'},pending.workshop.revision)).ok,false);
  assert.equal((await send({kind:'wear-gloves',wear:true},pending.workshop.revision,street)).ok,false);
  now+=GLOVES_MS-1;
  assert.equal((await send({kind:'collect-gloves'},pending.workshop.revision)).ok,false);
  now++;
  const gloves=await send({kind:'collect-gloves'},pending.workshop.revision);
  assert.ok(gloves.ok,gloves.message);
  assert.equal((await send({kind:'dye-gloves',dye:'ink'},gloves.revision,street)).ok,false);
  const colored=await send({kind:'dye-gloves',dye:'plum'},gloves.revision);
  assert.ok(colored.ok,colored.message);
  const worn=await send({kind:'wear-gloves',wear:true},colored.revision,street);
  assert.ok(worn.ok,worn.message);
  const restored=await new TownStore(pool,{now:()=>now}).snapshot(id);
  assert.equal(wornGloves(restored.tailoring?.gloves),'plum');
  assert.equal((await store.snapshot(other)).tailoring,null);
  const packed=await send({kind:'wear-gloves',wear:false},worn.revision,street);
  assert.ok(packed.ok,packed.message);
  assert.deepEqual(packed.snapshot.tailoring?.gloves,{...restored.tailoring?.gloves,wear:false});
  assert.equal(packed.snapshot.workshop.inventory.supplies,pending.workshop.inventory.supplies);
  assert.deepEqual(packed.snapshot.workshop.job,job);
 }finally{
  await pool.query('delete from ih2.players where id=any($1)',[[id,other]]);
  await pool.end();
 }
});

test('Catalog Apron requires two distinct crafts and swaps with a coat without losing either item',{skip:!target,timeout:15_000},async()=>{
 const pool=database(target);
 const resident='catalog-apron-crafter',guest='catalog-apron-guest';
 let now=Date.UTC(2026,11,3,20);
 const store=new TownStore(pool,{now:()=>now});
 const table={room:'workshop',position:SEWING_TABLE.point} as const;
 const bench={room:'workshop',position:{x:5,y:5}} as const;
 const street={room:'square',position:{x:24,y:25}} as const;
 const sewing=(action:TailoringAction,expectedRevision:number,expectedPlayerId=resident)=>
  ({kind:'tailoring',id:randomUUID(),action,expectedRevision,expectedPlayerId});
 async function doSew(action:TailoringAction,place:typeof table|typeof street=table){
  const {workshop}=await store.snapshot(resident);
  return store.execute(resident,sewing(action,workshop.revision),place);
 }
 async function craft(kind:string,args:Record<string,unknown>={}){
  const {workshop}=await store.snapshot(resident);
  const result=await store.execute(resident,{kind,id:randomUUID(),expectedRevision:workshop.revision,...args},bench);
  assert.ok(result.ok,result.message);
 }
 try{
  await migrate(pool);
  const original=await store.ensurePlayer(resident);
  await store.ensurePlayer(guest);
  await pool.query('update ih2.players set workshop=$2 where id=$1',[resident,{
   ...original.workshop,inventory:{scrap:8,timber:13,supplies:15},
  }]);
  await craft('craft',{recipe:'planter'});
  now+=5000;
  await craft('claim');
  await craft('place',{prop:'planter',slot:'south-west'});
  for(const [start,ready,collect] of [
   ['start',TAILOR_MS,'collect'],['start-edging',FINISHING_MS,'collect-edging'],
   ['start-hanging',NOTICE_HANGING_MS,'collect-hanging'],['start-coat',WORKSHOP_COAT_MS,'collect-coat'],
  ] as const){
   assert.ok((await doSew({kind:start})).ok);
   now+=ready;
   assert.ok((await doSew({kind:collect})).ok);
  }
  const wearCoat={kind:'style-coat',dye:'oxide',wear:true} as const;
  assert.ok((await doSew(wearCoat,street)).ok);
  for(const [recipe,duration] of [[BOOT_RACK_ID,BOOT_RACK_RECIPE.durationMs],[BENCH_ID,BENCH_RECIPE.durationMs]] as const){
   const denied=await doSew({kind:'start-apron'});
   assert.equal(denied.message,'Craft two different furnishings after your first planter.');
   await craft('craft',{recipe});
   now+=duration;
   await craft('claim');
  }
  await craft('craft',{recipe:'bridge-kit'});
  const before=await store.snapshot(resident);
  const start=sewing({kind:'start-apron'},before.workshop.revision);
  assert.equal((await store.execute(resident,sewing({kind:'start-apron'},before.workshop.revision,guest),table)).ok,false);
  assert.equal((await store.execute(resident,sewing({kind:'start-apron'},before.workshop.revision),street)).ok,false);
  const paid=await Promise.all([store.execute(resident,start,table),store.execute(resident,start,table)]);
  assert.ok(paid.every(result=>result.ok));
  assert.equal(paid.filter(result=>result.replayed).length,1);
  const pending=await store.snapshot(resident);
  assert.equal(pending.workshop.inventory.supplies,before.workshop.inventory.supplies-APRON_COST);
  assert.equal(pending.tailoring?.apron?.readyAt,now+APRON_MS);
  assert.deepEqual(pending.workshop.job,before.workshop.job);
  assert.equal((await doSew({kind:'start-shirt'})).ok,false);
  now+=APRON_MS-1;
  assert.equal((await doSew({kind:'collect-apron'})).ok,false);
  assert.equal((await doSew({kind:'wear-apron',wear:true},street)).ok,false);
  now++;
  assert.equal((await doSew({kind:'collect-apron'},street)).ok,false);
  const collected=await doSew({kind:'collect-apron'});
  assert.ok(collected.ok,collected.message);
  assert.equal(collected.snapshot.tailoring?.apron?.wear,false);
  const worn=await doSew({kind:'wear-apron',wear:true},street);
  assert.ok(worn.ok,worn.message);
  assert.equal(wornWorkshopOuterwear(worn.snapshot.tailoring),'catalog-apron');
  assert.deepEqual(worn.snapshot.tailoring?.coat,{...before.tailoring?.coat,wear:false});
  assert.equal((await store.snapshot(guest)).tailoring,null);
  const reverted=await doSew(wearCoat,street);
  assert.ok(reverted.ok,reverted.message);
  const reopened=await new TownStore(pool,{now:()=>now}).snapshot(resident);
  assert.equal(wornWorkshopOuterwear(reopened.tailoring),'oxide');
  assert.deepEqual(reopened.tailoring?.apron,{...worn.snapshot.tailoring?.apron,wear:false});
  assert.deepEqual(reopened.workshop.job,before.workshop.job);
  assert.deepEqual(reopened.workshop.inventory,pending.workshop.inventory);
 }finally{
  await pool.query('delete from ih2.players where id=any($1)',[[resident,guest]]);
  await pool.end();
 }
});

test('Field dressing shares sewing capacity, then debits only together with confirmed dungeon healing',
 {skip:!target,timeout:20_000},async()=>{
 const owner='dressing-'+randomUUID().slice(0,8),pool=database(target);
 let now=Date.UTC(2026,11,4,16);
 const store=new TownStore(pool,{now:()=>now});
 const gear=new FieldStore(pool);
 const field=new SharedField(gear,'isolated-dressing-sewing');
 const lower=new LowerWorksStore(pool);
 const depths=()=>new LowerWorksOuting(lower,gear,'isolated-dressing-outing',()=>{},new CollectorDialStore(pool,'isolated-field-dressing-dial-fixture'),()=>{});
 const table={room:'workshop',position:SEWING_TABLE.point} as const;
 const square={room:'square',position:{x:24,y:25}} as const;
 const quiet={room:LOWER_ROOMS[0],position:START} as const;
 const atMite={room:LOWER_ROOMS[0],position:{x:miteOrigin.x-1,y:miteOrigin.y}} as const;
 const order=(action:SharedFieldAction,revision:number)=>
  ({id:randomUUID(),revision,kind:'station' as const,action,expectedPlayerId:owner});
 const sew=(kind:'start'|'collect'|'start-shirt',expectedRevision:number)=>store.execute(owner,{
  id:randomUUID(),kind:'tailoring',expectedPlayerId:owner,expectedRevision,action:{kind},
 },table);
 try{
  if(disposable&&new URL(target!).port==='56371'){
   const result=await pool.query("select current_setting('data_directory') as directory, current_database() as name");
   assert.equal(result.rows[0].name,'ih2_test');
   assert.equal(realpathSync(result.rows[0].directory),realpathSync(disposable));
  }
  await migrate(pool);
  const resident=await store.ensurePlayer(owner,'Fictional Dressing Tailor');
  await store.savePosition(owner,table);
  const bench={recipe:'bridge-kit',startedAt:now,readyAt:now+12*3600_000};
  await pool.query('update ih2.players set workshop=$2 where id=$1',[owner,{
   ...resident.workshop,job:bench,inventory:{scrap:0,timber:0,supplies:3},
  }]);
  assert.equal((await field.input(owner,table,order('start-field-dressing',0),now,true)).ok,false);
  assert.equal((await store.snapshot(owner)).workshop.inventory.supplies,3);
  const surveyed={...freshPumpworks(),revision:1,rod:'equipped',satchel:'carried',reported:true,cleared:true};
  await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[owner,surveyed]);
  field.invalidate(owner);
  assert.equal((await field.input(owner,square,order('start-field-dressing',1),now,true)).ok,false);
  const kerchief=await sew('start',0);
  assert.ok(kerchief.ok,kerchief.message);
  assert.match((await field.input(owner,table,order('start-field-dressing',1),now,true)).message,/current sewing order/);
  now+=TAILOR_MS;
  assert.ok((await sew('collect',kerchief.revision)).ok);
  const start=order('start-field-dressing',1),begun=await field.input(owner,table,start,now,true);
  assert.ok(begun.ok,begun.message);
  assert.equal((await field.input(owner,table,start,now,true)).replayed,true);
  const paid=await store.snapshot(owner);
  assert.equal(paid.workshop.inventory.supplies,1);
  assert.deepEqual(begun.view.state.fieldDressing,{phase:'working',startedAt:now,readyAt:now+FIELD_DRESSING_TIME});
  assert.equal(begun.view.state.tradePractice,undefined);
  assert.match((await sew('start-shirt',paid.workshop.revision)).message,/Collect the Field dressing/);
  now+=FIELD_DRESSING_TIME-1;
  const collect=order('collect-field-dressing',begun.view.state.revision);
  assert.equal((await field.input(owner,table,collect,now,true)).ok,false);
  now++;
  assert.equal((await field.input(owner,square,collect,now,true)).ok,false);
  const packed=await field.input(owner,table,collect,now,true);
  assert.ok(packed.ok,packed.message);
  assert.equal((await new FieldStore(pool).read(owner)).state.fieldDressing?.phase,'packed');
  assert.equal((await new FieldStore(pool).read(owner)).state.tradePractice?.tailoring,1);
  const relayed=await field.input(owner,table,collect,now,true);
  assert.equal(relayed.replayed,true);
  assert.equal(relayed.view.state.tradePractice?.tailoring,1);
  assert.equal((await store.snapshot(owner)).workshop.inventory.supplies,1);

  await store.savePosition(owner,quiet);
  const request={kind:'use-field-dressing' as const,id:randomUUID(),expectedRevision:0,expectedPlayerId:owner};
  assert.match((await depths().input(owner,quiet,request,now,true)).message,/Health is full/);
  const before={...freshLowerProgress(),revision:1,health:FIELD_HEALTH-3};
  await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2)',[owner,before]);
  const active=depths();
  assert.ok((await active.tick(owner,atMite,now)).enemy);
  assert.match((await active.input(owner,atMite,{...request,expectedRevision:1},now,true)).message,/Leave the fight/);
  assert.match((await depths().input(owner,quiet,request,now,true)).message,/Health changed/);
  // A stale write fails after attempting the inventory debit. The transaction rolls that debit back.
  await assert.rejects(lower.useDressing(owner,{...before,revision:2},quiet.room,FIELD_HEALTH-1,
   {id:randomUUID(),healed:2}),/progress changed/);
  assert.equal((await gear.read(owner)).state.fieldDressing?.phase,'packed');
  assert.deepEqual(await lower.load(owner),before);
  const use={...request,expectedRevision:before.revision};
  const applied=await depths().input(owner,quiet,use,now,true);
  assert.ok(applied.ok,applied.message);
  assert.equal(applied.view.progress.health,FIELD_HEALTH-1);
  assert.equal(applied.view.fieldDressing,undefined);
  assert.equal((await gear.read(owner)).state.fieldDressing,undefined);
  const replay=await depths().input(owner,quiet,use,now+1000,true);
  assert.equal(replay.replayed,true);
  assert.equal(replay.view.progress.health,applied.view.progress.health);
  const after=await store.snapshot(owner);
  assert.equal(after.workshop.inventory.supplies,1);
  assert.deepEqual(after.workshop.job,bench);
 }finally{
  await pool.query('delete from ih2.players where id=$1',[owner]);
  await pool.end();
 }
});
