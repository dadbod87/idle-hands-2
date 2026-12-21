import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {realpathSync} from 'node:fs';
import {test} from 'node:test';
import {database,migrate} from '../server/db.ts';
import {TownStore} from '../server/live-store.ts';
import {SURVEYS} from '../src/game/fieldwork.ts';
import {applyWorkshop,createWorkshop,RECIPES,type WorkshopCommand,type WorkshopState} from '../src/game/live-workshop.ts';
import {TIDE_AWARDS} from '../src/game/quay.ts';
import {MARKET_FAIR_WAIT,marketFairOpen} from '../src/game/market-fair.ts';
import {MARKET_SHELTER,marketProofs,ownsMakersRibbon} from '../src/game/market-shelter.ts';

const target=process.env.IH2_TEST_DATABASE_URL;
const localData=process.env.IH2_GLASSHOUSE_TEMP_DATA;
if(target){
 const url=new URL(target);
 const ci=url.port==='5432'&&process.env.CI==='true'&&/^[a-f0-9]{12,64}$/.test(process.env.IH2_PG_CONTAINER??'');
 const local=url.port==='55434'&&process.env.IH2_PG_CONTAINER==='idle-hands-2-cafe-candidate-pg';
 const native=url.port==='56371'&&localData&&/^\/(?:private\/)?tmp\/ih2-new-db\.[a-zA-Z0-9]+\/data$/.test(localData);
 assert.ok(url.hostname==='127.0.0.1'&&url.pathname==='/ih2_test'&&!url.search&&!url.hash&&(ci||local||native));
}

function progress(now:number,make:boolean,grow:boolean,study:boolean){
 let state=createWorkshop(now);
 const apply=(action:object,at:number)=>{
  const result=applyWorkshop(state,{...action,id:randomUUID(),expectedRevision:state.revision} as WorkshopCommand,at);
  assert.ok(result.ok,result.message);
  state=result.state;
 };
 if(make){
  state.inventory={...RECIPES.planter.cost};
  apply({kind:'craft',recipe:'planter'},now);
  const ready=state.job!.readyAt;
  apply({kind:'claim'},ready);
  apply({kind:'place',slot:'north-west',prop:'planter'},ready);
 }
 if(grow){
  apply({kind:'garden',gardenAction:{action:'plant',bed:0,crop:'radish'}},state.observedAt);
  apply({kind:'garden',gardenAction:{action:'harvest',bed:0}},state.garden.beds[0]!.readyAt);
 }
 if(study){
  for(const station of ['oak','birch'] as const){
   apply({kind:'survey',station,choice:SURVEYS[station].answer},state.observedAt);
  }
 }
 return state;
}

test('Distinct Market makers open one enduring fair and display private ribbons by choice',
 {skip:!target,timeout:15_000},async()=>{
 const pool=database(target),suffix=randomUUID().slice(0,8);
 const owner='market-maker-'+suffix,explorer='market-tree-'+suffix,guest='market-guest-'+suffix;
 let plot:string|undefined;
 const thirdMaker='market-third-'+suffix,fourthMaker='market-fourth-'+suffix;
 let now=Date.UTC(2026,11,4,19);
 const town=new TownStore(pool,{now:()=>now});
 const market={room:'square',position:MARKET_SHELTER.point} as const;
 const afar={room:'square',position:{x:26,y:25}} as const;
 const claim=(expectedPlayerId:string,expectedRevision:number)=>({
  kind:'claim-makers-ribbon',id:randomUUID(),expectedPlayerId,expectedRevision,
 });
 const seed=async(id:string,state:WorkshopState)=>{
  await town.ensurePlayer(id,id);
  await pool.query('update ih2.players set workshop=$2 where id=$1',[id,state]);
  await town.savePosition(id,market);
  return town.snapshot(id);
 };
 try{
  if(localData&&new URL(target!).port==='56371'){
   assert.equal(realpathSync((await pool.query('show data_directory')).rows[0].data_directory),realpathSync(localData));
  }
  await migrate(pool);
  const first=await seed(owner,progress(now-3600_000,true,true,false));
  const second=await seed(explorer,progress(now-3600_000,false,true,true));
  const visitor=await seed(guest,progress(now-3600_000,false,false,true));
  const third=await seed(thirdMaker,progress(now-3600_000,true,false,true));
  const fourth=await seed(fourthMaker,progress(now-3600_000,false,true,true));
  assert.deepEqual(first.marketFair,{makers:0,startedAt:null,readyAt:null});
  assert.deepEqual(marketProofs(first.workshop).filter(proof=>proof.done).map(p=>p.id),['make','grow']);
  assert.deepEqual(marketProofs(second.workshop).filter(proof=>proof.done).map(p=>p.id),['grow','study']);
  assert.equal((await town.execute(guest,claim(guest,visitor.workshop.revision),market)).ok,false);
  assert.equal((await town.execute(guest,claim(owner,visitor.workshop.revision),market)).ok,false);
  assert.equal((await town.execute(owner,claim(owner,first.workshop.revision),afar)).ok,false);

  const request=claim(owner,first.workshop.revision);
  const attempts=await Promise.all([town.execute(owner,request,market),town.execute(owner,request,market)]);
  assert.ok(attempts.every(reply=>reply.ok));
  assert.equal(attempts.filter(reply=>reply.replayed).length,1);
  const awarded=await town.snapshot(owner);
  assert.ok(ownsMakersRibbon(awarded.quest.awarded));
  assert.deepEqual(awarded.workshop.inventory,first.workshop.inventory);
  assert.deepEqual(awarded.workshop.owned,first.workshop.owned);
  assert.deepEqual(awarded.workshop.garden,first.workshop.garden);
  assert.equal((await town.execute(owner,claim(owner,awarded.workshop.revision),market)).ok,false);
  assert.deepEqual(awarded.marketFair,{makers:1,startedAt:null,readyAt:null});
  const simultaneous=await Promise.all([
   town.execute(explorer,claim(explorer,second.workshop.revision),market),
   town.execute(thirdMaker,claim(thirdMaker,third.workshop.revision),market),
  ]);
  assert.ok(simultaneous.every(reply=>reply.ok&&reply.publicChanged));
  const open={makers:3,startedAt:now,readyAt:now+MARKET_FAIR_WAIT};
  assert.deepEqual((await town.snapshot(guest)).marketFair,open);
  assert.equal(marketFairOpen(open,open.readyAt-1),false);
  assert.equal(marketFairOpen(open,open.readyAt),true);
  now+=25_000;
  const late=await town.execute(fourthMaker,claim(fourthMaker,fourth.workshop.revision),market);
  assert.ok(late.ok);
  assert.equal(late.publicChanged,undefined);
  assert.deepEqual((await town.snapshot(fourthMaker)).marketFair,open);
  assert.equal(ownsMakersRibbon((await town.snapshot(guest)).quest.awarded),false);

  plot=(await pool.query('insert into ih2.plots(owner_id,level,placements) values($1,2,$2) returning id::text',
   [owner,createWorkshop(now).placements])).rows[0].id as string;
  const home={room:'home-expanded',homePlotId:plot,position:{x:9,y:11}} as const;
  await town.savePosition(owner,home);
  await town.savePosition(guest,home);
  assert.equal((await town.snapshot(guest)).plots.find(p=>p.id===plot)?.wallDisplay,undefined);
  const show=(revision:number,slot:'entry'|'workroom')=>({
   kind:'display-home-keepsake',plotId:plot,id:randomUUID(),expectedRevision:revision,slot,keepsake:'makers-ribbon',
  });
  assert.equal((await town.execute(guest,show(visitor.workshop.revision,'entry'),home)).ok,false);
  const placed=await town.execute(owner,show(awarded.workshop.revision,'entry'),home);
  assert.ok(placed.ok,placed.message);
  assert.equal((await town.snapshot(guest)).plots.find(p=>p.id===plot)?.wallDisplay,'makers-ribbon');
  const moved=await town.execute(owner,show(placed.revision,'workroom'),home);
  assert.ok(moved.ok,moved.message);
  const reloaded=await new TownStore(pool,{now:()=>now}).snapshot(guest);
  assert.equal(reloaded.plots.find(p=>p.id===plot)?.workroomDisplay,'makers-ribbon');
  assert.equal(reloaded.plots.find(p=>p.id===plot)?.wallDisplay,undefined);
  assert.deepEqual(reloaded.marketFair,open);

  const exhibit=(ownerId:string,revision:number,keepsake:string|null)=>({
   kind:'display-market-exhibit',id:randomUUID(),expectedPlayerId:ownerId,expectedRevision:revision,keepsake,
  });
  await town.savePosition(owner,market);
  await town.savePosition(guest,market);
  const beforeFair=await town.snapshot(owner);
  assert.equal(beforeFair.marketExhibition,undefined);
  assert.match((await town.execute(owner,exhibit(owner,beforeFair.workshop.revision,'makers-ribbon'),market)).message,/has to open/);
  now=open.readyAt;
  assert.deepEqual((await town.snapshot(guest)).marketExhibition,{own:null,display:[]});
  assert.equal((await town.execute(guest,exhibit(guest,visitor.workshop.revision,'collector-gauge'),market)).ok,false);
  assert.equal((await town.execute(guest,exhibit(owner,visitor.workshop.revision,'makers-ribbon'),market)).ok,false);
  assert.equal((await town.execute(owner,exhibit(owner,beforeFair.workshop.revision,'makers-ribbon'),afar)).ok,false);
  const display=exhibit(owner,beforeFair.workshop.revision,'makers-ribbon');
  const posted=await town.execute(owner,display,market);
  assert.ok(posted.ok,posted.message);
  assert.ok(posted.publicChanged);
  assert.ok((await town.execute(owner,display,market)).replayed);
  const visitorView=await new TownStore(pool,{now:()=>now}).snapshot(guest);
  assert.deepEqual(visitorView.marketExhibition,{own:null,display:[{name:owner,keepsake:'makers-ribbon'}]});
  assert.equal(visitorView.plots.find(p=>p.id===plot)?.workroomDisplay,undefined);
  await town.savePosition(guest,home);
  assert.equal((await town.snapshot(guest)).plots.find(p=>p.id===plot)?.workroomDisplay,'makers-ribbon');
  assert.deepEqual(posted.snapshot.workshop.inventory,beforeFair.workshop.inventory);
  const removed=await town.execute(owner,exhibit(owner,posted.revision,null),market);
  assert.ok(removed.ok,removed.message);
  assert.deepEqual((await town.snapshot(guest)).marketExhibition,{own:null,display:[]});
  assert.ok(ownsMakersRibbon((await town.snapshot(owner)).quest.awarded));

  // Even with a ribbon and a house, the exhibit needs three distinct
  // readings by this resident. A neighbor's lamp cannot complete it.
  const attempt=()=>exhibit(owner,removed.revision,'quay-print');
  const seedTide=(player:string,mark:string)=>pool.query(
   'insert into ih2.quest_awards(player_id,quest_id,content_version) values($1,$2,1)',[player,mark]);
  await seedTide(owner,TIDE_AWARDS.wall);
  await seedTide(owner,TIDE_AWARDS.rope);
  await seedTide(guest,TIDE_AWARDS.lamp);
  assert.match((await town.execute(owner,attempt(),market)).message,/Earn this keepsake/);
  await seedTide(owner,TIDE_AWARDS.lamp);
  assert.deepEqual((await town.snapshot(guest)).marketExhibition,{own:null,display:[]});
  const post=attempt();
  const receipt=await town.execute(owner,post,market);
  assert.ok(receipt.ok,receipt.message);
  assert.ok((await town.execute(owner,post,market)).replayed);
  assert.deepEqual((await town.snapshot(guest)).marketExhibition,{own:null,display:[{name:owner,keepsake:'quay-print'}]});
  assert.deepEqual(receipt.snapshot.workshop.inventory,beforeFair.workshop.inventory);
  assert.equal((await town.snapshot(guest)).plots.find(p=>p.id===plot)?.workroomDisplay,'makers-ribbon');
  assert.ok((await town.execute(owner,exhibit(owner,receipt.revision,null),market)).ok);
  assert.deepEqual((await town.snapshot(guest)).marketExhibition,{own:null,display:[]});
 }finally{
  if(plot)await pool.query('delete from ih2.plots where id=$1',[plot]);
  await pool.query('delete from ih2.players where id=any($1)',[[owner,explorer,guest,thirdMaker,fourthMaker]]);
  await pool.end();
 }
});
