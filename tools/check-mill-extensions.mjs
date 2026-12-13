// Fresh, uniquely named local database only. Real HTTP and PostgreSQL, synthetic accounts and a nearly completed ledger.
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {database,migrate} from '../server/db.ts';
import {createCompany} from '../server/company.ts';
import {createTownServer} from '../server/http.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import {millStop} from '../src/game/river-mill.ts';
const url=new URL(process.env.IH2_DATABASE_URL);
assert.equal(url.hostname,'127.0.0.1');
assert.match(url.pathname,/^\/ih2_storm_test_[a-z]{12}$/);
const pool=database(url.href),key=()=>randomBytes(24).toString('hex'),invite=key(),password=key();
let app,origin;
async function start(){
 const company=await createCompany(pool,invite);
 app=createTownServer({company,pool,secret:key(),port:0,now:()=>Date.now()});
 origin='http://127.0.0.1:'+await app.listen();
}
async function send(path,data,cookie){
 const r=await fetch(origin+'/api/town/'+path,{method:data?'POST':'GET',headers:{origin,'content-type':'application/json','x-ih2-schema':TOWN_SCHEMA,...(cookie?{cookie}:{})},body:data?JSON.stringify(data):undefined});
 return {status:r.status,cookie:r.headers.get('set-cookie')?.split(';')[0],body:await r.json()};
}
const names=Array.from({length:2},(_,i)=>['Hazel','Pippin'][i]);
let cookies=[];
async function login(){
 cookies=await Promise.all(names.map(async name=>{
  const r=await send('login',{name,password});assert.equal(r.status,200);return r.cookie;
 }));
}
try{
 assert.equal((await pool.query("select count(*) from pg_tables where schemaname not in ('pg_catalog','information_schema')")).rows[0].count,'0');
 await migrate(pool);await start();
 const residents=await Promise.all(names.map(name=>send('login',{name,password,invite,look:'bea'})));
 assert(residents.every(r=>r.status===200));
 cookies=residents.map(r=>r.cookie);

 await app.close();app=null;
 await pool.query("update ih2.bridge set contributed=target,phase='open',grandfathered=true,started_at=null,ready_at=null,opened_at=null where id=1");
 const [a,b]=residents.map(r=>r.body.snapshot.playerId);
 for(const id of [a,b])await pool.query('update ih2.players set position=$1 where id=$2',[{room:'square',position:{x:70,y:17}},id]);
 const workers={[a]:{count:45,leg:2,nextAt:0,route:5},[b]:{count:44,leg:0,nextAt:0,route:4}};
 await pool.query('update ih2_company.mill set state=$1',[{version:269,deliveries:18,deadline:0,workers}]);
 await start();await login();
 const atlas=async i=>(await send('atlas',null,cookies[i])).body;
 assert.equal((await atlas(1)).mill.level,2);
 const ticket=(await atlas(0)).mill.ticket;
 const deliver=()=>send('mill',{version:ticket},cookies[0]);
 assert.equal((await deliver()).status,200);
 assert.equal((await deliver()).status,409);
 assert.equal((await atlas(1)).mill.level,3);
 await app.close();app=null;
 await pool.query('update ih2.players set position=$1 where id=$2',[{room:'square',position:millStop('commons-west').point},b]);
 await start();await login();
 assert.equal((await atlas(1)).mill.loads,72);
 const sow=()=>send('wick',{revision:0,action:'sow'},cookies[1]);
 const crop=await sow();
 assert.equal(crop.status,200);
 assert.equal(crop.body.garden.readyAt-crop.body.garden.plantedAt,30*60000);
 assert.equal((await sow()).status,409);
 console.log('Two accounts, final hand-in, duplicate rejection, peer unlock and restart passed');
}finally{await app?.close();await pool.end();}
