import {MOSSBANK_AWARDS} from '../src/game/mossbank.ts';
import {STORMGLASS_ORDER_MS} from '../src/game/stormglass-caster.ts';
import {REPEATER_ORDER_MS,REPEATER_RELOAD_MS} from '../src/game/hedgerow-repeater.ts';
import {PLATE_COST,PLATE_HOUR,PLATE_REFIT_COST} from '../src/game/sluicekeepers-plate.ts';
import {LANTERN_MATERIALS,LANTERN_MS,NIGHT_LANTERN_COST,NIGHT_LANTERN_MS} from '../src/game/field-lantern.ts';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {realpathSync} from 'node:fs';
import {test} from 'node:test';
import {setTimeout as delay} from 'node:timers/promises';
import {database,migrate} from '../server/db.ts';
import {createTownServer} from '../server/http.ts';
import {FieldStore,applyDungeonContact,recordDungeonPractice} from '../server/field-store.ts';
import {TownStore,type TownPosition} from '../server/live-store.ts';
import {FORGE_ORDER_MS} from '../src/game/forge-order.ts';
import {FINISHING_MS} from '../src/game/trade-practice.ts';
import {freshLowerProgress,type LowerView} from '../src/game/lower-pumpworks.ts';
import {RECIPIENT_IDS} from '../src/game/commission.ts';
import {LANDING_BENCH,LOWER_ROOMS} from '../src/game/lower-pumpworks-room.ts';
import {freshPumpworks,smithingRank} from '../src/game/pumpworks.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import {PUMPWORKS_DOOR,PUMPWORKS_ENTRY,PUMPWORKS_SAFE_BENCH,PRACTICE_BELL} from '../src/game/pumpworks-room.ts';
import {FIRST_AID_CHECKPOINT,type SharedFieldInput,type SharedFieldReply,type SharedFieldView} from '../src/game/shared-field.ts';
import {routeTo,worlds,WORKSHOP_FRONT,SHARED_FIRST_AID_STOPS,type Point,type Room} from '../src/game/world.ts';

const target=process.env.IH2_TEST_DATABASE_URL;
const nativeData=process.env.IH2_GLASSHOUSE_TEMP_DATA;
if(target){
 const u=new URL(target);
 const ci=process.env.CI==='true'&&u.port==='5432'&&/^[a-f0-9]{12,64}$/.test(process.env.IH2_PG_CONTAINER??'');
 const local=u.port==='55434'&&process.env.IH2_PG_CONTAINER==='idle-hands-2-cafe-candidate-pg';
 const native=u.port==='56371'&&nativeData&&/^\/(?:private\/)?tmp\/ih2-new-db\.[a-zA-Z0-9]+\/data$/.test(nativeData);
 assert.ok(u.hostname==='127.0.0.1'&&u.pathname==='/ih2_test'&&!u.search&&!u.hash&&(ci||local||native),
  'Shared combat tests require the dedicated disposable town database.');
}

test('Shared Pumpworks verifies hits from its own room, feet, clock and encounter, then keeps each resident’s result',
 {skip:!target,timeout:45000},async()=>{
 const pool=database(target);
 let now=Date.UTC(2026,10,25,21),transportAt=0;
 const store=new TownStore(pool,{now:()=>now});
 const start=()=>createTownServer({pool,secret:'isolated-shared-pumpworks-check-key',now:()=>now,transportNow:()=>transportAt,port:0});
 let app=start(),base:string;
 const streams:AbortController[]=[];
 const events:Record<string,SharedFieldView[]>={aster:[],bea:[]};
 const ids=['aster','bea'] as const;
 type Member=typeof ids[number];
 const cookies={} as Record<Member,string>;
 const feet:Record<Member,Point>={aster:{...PUMPWORKS_ENTRY},bea:{...PUMPWORKS_ENTRY}};
 async function request(member:Member,path:string,body?:unknown){
  transportAt+=150;
  return fetch(base+'/api/town/'+path,{
   method:body===undefined?'GET':'POST',headers:{'X-IH2-Schema':TOWN_SCHEMA,
    ...(body===undefined?{}:{Origin:base,'Content-Type':'application/json'}),Cookie:cookies[member]??''},
   body:body===undefined?undefined:JSON.stringify(body),
  });
 }
 async function login(member:Member){
  const response=await request(member,'login',{fixtureId:member});
  assert.equal(response.status,200);
  cookies[member]=response.headers.get('set-cookie')!.split(';')[0]!;
 }
 async function stream(member:Member){
  const stop=new AbortController();streams.push(stop);
  const response=await fetch(base+'/api/town/events?schema='+TOWN_SCHEMA,{headers:{Cookie:cookies[member]},signal:stop.signal});
  assert.equal(response.status,200);
  const reader=response.body!.getReader(),decoder=new TextDecoder();
  void (async()=>{
   let pending='';
   while(true){
    const result=await reader.read();
    if(result.done)return;
    pending+=decoder.decode(result.value,{stream:true});
    let edge:number;
    while((edge=pending.indexOf('\n\n'))!==-1){
     const frame=pending.slice(0,edge);pending=pending.slice(edge+2);
     if(frame.startsWith('event: field\n'))events[member].push(JSON.parse(frame.split('\ndata: ')[1]!) as SharedFieldView);
    }
   }
  })().catch(()=>{});
  return stop;
 }
 async function view(member:Member){
  const response=await request(member,'field');assert.equal(response.status,200);
  return (await response.json()).view as SharedFieldView;
 }
 async function send(member:Member,action:SharedFieldInput){
  const response=await request(member,'field',action);assert.equal(response.status,200,JSON.stringify(await response.clone().json()));
  return await response.json() as SharedFieldReply;
 }
 const station=async(member:Member,action:Extract<SharedFieldInput,{kind:'station'}>['action'],current?:SharedFieldView)=>send(member,{
  id:randomUUID(),kind:'station',revision:(current??await view(member)).state.revision,action,
 });
 const use=(current:SharedFieldView,action:'attack'|'brace'|'eat'='attack'):SharedFieldInput=>{
  assert.ok(current.encounter);
  return {kind:'combat',id:randomUUID(),revision:current.state.revision,encounter:current.encounter,turn:current.nextTurn,action};
 };
 async function move(member:Member,next:TownPosition){
  now+=145;
  const response=await request(member,'movement',next);
  const result=await response.json();
  if(response.ok)feet[member]=next.position;
  return {status:response.status,result};
 }
 async function walk(member:Member,to:Point,room:Room='pumpworks'){
  const route=routeTo(room,feet[member],to,worlds[room]);
  assert.ok(route.length);
  for(const point of route){
   const prior=feet[member],count=Math.ceil(Math.hypot(point.x-prior.x,point.y-prior.y)/.64);
   for(let i=1;i<=count;i++){
    const placed=await move(member,{room,position:{x:prior.x+(point.x-prior.x)*i/count,y:prior.y+(point.y-prior.y)*i/count}});
    assert.equal(placed.status,200,JSON.stringify(placed.result));
   }
  }
 }
 async function advance(member:Member,stop:(result:SharedFieldView)=>boolean){
  let current=await view(member);
  for(let i=0;i<65&&!stop(current);i++){
   const motion=await move(member,{room:'pumpworks',position:feet[member]});
   if(motion.result.position?.room==='pumpworks')feet[member]=motion.result.position.position;
   assert.ok(motion.status===200||motion.status===409);
   await delay(55);
   current=await view(member);
  }
  assert.ok(stop(current),'The verified field did not reach the expected phase.');
  return current;
 }
 try{
  if(nativeData&&new URL(target!).port==='56371'){
   const result=await pool.query<{directory:string}>('select current_setting(\'data_directory\') as directory');
   assert.equal(realpathSync(result.rows[0]!.directory),realpathSync(nativeData));
  }
  await pool.query('drop schema if exists ih2 cascade;drop schema if exists ih2_meta cascade');
  await migrate(pool);
  for(const id of ids)await store.ensurePlayer(id);
  base='http://127.0.0.1:'+await app.listen();
  for(const id of ids)await login(id);
  assert.equal((await move('aster',{room:'pumpworks',position:PUMPWORKS_ENTRY})).status,409);
  assert.equal((await station('aster','issue')).ok,false);
  // Fresh process seats both fictional residents at a legal exterior approach.
  await app.close();
  for(const id of ids)await store.savePosition(id,{room:'square',position:PUMPWORKS_DOOR.point});
  app=start();base='http://127.0.0.1:'+await app.listen();
  for(const id of ids)await login(id);
  const aStream=await stream('aster');await stream('bea');
  for(const id of ids){
   const entry=await move(id,{room:'pumpworks',position:PUMPWORKS_ENTRY});
   assert.equal(entry.status,200,JSON.stringify(entry.result));
  }
  const aRoom=await view('aster'),bRoom=await view('bea');
  assert.ok(aRoom.encounter&&bRoom.encounter&&aRoom.encounter!==bRoom.encounter);
  assert.equal((await send('bea',use(aRoom))).ok,false);
  await walk('bea',{x:4.55,y:9.6});
  assert.equal((await station('bea','issue')).ok,true);
  assert.equal((await station('bea','borrow-bow')).ok,true);
  await walk('bea',{x:5.7,y:8.1});
  const bow=await send('bea',use(await view('bea')));
  assert.equal(bow.ok,true);
  assert.ok(bow.view.draw?.practice);
  await walk('bea',{x:6.25,y:8.1});
  const released=await advance('bea',entry=>entry.draw===null);
  assert.equal(released.shot,null);
  assert.equal(released.impact,null);
  assert.match(released.message,/Stand still before shooting/);
  assert.equal(released.state.weaponPractice,undefined);
  await walk('bea',{x:5.7,y:8.1});
  assert.ok((await send('bea',use(await view('bea')))).view.draw);
  const rang=await advance('bea',entry=>entry.impact?.kind==='bell');
  assert.ok(rang.shot);
  assert.equal(rang.state.weaponPractice,undefined);
  await walk('aster',{x:4.55,y:9.6});
  const issued=await station('aster','issue');assert.equal(issued.ok,true);
  assert.equal((await station('aster','borrow-vest')).ok,true);
  const before=await view('aster');
  assert.equal((await request('aster','field',{...use(before),damage:999})).status,400);
  assert.equal((await request('aster','field',{...use(before),action:'counter'})).status,400);
  await walk('aster',{x:5.7,y:8.1});
  const bell=await view('aster');
  assert.equal((await send('aster',use(bell))).ok,true);
  assert.deepEqual((await view('aster')).state,bell.state);
  await walk('aster',{x:15.7,y:9.1});
  const opening=await advance('aster',entry=>entry.hopper.phase==='recover');
  assert.ok(opening.state.health<8);
  assert.ok(events.aster.some(entry=>entry.hopper.phase==='windup'&&entry.hopper.aim));
  const strike=use(opening);
  const outcomes=await Promise.all([send('aster',strike),send('aster',strike)]);
  assert.equal(outcomes.filter(result=>result.ok&&!result.replayed).length,1);
  assert.equal(outcomes.filter(result=>result.ok&&result.replayed).length,1);
  const trained=await view('aster');
  assert.equal(trained.state.weaponPractice?.rod,2);
  assert.equal(trained.state.fight?.health,5);
  assert.equal((await view('bea')).state.weaponPractice,undefined);
  assert.ok(events.bea.every(entry=>entry.playerId==='bea'));
  aStream.abort();await delay(140);
  const retired=await view('aster');
  assert.equal(retired.state.fight,null);
  assert.equal(retired.state.weaponPractice?.rod,2);
  assert.notEqual(retired.encounter,trained.encounter);
  await stream('aster');
  assert.equal((await send('aster',{...strike,id:randomUUID(),revision:retired.state.revision})).ok,false);
  const defeated=await advance('aster',entry=>entry.state.recovering);
  assert.deepEqual(defeated.returnTo,FIRST_AID_CHECKPOINT);
  assert.equal(defeated.encounter,null);
  assert.deepEqual((await store.snapshot('aster')).position,FIRST_AID_CHECKPOINT);
  assert.deepEqual((await (await request('aster','snapshot')).json()).snapshot.position,FIRST_AID_CHECKPOINT);
  assert.equal((await move('aster',{room:'square',position:WORKSHOP_FRONT})).status,409);
  for(const s of streams)s.abort();
  await app.close();
  app=start();base='http://127.0.0.1:'+await app.listen();
  await login('aster');
  const asleep=await view('aster');
  assert.deepEqual(asleep.returnTo,FIRST_AID_CHECKPOINT);
  assert.equal(asleep.inRoom,false);
  assert.equal(asleep.state.recovering,true);
  const wake={id:randomUUID(),kind:'station',action:'wake',revision:asleep.state.revision,expectedPlayerId:'aster'} as const;
  const waking=await send('aster',wake);
  assert.equal(waking.ok,true);
  assert.equal(waking.view.inRoom,false);
  assert.equal(waking.view.state.health,8);
  assert.equal((await send('aster',wake)).replayed,true);
  const restored=await view('aster');
  assert.equal(restored.returnTo,null);
  assert.equal(restored.state.weaponPractice?.rod,2);
  assert.equal(restored.state.satchel,'at-pump');
  assert.equal(restored.state.satchelRecoverBy,defeated.state.satchelRecoverBy);
  assert.deepEqual((await (await request('aster','snapshot')).json()).snapshot.position,FIRST_AID_CHECKPOINT);
  feet.aster={...FIRST_AID_CHECKPOINT.position};
  await walk('aster',SHARED_FIRST_AID_STOPS.find(stop=>stop.id==='lodging-exit')!.point,'lodging');
  const exit={room:'square',position:WORKSHOP_FRONT} as const;
  const savePosition=app.store.savePosition.bind(app.store);
  app.store.savePosition=async(id,next)=>{
   if(id==='aster'&&next.room==='square')throw Error('Synthetic checkpoint failure');
   await savePosition(id,next);
  };
  try{
   assert.equal((await move('aster',exit)).status,500);
   assert.equal((await store.snapshot('aster')).position.room,'lodging');
   assert.equal((await (await request('aster','snapshot')).json()).snapshot.position.room,'lodging');
  }finally{app.store.savePosition=savePosition;}
  assert.equal((await move('aster',exit)).status,200);
  assert.deepEqual((await store.snapshot('aster')).position,exit);
  assert.equal((await move('aster',FIRST_AID_CHECKPOINT)).status,409);
  await walk('aster',PUMPWORKS_DOOR.point,'square');
  assert.equal((await move('aster',{room:'pumpworks',position:PUMPWORKS_ENTRY})).status,200);
  const replay=await send('aster',strike);
  assert.equal(replay.ok,true);assert.equal(replay.replayed,true);
  assert.equal(replay.view.state.weaponPractice?.rod,2);
  assert.equal((await pool.query('select relrowsecurity from pg_class where oid=\'ih2.field_outings\'::regclass')).rows[0]?.relrowsecurity,true);
  assert.equal(app.metrics.fieldErrors,0);
  const previousWorkshop=(await store.snapshot('aster')).workshop;
  await stream('aster');
  assert.equal((await station('aster','start-forge')).ok,false);
  const forge=worlds.pumpworks.stops.find(stop=>stop.id==='pumpworks-forge')!;
  await walk('aster',forge.point);
  const forged=await station('aster','start-forge');
  assert.equal(forged.ok,true);
  assert.equal(forged.view.state.forge?.readyAt,now+FORGE_ORDER_MS);
  assert.equal(smithingRank(forged.view.state),0);
  assert.equal((await station('aster','start-stamp')).ok,false);
  assert.equal((await station('aster','collect-forge')).ok,false);
  now+=FORGE_ORDER_MS;
  const vest=await station('aster','collect-forge');
  assert.equal(vest.ok,true);
  assert.equal(smithingRank(vest.view.state),1);
  const brass={armor:'riveted',finish:'brass'} as const;
  const finish=async()=>send('aster',{kind:'station',id:randomUUID(),revision:(await view('aster')).state.revision,
   action:brass});
  assert.equal((await finish()).ok,false);
  const stamp=await station('aster','start-stamp');
  assert.equal(stamp.ok,true);
  assert.equal(stamp.view.state.stamp?.readyAt,now+FINISHING_MS);
  now+=FINISHING_MS-1;
  assert.equal((await station('aster','collect-stamp')).ok,false);
  now++;
  const collect:SharedFieldInput={kind:'station',id:randomUUID(),revision:stamp.view.state.revision,action:'collect-stamp'};
  const collected=await send('aster',collect);
  assert.equal(collected.ok,true);
  assert.equal((await send('aster',collect)).replayed,true);
  assert.equal(smithingRank(collected.view.state),2);
  assert.equal((await finish()).view.state.armorFinishes?.riveted,'brass');
  assert.deepEqual((await store.snapshot('aster')).workshop,previousWorkshop);
  assert.equal(smithingRank((await view('bea')).state),0);

  // A full second visit proves recovery, clearing, and the one-time seal
  // without giving a fixture combat results or placing it in the chamber.
  const gate=worlds.pumpworks.stops.find(stop=>stop.id==='pumpworks-report')!;
  assert.equal((await station('aster','report')).ok,false);
  await walk('aster',{x:15.7,y:9.1});
  for(let openingCount=0;openingCount<3;openingCount++){
   const warning=await advance('aster',entry=>entry.hopper.phase==='windup'&&entry.hopper.elapsed>=.65);
   assert.equal((await send('aster',use(warning,'brace'))).ok,true);
   const counter=await advance('aster',entry=>entry.hopper.phase==='recover');
   assert.equal((await send('aster',use(counter))).ok,true);
  }
  const cleared=await view('aster');
  assert.equal(cleared.state.cleared,true);
  assert.equal(cleared.state.reported,false);
  assert.notEqual(cleared.state.weaponPractice?.rod,trained.state.weaponPractice?.rod);
  await walk('aster',gate.point);
  const report:SharedFieldInput={kind:'station',id:randomUUID(),revision:(await view('aster')).state.revision,action:'report'};
  const seal=await send('aster',report);
  assert.equal(seal.view.state.reported,true);
  assert.equal((await send('aster',report)).replayed,true);
  assert.equal((await station('aster','report')).ok,false);
  assert.equal((await view('bea')).state.reported,false);
  for(const s of streams)s.abort();
  await delay(150);
  const retiredUpdates=app.metrics.fieldUpdates;
  await delay(150);
  assert.equal(app.metrics.fieldUpdates,retiredUpdates);
 }finally{for(const s of streams)s.abort();await app.close();await pool.end();}
});

test('The dry bench confirms the exact lost-property deadline and replays a replacement once',
 {skip:!target,timeout:12000},async()=>{
 const pool=database(target),id='field-lost-property';
 const until=Date.UTC(2026,10,30,16,8);
 let now=until-1;
 const app=createTownServer({pool,secret:'isolated-lost-property-fixture-key',port:0,now:()=>now,
  fixtureResidents:[{id,name:'Lost property tester'}]});
 try{
  if(nativeData)assert.equal(realpathSync((await pool.query('show data_directory')).rows[0].data_directory),realpathSync(nativeData));
  await migrate(pool);
  await pool.query('delete from ih2.players where id=$1',[id]);
  await app.store.ensurePlayer(id,'Lost property tester');
  await app.store.savePosition(id,{room:'pumpworks',position:PUMPWORKS_SAFE_BENCH});
  await pool.query('insert into ih2.field_outings (player_id,state) values($1,$2)',[
   id,{...freshPumpworks(),rod:'equipped',oatcake:'packed',satchel:'at-pump',satchelRecoverBy:until},
  ]);
  const base='http://127.0.0.1:'+await app.listen();
  const headers={'X-IH2-Schema':TOWN_SCHEMA,Origin:base,'Content-Type':'application/json'};
  const login=await fetch(base+'/api/town/login',{method:'POST',headers,body:JSON.stringify({fixtureId:id})});
  assert.equal(login.status,200);
  const cookie=login.headers.get('set-cookie')!.split(';')[0]!;
  const input:SharedFieldInput={id:randomUUID(),kind:'station',revision:0,action:'replace-satchel'};
  const send=async():Promise<SharedFieldReply>=>{
   const confirmed=await fetch(base+'/api/town/field',{method:'POST',headers:{...headers,Cookie:cookie},body:JSON.stringify(input)});
   assert.equal(confirmed.status,200);
   return confirmed.json();
  };
  const early=await send();
  assert.equal(early.ok,false);
  assert.equal(early.view.state.oatcake,'packed');
  now=until;
  const ready=await send();
  assert.equal(ready.ok,true);
  assert.equal(ready.view.state.oatcake,'used');
  assert.equal(ready.view.state.rod,'equipped');
  assert.equal(ready.view.state.satchel,'carried');
  assert.equal((await send()).replayed,true);
  const saved=(await pool.query('select state from ih2.field_outings where player_id=$1',[id])).rows[0].state;
  assert.equal(saved.revision,1);
  assert.equal(saved.satchelRecoverBy,undefined);
 }finally{await app.close();await pool.end();}
});

test('Nearby inspection publishes only the equipped weapon across the distance boundary and after a weapon change',
 {skip:!target,timeout:14000},async()=>{
 const pool=database(target);
 const owner='outfit-weapon-wren',near='outfit-weapon-hazel',away='outfit-weapon-fennel';
 const roster=[{id:owner,name:'Wren'},{id:near,name:'Hazel'},{id:away,name:'Fennel'}] as const;
 const app=createTownServer({pool,secret:'isolated-public-field-look-fixture',port:0,fixtureResidents:roster});
 const controllers:AbortController[]=[];
 type PublicPeer={id:string;name:string;room:string;position:Point;wornWeapon?:string;wornArmor?:{armor:string;finish:string}};
 const positions={
  [owner]:{room:'square',position:{x:21,y:24}},
  [near]:{room:'square',position:{x:28,y:24}},
  [away]:{room:'workshop',position:{x:9,y:11}},
 } as const;
 const confirmed={...freshPumpworks(),rod:'equipped',bow:'packed',vest:'equipped',
  health:4,satchel:'carried',oatcake:'packed',weaponPractice:{rod:2}};
 try{
  if(nativeData)assert.equal(realpathSync((await pool.query('show data_directory')).rows[0].data_directory),realpathSync(nativeData));
  await migrate(pool);
  for(const {id,name} of roster){
   await pool.query('delete from ih2.players where id=$1',[id]);
   await app.store.ensurePlayer(id,name);
   await app.store.savePosition(id,positions[id]!);
  }
  await pool.query('insert into ih2.field_outings (player_id,state) values($1,$2),($3,$4)',[owner,confirmed,away,{legacy:'unrecognized'}]);
  const base='http://127.0.0.1:'+await app.listen();
  async function signIn(id:string){
   const postHeaders={'X-IH2-Schema':TOWN_SCHEMA,Origin:base,'Content-Type':'application/json'};
   const login=await fetch(base+'/api/town/login',{method:'POST',headers:postHeaders,body:JSON.stringify({fixtureId:id})});
   assert.equal(login.status,200);
   const Cookie=login.headers.get('set-cookie')!.split(';')[0]!;
   const controller=new AbortController();
   controllers.push(controller);
   const response=await fetch(base+'/api/town/events?schema='+TOWN_SCHEMA,{headers:{Cookie},signal:controller.signal});
   assert.equal(response.status,200);
   const reader=response.body!.getReader(),decoder=new TextDecoder();
   const observed:PublicPeer[][]=[];
   void (async()=>{
    let pending='';
    while(true){
     const result=await reader.read();
     if(result.done)return;
     pending+=decoder.decode(result.value,{stream:true});
     let edge:number;
     while((edge=pending.indexOf('\n\n'))!==-1){
      const frame=pending.slice(0,edge);pending=pending.slice(edge+2);
      if(frame.startsWith('event: presence\n'))observed.push(JSON.parse(frame.split('\ndata: ')[1]!));
     }
    }
   })().catch(()=>{});
   const post=(path:string,value:unknown)=>fetch(base+'/api/town/'+path,{
    method:'POST',headers:{...postHeaders,Cookie},body:JSON.stringify(value),
   });
   return {post,observed};
  }
  async function until(view:PublicPeer[][],matches:(frame:PublicPeer[])=>boolean){
   for(let retry=0;retry<50;retry++){
    const frame=view.at(-1);
    if(frame&&matches(frame))return frame;
    await delay(55);
   }
   assert.fail('No matching scoped presence update.');
  }
  const actor=await signIn(owner),observer=await signIn(near),remote=await signIn(away);
  const wearing=(frame:PublicPeer[],weapon?:string)=>frame.some(peer=>peer.id===owner&&peer.wornWeapon===weapon);
  const [visible,elsewhere]=await Promise.all([
   until(observer.observed,frame=>wearing(frame,'rod')),
   until(remote.observed,frame=>frame.every(peer=>peer.id!==owner)),
  ]);
  assert.deepEqual(elsewhere,[]);
  const look=visible.find(peer=>peer.id===owner)!;
  assert.deepEqual(look,{id:owner,name:'Wren',...positions[owner],wornArmor:{armor:'padded',finish:'original'},wornWeapon:'rod'});
  assert.deepEqual((await pool.query('select state from ih2.field_outings where player_id=$1',[owner])).rows[0].state,confirmed);
  assert.deepEqual((await pool.query('select state from ih2.field_outings where player_id=$1',[away])).rows[0].state,{legacy:'unrecognized'});

  const changeWeapon=async(action:'equip-bow'|'pack-bow',revision:number)=>{
   const reply=await actor.post('field',{id:randomUUID(),kind:'station',action,revision});
   assert.equal(reply.status,200);
   assert.equal((await reply.json()).ok,true);
  };
  await changeWeapon('equip-bow',0);
  await until(observer.observed,frame=>wearing(frame,'bow'));
  const mover=async(x:number)=>{
   const reply=await observer.post('movement',{room:'square',position:{x,y:24}});
   assert.equal(reply.status,200,await reply.text());
  };
  await mover(28.2);
  await until(observer.observed,frame=>wearing(frame));
  await mover(28);
  await until(observer.observed,frame=>wearing(frame,'bow'));
  await changeWeapon('pack-bow',1);
  const packed=await until(observer.observed,frame=>wearing(frame));
  assert.deepEqual(packed.find(peer=>peer.id===owner)?.wornArmor,look.wornArmor);
 }finally{for(const controller of controllers)controller.abort();await app.close();await pool.end();}
});

test('A legacy dry-bench recovery remains in Pumpworks through wake and reload',
 {skip:!target,timeout:12000},async()=>{
 const pool=database(target),id='legacy-first-aid-fixture';
 const app=createTownServer({pool,port:0,secret:'isolated-legacy-dry-bench-recovery-key',
  fixtureResidents:[{id,name:'Legacy recovery'}]});
 try{
  if(nativeData)assert.equal(realpathSync((await pool.query('show data_directory')).rows[0].data_directory),realpathSync(nativeData));
  await migrate(pool);
  await pool.query('delete from ih2.players where id=$1',[id]);
  await app.store.ensurePlayer(id,'Legacy recovery');
  const before={room:'pumpworks',position:PUMPWORKS_SAFE_BENCH} as const;
  await app.store.savePosition(id,before);
  await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[id,
   {...freshPumpworks(),rod:'equipped',oatcake:'packed',satchel:'at-pump',health:0,recovering:true},
  ]);
  const base='http://127.0.0.1:'+await app.listen();
  const headers={'X-IH2-Schema':TOWN_SCHEMA,Origin:base,'Content-Type':'application/json'};
  const login=await fetch(base+'/api/town/login',{method:'POST',headers,body:JSON.stringify({fixtureId:id})});
  assert.equal(login.status,200);
  const Cookie=login.headers.get('set-cookie')!.split(';')[0]!;
  const field=await fetch(base+'/api/town/field',{headers:{...headers,Cookie}});
  const observed=(await field.json()).view as SharedFieldView;
  assert.deepEqual(observed.returnTo,before);
  const woke=await fetch(base+'/api/town/field',{method:'POST',headers:{...headers,Cookie},body:JSON.stringify({
   id:randomUUID(),kind:'station',action:'wake',revision:observed.state.revision,expectedPlayerId:id,
  })});
  const result=await woke.json() as SharedFieldReply;
  assert.equal(result.ok,true);
  assert.equal(result.view.state.health,8);
  assert.equal(result.view.returnTo,null);
  assert.equal(result.view.state.satchelRecoverBy,undefined);
  assert.deepEqual((await app.store.snapshot(id)).position,before);
 }finally{await app.close();await pool.end();}
});

test('Training earns one point per saved milestone and changes both field health caps atomically',
 {skip:!target,timeout:45000},async()=>{
 const pool=database(target);
 const resident={id:'field-training-fox',name:'Fox'};
 let now=Date.UTC(2026,10,30,20);
 const store=new TownStore(pool,{now:()=>now});
 const bench=worlds.workshop.stops.find(stop=>stop.id==='bench')!;
 const workshopBench={room:'workshop',position:bench.point} as const;
 let transportAt=0;
 let app:ReturnType<typeof createTownServer>|undefined,base='',cookie='';
 const send=async(path:string,body?:unknown)=>fetch(base+'/api/town/'+path,{
  method:body===undefined?'GET':'POST',
  headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:cookie,
   ...(body===undefined?{}:{Origin:base,'Content-Type':'application/json'})},
  body:body===undefined?undefined:JSON.stringify(body),
 });
 async function stop(){
  const previous=app;
  app=undefined;
  await previous?.close();
 }
 async function start(position?:TownPosition){
  await stop();
  if(position)await store.savePosition(resident.id,position);
  app=createTownServer({pool,secret:'isolated-synthetic-field-training-test-key',now:()=>now,transportNow:()=>transportAt+=150,
   port:0,fixtureResidents:[resident]});
  base='http://127.0.0.1:'+await app.listen();
  const login=await send('login',{fixtureId:resident.id});
  assert.equal(login.status,200);
  cookie=login.headers.get('set-cookie')!.split(';')[0]!;
 }
 const field=async()=>((await (await send('field')).json()).view as SharedFieldView).state;
 const intent=(action:Extract<SharedFieldInput,{kind:'station'}>['action'],revision:number)=>
  ({kind:'station',id:randomUUID(),action,revision,...(action==='wake'?{expectedPlayerId:resident.id}:{})} as const);
 async function request(action:SharedFieldInput){
  const response=await send('field',action);
  assert.equal(response.status,200,await response.clone().text());
  return await response.json() as SharedFieldReply;
 }
 try{
  if(nativeData)assert.equal(realpathSync((await pool.query('show data_directory')).rows[0].data_directory),realpathSync(nativeData));
  await migrate(pool);
  await pool.query('delete from ih2.players where id=$1',[resident.id]);
  const existing=(await store.ensurePlayer(resident.id,resident.name)).workshop;
  await start();
  assert.match((await request(intent('train-strength',(await field()).revision))).message,/marked station/);
  await start(workshopBench);
  const baseline=await field();
  assert.equal(baseline.training,undefined);
  assert.equal(baseline.health,8);
  assert.equal((await request(intent('train-strength',baseline.revision))).ok,false);

  // Seed an existing, valid solo delivery record without any combat history.
  await stop();
  existing.commission={...existing.commission,acceptedAt:now-5000,order:[...RECIPIENT_IDS],completedAt:now-2500};
  await pool.query('update ih2.players set workshop=$2 where id=$1',[resident.id,existing]);
  await start(workshopBench);
  const dex=intent('train-dexterity',(await field()).revision);
  const first=await request(dex);
  assert.equal(first.ok,true);
  assert.deepEqual(first.view.state.training,{strength:0,dexterity:1});
  assert.equal((await request(dex)).replayed,true);
  assert.equal((await request(intent('train-strength',first.view.state.revision))).ok,false);

  // The other milestone represents a filed survey from an older session.
  await stop();
  await pool.query('update ih2.field_outings set state=$2 where player_id=$1',[resident.id,{
   ...first.view.state,revision:first.view.state.revision+1,reported:true,cleared:true,rod:'equipped',satchel:'carried',
  }]);
  await start(workshopBench);
  assert.equal((await request(intent('untrain-dexterity',(await field()).revision))).ok,true);
  const firstStrength=await request(intent('train-strength',(await field()).revision));
  const sameRevision=intent('train-strength',firstStrength.view.state.revision);
  const rival=intent('train-dexterity',firstStrength.view.state.revision);
  const outcomes=await Promise.all([request(sameRevision),request(rival)]);
  assert.equal(outcomes.filter(result=>result.ok).length,1);
  if((await field()).training?.dexterity){
   assert.equal((await request(intent('untrain-dexterity',(await field()).revision))).ok,true);
   assert.equal((await request(intent('train-strength',(await field()).revision))).ok,true);
  }
  const trained=await field();
  assert.deepEqual(trained.training,{strength:2,dexterity:0});
  assert.equal(trained.health,8,'Raising the cap does not itself heal');
  assert.equal((await request(intent('train-dexterity',trained.revision))).ok,false);
  await start({room:'pumpworks',position:PUMPWORKS_SAFE_BENCH});
  assert.equal((await request(intent('rest',(await field()).revision))).view.state.health,10);
  await start({room:LOWER_ROOMS[0],position:LANDING_BENCH.point});
  const lower=await (await send('depths',{id:randomUUID(),kind:'rest'})).json();
  assert.equal(lower.ok,true);
  assert.equal(lower.view.maxHealth,10);
  assert.equal(lower.view.progress.health,10);

  await start(workshopBench);
  const before=await field();
  const returnPoint=intent('untrain-strength',before.revision);
  await pool.query(`create function ih2.qa_training_clamp_failure() returns trigger language plpgsql as
   $$begin raise exception 'isolated training fixture failure';end$$;
   create trigger qa_training_clamp_failure before update on ih2.lower_pumpworks_outings
   for each row when (old.player_id='field-training-fox') execute function ih2.qa_training_clamp_failure()`);
  try{
   const failed=await send('field',returnPoint);
   assert.equal(failed.status,500);
   await failed.text();
   assert.deepEqual(await field(),before);
  }finally{
   await pool.query('drop trigger qa_training_clamp_failure on ih2.lower_pumpworks_outings; drop function ih2.qa_training_clamp_failure()');
  }
  const settled=await request(returnPoint);
  assert.equal(settled.view.state.health,9);
  assert.deepEqual(settled.view.state.training,{strength:1,dexterity:0});
  assert.equal((await request(returnPoint)).replayed,true);
  await start({room:LOWER_ROOMS[0],position:LANDING_BENCH.point});
  const recovered=await (await send('depths')).json();
  assert.equal(recovered.view.maxHealth,9);
  assert.equal(recovered.view.progress.health,9);
  await start(workshopBench);
  const dexterity=await request(intent('train-dexterity',(await field()).revision));
  assert.equal(dexterity.ok,true);
  await start({room:'pumpworks',position:PRACTICE_BELL});
  const stream=new AbortController();
  try{
   const events=await fetch(base+'/api/town/events?schema='+TOWN_SCHEMA,{headers:{Cookie:cookie},signal:stream.signal});
   assert.equal(events.status,200);
   const practice=(await (await send('field')).json()).view as SharedFieldView;
   const rung=await request({kind:'combat',id:randomUUID(),action:'attack',encounter:practice.encounter!,
    turn:practice.nextTurn,revision:practice.state.revision});
   assert.equal(rung.ok,true,rung.message);
   assert.equal(rung.view.practiceReadyAt-rung.view.serverAt,437);
   assert.deepEqual(rung.view.state.weaponPractice,undefined,'The safe bell gives no practice marks');
  }finally{stream.abort();}
  await stop();
  // The bell must accept the same extra reach as a real fight, without awarding marks.
  await pool.query('update ih2.field_outings set state=state||$2::jsonb where player_id=$1',[resident.id,{weaponPractice:{rod:22}}]);
  await start({room:'pumpworks',position:{x:PRACTICE_BELL.x,y:PRACTICE_BELL.y+1.9}});
  const trainedStream=new AbortController();
  try{
   const events=await fetch(base+'/api/town/events?schema='+TOWN_SCHEMA,{headers:{Cookie:cookie},signal:trainedStream.signal});
   assert.equal(events.status,200);
   const practice=(await (await send('field')).json()).view as SharedFieldView;
   const hit=await request({kind:'combat',id:randomUUID(),action:'attack',encounter:practice.encounter!,
    turn:practice.nextTurn,revision:practice.state.revision});
   assert.equal(hit.ok,true,hit.message);
   assert.equal(hit.view.impact?.kind,'bell');
   assert.deepEqual(hit.view.sweep?.to,PRACTICE_BELL);
   assert.deepEqual(hit.view.state,practice.state);
  }finally{trainedStream.abort();}
  await stop();
  // Start both exercises one hit from defeat; each hit and recovery runs through ordinary HTTP.
  await pool.query('update ih2.field_outings set state=state||$2::jsonb where player_id=$1',[resident.id,{health:1,cleared:false,rematch:true}]);
  await pool.query('update ih2.lower_pumpworks_outings set progress=progress||$2::jsonb where player_id=$1',[resident.id,{health:1}]);
  await start({room:'pumpworks',position:{x:15.7,y:9.1}});
  const upperFight=new AbortController();
  try{
   const events=await fetch(base+'/api/town/events?schema='+TOWN_SCHEMA,{headers:{Cookie:cookie},signal:upperFight.signal});
   assert.equal(events.status,200);
   let wounded=await field();
   for(let i=0;i<110&&!wounded.recovering;i++){
    now+=100;
    await delay(55);
    wounded=await field();
   }
   assert.equal(wounded.health,0);
   assert.equal(wounded.recovering,true);
   assert.deepEqual((await store.snapshot(resident.id)).position,FIRST_AID_CHECKPOINT);
   assert.equal((await request(intent('wake',wounded.revision))).view.state.health,9);
  }finally{upperFight.abort();}
  await start({room:LOWER_ROOMS[1],position:{x:43,y:11}});
  const descent=new AbortController();
  try{
   const events=await fetch(base+'/api/town/events?schema='+TOWN_SCHEMA,{headers:{Cookie:cookie},signal:descent.signal});
   assert.equal(events.status,200);
   const state=async()=>((await (await send('depths')).json()).view as LowerView);
   let lowerFight=await state();
   for(let i=0;i<110&&lowerFight.room!==null;i++){
    now+=100;
    lowerFight=await state();
   }
   assert.equal(lowerFight.room,null);
   assert.deepEqual((await store.snapshot(resident.id)).position,FIRST_AID_CHECKPOINT);
   assert.equal(lowerFight.progress.health,9);
   const awaitingWake=await field();
   assert.equal(awaitingWake.health,0);
   assert.equal(awaitingWake.recovering,true);
   assert.equal((await request(intent('wake',awaitingWake.revision))).view.state.health,9);
  }finally{descent.abort();}
  await start(workshopBench);
  assert.equal((await request(intent('untrain-dexterity',(await field()).revision))).ok,true);
  const intelligent=await request(intent('train-intelligence',(await field()).revision));
  assert.equal(intelligent.ok,true);
  assert.equal(intelligent.view.state.training?.intelligence,1);
  assert.equal((await request(intent('train-intelligence',intelligent.view.state.revision))).ok,false);
  await stop();
  await pool.query('update ih2.lower_pumpworks_outings set progress=progress||$2::jsonb where player_id=$1',[resident.id,{mana:2}]);
  await start(workshopBench);
  assert.equal((await request(intent('untrain-intelligence',(await field()).revision))).ok,true);
  const {rows}=await pool.query('select progress from ih2.lower_pumpworks_outings where player_id=$1',[resident.id]);
  assert.equal(rows[0].progress.mana,1);
  assert.equal(rows[0].progress.health,9);
  assert.deepEqual((await store.snapshot(resident.id)).workshop,existing);
  const realloc=intent('train-intelligence',(await field()).revision);
  assert.equal((await request(realloc)).ok,true);
  await stop();
  await pool.query('update ih2.lower_pumpworks_outings set progress=progress||$2::jsonb where player_id=$1',
   [resident.id,{collectorCleared:true}]);
  await start(workshopBench);
  assert.equal((await request(intent('train-dexterity',(await field()).revision))).ok,false,
   'The win alone does not earn a point before the trophy is collected');
  await stop();
  await pool.query('update ih2.lower_pumpworks_outings set progress=progress||$2::jsonb where player_id=$1',
   [resident.id,{collectorClaim:randomUUID()}]);
  await start(workshopBench);
  const third=intent('train-dexterity',(await field()).revision);
  const withTrophy=await request(third);
  assert.equal(withTrophy.ok,true);
  assert.deepEqual(withTrophy.view.state.training,{strength:1,dexterity:1,intelligence:1});
  assert.equal((await request(third)).replayed,true);
  assert.equal((await request(intent('train-intelligence',withTrophy.view.state.revision))).ok,false);
  await start(workshopBench);
  assert.deepEqual((await field()).training,withTrophy.view.state.training);
  assert.deepEqual((await store.snapshot(resident.id)).workshop,existing);
 }finally{
  await stop();
  await pool.end();
 }
});

test('Field forge charges only committed repairs and a replacement keeps earned work',
 {skip:!target,timeout:15000},async()=>{
 const pool=database(target);
 const resident={id:'field-repair-lark',name:'Lark'};
 const now=Date.UTC(2026,10,30,20);
 const store=new TownStore(pool,{now:()=>now});
 const forge=worlds.pumpworks.stops.find(stop=>stop.id==='pumpworks-forge')!;
 let app:ReturnType<typeof createTownServer>|undefined;
 try{
  if(nativeData)assert.equal(realpathSync((await pool.query('show data_directory')).rows[0].data_directory),realpathSync(nativeData));
  await migrate(pool);
  await pool.query('delete from ih2.players where id=$1',[resident.id]);
  const {workshop}=await store.ensurePlayer(resident.id,resident.name);
  workshop.inventory.scrap=5;
  workshop.inventory.supplies=2;
  await pool.query('update ih2.players set workshop=$2 where id=$1',[resident.id,workshop]);
  await store.savePosition(resident.id,{room:'pumpworks',position:forge.point});
  const gear={
   ...freshPumpworks(),revision:1,rod:'equipped',satchel:'carried',
   forge:{startedAt:now-FORGE_ORDER_MS*2,readyAt:now-FORGE_ORDER_MS,phase:'equipped'},
   armorCondition:{riveted:{current:12,ceiling:100}},armorFinishes:{riveted:'dusk'},
  };
  await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[resident.id,gear]);
  let transportAt=0;
  app=createTownServer({pool,secret:'isolated-synthetic-field-maintenance-key',now:()=>now,transportNow:()=>transportAt+=150,
   port:0,fixtureResidents:[resident]});
  const base='http://127.0.0.1:'+await app.listen();
  const login=await fetch(base+'/api/town/login',{method:'POST',headers:{'X-IH2-Schema':TOWN_SCHEMA,
   Origin:base,'Content-Type':'application/json'},body:JSON.stringify({fixtureId:resident.id})});
  assert.equal(login.status,200);
  const cookie=login.headers.get('set-cookie')!.split(';')[0]!;
  const send=(action:SharedFieldInput)=>fetch(base+'/api/town/field',{method:'POST',
   headers:{'X-IH2-Schema':TOWN_SCHEMA,Origin:base,Cookie:cookie,'Content-Type':'application/json'},body:JSON.stringify(action)});
  const snapshot=()=>store.snapshot(resident.id).then(view=>view.workshop);
  const read=async()=> (await pool.query('select state from ih2.field_outings where player_id=$1',[resident.id])).rows[0].state;
  const repair={kind:'station',id:randomUUID(),revision:1,action:'repair-riveted'} as const;
  await pool.query(`create function ih2.qa_armor_charge_failure() returns trigger language plpgsql as
   $$begin raise exception 'isolated armor charge fixture failure';end$$;
   create trigger qa_armor_charge_failure before update of workshop on ih2.players
   for each row when (old.id='field-repair-lark') execute function ih2.qa_armor_charge_failure()`);
  try{
   assert.equal((await send(repair)).status,500);
   assert.deepEqual((await read()).armorCondition,gear.armorCondition);
   assert.equal((await snapshot()).inventory.scrap,5);
  }finally{
   await pool.query('drop trigger qa_armor_charge_failure on ih2.players; drop function ih2.qa_armor_charge_failure()');
  }
  const repaired=await (await send(repair)).json() as SharedFieldReply;
  assert.equal(repaired.ok,true);
  assert.deepEqual(repaired.view.state.armorCondition?.riveted,{current:80,ceiling:80});
  const first=await snapshot();
  assert.equal(first.inventory.scrap,4);
  assert.equal(first.inventory.supplies,2);
  assert.equal((await (await send(repair)).json()).replayed,true);
  assert.deepEqual(await snapshot(),first);
  assert.equal((await (await send({kind:'station',id:randomUUID(),revision:repaired.view.state.revision,
   action:'replace-riveted'})).json()).ok,false);
  assert.deepEqual(await snapshot(),first);
  await app.close();
  app=undefined;
  const equipped=await read();
  await pool.query('update ih2.field_outings set state=$2 where player_id=$1',[resident.id,{
   ...equipped,revision:equipped.revision+1,armorCondition:{riveted:{current:0,ceiling:40}},
  }]);
  app=createTownServer({pool,secret:'isolated-synthetic-field-maintenance-key',now:()=>now,transportNow:()=>transportAt+=150,
   port:+new URL(base).port,fixtureResidents:[resident]});
  await app.listen();
  const replace={kind:'station',id:randomUUID(),revision:equipped.revision+1,action:'replace-riveted'} as const;
  const replaced=await (await send(replace)).json() as SharedFieldReply;
  assert.equal(replaced.ok,true);
  assert.deepEqual(replaced.view.state.armorCondition?.riveted,{current:100,ceiling:100});
  assert.equal(replaced.view.state.armorFinishes?.riveted,'dusk');
  assert.equal(smithingRank(replaced.view.state),1);
  const second=await snapshot();
  assert.equal(second.inventory.scrap,2);
  assert.equal(second.inventory.supplies,1);
  assert.equal((await (await send(replace)).json()).replayed,true);
  assert.deepEqual(await snapshot(),second);
 }finally{await app?.close();await pool.end();}
});

test('The inspection lantern and Night Shift refit conserve payment, time and the belt slot',
 {skip:!target,timeout:15000},async()=>{
 const pool=database(target);
 const resident={id:'forge-lantern-ash',name:'Ash'};
 let now=Date.UTC(2026,10,30,20),transportAt=0;
 const store=new TownStore(pool,{now:()=>now});
 const forge=worlds.pumpworks.stops.find(stop=>stop.id==='pumpworks-forge')!;
 let app:ReturnType<typeof createTownServer>|undefined;
 try{
  if(nativeData)assert.equal(realpathSync((await pool.query('show data_directory')).rows[0].data_directory),realpathSync(nativeData));
  await migrate(pool);
  await pool.query('delete from ih2.players where id=$1',[resident.id]);
  const {workshop}=await store.ensurePlayer(resident.id,resident.name);
  workshop.inventory.scrap=6;
  workshop.inventory.supplies=3;
  await pool.query('update ih2.players set workshop=$2 where id=$1',[resident.id,workshop]);
  await store.savePosition(resident.id,{room:'pumpworks',position:forge.point});
  const gear={
   ...freshPumpworks(),revision:1,rod:'equipped',satchel:'carried',
   forge:{startedAt:now-2*FORGE_ORDER_MS,readyAt:now-FORGE_ORDER_MS,phase:'equipped'},
   stamp:{startedAt:now-FINISHING_MS,readyAt:now,collectedAt:now},
  };
  await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[resident.id,gear]);
  app=createTownServer({pool,secret:'isolated-synthetic-lantern-proof-key',now:()=>now,transportNow:()=>transportAt,port:0,fixtureResidents:[resident]});
  const base='http://127.0.0.1:'+await app.listen();
  const headers={'X-IH2-Schema':TOWN_SCHEMA,Origin:base,'Content-Type':'application/json'};
  const login=await fetch(base+'/api/town/login',{method:'POST',headers,body:JSON.stringify({fixtureId:resident.id})});
  assert.equal(login.status,200);
  const Cookie=login.headers.get('set-cookie')!.split(';')[0]!;
  const send=(action:SharedFieldInput)=>{
   transportAt+=180;
   return fetch(base+'/api/town/field',{method:'POST',headers:{...headers,Cookie},body:JSON.stringify(action)});
  };
  const snapshot=()=>store.snapshot(resident.id).then(view=>view.workshop);
  const start={kind:'station',id:randomUUID(),revision:1,action:'start-lantern'} as const;
  await pool.query(`create function ih2.qa_lantern_charge_failure() returns trigger language plpgsql as
   $$begin raise exception 'isolated lantern charge fixture failure';end$$;
   create trigger qa_lantern_charge_failure before update of workshop on ih2.players
   for each row when (old.id='forge-lantern-ash') execute function ih2.qa_lantern_charge_failure()`);
  try{
   assert.equal((await send(start)).status,500);
   assert.equal((await snapshot()).inventory.scrap,6);
   const row=await pool.query("select state->'lantern' as lantern from ih2.field_outings where player_id=$1",[resident.id]);
   assert.equal(row.rows[0].lantern,null);
  }finally{
   await pool.query('drop trigger qa_lantern_charge_failure on ih2.players; drop function ih2.qa_lantern_charge_failure()');
  }
  const pending=await(await send(start)).json() as SharedFieldReply;
  assert.ok(pending.ok,pending.message);
  assert.equal(pending.view.state.lantern?.readyAt,now+LANTERN_MS);
  assert.equal((await(await send(start)).json()).replayed,true);
  const paid=await snapshot();
  assert.equal(paid.inventory.scrap,6-LANTERN_MATERIALS.scrap);
  assert.equal(paid.inventory.supplies,3-LANTERN_MATERIALS.supplies);
  assert.equal(smithingRank(pending.view.state),2);
  now+=LANTERN_MS-1;
  const collect={kind:'station',id:randomUUID(),revision:pending.view.state.revision,action:'collect-lantern'} as const;
  assert.equal((await(await send({...collect,id:randomUUID()})).json()).ok,false);
  now++;
  const earned=await(await send(collect)).json() as SharedFieldReply;
  assert.ok(earned.ok,earned.message);
  assert.equal(smithingRank(earned.view.state),3);
  assert.equal(earned.view.state.tradePractice?.smithing,1);
  const repeated=await(await send(collect)).json() as SharedFieldReply;
  assert.ok(repeated.ok,repeated.message);
  assert.equal(repeated.view.state.tradePractice?.smithing,1);
  assert.equal(earned.view.state.lantern?.phase,'equipped');
  assert.equal(earned.view.state.forge?.phase,'equipped');
  assert.equal(earned.view.state.rod,'equipped');
  const packed=await(await send({kind:'station',id:randomUUID(),revision:earned.view.state.revision,action:'pack-lantern'})).json() as SharedFieldReply;
  assert.ok(packed.ok,packed.message);
  assert.equal(packed.view.state.lantern?.phase,'packed');
  assert.equal(smithingRank(packed.view.state),3);
  assert.deepEqual(packed.view.state.tradePractice,earned.view.state.tradePractice);
  assert.deepEqual(await snapshot(),paid);

  const station=(action:Extract<SharedFieldInput,{kind:'station'}>['action'],revision:number)=>
   ({kind:'station',action,revision,id:randomUUID(),expectedPlayerId:resident.id} as const);
  const locked=station('start-night-lantern',packed.view.state.revision);
  assert.equal((await send({...locked,expectedPlayerId:'wrong-resident'})).status,409);
  const blockedResponse=await send(locked);
  assert.equal(blockedResponse.status,200);
  const blocked=await blockedResponse.json() as SharedFieldReply;
  assert.equal(blocked.ok,false);
  assert.match(blocked.message,/Collector’s Gauge/);
  assert.deepEqual(await snapshot(),paid);
  await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2)',[
   resident.id,{...freshLowerProgress(),collectorCleared:true,collectorClaim:randomUUID()},
  ]);
  const fitted=await(await send(station('equip-lantern',packed.view.state.revision))).json() as SharedFieldReply;
  assert.ok(fitted.ok,fitted.message);
  const refit=station('start-night-lantern',fitted.view.state.revision);
  const replies=await Promise.all([send(refit),send(refit)]).then(pair=>Promise.all(pair.map(r=>r.json() as Promise<SharedFieldReply>)));
  assert.ok(replies.every(reply=>reply.ok));
  assert.equal(replies.filter(reply=>reply.replayed).length,1);
  const working=replies[0]!.view.state;
  assert.equal(working.lantern?.phase,'equipped');
  assert.equal(working.lantern?.finish,undefined);
  assert.equal(working.lantern?.nightRefit?.readyAt,now+NIGHT_LANTERN_MS);
  const refitPaid=await snapshot();
  assert.deepEqual(refitPaid.inventory,{...paid.inventory,scrap:paid.inventory.scrap-NIGHT_LANTERN_COST.scrap,
   supplies:paid.inventory.supplies-NIGHT_LANTERN_COST.supplies});
  now=working.lantern!.nightRefit!.readyAt-1;
  const early=await(await send(station('collect-night-lantern',working.revision))).json() as SharedFieldReply;
  assert.equal(early.ok,false);
  now++;
  const finish=station('collect-night-lantern',working.revision);
  const finished=await(await send(finish)).json() as SharedFieldReply;
  assert.ok(finished.ok,finished.message);
  assert.equal(finished.view.state.lantern?.phase,'equipped');
  assert.equal(finished.view.state.lantern?.finish,'night-shift');
  assert.equal(finished.view.state.tradePractice?.smithing,2);
  assert.equal((await(await send(finish)).json()).replayed,true);
  const original=await(await send(station('use-original-lantern',finished.view.state.revision))).json() as SharedFieldReply;
  assert.ok(original.ok);
  assert.equal(original.view.state.lantern?.finish,undefined);
  const again=await(await send(station('use-night-lantern',original.view.state.revision))).json() as SharedFieldReply;
  assert.ok(again.ok);
  assert.equal(again.view.state.lantern?.finish,'night-shift');
  assert.equal(again.view.state.tradePractice?.smithing,2);
  assert.deepEqual(await snapshot(),refitPaid);
  const durable=(await new FieldStore(pool).read(resident.id)).state;
  assert.equal(durable.lantern?.finish,'night-shift');
  assert.equal(durable.lantern?.nightRefit?.readyAt,now);
 }finally{await app?.close();await pool.end();}
});


test('A stale wake request cannot change another resident in a bed at the same revision',
 {skip:!target,timeout:10000},async()=>{
 const pool=database(target);
 const store=new FieldStore(pool);
 const residents=[{id:'first-aid-rook',name:'Rook'},{id:'first-aid-finch',name:'Finch'}];
 const [rook,finch]=residents;
 const app=createTownServer({pool,port:0,secret:randomUUID(),fixtureResidents:residents});
 try{
  if(nativeData)assert.equal(realpathSync((await pool.query('show data_directory')).rows[0].data_directory),realpathSync(nativeData));
  await migrate(pool);
  await pool.query('delete from ih2.players where id=any($1)',[residents.map(resident=>resident.id)]);
  const revision=2,asleep={...freshPumpworks(),revision,health:0,recovering:true};
  const base='http://127.0.0.1:'+await app.listen();
  const headers={'X-IH2-Schema':TOWN_SCHEMA,Origin:base,'Content-Type':'application/json'};
  const cookies=new Map<string,string>();
  for(const resident of residents){
   await app.store.ensurePlayer(resident.id,resident.name);
   await pool.query('update ih2.players set position=$2 where id=$1',[resident.id,FIRST_AID_CHECKPOINT]);
   await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[resident.id,asleep]);
   const login=await fetch(base+'/api/town/login',{method:'POST',headers,body:JSON.stringify({fixtureId:resident.id})});
   assert.equal(login.status,200);
   cookies.set(resident.id,login.headers.get('set-cookie')!.split(';')[0]!);
   await login.json();
  }
  const legacy={id:randomUUID(),revision,kind:'station',action:'wake'};
  const intent={...legacy,expectedPlayerId:rook.id};
  const wake=(id:string,input:unknown)=>fetch(base+'/api/town/field',{
   method:'POST',headers:{...headers,Cookie:cookies.get(id)!},body:JSON.stringify(input),
  });
  const stale=await wake(finch.id,intent);
  assert.equal(stale.status,409);
  assert.match((await stale.json()).message,/active resident changed/);
  const unbound=await wake(rook.id,legacy);
  assert.equal(unbound.status,409);
  await unbound.json();
  for(const resident of residents){
   const fields=await store.read(resident.id);
   assert.equal(fields.state.recovering,true);
   assert.deepEqual(fields.receipts,[]);
  }
  const accepted=await wake(rook.id,intent);
  assert.equal(accepted.status,200);
  assert.equal((await accepted.json()).view.state.recovering,false);
  const saved=await store.read(rook.id);
  assert.equal(saved.receipts[0]?.request,JSON.stringify(legacy),'The receipt remains compatible with earlier stored wake requests.');
  const replay=await wake(rook.id,intent);
  assert.equal((await replay.json()).replayed,true);
  assert.equal((await store.read(finch.id)).state.recovering,true);
 }finally{await app.close();await pool.end();}
});

test('Buckler, maul and pike are paid once and retain held and packed gear after a fresh read',
 {skip:!target,timeout:15000},async()=>{
 const pool=database(target),id='field-buckler-wren',name='Wren';
 const {BUCKLER_COST,BUCKLER_ORDER_MS}=await import('../src/game/wicket-buckler.ts');
 const {PIKE_COST,PIKE_ORDER_MS}=await import('../src/game/ditch-keeper-pike.ts');
 const {MAUL_COST,MAUL_ORDER_MS}=await import('../src/game/gatekeeper-maul.ts');
 let now=Date.UTC(2026,11,2,23),transportAt=0;
 const store=new TownStore(pool,{now:()=>now});
 const forge=worlds.pumpworks.stops.find(stop=>stop.id==='pumpworks-forge')!;
 const app=createTownServer({pool,secret:'isolated-synthetic-buckler-fixture-key',now:()=>now,transportNow:()=>transportAt+=185,port:0,fixtureResidents:[{id,name}]});
 try{
  await migrate(pool);
  const {workshop}=await store.ensurePlayer(id,name);
  workshop.inventory={scrap:6,timber:0,supplies:4};
  await pool.query('update ih2.players set workshop=$2 where id=$1',[id,workshop]);
  await store.savePosition(id,{room:'pumpworks',position:forge.point});
  await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[id,{
   ...freshPumpworks(),revision:1,rod:'equipped',bow:'packed',satchel:'carried',reported:true,cleared:true,
   forge:{startedAt:now-FORGE_ORDER_MS*2,readyAt:now-FORGE_ORDER_MS,phase:'packed'},
  }]);
  const base='http://127.0.0.1:'+await app.listen();
  const login=await fetch(base+'/api/town/login',{method:'POST',headers:{'X-IH2-Schema':TOWN_SCHEMA,
   Origin:base,'Content-Type':'application/json'},body:JSON.stringify({fixtureId:id})});
  assert.equal(login.status,200);
  const cookie=login.headers.get('set-cookie')!.split(';')[0]!;
  const field=async(action:SharedFieldInput)=>{
   const response=await fetch(base+'/api/town/field',{method:'POST',headers:{'X-IH2-Schema':TOWN_SCHEMA,
    Origin:base,Cookie:cookie,'Content-Type':'application/json'},body:JSON.stringify(action)});
   assert.ok(response.status===200||response.status===409);
   return response.json();
  };
  const request=(revision:number,action:Extract<SharedFieldInput,{kind:'station'}>['action'])=>
   ({kind:'station' as const,id:randomUUID(),revision,action});
  const start=request(1,'start-buckler');
  assert.equal((await field(start)).ok,true);
  assert.equal((await field(start)).replayed,true);
  assert.equal((await field(request(2,'start-maul'))).ok,false);
  assert.equal((await field(request(2,'start-pike'))).ok,false);
  assert.deepEqual((await store.snapshot(id)).workshop.inventory,
   {scrap:6-BUCKLER_COST.scrap,timber:0,supplies:4-BUCKLER_COST.supplies});
  assert.equal((await field(request(2,'collect-buckler'))).ok,false);
  now+=BUCKLER_ORDER_MS;
  const collected=await field(request(2,'collect-buckler'));
  assert.equal(collected.view.state.buckler.phase,'packed');
  const worn=await field(request(3,'equip-buckler'));
  assert.equal(worn.view.state.buckler.phase,'equipped');
  assert.equal((await field(request(4,'equip-bow'))).ok,false);
  const fit={...request(4,'fit-bow'),expectedPlayerId:id};
  assert.match((await field({...fit,expectedPlayerId:'wrong-resident'})).message,/active resident/);
  const confirmed=await field(fit);
  assert.equal(confirmed.view.state.bow,'equipped');
  assert.equal(confirmed.view.state.buckler.phase,'packed');
  assert.equal((await field(fit)).replayed,true);
  assert.equal((await field(request(5,'equip-buckler'))).ok,false);
  const maul=request(5,'start-maul');
  assert.equal((await field(maul)).ok,true);
  assert.equal((await field(maul)).replayed,true);
  assert.deepEqual((await store.snapshot(id)).workshop.inventory,
   {scrap:6-BUCKLER_COST.scrap-MAUL_COST.scrap,timber:0,supplies:4-BUCKLER_COST.supplies-MAUL_COST.supplies});
  assert.equal((await field(request(6,'collect-maul'))).ok,false);
  now+=MAUL_ORDER_MS;
  assert.equal((await field(request(6,'collect-maul'))).view.state.maul,'packed');
  assert.equal((await field(request(7,'equip-maul'))).view.state.maul,'equipped');
  assert.equal((await field(request(8,'equip-buckler'))).ok,false);
  const beforePike=(await store.snapshot(id)).workshop;
  assert.match((await field(request(8,'start-pike'))).message,/prepared Pine/);
  assert.deepEqual((await store.snapshot(id)).workshop.inventory,beforePike.inventory);
  // An isolated previously harvested Pine bundle with a balanced gathering ledger.
  beforePike.carpentry.lessonAt=beforePike.carpentry.observedAt;
  beforePike.carpentry.saw={owned:true,equipped:false};
  beforePike.carpentry.pine={...beforePike.carpentry.pine,carried:1,gathered:1};
  await pool.query('update ih2.players set workshop=$2 where id=$1',[id,beforePike]);
  const pike=request(8,'start-pike');
  assert.equal((await field(pike)).view.state.pikeOrder.readyAt,now+PIKE_ORDER_MS);
  assert.equal((await field(pike)).replayed,true);
  const paid=(await store.snapshot(id)).workshop;
  assert.equal(paid.inventory.scrap,beforePike.inventory.scrap-PIKE_COST.scrap);
  assert.equal(paid.inventory.supplies,beforePike.inventory.supplies-PIKE_COST.supplies);
  assert.equal(paid.carpentry.pine.carried,0);
  assert.equal(paid.carpentry.pine.spent,PIKE_COST.pine);
  assert.equal(paid.carpentry.pikePine,PIKE_COST.pine);
  assert.equal((await field(request(9,'start-stamp'))).ok,false);
  assert.equal((await field(request(9,'collect-pike'))).ok,false);
  now+=PIKE_ORDER_MS;
  assert.equal((await field(request(9,'collect-pike'))).view.state.pike,'packed');
  assert.equal((await field(request(10,'equip-pike'))).view.state.pike,'equipped');
  const stored=(await new FieldStore(pool).read(id)).state;
  assert.equal(stored.bow,'packed');
  assert.equal(stored.maul,'packed');
  assert.equal(stored.pike,'equipped');
  assert.equal(stored.buckler?.phase,'packed');
  assert.equal(stored.rod,'packed');
 }finally{
  await app.close();
  await pool.query('delete from ih2.players where id=$1',[id]);
  await pool.end();
 }
});

test('Collector pattern pays once for plate and trades ordinary wear for heavy protection',
 {skip:!target,timeout:15_000},async()=>{
 const pool=database(target),id='plate-millwright',name='Millwright';
 let now=Date.UTC(2026,11,3,18),transportAt=0;
 const store=new TownStore(pool,{now:()=>now});
 const forge=worlds.pumpworks.stops.find(stop=>stop.id==='pumpworks-forge')!;
 const app=createTownServer({pool,secret:'isolated-synthetic-plate-forge-key',now:()=>now,
  transportNow:()=>transportAt+=300,port:0,fixtureResidents:[{id,name}]});
 try{
  if(nativeData&&new URL(target!).port==='56371'){
   const info=await pool.query("select current_setting('data_directory') as directory,current_database() as name");
   assert.equal(info.rows[0].name,'ih2_test');
   assert.equal(realpathSync(info.rows[0].directory),realpathSync(nativeData));
  }
  await migrate(pool);
  const {workshop}=await store.ensurePlayer(id,name);
  workshop.inventory={scrap:5,timber:0,supplies:5};
  await pool.query('update ih2.players set workshop=$2 where id=$1',[id,workshop]);
  await store.savePosition(id,{room:'pumpworks',position:forge.point});
  await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[id,{
   ...freshPumpworks(),revision:1,rod:'equipped',vest:'equipped',satchel:'carried',reported:true,cleared:true,
  }]);
  const base='http://127.0.0.1:'+await app.listen();
  const login=await fetch(base+'/api/town/login',{method:'POST',headers:{'X-IH2-Schema':TOWN_SCHEMA,
   Origin:base,'Content-Type':'application/json'},body:JSON.stringify({fixtureId:id})});
  assert.equal(login.status,200);
  const cookie=login.headers.get('set-cookie')!.split(';')[0]!;
  const field=async(action:SharedFieldInput)=>{
   const response=await fetch(base+'/api/town/field',{method:'POST',headers:{'X-IH2-Schema':TOWN_SCHEMA,
    Origin:base,Cookie:cookie,'Content-Type':'application/json'},body:JSON.stringify(action)});
   assert.ok(response.status===200||response.status===409);
   return response.json();
  };
  const input=(revision:number,action:Extract<SharedFieldInput,{kind:'station'}>['action'],expectedPlayerId=id)=>
   ({kind:'station' as const,id:randomUUID(),revision,action,expectedPlayerId});
  assert.match((await field(input(1,'start-plate'))).message,/Overdue Gauge/);
  assert.deepEqual((await store.snapshot(id)).workshop.inventory,workshop.inventory);
  await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2)',[id,{
   ...freshLowerProgress(),revision:1,collectorCleared:true,collectorClaim:randomUUID(),
  }]);
  assert.match((await field(input(1,'start-plate','different-resident'))).message,/active resident/);
  const start=input(1,'start-plate');
  const started=await field(start);
  assert.equal(started.ok,true,started.message);
  assert.equal(started.view.state.plate.readyAt,now+PLATE_HOUR);
  assert.equal((await field(start)).replayed,true);
  assert.match((await field(input(2,'start-forge'))).message,/current forge work/);
  const paid={scrap:5-PLATE_COST.scrap,timber:0,supplies:5-PLATE_COST.supplies};
  assert.deepEqual((await store.snapshot(id)).workshop.inventory,paid);
  now+=PLATE_HOUR-1;
  assert.equal((await field(input(2,'collect-plate'))).ok,false);
  now++;
  const collected=await field(input(2,'collect-plate'));
  assert.equal(collected.view.state.plate.phase,'packed');
  assert.equal(collected.view.state.vest,'equipped');
  const worn=await field(input(3,'equip-plate'));
  assert.equal(worn.view.state.plate.phase,'equipped');
  assert.equal(worn.view.state.vest,'packed');
  const hit=async(raw:number,warded=false)=>{
   const client=await pool.connect();
   try{
    await client.query('begin');
    const outcome=await applyDungeonContact(client,id,raw,8,warded?1:0);
    await client.query('commit');
    return outcome;
   }catch(error){await client.query('rollback');throw error;}finally{client.release();}
  };
  const glancing=await hit(2);
  assert.equal(glancing.damage,1);
  assert.deepEqual(glancing.condition,{kind:'plate',current:69,ceiling:72});
  const heavy=await hit(3);
  assert.equal(heavy.damage,1);
  assert.deepEqual(heavy.condition,{kind:'plate',current:65,ceiling:72});
  const warded=await hit(3,true);
  assert.equal(warded.damage,0);
  assert.deepEqual(warded.condition,{kind:'plate',current:61,ceiling:72});
  for(let count=0;count<3;count++)await hit(2);
  const beforeRefit=await new FieldStore(pool).read(id);
  assert.equal(beforeRefit.state.armorCondition?.plate?.current,52);
  // Reopen the service to read the persisted wear from lower-authority contacts.
  await app.close();
  const svc=createTownServer({pool,secret:'isolated-synthetic-plate-forge-key',now:()=>now,port:0,
   fixtureResidents:[{id,name}]});
  try{
   const address='http://127.0.0.1:'+await svc.listen();
   const receipt=input(beforeRefit.state.revision,'refit-plate');
   const refit=()=>fetch(address+'/api/town/field',{method:'POST',headers:{'X-IH2-Schema':TOWN_SCHEMA,
    Origin:address,Cookie:cookie,'Content-Type':'application/json'},body:JSON.stringify(receipt)}).then(r=>r.json());
   const result=await refit();
   assert.ok(result.ok,result.message);
   assert.equal((await refit()).replayed,true);
   assert.deepEqual(result.view.state.armorCondition.plate,{kind:'plate',current:54,ceiling:54});
   assert.equal(result.view.state.plate.phase,'equipped');
   assert.deepEqual((await store.snapshot(id)).workshop.inventory,
    {...paid,scrap:paid.scrap-PLATE_REFIT_COST.scrap,supplies:paid.supplies-PLATE_REFIT_COST.supplies});
  }finally{await svc.close();}
 }finally{
  await app.close();
  await pool.query('delete from ih2.players where id=$1',[id]);
  await pool.end();
 }
});

test('Archive chart unlocks one paid repeater and upper practice reload follows the server clock',
 {skip:!target,timeout:17000},async()=>{
 const pool=database(target),resident={id:'repeater-forester',name:'Forester'};
 let now=Date.UTC(2026,11,3,19),transportAt=0;
 const store=new TownStore(pool,{now:()=>now});
 const stream=new AbortController();
 const app=createTownServer({pool,secret:'isolated-repeater-forge-practice-key',now:()=>now,
  transportNow:()=>transportAt+=300,port:0,fixtureResidents:[resident]});
 const forge=worlds.pumpworks.stops.find(stop=>stop.id==='pumpworks-forge')!;
 try{
  if(nativeData&&new URL(target!).port==='56371')
   assert.equal(realpathSync((await pool.query('show data_directory')).rows[0].data_directory),realpathSync(nativeData));
  await migrate(pool);
  const {id,name}=resident,{workshop}=await store.ensurePlayer(id,name);
  workshop.inventory={scrap:4,timber:1,supplies:4};
  await pool.query('update ih2.players set workshop=$2 where id=$1',[id,workshop]);
  await store.savePosition(id,{room:'pumpworks',position:forge.point});
  await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[id,{
   ...freshPumpworks(),revision:1,rod:'equipped',satchel:'carried',reported:true,cleared:true,
  }]);
  const base='http://127.0.0.1:'+await app.listen();
  let cookie='';
  const send=(path:string,body?:unknown)=>fetch(base+'/api/town/'+path,{method:body===undefined?'GET':'POST',
   headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:cookie,...(body===undefined?{}:{Origin:base,'Content-Type':'application/json'})},
   body:body===undefined?undefined:JSON.stringify(body)});
  const login=await send('login',{fixtureId:id});
  assert.equal(login.status,200);
  cookie=login.headers.get('set-cookie')!.split(';')[0]!;
  const events=await fetch(base+'/api/town/events?schema='+TOWN_SCHEMA,{headers:{Cookie:cookie},signal:stream.signal});
  assert.equal(events.status,200);
  void events.body?.pipeTo(new WritableStream()).catch(()=>{});
  const station=(revision:number,action:Extract<SharedFieldInput,{kind:'station'}>['action']):SharedFieldInput=>
   ({kind:'station',revision,action,expectedPlayerId:id,id:randomUUID()});
  const sendField=async(input?:SharedFieldInput):Promise<SharedFieldReply>=>{
   const response=await send('field',input);
   assert.equal(response.status,200,await response.clone().text());
   return response.json();
  };
  const start=station(1,'start-repeater');
  assert.match((await sendField(start)).message,/Archive chart/);
  assert.deepEqual((await store.snapshot(id)).workshop.inventory,workshop.inventory);
  await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2)',[id,{
   ...freshLowerProgress(),revision:1,crawlerCleared:true,archiveClaim:randomUUID(),
  }]);
  const started=await sendField(start);
  assert.equal(started.ok,true,started.message);
  const order=started.view.state.repeaterOrder!;
  assert.equal(order.readyAt,now+REPEATER_ORDER_MS);
  assert.equal((await sendField(start)).replayed,true);
  assert.deepEqual((await store.snapshot(id)).workshop.inventory,{scrap:2,timber:1,supplies:2});
  assert.match((await sendField(station(2,'start-forge'))).message,/current forge work/);
  now=order.readyAt-1;
  assert.equal((await sendField(station(2,'collect-repeater'))).ok,false);
  now++;
  assert.equal((await sendField(station(2,'collect-repeater'))).view.state.repeater,'packed');
  const worn=await sendField(station(3,'equip-repeater'));
  assert.equal(worn.view.state.repeater,'equipped');
  assert.equal(worn.view.state.rod,'packed');
  let feet=forge.point;
  const move=async(position:Point)=>{
   now+=160;
   const response=await send('movement',{room:'pumpworks',position});
   assert.equal(response.status,200,await response.clone().text());
   feet=position;
  };
  for(const to of routeTo('pumpworks',feet,PRACTICE_BELL,worlds.pumpworks)){
   const from=feet,steps=Math.ceil(Math.hypot(from.x-to.x,from.y-to.y)/.5);
   for(let i=1;i<=steps;i++)await move({x:from.x+(to.x-from.x)*i/steps,y:from.y+(to.y-from.y)*i/steps});
  }
  assert.ok(Math.hypot(feet.x-PRACTICE_BELL.x,feet.y-PRACTICE_BELL.y)<.1);
  const combat=(view:SharedFieldView,action:'attack'|'reload'):SharedFieldInput=>
   ({kind:'combat',id:randomUUID(),revision:view.state.revision,encounter:view.encounter!,turn:view.nextTurn,action});
  let view=(await sendField()).view;
  assert.deepEqual(view.magazine,{rounds:3,reloadAt:null});
  for(let rounds=2;rounds>=0;rounds--){
   const shot=combat(view,'attack');
   const fired=await sendField(shot);
   assert.equal(fired.ok,true,fired.message);
   assert.equal(fired.view.magazine?.rounds,rounds);
   assert.equal(fired.view.draw,null);
   assert.ok(fired.view.shot);
   assert.equal((await sendField(shot)).replayed,true);
   assert.equal((await sendField(combat(fired.view,'attack'))).ok,false);
   view=(await sendField()).view;
   now+=320;
  }
  const empty=await sendField(combat(view,'attack'));
  assert.match(empty.message,/Empty/);
  const reload=combat(empty.view,'reload');
  const loading=await sendField(reload);
  const deadline=loading.view.magazine!.reloadAt!;
  assert.equal(deadline,now+REPEATER_RELOAD_MS);
  assert.equal((await sendField(reload)).view.magazine?.reloadAt,deadline);
  await move({x:feet.x-.4,y:feet.y});
  now=deadline-1;
  assert.equal((await sendField()).view.magazine?.rounds,0);
  now++;
  assert.deepEqual((await sendField()).view.magazine,{rounds:3,reloadAt:null});
  assert.equal((await new FieldStore(pool).read(id)).state.repeater,'equipped');
 }finally{
  stream.abort();
  await app.close();
  await pool.query('delete from ih2.players where id=$1',[resident.id]);
  await pool.end();
 }
});

test('Stormglass requires Wren’s confirmed survey and consumes one forge slot',
 {skip:!target,timeout:15_000},async()=>{
 const pool=database(target),id='stormglass-mossbank-probe';
 let now=Date.UTC(2026,11,3,21);
 const town=new TownStore(pool,{now:()=>now}),field=new FieldStore(pool);
 try{
  if(nativeData&&new URL(target!).port==='56371')
   assert.equal(realpathSync((await pool.query('show data_directory')).rows[0].data_directory),realpathSync(nativeData));
  await migrate(pool);
  const {workshop}=await town.ensurePlayer(id,'Millrace');
  workshop.inventory={scrap:4,timber:1,supplies:2};
  await pool.query('update ih2.players set workshop=$2 where id=$1',[id,workshop]);
  await town.savePosition(id,{room:'pumpworks',position:worlds.pumpworks.stops.find(stop=>stop.id==='pumpworks-forge')!.point});
  await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[id,{
   ...freshPumpworks(),revision:1,rod:'equipped',satchel:'carried',reported:true,cleared:true,
  }]);
  const initial=await field.read(id);
  assert.match((await field.apply(id,initial,'start-stormglass','forge',now)).message,/Wren’s survey/);
  assert.deepEqual((await town.snapshot(id)).workshop.inventory,workshop.inventory);
  for(const award of Object.values(MOSSBANK_AWARDS))
   await pool.query('insert into ih2.quest_awards(player_id,quest_id,content_version) values($1,$2,1)',[id,award]);
  const started=await field.apply(id,initial,'start-stormglass','forge',now);
  assert.ok(started.ok,started.message);
  assert.equal(started.record.state.stormglassOrder?.readyAt,now+STORMGLASS_ORDER_MS);
  assert.deepEqual((await town.snapshot(id)).workshop.inventory,{scrap:2,timber:1,supplies:1});
  assert.match((await field.apply(id,started.record,'start-forge','forge',now)).message,/current forge work/);
  now+=STORMGLASS_ORDER_MS-1;
  assert.equal((await field.apply(id,started.record,'collect-stormglass','forge',now)).ok,false);
  now++;
  const collected=await field.apply(id,started.record,'collect-stormglass','forge',now);
  assert.ok(collected.ok,collected.message);
  assert.equal(collected.record.state.stormglass,'packed');
  const worn=await field.apply(id,collected.record,'equip-stormglass','elsewhere',now);
  assert.ok(worn.ok,worn.message);
  assert.equal(worn.record.state.stormglass,'equipped');
  assert.equal(worn.record.state.rod,'packed');
 }finally{
  await pool.query('delete from ih2.players where id=$1',[id]);
  await pool.end();
 }
});

test('Shared counter receipts keep the earned benefit, title and original damage across a reload',
 {skip:!target,timeout:15000},async()=>{
 const pool=database(target),id='practice-receipt-probe',now=Date.UTC(2026,11,14,17);
 const town=new TownStore(pool,{now:()=>now}),field=new FieldStore(pool);
 try{
  if(nativeData)assert.equal(realpathSync((await pool.query('show data_directory')).rows[0].data_directory),realpathSync(nativeData));
  await migrate(pool);
  await town.ensurePlayer(id,'Blackberry');
  await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[id,{
   ...freshPumpworks(),revision:21,rod:'equipped',satchel:'carried',bow:'packed',staff:'packed',
   weaponPractice:{rod:10,bow:11,staff:11},fight:{health:8},
  }]);
  const before=await field.read(id);
  const receipt={id:randomUUID(),request:'practice-counter'};
  const hit=await field.apply(id,before,'counter','arena',now,receipt);
  assert.ok(hit.ok,hit.message);
  assert.match(hit.message,/^Rodwork · \+1 counter damage · Title office · Visiting Instructor\./);
  assert.match(hit.message,/Rodwork reached rank 2/);
  assert.equal(hit.record.state.fight?.health,4);
  const again=await new FieldStore(pool).read(id);
  assert.deepEqual(again.receipts,[{...receipt,message:hit.message}]);
  assert.equal(again.state.weaponPractice?.rod,12);
  const finish=await field.apply(id,again,'counter','arena',now+2000);
  assert.ok(finish.ok);
  assert.doesNotMatch(finish.message,/Visiting Instructor|counter damage/);
  assert.equal(finish.record.state.cleared,true);
  const client=await pool.connect();
  try{
   await client.query('begin');
   const practice=await recordDungeonPractice(client,id,'rod',8);
   assert.deepEqual(practice.rewards,['Rodwork · +0.15 tiles of reach']);
   assert.equal(practice.marks,22);
  }finally{await client.query('rollback');client.release();}
  assert.equal((await field.read(id)).state.weaponPractice?.rod,14);
 }finally{
  await pool.query('delete from ih2.players where id=$1',[id]);
  await pool.end();
 }
});
