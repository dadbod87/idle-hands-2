// Fresh, uniquely named local database only. Real HTTP and PostgreSQL, synthetic accounts and clock.
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {database,migrate} from '../server/db.ts';
import {createCompany} from '../server/company.ts';
import {createTownServer} from '../server/http.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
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
const names=Array.from({length:2},(_,i)=>'Hazel'+i);
let cookies=[];
let streams=new AbortController();
async function subscribe(cookie,event='pond-charms'){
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
    if(frame.match(/^event: *(.*)$/m)?.[1]!==event)continue;
    const state=JSON.parse(frame.match(/^data: *(.*)$/m)[1]);
    if(state.length>=target)return state;
   }
  }finally{clearTimeout(timer);}
 };
}
async function login(){
 cookies=await Promise.all(names.map(async name=>{
  const r=await send('login',{name,password});assert.equal(r.status,200);return r.cookie;
 }));
}
try{
 assert.equal((await pool.query("select count(*) from pg_tables where schemaname not in ('pg_catalog','information_schema')")).rows[0].count,'0');
 await migrate(pool);await start();
 const joined=await Promise.all(names.map(name=>send('login',{name,password,invite,look:'bea'})));
 assert(joined.every(r=>r.status===200));
 const id=joined[0].body.snapshot.playerId;
 // Stage two remote walks at the last step. Discovery always goes through the game.
 async function bank(x,y){
  await app.close();app=null;
  await pool.query('update ih2.players set position=$1 where id=$2',[{room:'square',position:{x,y}},id]);
  await start();await login();
 }
 await bank(57,68.7);
 const atlas=async i=>(await send('atlas',null,cookies[i])).body.marks;
 assert((await atlas(0)).includes('pond-reed'));
 await bank(84,41.85);
 const listeners=await Promise.all(cookies.map(c=>subscribe(c)));
 for(const read of listeners)assert.deepEqual(await read(0),[]);
 now+=1000;
 const step=()=>send('movement',{room:'square',position:{x:84,y:40.9}},cookies[0]);
 assert.equal((await step()).status,200);
 for(const read of listeners)assert.deepEqual(await read(1),[id]);
 assert((await atlas(0)).includes('pond-lily'));
 assert(!(await atlas(1)).some(m=>m.startsWith('pond-')));
 streams.abort();streams=new AbortController();
 await app.close();app=null;await start();await login();
 for(const cookie of cookies)assert.deepEqual(await (await subscribe(cookie))(1),[id]);
 streams.abort();streams=new AbortController();
 await app.close();app=null;
 await pool.query("update ih2_company.members set marks=array_append(marks,'commons-west') where id=$1",[id]);
 await pool.query('insert into ih2_company.gardens(id,state) values($1,$2)',[id,{revision:14,flowers:3,lantern:true,readyAt:null,memories:3,tideSeed:true,dives:3,songs:3}]);
 await start();await login();
 const see=()=>Promise.all(cookies.map(c=>subscribe(c,'lantern-looks')));
 const lamps=await see();
 for(const read of lamps)assert.deepEqual(await read(1),[[id,{tint:0x9ecaff,crowned:true}]]);
 const change=()=>send('wick',{revision:14,action:'glass1'},cookies[0]);
 assert.equal((await change()).status,200);
 assert.equal((await change()).status,409);
 const expected=[[id,{tint:0xff824b,crowned:true}]];
 for(const read of lamps)assert.deepEqual(await read(1),expected);
 streams.abort();streams=new AbortController();
 await app.close();app=null;await start();await login();
 for(const read of await see())assert.deepEqual(await read(1),expected);
 streams.abort();streams=new AbortController();
 const suits=await Promise.all(cookies.map(c=>subscribe(c,'outfits')));
 for(const read of suits)assert.deepEqual(await read(0),[]);
 const outfit={head:'wizard',coat:'warrior',hand:'crafter'};
 const changeDress=()=>send('wardrobe',{revision:0,outfit},cookies[0]);
 const attempts=await Promise.all([changeDress(),changeDress()]);
 assert.deepEqual(attempts.map(r=>r.status).sort(),[200,409]);
 for(const read of suits)assert.deepEqual(await read(1),[[id,outfit]]);
 assert.equal((await send('wardrobe',{revision:1,outfit:{...outfit,damage:50}},cookies[0])).status,400);
 assert.equal((await send('wardrobe',null,cookies[1])).body.revision,0);
 streams.abort();streams=new AbortController();
 await app.close();app=null;await start();await login();
 assert.deepEqual((await send('wardrobe',null,cookies[0])).body,{revision:1,outfit,pigments:['kingfisher','pearl'],progress:{kingfisher:2,aurora:0,gilt:0,pearl:3}});
 for(const cookie of cookies)assert.deepEqual(await (await subscribe(cookie,'outfits'))(1),[[id,outfit]]);
 streams.abort();streams=new AbortController();
 const colors={head:'tide',coat:'sage',hand:'wizard',dyes:{'head-tide':'bone','coat-sage':'madder','coat-wizard':'iris'}};
 const save=await send('wardrobe',{revision:1,outfit:colors},cookies[0]);
 assert.equal(save.status,200);
 await app.close();app=null;await start();await login();
 assert.deepEqual((await send('wardrobe',null,cookies[0])).body,{revision:2,outfit:colors,pigments:['kingfisher','pearl'],progress:{kingfisher:2,aurora:0,gilt:0,pearl:3}});
 for(const cookie of cookies)assert.deepEqual(await (await subscribe(cookie,'outfits'))(1),[[id,{...colors,dyes:{'head-tide':'bone','coat-sage':'madder'}}]]);
 assert.equal((await send('wardrobe',{revision:2,outfit:{...colors,dyes:{'head-tide':'unknown'}}},cookies[0])).status,400);
 assert.deepEqual((await send('wardrobe',null,cookies[0])).body,{revision:2,outfit:colors,pigments:['kingfisher','pearl'],progress:{kingfisher:2,aurora:0,gilt:0,pearl:3}});
 const rare={...colors,dyes:{'head-tide':'kingfisher','coat-sage':'pearl'}};
 assert.equal((await send('wardrobe',{revision:0,outfit:rare},cookies[1])).status,403);
 assert.equal((await send('wardrobe',{revision:2,outfit:{...rare,dyes:{'head-wizard':'gilt'}}},cookies[0])).status,403);
 assert.equal((await send('wardrobe',{revision:2,outfit:rare},cookies[0])).status,200);
 assert.deepEqual((await send('wardrobe',null,cookies[1])).body.pigments,[]);
 streams.abort();streams=new AbortController();
 await app.close();app=null;await start();await login();
 assert.deepEqual((await send('wardrobe',null,cookies[0])).body.outfit,rare);
 const looks=[{name:'River dusk',dress:rare}];
 assert.equal((await send('wardrobe',{revision:3,outfit,looks:[...looks,...looks]},cookies[0])).status,400);
 assert.equal((await send('wardrobe',{revision:0,outfit,looks},cookies[1])).status,403);
 assert.equal((await send('wardrobe',{revision:3,outfit,looks},cookies[0])).status,200);
 assert.equal((await send('wardrobe',{revision:3,outfit,looks:[]},cookies[0])).status,409);
 assert.equal((await send('wardrobe',{revision:4,outfit:rare},cookies[0])).status,200);
 streams.abort();streams=new AbortController();
 await app.close();app=null;await start();await login();
 assert.deepEqual((await send('wardrobe',null,cookies[0])).body.looks,looks);
 assert.equal((await send('wardrobe',null,cookies[1])).body.looks,undefined);
 for(const cookie of cookies)assert.deepEqual(await (await subscribe(cookie,'outfits'))(1),[[id,rare]]);
 assert.equal((await send('wardrobe',{revision:5,outfit:rare,looks:[]},cookies[0])).status,200);
 assert.equal((await send('wardrobe',null,cookies[0])).body.looks,undefined);
 console.log('PASS private named looks, legacy writes, conflicts, dye rights, restart and removal.');
 console.log('PASS earned rare dyes survive restart, including rejection of locked and hidden pieces.');
 console.log('PASS saved dyes restore across restart and unused garments remain private.');
 console.log('PASS wardrobe selection, two live streams, competing saves, bad payload, bystander and restart.');
 console.log('PASS lantern color and crown, private garden, stale selection rejected and both streams restored.');
 console.log('PASS two banks, two live streams, one public charm, private discoveries and restart.');
}finally{streams.abort();await app?.close();await pool.end();}
