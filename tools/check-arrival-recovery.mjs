// Fresh, uniquely named local database only. Real HTTP and PostgreSQL, synthetic accounts, real elapsed time.
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {randomBytes} from 'node:crypto';
import {database,migrate} from '../server/db.ts';
import {createCompany} from '../server/company.ts';
import {createTownServer} from '../server/http.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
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

try{
 const check="select count(*) from pg_tables where schemaname not in ('pg_catalog','information_schema')";
 assert.equal((await pool.query(check)).rows[0].count,'0');
 await migrate(pool);
 const company=await createCompany(pool,invite);
 const name='Mallow',look='bea';
 // Stop immediately after membership commits, before a town player exists.
 const enrolled=await company.authenticate({name,password,invite,look});
 assert(enrolled);
 assert.deepEqual(enrolled.marks,[]);
 assert.equal((await pool.query('select count(*) from ih2.players where id=$1',[enrolled.id])).rows[0].count,'0');
 await start();
 assert.equal((await send('login',{name,password:key()})).status,403);
 assert.equal((await send('login',{name,password,invite,look})).status,403);
 const reply=await send('login',{name:name.toUpperCase(),password});
 assert.equal(reply.status,200);
 assert.equal(reply.body.firstArrival,true);
 assert.equal(reply.body.snapshot.playerId,enrolled.id);
 assert.equal((await send('atlas',null,reply.cookie)).body.name,name);
 await app.close();app=null;
 await start();
 const back=await send('login',{name,password});
 assert.equal(back.status,200);
 assert.equal(back.body.snapshot.playerId,enrolled.id);
 assert.equal(back.body.firstArrival,undefined);
 assert.equal((await pool.query('select count(*) from ih2_company.members')).rows[0].count,'1');
 assert.equal((await pool.query('select count(*) from ih2.players where id=$1',[enrolled.id])).rows[0].count,'1');
 console.log('PASS interrupted enrollment recovered the original resident, first arrival once, one seat after restart.');
}finally{await app?.close();await pool.end();}
