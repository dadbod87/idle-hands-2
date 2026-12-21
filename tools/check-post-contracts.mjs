// Fresh, uniquely named local database only. Real HTTP and PostgreSQL, synthetic accounts, real elapsed time.
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {randomBytes} from 'node:crypto';
import {database,migrate} from '../server/db.ts';
import {createCompany} from '../server/company.ts';
import {createTownServer} from '../server/http.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import {millStop} from '../src/game/river-mill.ts';
import {emptyWickGarden} from '../src/game/wick-garden.ts';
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

const name='Rook';
let cookie,id;
const market={room:'square',position:millStop('commons-market').point};
const desk={room:'workshop',position:{x:5,y:5}};
const orchard={room:'square',position:millStop('commons-orchard').point};
async function resume(position){
 await app.close();app=null;
 // Seed only travel between stations. All order state goes through the HTTP endpoints.
 await pool.query('update ih2.players set position=$1 where id=$2',[position,id]);
 await start();
 const signed=await send('login',{name,password});
 assert.equal(signed.status,200);cookie=signed.cookie;
 return (await send('atlas',null,cookie)).body.garden;
}
async function order(action,garden){
 const result=await send('wick',{action,revision:garden.revision},cookie);
 assert.equal(result.status,200,action);return result.body.garden;
}
try{
 const check="select count(*) from pg_tables where schemaname not in ('pg_catalog','information_schema')";
 assert.equal((await pool.query(check)).rows[0].count,'0');
 await migrate(pool);await start();
 const enrolled=await send('login',{name,password,invite,look:'bea'});
 assert.equal(enrolled.status,200);id=enrolled.body.snapshot.playerId;
 await pool.query('update ih2_company.members set marks=$1 where id=$2',[['commons-west'],id]);
 const initial={...emptyWickGarden(),revision:10,flowers:2,memories:3,lantern:true,post:{letters:2,albums:0,garland:false,cards:2,seals:2}};
 await pool.query('insert into ih2_company.gardens(id,state) values($1,$2)',[id,initial]);
 let g=await resume(market);
 g=await order('take-small',g);
 assert.equal((await send('wick',{action:'fill-order',revision:g.revision},cookie)).status,409);
 g=await resume(desk);
 g=await order('fill-order',g);
 assert.equal(g.post.order.filled,2);
 assert.deepEqual(await resume(desk),g);
 for(const action of ['press-card','fill-order','emboss-order'])g=await order(action,g);
 assert.deepEqual(await resume(orchard),g);
 const deliver=()=>send('wick',{action:'deliver-order',revision:g.revision},cookie);
 const both=await Promise.all([deliver(),deliver()]);
 assert.deepEqual(both.map(r=>r.status).sort(),[200,409]);
 const saved=await resume(market);
 assert.equal(saved.post.seals,9);
 assert.equal(saved.post.marks,2);
 assert.equal(saved.post.completed,1);
 assert.deepEqual(saved.post.receipt,{customer:"The pear keeper",seals:7,marks:2,signature:"Apprentice printer"});
 assert(!saved.post.order);
 assert.equal((await deliver()).status,409);
 // Stage a returning printer with their next parcel already bound.
 const returning={...saved,post:{...saved.post,marks:4,order:{large:true,filled:8,embossed:false}}};
 await pool.query('update ih2_company.gardens set state=$1 where id=$2',[returning,id]);
 g=await resume(market);
 g=await order('sign-apprentice',g);
 assert.equal((await send('wick',{action:'finish-order',revision:g.revision},cookie)).status,409);
 g=await resume({room:'square',position:millStop('commons-riverwalk').point});
 g=await order('finish-order',g);
 assert.deepEqual(await resume({room:'square',position:millStop('commons-pond').point}),g);
 g=await order('deliver-order',g);
 assert.deepEqual(g.post.proofs,['commons-pond']);
 assert.equal(g.post.receipt.finish,'River clay border');
 assert.equal(g.post.receipt.signature,'Apprentice printer');
 assert.equal(g.post.seals,27);
 assert.deepEqual(await resume(market),g);
 console.log('PASS saved signature, location-specific finish and large order proof after restart.');
 console.log('PASS partial job saved, embossed, redeemed once under concurrent delivery, balance retained after restart.');
}finally{await app?.close();await pool.end();}
