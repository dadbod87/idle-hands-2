import {PAPER_DUCK_COOLDOWN,PAPER_DUCK_MS} from '../src/game/paper-duck.ts';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {realpathSync} from 'node:fs';
import {test} from 'node:test';
import {database,migrate} from '../server/db.ts';
import {TownStore,type TownPosition} from '../server/live-store.ts';
import {HOME_GUESTBOOK_STOP,HOME_NOTE_LIMIT,type HomeGuestbookAction} from '../src/game/home-guestbook.ts';

const target=process.env.IH2_TEST_DATABASE_URL;
const temporary=process.env.IH2_GLASSHOUSE_TEMP_DATA;
if(target){
 const url=new URL(target);
 const ci=url.port==='5432'&&process.env.CI==='true'&&/^[a-f0-9]{12,64}$/.test(process.env.IH2_PG_CONTAINER??'');
 const local=url.port==='55434'&&process.env.IH2_PG_CONTAINER==='idle-hands-2-cafe-candidate-pg';
 const native=url.port==='56371'&&temporary&&/^\/(?:private\/)?tmp\/ih2-new-db\.[a-zA-Z0-9]+\/data$/.test(temporary);
 assert.ok(url.hostname==='127.0.0.1'&&url.pathname==='/ih2_test'&&!url.search&&!url.hash&&(ci||local||native));
}

test('Guestbook consent, scope, bounded notes and receipts stay with the visited home',{skip:!target,timeout:20000},async()=>{
 const pool=database(target);
 const store=new TownStore(pool,{now:()=>Date.UTC(2026,10,30,20)});
 const prefix='book-'+randomUUID().slice(0,8);
 const host=prefix+'-host',neighbor=prefix+'-neighbor',guest=prefix+'-guest';
 const street:TownPosition={room:'square',position:{x:25,y:25}};
 try{
  if(temporary&&new URL(target!).port==='56371'){
   const {rows:[row]}=await pool.query("select current_setting('data_directory') as directory,current_database() as name");
   assert.equal(row.name,'ih2_test');
   assert.equal(realpathSync(row.directory),realpathSync(temporary));
  }
  await migrate(pool);
  const house=async(player:string,level:1|2)=>{
   const {workshop}=await store.ensurePlayer(player,player);
   const {rows:[row]}=await pool.query('insert into ih2.plots(owner_id,level,placements) values($1,$2,$3) returning id::text',
    [player,level,workshop.placements]);
   return {room:level===1?'home':'home-expanded',homePlotId:row.id,position:{x:9,y:11}} as TownPosition;
  };
  const first=await house(host,1),second=await house(neighbor,2),plotId=first.homePlotId!;
  await store.ensurePlayer(guest,'Fictional visitor');
  for(const [player,home] of [[host,first],[neighbor,second],[guest,first]] as const)await store.savePosition(player,home);
  const command=async(player:string,position:TownPosition,action:HomeGuestbookAction,id:string=randomUUID(),overrides?:{revision:number;plot:string;expectedPlayerId?:string})=>{
   const expectedRevision=overrides?.revision??(await store.snapshot(player)).workshop.revision;
   return store.execute(player,{id,expectedRevision,kind:'home-guestbook',plotId:overrides?.plot??position.homePlotId,expectedPlayerId:overrides?.expectedPlayerId??player,action},position);
  };
  const open={kind:'set-open',open:true} as const,close={kind:'set-open',open:false} as const;
  const sign={kind:'sign',stamp:'clipboard'} as const;
  const book=async(id:string)=>(await store.snapshot(id)).homeGuestbook;
  assert.deepEqual(await book(host),{plotId,open:false,mine:false,notes:[]});
  assert.match((await command(guest,first,open)).message,/Only the homeowner/);
  assert.match((await command(guest,first,sign)).message,/closed the guestbook/);
  const address=await store.snapshot(guest);
  assert.match((await command(guest,street,sign,randomUUID(),{revision:address.workshop.revision,plot:plotId})).message,/Enter that home/);
  assert.match((await command(guest,first,sign,randomUUID(),{revision:address.workshop.revision,plot:second.homePlotId!})).message,/Enter that home/);
  assert.match((await command(guest,first,sign,randomUUID(),{revision:address.workshop.revision,plot:plotId,expectedPlayerId:host})).message,/active resident changed/);
  assert.ok((await command(host,first,open)).ok);
  assert.ok((await command(neighbor,second,open)).ok);

  const receipt='book-receipt-'+prefix;
  const original=await store.snapshot(guest);
  await pool.query(`create function ih2.test_guestbook_receipt_failure() returns trigger language plpgsql as
   $$begin raise exception 'isolated guestbook receipt failure'; end$$;
   create trigger test_guestbook_receipt_failure before insert on ih2.command_receipts
   for each row when(new.command_id like 'book-receipt-%') execute function ih2.test_guestbook_receipt_failure()`);
  try{
   await assert.rejects(command(guest,first,sign,receipt),/isolated guestbook receipt failure/);
   assert.deepEqual((await book(host))?.notes,[]);
   assert.equal((await store.snapshot(guest)).workshop.revision,original.workshop.revision);
  }finally{await pool.query('drop function ih2.test_guestbook_receipt_failure() cascade');}

  const ref={revision:original.workshop.revision,plot:plotId};
  const initial=await command(guest,first,sign,receipt,ref);
  assert.ok(initial.ok,initial.message);
  assert.equal((await command(guest,first,sign,receipt,ref)).replayed,true);
  assert.equal((await book(host))?.notes.length,1);
  assert.deepEqual((await store.snapshot(guest)).workshop.inventory,original.workshop.inventory);
  assert.equal((await book(guest))?.mine,true);
  assert.equal((await book(host))?.notes[0]?.name,'Fictional visitor');

  const change=await command(guest,first,{kind:'sign',stamp:'tea'});
  assert.ok(change.ok,change.message);
  assert.equal((await book(host))?.notes[0]?.stamp,'tea');
  assert.equal((await book(host))?.notes.length,1);
  assert.ok((await command(host,first,close)).ok);
  assert.deepEqual(await book(guest),{plotId,open:false,mine:true,notes:[]});
  assert.equal((await book(host))?.notes.length,1);
  assert.match((await command(guest,first,{kind:'remove',guestId:neighbor})).message,/your own note/);
  assert.ok((await command(guest,first,{kind:'remove',guestId:guest})).ok);
  assert.equal((await book(host))?.notes.length,0);
  await store.savePosition(guest,street);
  assert.equal(await book(guest),undefined);
  assert.equal((await command(guest,street,sign,receipt,ref)).snapshot.homeGuestbook,undefined);

  assert.ok((await command(host,first,open)).ok);
  await store.savePosition(host,second);
  await store.savePosition(neighbor,first);
  const [inOther,fromOther]=await Promise.all([command(host,second,sign),command(neighbor,first,sign)]);
  assert.ok(inOther.ok&&fromOther.ok,JSON.stringify([inOther.message,fromOther.message]));
  assert.equal((await book(host))?.plotId,second.homePlotId);
  assert.equal((await book(host))?.notes[0]?.guestId,host);
  assert.equal((await book(neighbor))?.notes[0]?.guestId,neighbor);

  await store.savePosition(host,first);
  for(let n=0;n<HOME_NOTE_LIMIT+1;n++){
   const player=prefix+'-stamp-'+n;
   await store.ensurePlayer(player,'Fictional guest '+n);
   await store.savePosition(player,first);
   assert.ok((await command(player,first,sign)).ok);
  }
  const newest=(await book(host))?.notes??[];
  assert.equal(newest.length,HOME_NOTE_LIMIT);
  assert.equal(newest[0]?.name,'Fictional guest '+HOME_NOTE_LIMIT);
  assert.ok(!newest.some(note=>note.guestId===neighbor));
  assert.ok((await command(host,first,{kind:'remove',guestId:newest[0]!.guestId})).ok);
  assert.equal((await book(host))?.notes.length,HOME_NOTE_LIMIT-1);
 }finally{await pool.end();}
});

test('Invited paper ducks stay within a home, expire and cannot be spammed',{skip:!target,timeout:15000},async()=>{
 const pool=database(target),suffix=randomUUID().slice(0,8);
 const owner='duck-'+suffix+'-owner',guest='duck-'+suffix+'-guest',second='duck-'+suffix+'-second';
 const originalTime=Date.UTC(2026,11,4,20);
 let now=originalTime;
 const store=new TownStore(pool,{now:()=>now});
 let plotId:string|undefined;
 const request=async(player:string,position:TownPosition,action:HomeGuestbookAction,id:string=randomUUID())=>{
  const expectedRevision=(await store.snapshot(player)).workshop.revision;
  return store.execute(player,{id,expectedRevision,kind:'home-guestbook',plotId,expectedPlayerId:player,action},position);
 };
 try{
  if(temporary&&new URL(target!).port==='56371'){
   const {rows:[row]}=await pool.query("select current_setting('data_directory') as directory, current_database() as name");
   assert.equal(row.name,'ih2_test');
   assert.equal(realpathSync(row.directory),realpathSync(temporary));
  }
  await migrate(pool);
  const owned=await store.ensurePlayer(owner,'Duck host');
  await store.ensurePlayer(guest,'Duck guest');
  await store.ensurePlayer(second,'Other guest');
  plotId=(await pool.query('insert into ih2.plots(owner_id,level,placements) values($1,1,$2) returning id::text',
   [owner,owned.workshop.placements])).rows[0].id as string;
  const at:TownPosition={room:'home',homePlotId:plotId,position:HOME_GUESTBOOK_STOP.point};
  const far:TownPosition={room:'home',homePlotId:plotId,position:{x:9,y:11}};
  const street:TownPosition={room:'square',position:{x:25,y:25}};
  const leave={kind:'leave-duck'} as const;
  const enable={kind:'ducks-open',enabled:true} as const;
  for(const resident of [owner,guest,second])await store.savePosition(resident,at);
  assert.equal((await request(guest,at,leave)).ok,false);
  assert.equal((await request(guest,at,enable)).ok,false);
  assert.ok((await request(owner,at,{kind:'set-open',open:true})).ok);
  assert.equal((await request(guest,at,leave)).ok,false);
  assert.ok((await request(owner,at,enable)).ok);
  assert.match((await request(guest,far,leave)).message,/physical guestbook/);
  assert.equal((await request(owner,at,leave)).ok,false);
  const concurrent=await Promise.all([request(guest,at,leave),request(second,at,leave)]);
  assert.equal(concurrent.filter(reply=>reply.ok).length,1);
  const view=(await store.snapshot(owner)).homeGuestbook?.duck;
  assert.equal(view?.readyAt,originalTime+PAPER_DUCK_COOLDOWN);
  assert.equal(view?.active?.until,originalTime+PAPER_DUCK_MS);
  assert.ok(view?.active?.name==='Duck guest'||view?.active?.name==='Other guest');
  assert.equal((await store.snapshot(owner)).homeGuestbook?.notes.length,0);
  assert.deepEqual((await store.snapshot(owner)).workshop.inventory,owned.workshop.inventory);
  await store.savePosition(second,street);
  assert.equal((await store.snapshot(second)).homeGuestbook,undefined);
  assert.equal((await request(guest,at,{kind:'remove-duck'})).ok,false);

  now=originalTime+PAPER_DUCK_MS;
  assert.equal((await store.snapshot(owner)).homeGuestbook?.duck?.active,undefined);
  assert.equal((await request(guest,at,leave)).ok,false);
  now=originalTime+PAPER_DUCK_COOLDOWN;
  assert.ok((await request(guest,at,leave)).ok);
  assert.ok((await request(owner,at,{kind:'remove-duck'})).ok);
  assert.equal((await store.snapshot(guest)).homeGuestbook?.duck?.active,undefined);
  assert.equal((await request(guest,at,leave)).ok,false);
  now+=PAPER_DUCK_COOLDOWN;
  assert.ok((await request(guest,at,leave)).ok);
  assert.ok((await request(owner,at,{kind:'set-open',open:false})).ok);
  assert.equal((await store.snapshot(guest)).homeGuestbook?.duck,undefined);
  assert.ok((await request(owner,at,{kind:'set-open',open:true})).ok);
  assert.equal((await store.snapshot(guest)).homeGuestbook?.duck?.active,undefined);
 }finally{
  if(plotId)await pool.query('delete from ih2.plots where id=$1',[plotId]);
  await pool.query('delete from ih2.players where id=any($1)',[[owner,guest,second]]);
  await pool.end();
 }
});
