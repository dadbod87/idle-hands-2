// Fresh, uniquely named local database only. Real HTTP and PostgreSQL, synthetic accounts, real elapsed time.
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {randomUUID,randomBytes} from 'node:crypto';
import {database,migrate} from '../server/db.ts';
import {createCompany} from '../server/company.ts';
import {createTownServer} from '../server/http.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import {BEAT,MEADOW,stormPhase} from '../src/game/stormhart.ts';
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
const names=Array.from({length:10},(_,i)=>'Hazel'+i);

const duration=Number(process.argv[2]??25);
assert(Number.isInteger(duration)&&duration>=10&&duration<=7200);
const clients=names.map(name=>({name,cookie:'',frames:0,bytes:0}));
const counters={walks:0,chat:0,hits:0,reconnects:0,unexpectedEnds:0};
const latency=[];
async function action(c,path,data){
 const start=performance.now();
 const r=await send(path,data,c.cookie);
 latency.push(Math.round(performance.now()-start));
 assert.equal(r.status,200,path+' '+r.status+' '+(r.body.message??''));
 return r.body;
}
async function connect(c){
 c.controller?.abort();
 const signed=await send('login',{name:c.name,password});
 assert.equal(signed.status,200);
 c.cookie=signed.cookie;c.instance=signed.body.snapshot.serverInstance;
 const controller=c.controller=new AbortController();
 const r=await fetch(origin+'/api/town/events?schema='+TOWN_SCHEMA,{headers:{cookie:c.cookie,origin},signal:controller.signal});
 assert.equal(r.status,200);
 c.stream=(async()=>{
  let pending='';
  try{
   for await(const chunk of r.body.pipeThrough(new TextDecoderStream())){
    const frames=(pending+chunk).split('\n\n');
    pending=frames.pop();
    c.frames+=frames.length;c.bytes+=chunk.length;
   }
  }catch(e){if(!controller.signal.aborted)c.failure=e;}
  if(!controller.signal.aborted)counters.unexpectedEnds++;
 })();
}
function summary(){
 const ordered=[...latency].sort((a,b)=>a-b);
 return {...counters,requests:ordered.length,p95ms:ordered[Math.floor(ordered.length*.95)],maxms:ordered.at(-1),
  frames:clients.reduce((n,c)=>n+c.frames,0),heapMB:Math.round(process.memoryUsage().heapUsed/1048576)};
}
try{
 const check="select count(*) from pg_tables where schemaname not in ('pg_catalog','information_schema')";
 assert.equal((await pool.query(check)).rows[0].count,'0');
 await migrate(pool);await start();
 for(const c of clients){
  const r=await send('login',{name:c.name,password,invite,look:'bea'});
  assert.equal(r.status,200);c.id=r.body.snapshot.playerId;
 }
 await app.close();app=null;
 for(const c of clients)await pool.query('update ih2.players set position=$1 where id=$2',[{room:'square',position:MEADOW.point},c.id]);
 await start();
 await Promise.all(clients.map(connect));
 const begin=Date.now();
 console.log('Ten synthetic residents connected',new Date(begin).toISOString(),duration,'seconds');
 let nextLog=0,nextChat=0,nextReconnect=6;
 for(let step=0;Date.now()-begin<duration*1000;step++){
  const elapsed=(Date.now()-begin)/1000;
  const i=step%10,c=clients[i];
  if(elapsed>=nextReconnect){
   const peer=clients[counters.reconnects%10];
   const prior=await action(peer,'atlas');
   await connect(peer);
   const after=await action(peer,'atlas');
   assert.deepEqual(after.storm.record,prior.storm.record);
   assert.deepEqual(after.location,prior.location);
   counters.reconnects++;nextReconnect+=120;
  }
  const point={x:MEADOW.point.x+((step%20)<10?.35:-.35),y:MEADOW.point.y+(i-4.5)*.12};
  await action(c,'movement',{room:'square',position:point});counters.walks++;
  if(elapsed>=nextChat){
   const id=randomUUID();
   await action(c,'chat',{room:'square',serverInstance:c.instance,id,text:'Meadow roll call '+step});
   const other=await action(clients[(i+1)%10],'chat');
   assert(other.messages.some(m=>m.id===id));
   counters.chat++;nextChat+=25;
  }
  const {storm}=await action(c,'atlas');
  const phase=stormPhase(storm,storm.clock);
  if(phase.ready){
   // Serialize the finishing beat, so a late action cannot start a second fight.
   let current=storm;
   for(const member of clients){
    const p=stormPhase(current,current.clock);
    if(!p.ready)break;
    if(current.fight?.crew.some(actor=>actor.name===member.name&&actor.at>=current.fight.start+p.beat*BEAT))continue;
    if(p.active&&p.until-Date.now()<150)break;
    current=await action(member,'storm',{hunt:p.hunt,beat:p.beat,move:p.surge?'shelter':'spark'});
    counters.hits++;
   }
  }
  for(const member of clients)if(member.failure)throw member.failure;
  assert.equal(counters.unexpectedEnds,0);
  if(elapsed>=nextLog){console.log(Math.floor(elapsed),summary());nextLog+=300;}
  await delay(Math.min(1800,Math.max(0,begin+duration*1000-Date.now())));
 }
 assert(clients.every(c=>c.frames>0));
 const wins=await Promise.all(clients.map(async c=>(await action(c,'atlas')).storm.record.wins));
 console.log('PASS',Date.now()-begin,'ms',summary(),'wins',wins);
}finally{
 for(const c of clients)c.controller?.abort();
 await Promise.allSettled(clients.map(c=>c.stream));
 await app?.close();await pool.end();
}
