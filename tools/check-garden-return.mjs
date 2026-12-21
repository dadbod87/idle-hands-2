// Fresh, uniquely named local database only. Real HTTP and PostgreSQL, synthetic accounts, real elapsed time.
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {randomBytes} from 'node:crypto';
import {database,migrate} from '../server/db.ts';
import {createCompany} from '../server/company.ts';
import {createTownServer} from '../server/http.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import {millStop} from '../src/game/river-mill.ts';
import {WICK_GROWTH} from '../src/game/wick-garden.ts';
const url=new URL(process.env.IH2_DATABASE_URL);
assert.equal(url.hostname,'127.0.0.1');
assert.match(url.pathname,/^\/ih2_storm_test_[a-z]{12}$/);
const pool=database(url.href),key=()=>randomBytes(24).toString('hex'),invite=key(),password=key();
let app,origin;
async function start(){
 const company=await createCompany(pool,invite);
 app=createTownServer({company,pool,secret:key(),port:0,now:Date.now});
 origin='http://127.0.0.1:'+await app.listen();
}
async function send(path,data,cookie){
 const r=await fetch(origin+'/api/town/'+path,{method:data?'POST':'GET',headers:{origin,'content-type':'application/json','x-ih2-schema':TOWN_SCHEMA,...(cookie?{cookie}:{})},body:data?JSON.stringify(data):undefined});
 return {status:r.status,cookie:r.headers.get('set-cookie')?.split(';')[0],body:await r.json()};
}

const name='Willow';
async function signIn(){
 const reply=await send('login',{name,password});
 assert.equal(reply.status,200);return reply.cookie;
}
try{
 const check="select count(*) from pg_tables where schemaname not in ('pg_catalog','information_schema')";
 assert.equal((await pool.query(check)).rows[0].count,'0');
 await migrate(pool);await start();
 const r=await send('login',{name,password,invite,look:'bea'});
 assert.equal(r.status,200);
 await app.close();app=null;
 const willow={room:'square',position:millStop('commons-west').point};
 await pool.query('update ih2.players set position=$1 where id=$2',[willow,r.body.snapshot.playerId]);
 await start();
 const first=await signIn();
 const planted=await send('wick',{revision:0,action:'sow'},first);
 assert.equal(planted.status,200);
 const {readyAt,plantedAt,revision}=planted.body.garden;
 assert.equal(readyAt-plantedAt,WICK_GROWTH);
 const cut={action:'cut',revision};
 assert.equal((await send('wick',cut,first)).status,409);
 await app.close();app=null;
 console.log('Sown over HTTP, early cut rejected, town stopped. Due',new Date(readyAt).toISOString());
 while(Date.now()<readyAt)await delay(Math.min(60_000,readyAt-Date.now()));
 await start();
 const second=await signIn();
 async function atlas(cookie){
  const reply=await send('atlas',null,cookie);
  assert.equal(reply.status,200);return reply.body.garden;
 }
 assert.deepEqual(await atlas(second),planted.body.garden);
 const replies=await Promise.all([send('wick',cut,second),send('wick',cut,second)]);
 assert.deepEqual(replies.map(r=>r.status).sort(),[200,409]);
 assert.equal((await atlas(second)).flowers,1);
 await app.close();app=null;
 await start();
 const third=await signIn();
 assert.equal((await send('wick',cut,third)).status,409);
 assert.equal((await atlas(third)).flowers,1);
 console.log('PASS',Date.now()-plantedAt,'ms, two server restarts, one flower, late replay rejected');
}finally{await app?.close();await pool.end();}
