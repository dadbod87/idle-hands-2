// Disposable cross-version store test. These exact historical trees own the
// code and migrations. No real residents, no account import, no saved games.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readFile,writeFile,realpath} from 'node:fs/promises';
import {setTimeout as wait} from 'node:timers/promises';
import {randomUUID} from 'node:crypto';
import {database} from '../server/db.ts';
import {TIDE_MARKS,tideMarks} from '../src/game/quay.ts';

const [phase,dir,root]=process.argv.slice(2);
const commits={
 old:'ffd41f50b4cd321973916ebcc7e959fac2477d58',
 quay:'9f9e7c08e03ba73937ea433ba309436bef587451',
 lamp:'66b888fb0b65b3b84f6fbfb7ff8303b6ca027258',
};
assert(Object.hasOwn(commits,phase));
assert.match(dir,/^\/tmp\/ih2-company\.[a-zA-Z0-9]+$/);
assert(root);
const git=(...args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8'}).trim();
const companyBuild='9724f9cc489ac46b7c03072e15a9ef9b108bfda6';
const legacyCompany=phase==='old'?git('rev-parse','HEAD')===companyBuild:(await readFile(dir+'/upgrade-mode','utf8'))==='company';
if(legacyCompany)commits.old=companyBuild;
assert.equal(git('rev-parse','HEAD'),commits[phase]);
assert.equal(git('status','--porcelain'),'');
const url=new URL(process.env.IH2_DATABASE_URL);
assert.equal(url.host,'127.0.0.1:56379');
assert.equal(url.pathname,'/ih2_company_test');
assert(!url.search&&!url.hash);
const pool=database(url.href);
const file=dir+'/upgrade-';
const save=(name,data)=>writeFile(file+name,JSON.stringify(data),{flag:'wx'});
const read=async name=>JSON.parse(await readFile(file+name,'utf8'));
const bench={room:'workshop',position:{x:5,y:5}};
const name='Ginger',password=process.env.IH2_TEST_PASSWORD,invite=process.env.IH2_INVITE;
assert(password&&invite);
try{
 const {rows:[row]}=await pool.query("select current_setting('data_directory') as dir");
 assert.equal(await realpath(row.dir),await realpath(dir+'/data'));
 if(phase==='old')await writeFile(dir+'/upgrade-mode',legacyCompany?'company':'town',{flag:'wx'});
 const load=path=>import(pathToFileURL(resolve(root,path)));
 const {migrate}=await load('server/db.ts');
 const {TownStore}=await load('server/live-store.ts');

 const {TOWN_SCHEMA}=await load('src/game/protocol-version.ts');
 assert.equal(TOWN_SCHEMA,{old:legacyCompany?'88':'87',quay:'91',lamp:'92'}[phase]);
 await migrate(pool);
 await migrate(pool);
 let id='aster';
 if(legacyCompany){
  const {createCompany}=await load('server/company.ts');
  const company=await createCompany(pool,invite);
  const actor=await company.authenticate(phase==='old'?{name,password,invite,look:'bea'}:{name,password});
  assert(actor);id=actor.id;
 }
 const store=new TownStore(pool);
 const snapshot=()=>store.snapshot(id);
 async function act(body,at=bench){
  const cmd={id:randomUUID(),expectedRevision:(await snapshot()).workshop.revision,...body};
  const r=await store.execute(id,cmd,at);
  assert(r.ok,r.message);assert(!r.replayed);
  return cmd;
 }
 function essential(s){
  const {owned,placements,job,inventory,stats}=s.workshop;
  return {id:s.playerId,owned,placements,job,inventory,stats};
 }
 if(phase==='old'){
  await store.ensurePlayer(id,name);
  // Stage only the open bridge, plot and confirmed feet. The store
  // performs each craft, including the ordinary five-second first order.
  await pool.query("update ih2.bridge set contributed=3,phase='open',grandfathered=true where id=1");
  await pool.query("insert into ih2.plots(owner_id,level,placements) select id,1,workshop->'placements' from ih2.players where id=$1",[id]);
  for(const [resource,x] of [['scrap',21],['timber',23],['supplies',25]])
   await act({kind:'gather',resource},{room:'square',position:{x,y:30}});
  await act({kind:'craft',recipe:'planter'});
  const first=(await snapshot()).workshop.job;
  assert.equal(first.readyAt-first.startedAt,5000);
  await wait(Math.max(0,first.readyAt-Date.now()+150));
  await act({kind:'claim'});
  await act({kind:'place',prop:'planter',slot:'north-west'});
  await store.savePosition(id,bench);
  const craft=await act({kind:'craft',recipe:'bridge-kit'});
  const before=await snapshot();
  assert.equal(before.workshop.job.readyAt-before.workshop.job.startedAt,43200000);
  assert.equal(before.workshop.placements['north-west'],'planter');
  assert(before.plot?.id);
  await save('old',{id,craft,revision:before.workshop.revision,room:essential(before),plot:before.plot.id,position:before.position});
 }else{
  const before=await read('old');
  assert.equal(id,before.id);
  const current=await snapshot();
  assert.equal(current.plot.id,before.plot);
  assert.deepEqual(essential(current),before.room);
  const replay=await store.execute(id,before.craft,bench);
  assert(replay.ok&&replay.replayed,replay.message);
  assert.deepEqual(essential(await snapshot()),before.room);
  if(phase==='quay'){
   assert.equal(current.workshop.revision,before.revision);
   assert.deepEqual(current.position,before.position);
   assert.deepEqual(tideMarks(current.quest.awarded),[]);
   const mark=await act({kind:'quay-mark',mark:'wall',expectedPlayerId:id},
    {room:'quay',position:TIDE_MARKS.wall.point});
   assert.deepEqual(tideMarks((await snapshot()).quest.awarded),['wall']);
   await save('quay',{mark});
  }else{
   const {mark}=await read('quay');
   assert.deepEqual(tideMarks(current.quest.awarded),['wall']);
   const receipt=await store.execute(id,mark,{room:'quay',position:TIDE_MARKS.wall.point});
   assert(receipt.ok&&receipt.replayed,receipt.message);
   const final=await snapshot();
   assert.equal(final.workshop.revision,before.revision+1);
   assert.deepEqual(essential(final),before.room);
   assert.deepEqual(tideMarks(final.quest.awarded),['wall']);
  }
 }
 const migrations=await pool.query('select count(*) from ih2_meta.migrations');
 console.log(phase,commits[phase],'protocol',TOWN_SCHEMA,'migrations',migrations.rows[0].count,'revision',(await snapshot()).workshop.revision);
}finally{await pool.end();}
