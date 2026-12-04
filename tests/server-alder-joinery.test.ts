import {worlds} from '../src/game/world.ts';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {test} from 'node:test';
import {database,migrate} from '../server/db.ts';
import {TownStore} from '../server/live-store.ts';
import {ALDER_DRY_MS,ALDER_RACK,BIRD_BOX_MS,alderOffcuts,emptyAlder,workAlder,type AlderAction} from '../src/game/alder-joinery.ts';
import {MOSSBANK_AWARDS} from '../src/game/mossbank.ts';
import {MOSSBANK_ENTRY,MOSSBANK_ROOM} from '../src/game/mossbank-room.ts';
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

test('The alder rack is reachable and old clocks cannot dry or pay for a piece',()=>{
 assert.ok(canStand('mossbank',ALDER_RACK.point,MOSSBANK_ROOM));
 assert.ok(routeTo('mossbank',MOSSBANK_ENTRY,ALDER_RACK.point,MOSSBANK_ROOM).length>0);
 const take=workAlder(emptyAlder,'take-offcut',2000,1);
 assert.ok('next' in take);
 assert.match(workAlder(take.next,'take-offcut',1999,1).message,/backwards/);
 assert.match(workAlder(take.next,'take-offcut',2000+ALDER_DRY_MS-1,1).message,/drying/);
 assert.match(workAlder(take.next,'start-bird-box',2000+ALDER_DRY_MS,1).message,/two alder/);
});

test('Wren reserves two seasoned offcuts and a Supply exactly once and keeps the completed bird box',
 {skip:!url,timeout:15_000},async()=>{
 const pool=database(url),suffix=randomUUID().slice(0,8),owner='alder-pilot-'+suffix,guest='alder-viewer-'+suffix;
 const firstTime=Date.UTC(2026,11,4,19);
 let now=firstTime;
 const town=new TownStore(pool,{now:()=>now});
 let plotId:string|undefined;
 const rack={room:'mossbank',position:ALDER_RACK.point} as const;
 const wrong={room:'mossbank',position:MOSSBANK_ENTRY} as const;
 const dto=(expectedPlayerId:string,action:AlderAction,expectedRevision:number)=>({
  id:randomUUID(),kind:'mossbank-alder',expectedPlayerId,action,expectedRevision,
 });
 try{
  await verifyDisposableNative(pool,url!,'ih2_test');
  await migrate(pool);
  await pool.query("update ih2.bridge set contributed=3,phase='open',grandfathered=true where id=1");
  const start=await town.ensurePlayer(owner,'Alder Surveyor');
  const supply={...start.workshop,inventory:{...start.workshop.inventory,supplies:1}};
  await pool.query('update ih2.players set workshop=$2 where id=$1',[owner,supply]);
  await town.ensurePlayer(guest,'Alder Visitor');
  await town.savePosition(owner,rack);
  await town.savePosition(guest,rack);
  assert.match((await town.execute(owner,dto(owner,'take-offcut',0),rack)).message,/Finish Wren’s/);
  await pool.query('insert into ih2.quest_awards(player_id,quest_id,content_version) values($1,$2,1)',[owner,MOSSBANK_AWARDS.finish]);
  assert.equal((await town.execute(owner,dto(owner,'take-offcut',0),wrong)).ok,false);
  assert.equal((await town.execute(guest,dto(owner,'take-offcut',0),rack)).ok,false);
  const take=dto(owner,'take-offcut',0);
  const concurrent=await Promise.all([town.execute(owner,take,rack),town.execute(owner,take,rack)]);
  assert.ok(concurrent.every(r=>r.ok));
  assert.equal(concurrent.filter(r=>r.replayed).length,1);
  const first=concurrent[0];
  assert.equal(alderOffcuts(first.snapshot.alderJoinery!),1);
  now=firstTime+ALDER_DRY_MS-1;
  assert.equal((await town.execute(owner,dto(owner,'take-offcut',first.revision),rack)).ok,false);
  now++;
  const second=await town.execute(owner,dto(owner,'take-offcut',first.revision),rack);
  assert.ok(second.ok,second.message);
  assert.equal(alderOffcuts(second.snapshot.alderJoinery!),2);
  const order=dto(owner,'start-bird-box',second.revision);
  const placed=await town.execute(owner,order,rack);
  assert.ok(placed.ok,placed.message);
  assert.equal(placed.snapshot.workshop.inventory.supplies,0);
  assert.equal(alderOffcuts(placed.snapshot.alderJoinery!),0);
  assert.equal((await town.execute(owner,order,rack)).snapshot.workshop.inventory.supplies,0);
  const startsAt=placed.snapshot.alderJoinery!.started!;
  now=startsAt+BIRD_BOX_MS-1;
  assert.equal((await town.execute(owner,dto(owner,'collect-bird-box',placed.revision),rack)).ok,false);
  now++;
  const collected=await town.execute(owner,dto(owner,'collect-bird-box',placed.revision),rack);
  assert.ok(collected.ok,collected.message);
  assert.equal(collected.snapshot.alderJoinery!.collected,now);
  assert.equal((await town.execute(owner,dto(owner,'collect-bird-box',collected.revision),rack)).ok,false);
  assert.equal((await town.snapshot(guest)).alderJoinery,undefined);
  assert.deepEqual((await new TownStore(pool,{now:()=>now}).snapshot(owner)).alderJoinery,collected.snapshot.alderJoinery);

  plotId=(await pool.query('insert into ih2.plots(owner_id,level,placements) values($1,1,$2) returning id::text',
   [owner,start.workshop.placements])).rows[0].id as string;
  const registry={room:'square',position:worlds.square.stops.find(site=>site.id==='plot')!.point} as const;
  await town.savePosition(owner,registry);
  await town.savePosition(guest,registry);
  const mount=(expectedPlayerId:string,expectedRevision:number,enable:boolean)=>({
   kind:'mount-alder-bird-box',id:randomUUID(),expectedPlayerId,expectedRevision,plotId,mount:enable,
  });
  assert.equal((await town.snapshot(guest)).plots.find(plot=>plot.ownerId===owner)?.birdBox,undefined);
  assert.equal((await town.execute(guest,mount(guest,0,true),registry)).ok,false);
  assert.equal((await town.execute(owner,mount(owner,collected.revision,true),rack)).ok,false);
  const on=await town.execute(owner,mount(owner,collected.revision,true),registry);
  assert.ok(on.ok,on.message);
  assert.equal((await new TownStore(pool,{now:()=>now}).snapshot(guest)).plots.find(plot=>plot.ownerId===owner)?.birdBox,true);
  assert.deepEqual(on.snapshot.workshop.inventory,collected.snapshot.workshop.inventory);
  const off=await town.execute(owner,mount(owner,on.revision,false),registry);
  assert.ok(off.ok,off.message);
  assert.equal((await town.snapshot(guest)).plots.find(plot=>plot.ownerId===owner)?.birdBox,undefined);
  assert.equal(off.snapshot.alderJoinery?.collected,collected.snapshot.alderJoinery?.collected);
 }finally{
  if(plotId)await pool.query('delete from ih2.plots where id=$1',[plotId]);
  await pool.query('delete from ih2.players where id=any($1)',[[owner,guest]]);
  await pool.end();
 }
});
