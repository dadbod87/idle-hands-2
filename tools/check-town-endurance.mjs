// Fresh, uniquely named local database only. Real HTTP and PostgreSQL, synthetic accounts, real elapsed time.
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {randomUUID,randomBytes} from 'node:crypto';
import {database,migrate} from '../server/db.ts';
import {createCompany} from '../server/company.ts';
import {createTownServer} from '../server/http.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import {BEAT,MEADOW,stormPhase} from '../src/game/stormhart.ts';
import {emptyWickGarden} from '../src/game/wick-garden.ts';
import {millStop} from '../src/game/river-mill.ts';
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
const mixed=process.argv.includes('--mixed');
const hunters=mixed?clients.slice(0,8):clients;
const [printer,grower]=clients.slice(8);
const willow=millStop('commons-west').point;
const location=c=>mixed&&c===printer?{room:'workshop',position:{x:5,y:5.6}}:
 mixed&&c===grower?{room:'square',position:willow}:{room:'square',position:MEADOW.point};
async function databaseStats(){
 const {rows:[row]}=await pool.query(`select numbackends, xact_commit, xact_rollback, blks_read, blks_hit,
 tup_inserted, tup_updated, deadlocks, pg_database_size(datname) as bytes
 from pg_stat_database where datname=current_database()`);
 return row;
}
const counters={crafted:0,planted:0,harvested:0,walks:0,chat:0,hits:0,reconnects:0,unexpectedEnds:0};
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
 for(const c of clients)await pool.query('update ih2.players set position=$1 where id=$2',[location(c),c.id]);
 if(mixed){
  await pool.query('update ih2_company.members set marks=$1 where id=$2',[['commons-west'],printer.id]);
  const initial={...emptyWickGarden(),revision:20,flowers:2,memories:3,lantern:true,post:{
    letters:2,albums:0,garland:false,cards:6,seals:2,order:{large:true,filled:0,embossed:false}}};
  await pool.query('insert into ih2_company.gardens(id,state) values($1,$2)',[printer.id,initial]);
 }
 const crafting=['fill-order','press-card','press-card','fill-order'];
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
   assert.deepEqual(after.garden,prior.garden);
   counters.reconnects++;nextReconnect+=120;
  }
  const {room,position}=location(c);
  const point={x:position.x+((step%20)<10?.35:-.35),y:position.y+(i-4.5)*.12};
  await action(c,'movement',{room,position:point});counters.walks++;
  if(elapsed>=nextChat){
   const id=randomUUID();
   await action(hunters[i%hunters.length],'chat',{room:'square',serverInstance:hunters[i%hunters.length].instance,id,text:'Meadow roll call '+step});
   const other=await action(hunters[(i+1)%hunters.length],'chat');
   assert(other.messages.some(m=>m.id===id));
   counters.chat++;nextChat+=25;
  }
  const {storm}=await action(hunters[i%hunters.length],'atlas');
  if(mixed&&crafting.length&&elapsed>=Math.min(5,duration/5)+counters.crafted*duration/4){
   const {garden}=await action(printer,'atlas');
   const result=await action(printer,'wick',{revision:garden.revision,action:crafting.shift()});
   assert.equal(result.garden.revision,garden.revision+1);
   counters.crafted++;
   if(!crafting.length)assert.equal(result.garden.post.order.filled,8);
  }
  if(mixed&&(!step||c===grower)){
   const {garden,now}=await action(grower,'atlas');
   if(!garden.readyAt&&!garden.flowers){
    await action(grower,'wick',{revision:garden.revision,action:'sow'});counters.planted++;
   }else if(garden.readyAt&&now>=garden.readyAt){
    const result=await action(grower,'wick',{revision:garden.revision,action:'cut'});
    assert.equal(result.garden.flowers,1);counters.harvested++;
   }
  }
  const phase=stormPhase(storm,storm.clock);
  if(phase.ready){
   // Serialize the finishing beat, so a late action cannot start a second fight.
   let current=storm;
   for(const member of hunters){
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
  if(elapsed>=nextLog){console.log(Math.floor(elapsed),summary(),await databaseStats());nextLog+=300;}
  await delay(Math.min(1800,Math.max(0,begin+duration*1000-Date.now())));
 }
 assert(clients.every(c=>c.frames>0));
 const wins=await Promise.all(clients.map(async c=>(await action(c,'atlas')).storm.record.wins));
 if(mixed&&duration>=25){
  assert(wins.slice(0,8).every(n=>n>0));
  assert.deepEqual(wins.slice(8),[0,0]);
  assert.equal(counters.crafted,4);
  assert.equal(counters.planted,1);
  assert.equal((await action(printer,'atlas')).garden.post.order.filled,8);
  if(duration>=3000)assert.equal(counters.harvested,1);
 }
 console.log('Final database counters',await databaseStats());
 console.log('PASS',Date.now()-begin,'ms',summary(),'wins',wins);
}finally{
 for(const c of clients)c.controller?.abort();
 await Promise.allSettled(clients.map(c=>c.stream));
 await app?.close();await pool.end();
}
