// Disposable, socket-only PostgreSQL. No game database URL, migration or saves.
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync,realpathSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {randomInt} from 'node:crypto';
import {Pool} from 'pg';
import {settle} from './policy.ts';

const bin=process.env.IH2_NATIVE_PG_BIN;
if(!bin)throw Error('Set IH2_NATIVE_PG_BIN to local PostgreSQL binaries.');
const root=realpathSync(mkdtempSync('/tmp/ih2-quay-'));
const run=(tool,...args)=>execFileSync(join(bin,tool),['-D',join(root,'data'),...args],{timeout:30000});
let started=false;
const pool=new Pool({host:root,port:5432,database:'postgres',user:'quay',max:12,connectionTimeoutMillis:3000,statement_timeout:5000});
async function transaction(work){
 const client=await pool.connect();
 try{
  await client.query('begin');
  const result=await work(client);
  await client.query('commit');
  return result;
 }catch(error){
  await client.query('rollback');throw error;
 }finally{client.release()}
}
const repeat=(n,task)=>Promise.all(Array.from({length:n},(_,i)=>task(i)));
let draws=0;
async function resolveEncounter(){
 return transaction(async c=>{
  const fight=await c.query("select * from fights where id=1 for update");
  if(fight.rows[0].settled)return false;
  const {rows}=await c.query('select resident,credit,active from actions where fight=1');
  const rewards=settle(new Map(),'one',0,rows,()=>{draws++;return randomInt(100)}).get('one');
  for(const r of rewards)await c.query('insert into loot values(1,$1,$2,$3,false)',[r.resident,r.supplies,r.pearl]);
  await c.query('update fights set settled=true where id=1');
  return true;
 });
}
async function collect(resident,interrupt=false){
 return transaction(async c=>{
  const {rows}=await c.query('update loot set claimed=true where fight=1 and resident=$1 and not claimed returning supplies,pearl',[resident]);
  if(!rows.length)return false;
  if(interrupt)throw Error('Simulated disconnect before deposit');
  const deposit=await c.query('update residents set stock=stock+$2,pearls=pearls+$3 where id=$1',[resident,rows[0].supplies,Number(rows[0].pearl)]);
  assert.equal(deposit.rowCount,1);
  return true;
 });
}
async function move(resident,destination,expected){
 try{
  const result=await pool.query('update residents set lot=$2,rev=rev+1 where id=$1 and rev=$3 and lot is distinct from $2',[resident,destination,expected]);
  return result.rowCount===1;
 }catch(e){if(e.code==='23505'&&e.constraint==='residents_lot_key')return false;throw e}
}
try{
 run('initdb','-U','quay','-A','trust','--locale=C','-E','UTF8');
 run('pg_ctl','-l',join(root,'log'),'-o',"-c listen_addresses='' -k "+root,'-w','start');
 started=true;
 assert.equal((await pool.query('show data_directory')).rows[0].data_directory,join(root,'data'));
 await pool.query(`
  create table residents(id text primary key,lot text unique,rev int default 0,stock int default 0,pearls int default 0,design text);
  insert into residents(id,lot,design) values ('angler','croft','reed'),('guard','cabin','pear'),('healer',null,null),('watcher',null,null);
  create table fights(id int primary key,settled boolean default false);
  insert into fights(id) values (1);
  create table actions(fight int references fights,resident text references residents,credit text,active boolean);
  insert into actions values (1,'angler','damage',true),(1,'guard','guard',true),(1,'healer','aid',true),(1,'healer','aid',true),(1,'watcher','nearby',true);
  create table loot(fight int references fights,resident text references residents,supplies int,pearl boolean,claimed boolean,primary key(fight,resident));
 `);
 assert.equal((await repeat(24,resolveEncounter)).filter(Boolean).length,1);
 assert.equal(draws,3);
 assert.equal(await collect('watcher'),false);
 await assert.rejects(collect('healer',true),/Simulated/);
 const claims=await repeat(60,i=>collect(['angler','guard','healer'][i%3]));
 assert.equal(claims.filter(Boolean).length,3);
 const {rows}=await pool.query('select * from residents r join loot l on r.id=l.resident');
 assert.equal(rows.length,3);
 for(const r of rows){assert.equal(r.stock,3);assert.equal(r.pearls,Number(r.pearl));assert(r.claimed)}
 const winners=await Promise.all(['angler','guard'].map(id=>move(id,'beacon',0)));
 assert.equal(winners.filter(Boolean).length,1);
 const homes=(await pool.query('select id,lot,design from residents where design is not null order by id')).rows;
 assert.deepEqual(homes.map(h=>h.design),['reed','pear']);
 assert.deepEqual(homes.map(h=>h.lot),winners[0]?['beacon','cabin']:['croft','beacon']);
 assert.equal((await Promise.all(['a','b'].map(lot=>move('healer',lot,0)))).filter(Boolean).length,1);
 console.log('PASS · 24 settlements, 3 rolls, rollback, 60 claims, 3 deposits, competing moves and stale revisions');
}finally{
 await pool.end();
 if(started)run('pg_ctl','-m','fast','-w','stop');
 if(started)rmSync(root,{recursive:true});
}
