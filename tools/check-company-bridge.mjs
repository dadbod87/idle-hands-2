import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {database,migrate} from '../server/db.ts';
import {createCompany} from '../server/company.ts';
import {createTownServer} from '../server/http.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import {createWorkshop} from '../src/game/live-workshop.ts';
const url=process.env.IH2_DATABASE_URL;
assert(url&&new URL(url).pathname==='/ih2_company_test');
const pool=database(url),random=()=>randomBytes(32).toString('hex');
const invite=random(),password=random();
let now=Date.now(),app,origin;
async function start(){
 const company=await createCompany(pool,invite);
 app=createTownServer({company,pool,secret:random(),port:0,now:()=>now});
 origin='http://127.0.0.1:'+await app.listen();
}
async function send(path,data,cookie){
 const response=await fetch(origin+'/api/town/'+path,{
  method:data?'POST':'GET',headers:{origin,'content-type':'application/json','x-ih2-schema':TOWN_SCHEMA,...(cookie?{cookie}:{})},
  body:data?JSON.stringify(data):undefined
 });
 return {status:response.status,cookie:response.headers.get('set-cookie')?.split(';')[0],body:await response.json()};
}
try{
 await migrate(pool);
 assert.equal((await pool.query('select count(*) from ih2.players')).rows[0].count,'0','Only run on a fresh test database');
 await start();
 const signUp=i=>send('login',{name:'Mason'+i,password,invite,look:'bea'});
 const first=await Promise.all(Array.from({length:9},(_,i)=>signUp(i)));
 assert(first.every(r=>r.status===200));
 const last=await Promise.all([signUp(9),signUp(10)]);
 assert.deepEqual(last.map(r=>r.status).sort(),[200,403]);
 const accounts=[...first,...last.filter(r=>r.status===200)].map(r=>r.body.snapshot);
 assert.equal(new Set(accounts.map(a=>a.playerId)).size,10);
 console.log('Two simultaneous final registrations granted exactly one seat.');
 await app.close();app=null;
 const work=createWorkshop(now);work.bridgeKits=1;
 const position={room:'square',position:{x:24,y:13}};
 for(const a of accounts)await pool.query('update ih2.players set workshop=$1,position=$2 where id=$3',[work,position,a.playerId]);
 await start();
 const logins=await Promise.all(accounts.map(a=>send('login',{name:a.name,password})));
 for(const r of logins)assert.equal(r.status,200);
 const old=logins[0].cookie;
 logins[0]=await send('login',{name:accounts[0].name,password});
 assert.equal((await send('snapshot',null,old)).status,401);
 const receipts=logins.map((r,i)=>({id:'crew-repair-'+i,kind:'contribute',expectedRevision:r.body.snapshot.workshop.revision}));
 const give=async i=>(await send('command',receipts[i],logins[i].cookie)).body;
 const results=await Promise.all(logins.map((_,i)=>give(i)));
 const target=accounts[0].bridge.target;
 assert.equal(results.filter(r=>r.ok).length,target);
 const winner=results.findIndex(r=>r.ok);
 assert.equal((await give(winner)).replayed,true);
 async function states(){
  return Promise.all(logins.map(async login=>{
   const r=await send('snapshot',null,login.cookie);
   assert.equal(r.status,200);
   return r.body.snapshot??r.body;
  }));
 }
 const building=await states();
 assert(building.every(a=>a.bridge.phase==='building'&&a.bridge.contributed===target));
 assert.equal(building.reduce((total,a)=>total+a.workshop.bridgeKits,0),10-target);
 assert.equal((await pool.query('select count(*)::int n from ih2.bridge_contributions')).rows[0].n,target);
 now=building[0].bridge.readyAt-1;
 assert((await states()).every(a=>a.bridge.phase==='building'));
 now++;
 assert((await states()).every(a=>a.bridge.phase==='open'&&a.bridge.restored));
 now+=86400001;
 assert.equal((await send('snapshot',null,logins[0].cookie)).status,401);
 console.log('10 simultaneous pledges, '+target+' spent, '+(10-target)+' retained. Retry preserved balances. All 10 observed opening on the simulated deadline. Replaced and expired sessions refused.');
}finally{await app?.close();await pool.end();}
