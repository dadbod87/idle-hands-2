import {createWorkshop} from '../src/game/live-workshop.ts';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {test} from 'node:test';
import {database,migrate} from '../server/db.ts';
import {TownStore} from '../server/live-store.ts';
import {freshLowerProgress} from '../src/game/lower-pumpworks.ts';
import {LANDING_BENCH,LOWER_WORLDS} from '../src/game/lower-pumpworks-room.ts';
import {ANNEX_STOPS,emptyAnnex,workSurveyAnnex,type AnnexAction} from '../src/game/survey-annex.ts';
import {canStand,routeTo} from '../src/game/world.ts';
import {isDisposableNative,verifyDisposableNative} from './helpers/native-sql-scope.ts';

const url=process.env.IH2_TEST_DATABASE_URL;
if(url){
 const target=new URL(url);
 const container=process.env.IH2_PG_CONTAINER??'';
 const ci=target.port==='5432'&&process.env.CI==='true'&&/^[a-f0-9]{12,64}$/.test(container);
 const local=target.port==='55434'&&container==='idle-hands-2-cafe-candidate-pg';
 assert.ok(target.hostname==='127.0.0.1'&&target.pathname==='/ih2_test'&&!target.search&&!target.hash&&(ci||local||isDisposableNative(target)));
}

test('The Stores spur has a walkable round trip to each Annex station',()=>{
 const room='pumpworks-depths',geometry=LOWER_WORLDS[room];
 for(const stop of Object.values(ANNEX_STOPS)){
  assert.ok(canStand(room,stop.point,geometry));
  assert.ok(routeTo(room,LANDING_BENCH.point,stop.point,geometry).length>0);
  assert.ok(routeTo(room,stop.point,LANDING_BENCH.point,geometry).length>0);
 }
 assert.match(workSurveyAnnex(emptyAnnex,'intake',false).message,/Chart/);
 assert.match(workSurveyAnnex(emptyAnnex,'permit',true).message,/first/);
});

test('Chart owners can set two Annex wheels and claim exactly one private permit',
 {skip:!url,timeout:15_000},async()=>{
 const pool=database(url),now=Date.UTC(2026,11,4,19),id=randomUUID().slice(0,8);
 const owner='annex-owner-'+id,visitor='annex-guest-'+id;
 const town=new TownStore(pool,{now:()=>now});
 const room='pumpworks-depths' as const;
 let plot:string|undefined;
 const move=async(player:string,action:AnnexAction)=>{
  const at={room,position:ANNEX_STOPS[action].point};
  await town.savePosition(player,at);
  return at;
 };
 const request=(expectedPlayerId:string,action:AnnexAction,expectedRevision:number)=>({
  kind:'survey-annex',id:randomUUID(),expectedPlayerId,expectedRevision,action,
 });
 try{
  await verifyDisposableNative(pool,url!,'ih2_test');
  await migrate(pool);
  await town.ensurePlayer(owner,'Surveyor');
  await town.ensurePlayer(visitor,'Visitor');
  const atIntake=await move(owner,'intake');
  const atDesk=await move(visitor,'permit');
  const before=await town.snapshot(owner);
  const guest=await town.snapshot(visitor);

  assert.match((await town.execute(owner,request(owner,'intake',before.workshop.revision),atIntake)).message,/Archive Waterline Chart/);
  await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2)',[owner,{
   ...freshLowerProgress(),crawlerCleared:true,archiveClaim:randomUUID(),
  }]);
  assert.match((await town.execute(owner,request(owner,'drain',before.workshop.revision),atIntake)).message,/Walk to/);

  const intake=request(owner,'intake',before.workshop.revision);
  const retries=await Promise.all([town.execute(owner,intake,atIntake),town.execute(owner,intake,atIntake)]);
  assert.ok(retries.every(reply=>reply.ok));
  assert.equal(retries.filter(reply=>reply.replayed).length,1);
  assert.deepEqual(retries[0].snapshot.surveyAnnex,{intake:true,drain:false,permit:false});

  const ownerDesk=await move(owner,'permit');
  assert.match((await town.execute(owner,request(owner,'permit',retries[0].revision),ownerDesk)).message,/wheels first/);
  assert.equal((await town.execute(visitor,request(owner,'permit',guest.workshop.revision),atDesk)).ok,false);
  const atDrain=await move(owner,'drain');
  const drain=await town.execute(owner,request(owner,'drain',retries[0].revision),atDrain);
  assert.ok(drain.ok,drain.message);
  assert.equal((await move(owner,'permit')).room,room);
  const award=await town.execute(owner,request(owner,'permit',drain.revision),ownerDesk);
  assert.ok(award.ok,award.message);
  assert.deepEqual(award.snapshot.workshop.inventory,before.workshop.inventory);
  assert.deepEqual(award.snapshot.workshop.owned,before.workshop.owned);
  assert.deepEqual((await new TownStore(pool,{now:()=>now}).snapshot(owner)).surveyAnnex,
   {intake:true,drain:true,permit:true});
  assert.equal((await town.snapshot(visitor)).surveyAnnex,undefined);
  assert.equal((await town.execute(owner,request(owner,'permit',award.revision),ownerDesk)).ok,false);

  plot=(await pool.query('insert into ih2.plots(owner_id,level,placements) values($1,2,$2) returning id::text',
   [owner,createWorkshop(now).placements])).rows[0].id as string;
  const home={room:'home-expanded',homePlotId:plot,position:{x:9,y:11}} as const;
  const hang=(revision:number,slot:'entry'|'workroom')=>({
   kind:'display-home-keepsake',plotId:plot,id:randomUUID(),expectedRevision:revision,slot,keepsake:'drainage-permit',
  });
  await town.savePosition(owner,home);
  await town.savePosition(visitor,home);
  assert.equal((await town.snapshot(visitor)).plots.find(plot=>plot.ownerId===owner)?.wallDisplay,undefined);
  assert.equal((await town.execute(visitor,hang(guest.workshop.revision,'entry'),home)).ok,false);
  const displayed=await town.execute(owner,hang(award.revision,'entry'),home);
  assert.ok(displayed.ok,displayed.message);
  assert.equal((await town.snapshot(visitor)).plots.find(plot=>plot.ownerId===owner)?.wallDisplay,'drainage-permit');
  const moved=await town.execute(owner,hang(displayed.revision,'workroom'),home);
  assert.ok(moved.ok,moved.message);
  assert.equal((await town.snapshot(visitor)).plots.find(plot=>plot.ownerId===owner)?.workroomDisplay,'drainage-permit');
  assert.equal((await town.snapshot(visitor)).plots.find(plot=>plot.ownerId===owner)?.wallDisplay,undefined);
 }finally{
  if(plot)await pool.query('delete from ih2.plots where id=$1',[plot]);
  await pool.query('delete from ih2.players where id=any($1)',[[owner,visitor]]);
  await pool.end();
 }
});
