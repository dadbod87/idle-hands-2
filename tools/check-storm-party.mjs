// Fresh, uniquely named local database only. Real HTTP and PostgreSQL, synthetic accounts and clock.
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {database,migrate} from '../server/db.ts';
import {createCompany} from '../server/company.ts';
import {createTownServer} from '../server/http.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import {MEADOW,BEAT,REST} from '../src/game/stormhart.ts';
const url=new URL(process.env.IH2_DATABASE_URL);
assert.equal(url.hostname,'127.0.0.1');
assert.match(url.pathname,/^\/ih2_storm_test_[a-z]{12}$/);
const pool=database(url.href),key=()=>randomBytes(24).toString('hex'),invite=key(),password=key();
let app,origin,now=Date.now();
async function start(){
 const company=await createCompany(pool,invite);
 app=createTownServer({company,pool,secret:key(),port:0,now:()=>now});
 origin='http://127.0.0.1:'+await app.listen();
}
async function send(path,data,cookie){
 const r=await fetch(origin+'/api/town/'+path,{method:data?'POST':'GET',headers:{origin,'content-type':'application/json','x-ih2-schema':TOWN_SCHEMA,...(cookie?{cookie}:{})},body:data?JSON.stringify(data):undefined});
 return {status:r.status,cookie:r.headers.get('set-cookie')?.split(';')[0],body:await r.json()};
}
const names=Array.from({length:10},(_,i)=>'Hazel'+i);
let cookies=[];
const streams=new AbortController();
async function subscribe(cookie){
 const r=await fetch(origin+'/api/town/events?schema='+TOWN_SCHEMA,{headers:{cookie,origin},signal:streams.signal});
 assert.equal(r.status,200);
 const reader=r.body.pipeThrough(new TextDecoderStream()).getReader();
 let pending='';
 return async target=>{
  const timer=setTimeout(()=>streams.abort(),5000);
  try{
   for(;;){
    const boundary=pending.indexOf('\n\n');
    if(boundary<0){
     const chunk=await reader.read();assert(!chunk.done);
     pending+=chunk.value;continue;
    }
    const frame=pending.slice(0,boundary);pending=pending.slice(boundary+2);
    if(!/^event: *stormhart/m.test(frame))continue;
    const state=JSON.parse(frame.match(/^data: *(.*)$/m)[1]);
    if(state.version>=target)return state;
   }
  }finally{clearTimeout(timer);}
 };
}
async function login(){
 cookies=await Promise.all(names.map(async name=>{
  const r=await send('login',{name,password});assert.equal(r.status,200);return r.cookie;
 }));
}
const views=()=>Promise.all(cookies.map(async c=>{
 const r=await send('atlas',null,c);assert.equal(r.status,200);assert(r.body.mill);assert(r.body.garden);return r.body.storm;
}));
const move=(i,hunt,beat,action='spark')=>send('storm',{hunt,beat,move:action},cookies[i]);
const party=async (size,hunt,beat,action)=>{
 const results=await Promise.all(cookies.slice(0,size).map((_,i)=>move(i,hunt,beat,action)));
 assert(results.every(r=>r.status===200),JSON.stringify(results.map(r=>r.status)));
 const states=await views();
 assert(states.every(v=>v.version===states[0].version&&v.fight?.hp===states[0].fight?.hp));
 return states;
};
try{
 assert.equal((await pool.query("select count(*) from pg_tables where schemaname not in ('pg_catalog','information_schema')")).rows[0].count,'0');
 await migrate(pool);await start();
 const residents=await Promise.all(names.map(name=>send('login',{name,password,invite,look:'bea'})));
 assert(residents.every(r=>r.status===200));
 cookies=residents.map(r=>r.cookie);
 assert.equal((await move(0,1,0)).status,409);
 await app.close();app=null;
 for(const r of residents)await pool.query('update ih2.players set position=$1 where id=$2',[{room:'square',position:MEADOW.point},r.body.snapshot.playerId]);
 await start();await login();
 let states=await party(10,1,0,'spark');
 assert.equal(states[0].fight.hp,73);
 assert.equal((await move(0,1,0)).status,409);
 console.log('10 concurrent moves accepted, remote and duplicate actions refused. All ten see 73 strength.');
 await app.close();app=null;await start();await login();
 assert.deepEqual((await views()).map(v=>v.fight),states.map(v=>v.fight));
 now+=BEAT;await party(10,1,1,'spark');
 now+=BEAT;
 states=await party(5,1,2,'shelter');
 assert(states.every(v=>v.record.shards===1&&v.record.wins===1&&!v.fight));
 assert.equal((await move(6,1,2,'shelter')).status,409);
 await app.close();app=null;await start();await login();
 assert.deepEqual((await views()).map(v=>v.record),states.map(v=>v.record));
 console.log('Restart mid-fight and after victory preserved every balance. Late hit refused.');
 now+=REST;states=await views();
 const previous=states.map(v=>v.record);
 const listeners=await Promise.all(cookies.map(subscribe));
 const checkPush=async()=>{
  const received=await Promise.all(listeners.map((next,i)=>next(states[i].version)));
  for(const [i,v] of received.entries())assert.deepEqual(v,states[i]);
 };
 await checkPush();
 for(let beat=0;beat<4;beat++){
  if(beat)now+=BEAT;
  states=await party(2,2,beat,beat===2?'shelter':'spark');
 }
 assert.equal(states[0].fight.hp,3);
 const finish=await Promise.all([move(0,2,4),move(1,2,4)]);
 assert.deepEqual(finish.map(r=>r.status),[409,409]); // too early
 now+=BEAT;
 const racing=await Promise.all([move(0,2,4),move(1,2,4)]);
 assert.deepEqual(racing.map(r=>r.status).sort(),[200,409]);
 states=await views();await checkPush();
 assert(states.every((v,i)=>v.record.shards===(i<2?2:1)));
 assert.equal(states.filter(v=>v.record.lastHunt===2&&v.record.finisherDamage>0).length,1);
 assert.deepEqual(states.slice(2).map(v=>v.record),previous.slice(2));
 const bind=()=>send('storm',{action:'attune',sigil:'dawn',revision:0},cookies[0]);
 assert.deepEqual((await Promise.all([bind(),bind()])).map(r=>r.status).sort(),[200,409]);
 states=await views();
 assert.equal(states[0].record.shards,0);assert.equal(states[0].record.kit.worn,'dawn');
 assert(states.slice(1).every(v=>!v.record.kit));assert.equal(states[1].record.shards,2);
 await checkPush();
 console.log('Ten live event streams match each private Atlas after payout and binding.');
 console.log('Pair cleared. Eight spectators received no extra roll. Duplicate sigil purchase charged once.');
 streams.abort();
 // Six wins supply six shards and the five-win prism guarantee. No inventory grants.
 for(let hunt=3;hunt<=8;hunt++){
  now+=REST;
  for(let beat=0;beat<12;beat++){
   if(beat)now+=BEAT;
   const result=await move(0,hunt,beat,beat%3===2?'shelter':'spark');
   assert.equal(result.status,200);
   if(!result.body.fight)break;
  }
 }
 states=await views();
 const before=states[0].record;
 assert.equal(before.kit.practice.dawn,5);
 assert.equal(before.shards,6);
 assert(before.prisms>=1);
 const awaken=()=>send('storm',{action:'awaken',sigil:'dawn',revision:1},cookies[0]);
 assert.deepEqual((await Promise.all([awaken(),awaken()])).map(r=>r.status).sort(),[200,409]);
 await app.close();app=null;await start();await login();
 const saved=await views();
 assert.deepEqual(saved[0].record.kit.awakened,['dawn']);
 assert.equal(saved[0].record.shards,0);
 assert.equal(saved[0].record.prisms,before.prisms-1);
 assert.deepEqual(saved.slice(1).map(v=>v.record),states.slice(1).map(v=>v.record));
 assert.equal((await awaken()).status,409);
 console.log('Six further solo wins, concurrent awakening and restart preserved one spend and nine bystanders.');
}finally{streams.abort();await app?.close();await pool.end();}
