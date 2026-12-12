import {freshLowerProgress} from '../src/game/lower-pumpworks.ts';
import {SUPPLY_FAVOR_MS} from '../src/game/supply-favors.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import {SURVEY_IDS,SURVEYS} from '../src/game/fieldwork.ts';
import {STAKE_IDS,STAKE_STUDIES} from '../src/game/garden.ts';
import {test} from 'node:test';
import {createHmac,randomUUID} from 'node:crypto';
import {request as httpRequest} from 'node:http';
import {createWorkshop} from '../src/game/live-workshop.ts';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {spawn,type ChildProcess} from 'node:child_process';
import {expectedMigrationLedger,fixturePgTool} from './pg-fixture-tools.ts';
import {Pool} from 'pg';
import {database,migrate} from '../server/db.ts';
import {createTownServer,MAX_FIXTURE_RESIDENTS} from '../server/http.ts';
import {TownStore,type TownPosition} from '../server/live-store.ts';
import {routeTo,worlds} from '../src/game/world.ts';
const fetch:typeof globalThis.fetch=(input,init)=>{const headers=new Headers(init?.headers);headers.set('X-IH2-Schema',TOWN_SCHEMA);return globalThis.fetch(input,{...init,headers});};
const url=process.env.IH2_HTTP_TEST_DATABASE_URL;
const enabled=!!url;
if(url&&new URL(url).pathname!=='/ih2_http_test')throw new Error('HTTP tests require the isolated ih2_http_test database.');
test('local authoritative HTTP lifecycle and isolation',{skip:!enabled},async t=>{
 const pool=database(url);let clock=Date.UTC(2026,10,10,12),app:ReturnType<typeof createTownServer>,base:string;
 const secret='isolated-http-proof-signing-key-040';
 const samples:Array<{milliseconds:number;status:number}> = [];
 const caseMetrics:Array<Record<string,unknown>>=[];
 async function start(){app=createTownServer({pool,secret,now:()=>clock,transportNow:()=>clock,port:0});base='http://127.0.0.1:'+await app.listen();}
 async function post(path:string,value:unknown,cookie=''){const started=performance.now();const response=await fetch(base+'/api/town/'+path,{method:'POST',headers:{'X-IH2-Schema':TOWN_SCHEMA,Origin:base,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify(value)});if(path==='command')samples.push({milliseconds:performance.now()-started,status:response.status});return response;}
 async function login(id='aster'){const r=await post('login',{fixtureId:id});assert.equal(r.status,200);return{cookie:r.headers.get('set-cookie')!.split(';')[0],snapshot:(await r.json()).snapshot};}
 async function snapshot(cookie:string){return(await(await fetch(base+'/api/town/snapshot',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:cookie}})).json()).snapshot;}
 async function move(cookie:string,to:TownPosition){const s=await snapshot(cookie);let previous=s.position.position;if(to.room!==s.position.room){clock+=1000;const r=await post('movement',to,cookie);assert.equal(r.status,200,JSON.stringify(await r.clone().json()));return;}
  for(const point of routeTo(to.room,previous,to.position)){const dx=point.x-previous.x,dy=point.y-previous.y,steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)));for(let n=1;n<=steps;n++){clock+=250;const position={x:previous.x+dx*n/steps,y:previous.y+dy*n/steps};const r=await post('movement',{room:to.room,position,...(to.homePlotId?{homePlotId:to.homePlotId}:{})},cookie);assert.equal(r.status,200,JSON.stringify(await r.clone().json()));}previous=point;}
 }
 async function fixtureKits(id:string,kits=8){const s=await app.store.snapshot(id);s.workshop.bridgeKits=kits;s.workshop.owned.planter=2;await pool.query('update ih2.players set workshop=$2 where id=$1',[id,s.workshop]);}
 // Existing room/privacy/recovery regressions now prepare homes through the complete current HTTP purchase lifecycle.
 async function construct(cookie:string,target:string){const send=async(action:Record<string,unknown>)=>{const s=await snapshot(cookie),dto={...action,id:crypto.randomUUID(),expectedRevision:s.workshop.revision};const r=await post('command',dto,cookie);assert.equal(r.status,200);const result=await r.json();assert.ok(result.ok,result.message);return{dto,result};};const s=await snapshot(cookie),q=await send({kind:'housing-quote',target,plotId:s.plot?.id??s.housing.nextPlotId});await send({kind:'housing-confirm',quoteId:q.result.snapshot.housing.quote.id});clock+=6*3600_000;return send({kind:'housing-finish'});}
 t.beforeEach(async()=>{await pool.query('drop schema if exists ih2 cascade;drop schema if exists ih2_meta cascade');await migrate(pool);clock=Date.UTC(2026,10,10,12);await start();});
 t.afterEach(async context=>{caseMetrics.push({case:context.name,...app.metrics});await app.close();});
 await t.test('cached unversioned shared clients are refused before snapshots, login or mutation touch progress',async()=>{
  const before=await pool.query('select count(*)::int n from ih2.players');
  for(const[path,value]of [['snapshot',undefined],['events',undefined],['login',{fixtureId:'aster'}],['command',{kind:'gather',resource:'scrap',id:'cached-request',expectedRevision:0}]]as const){const response=await globalThis.fetch(base+'/api/town/'+path,{method:value?'POST':'GET',headers:{Origin:base,'Content-Type':'application/json'},body:value?JSON.stringify(value):undefined});assert.equal(response.status,426);const data=await response.json();assert.equal(data.requiredSchema,TOWN_SCHEMA);assert.equal(data.snapshot,undefined);assert.match(data.message,/saved progress has not been changed/);}
  for(const stale of ['1','2','3','4','5','6','7','8','19','20','21','22'])for(const path of ['snapshot','events?schema='+stale])assert.equal((await globalThis.fetch(base+'/api/town/'+path,{headers:{'X-IH2-Schema':stale}})).status,426);
  for(const stale of['3','4','5','6','7','8'])for(const path of ['login','command']){const response=await globalThis.fetch(base+'/api/town/'+path,{method:'POST',headers:{'X-IH2-Schema':stale,Origin:base,'Content-Type':'application/json'},body:JSON.stringify(path==='login'?{fixtureId:'aster'}:{kind:'gather',resource:'scrap',id:'cached-'+stale,expectedRevision:0})});assert.equal(response.status,426);}
  assert.equal((await pool.query('select count(*)::int n from ih2.players')).rows[0].n,before.rows[0].n);assert.equal((await pool.query('select count(*)::int n from ih2.command_receipts')).rows[0].n,0);assert.equal(app.metrics.transport.activeStreams,0);
  const actor=await login('aster');assert.equal((await globalThis.fetch(base+'/api/town/events',{headers:{Cookie:actor.cookie}})).status,426);assert.equal(app.metrics.transport.activeStreams,0);const controller=new AbortController(),stream=await globalThis.fetch(base+'/api/town/events?schema='+TOWN_SCHEMA,{headers:{Cookie:actor.cookie},signal:controller.signal});assert.equal(stream.status,200);assert.equal(app.metrics.transport.activeStreams,1);controller.abort();await stream.body?.cancel().catch(()=>{});for(let n=0;n<100&&Number(app.metrics.transport.activeStreams)!==0;n++)await new Promise(r=>setTimeout(r,2));assert.equal(app.metrics.transport.activeStreams,0);
 });
 await t.test('fixture configuration rejects invalid rosters and preserves the default three identities',async()=>{
  for(const fixtureResidents of [[],Array.from({length:MAX_FIXTURE_RESIDENTS+1},(_,n)=>({id:'resident-'+n,name:'Resident'})),[{id:'drew',name:'Drew'},{id:'drew',name:'Other'}],[{id:'Drew',name:'Drew'}],[{id:'../drew',name:'Drew'}],[{id:'a'.repeat(33),name:'Drew'}],[{id:'drew',name:'   '}],[{id:'drew',name:'x'.repeat(41)}],[{id:'drew',name:'x'.repeat(65)}]])assert.throws(()=>createTownServer({pool,secret,fixtureResidents}),/./);
  const listed=await(await fetch(base+'/api/town/fixtures')).json();assert.deepEqual(listed.fixtures,[{id:'aster',name:'Aster'},{id:'bea',name:'Bea'},{id:'casey',name:'Casey'}]);
  assert.equal((await post('login',{fixtureId:'drew'})).status,400);assert.equal((await pool.query('select count(*)::int as count from ih2.players')).rows[0].count,0);
 });
 await t.test('configured roster is copied and governs fresh progress, signed membership and presence names',async()=>{
  await app.close();const roster=[{id:'aster',name:'  Custom Aster  '},{id:'drew',name:'  Drew  '}];app=createTownServer({pool,secret,now:()=>clock,transportNow:()=>clock,port:0,fixtureResidents:roster});base='http://127.0.0.1:'+await app.listen();roster[1].id='outsider';roster[1].name='Changed';roster.push({id:'forged',name:'Forged'});
  const listed=await(await fetch(base+'/api/town/fixtures')).json();assert.deepEqual(listed.fixtures,[{id:'aster',name:'Custom Aster'},{id:'drew',name:'Drew'}]);assert.equal((await pool.query('select count(*)::int as count from ih2.players')).rows[0].count,0,'Listing fixtures must not create any resident.');
  for(const fixtureId of ['bea','outsider','forged','arbitrary'])assert.equal((await post('login',{fixtureId})).status,400);
  const d=await login('drew');assert.equal(d.snapshot.name,'Drew');assert.deepEqual(d.snapshot.workshop,createWorkshop(clock));assert.equal(d.snapshot.plot,null);assert.deepEqual(d.snapshot.trail.stamps,[]);assert.equal(d.snapshot.trail.pennantOwned,false);assert.deepEqual(d.snapshot.quest.awarded,[]);
  // Even a correctly signed payload is not an identity unless it belongs to this roster.
  const payload=Buffer.from(JSON.stringify({id:'bea',expires:clock+10000})).toString('base64url');const mac=createHmac('sha256',secret).update(payload).digest('base64url');assert.equal((await fetch(base+'/api/town/snapshot',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:'ih2_fixture='+payload+'.'+mac}})).status,401);
  const a=await login('aster'),controllers=[new AbortController(),new AbortController()];const streams=await Promise.all([a,d].map((actor,i)=>fetch(base+'/api/town/events',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:actor.cookie},signal:controllers[i].signal})));const reader=streams[0].body!.getReader();let text='';try{for(let n=0;n<6&&!text.includes('Drew');n++)text+=new TextDecoder().decode((await reader.read()).value);assert.match(text,/"id":"drew","name":"Drew"/);assert.doesNotMatch(text,/Changed|outsider/);}finally{for(const controller of controllers)controller.abort();await reader.cancel().catch(()=>{});await streams[1].body?.cancel().catch(()=>{});}
  await app.close();await start();assert.equal((await fetch(base+'/api/town/snapshot',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:d.cookie}})).status,401,'A valid cookie for a removed roster member must be refused.');
  await app.close();const longestName='x'.repeat(40);app=createTownServer({pool,secret,now:()=>clock,transportNow:()=>clock,port:0,fixtureResidents:[{id:'boundary',name:' '+longestName+' '}]});base='http://127.0.0.1:'+await app.listen();const boundary=await login('boundary');assert.equal(boundary.snapshot.name,longestName);assert.deepEqual(boundary.snapshot.workshop,createWorkshop(clock));assert.equal((await pool.query('select char_length(name) as length from ih2.players where id=$1',['boundary'])).rows[0].length,40);
 });
 await t.test('snapshot admission bounds concurrent database work, releases errors and recovers rate windows',async()=>{
  const a=await login(),original=app.store.snapshot.bind(app.store);let release!:()=>void;const gate=new Promise<void>(resolve=>release=resolve);let calls=0;app.store.snapshot=async id=>{calls++;await gate;return original(id);};
  const requests=[fetch(base+'/api/town/snapshot',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:a.cookie}}),fetch(base+'/api/town/snapshot',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:a.cookie}})];for(let n=0;n<100&&calls<2;n++)await new Promise(resolve=>setTimeout(resolve,1));assert.equal(calls,2);assert.equal((await fetch(base+'/api/town/snapshot',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:a.cookie}})).status,429);assert.equal(calls,2);release();for(const request of requests)assert.equal((await request).status,200);assert.equal(app.metrics.transport.activeRequests,0);
  app.store.snapshot=async()=>{throw new Error('Isolated injected database fault');};assert.equal((await fetch(base+'/api/town/snapshot',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:a.cookie}})).status,500);assert.equal(app.metrics.transport.activeRequests,0);app.store.snapshot=original;
  clock+=10000;for(let n=0;n<60;n++)assert.equal((await fetch(base+'/api/town/snapshot',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:a.cookie}})).status,200);assert.equal((await fetch(base+'/api/town/snapshot',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:a.cookie}})).status,429);clock+=10000;assert.equal((await fetch(base+'/api/town/snapshot',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:a.cookie}})).status,200);
 });
 await t.test('login limits invalid requests without creating players and admits twenty ordinary residents',async()=>{
  for(let n=0;n<120;n++)assert.equal((await post('login',{fixtureId:'outsider-'+n})).status,400);assert.equal((await post('login',{fixtureId:'aster'})).status,429);assert.equal((await pool.query('select count(*)::int as count from ih2.players')).rows[0].count,0);assert.equal(app.metrics.transport.activeRequests,0);clock+=60000;await login();for(let n=1;n<10;n++)await login();assert.equal((await post('login',{fixtureId:'aster'})).status,429);assert.equal((await post('login',{fixtureId:'bea'})).status,200);
  await app.close();const fixtureResidents=Array.from({length:20},(_,i)=>({id:'resident-'+i,name:'Resident '+i}));app=createTownServer({pool,secret,now:()=>clock,transportNow:()=>clock,port:0,fixtureResidents});base='http://127.0.0.1:'+await app.listen();const actors=await Promise.all(fixtureResidents.map(resident=>login(resident.id)));for(const actor of actors)assert.deepEqual(actor.snapshot.workshop,createWorkshop(clock));assert.equal(app.metrics.transport.activeRequests,0);const responses=await Promise.all(actors.map(actor=>fetch(base+'/api/town/snapshot',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:actor.cookie}})));assert.ok(responses.every(response=>response.status===200));const controllers=actors.map(()=>new AbortController()),streams=await Promise.all(actors.map((actor,i)=>fetch(base+'/api/town/events',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:actor.cookie},signal:controllers[i].signal})));assert.ok(streams.every(stream=>stream.status===200));assert.equal(app.metrics.transport.activeStreams,20);for(const controller of controllers)controller.abort();for(const stream of streams)await stream.body?.cancel().catch(()=>{});for(let n=0;n<100&&Number(app.metrics.transport.activeStreams)!==0;n++)await new Promise(resolve=>setTimeout(resolve,2));assert.equal(app.metrics.transport.activeStreams,0);
 });
 await t.test('streams cap duplicate tabs, suppress unchanged presence, expire while idle and clean all admission',async()=>{
  const a=await login(),controllers=[new AbortController(),new AbortController()];const streams=await Promise.all(controllers.map(controller=>fetch(base+'/api/town/events',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:a.cookie},signal:controller.signal})));assert.equal(app.metrics.transport.activeStreams,2);const rejected=await fetch(base+'/api/town/events',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:a.cookie}});assert.equal(rejected.status,429);assert.match(rejected.headers.get('content-type')??'',/application\/json/);
  await new Promise(resolve=>setTimeout(resolve,240));const before=app.metrics.presenceEvents;assert.equal(before,2,'Both new streams must receive their first empty presence.');assert.equal((await post('movement',a.snapshot.position,a.cookie)).status,200);await new Promise(resolve=>setTimeout(resolve,240));assert.equal(app.metrics.presenceEvents,before);assert.ok(app.metrics.sseSuppressedPresence>=2);
  controllers[0].abort();await streams[0].body?.cancel().catch(()=>{});for(let n=0;n<50&&Number(app.metrics.transport.activeStreams)!==1;n++)await new Promise(resolve=>setTimeout(resolve,2));assert.equal(app.metrics.transport.activeStreams,1);
  const lastController=new AbortController(),last=await fetch(base+'/api/town/events',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:a.cookie},signal:lastController.signal});assert.equal(last.status,200);assert.equal(app.metrics.transport.activeStreams,2);clock+=24*3600000;
  for(let n=0;n<100&&app.metrics.transport.activeStreams;n++)await new Promise(resolve=>setTimeout(resolve,5));assert.equal(app.metrics.transport.activeStreams,0);assert.equal(app.metrics.sseExpired,2);for(const path of ['snapshot','events'])assert.equal((await fetch(base+'/api/town/'+path,{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:a.cookie}})).status,401);assert.equal((await post('movement',a.snapshot.position,a.cookie)).status,401);assert.equal((await post('command',{kind:'claim',id:'expired',expectedRevision:0},a.cookie)).status,401);assert.ok(app.metrics.sseSubmittedBytes>0);assert.ok(app.metrics.sseSubmittedFrames>=4);controllers[1].abort();lastController.abort();await streams[1].body?.cancel().catch(()=>{});await last.body?.cancel().catch(()=>{});
 });
 await t.test('a body arriving after session expiry cannot move feet or commit a command',async()=>{
  for(const endpoint of ['movement','command'] as const){
   const a=await login();if(endpoint==='command')await move(a.cookie,{room:'square',position:{x:21,y:30}});const before=await app.store.snapshot('aster'),feetBefore=(await snapshot(a.cookie)).position;const dto=endpoint==='movement'?{room:'square',position:{x:24.5,y:25}}:{kind:'gather',resource:'scrap',id:'slow-body-expired',expectedRevision:before.workshop.revision};
   let started!:()=>void;const bodyStarted=new Promise<void>(resolve=>started=resolve);const observe=(req:import('node:http').IncomingMessage)=>{if(req.url==='/api/town/'+endpoint)req.once('data',()=>started());};app.server.on('request',observe);
   let writer:ReturnType<typeof httpRequest>;const response=new Promise<{status:number;body:string}>((resolve,reject)=>{writer=httpRequest(base+'/api/town/'+endpoint,{method:'POST',headers:{'X-IH2-Schema':TOWN_SCHEMA,Origin:base,'Content-Type':'application/json',Cookie:a.cookie}},res=>{let text='';res.on('data',chunk=>text+=chunk);res.on('end',()=>resolve({status:res.statusCode!,body:text}));});writer.on('error',reject);writer.write('{');});
   try{await bodyStarted;clock+=24*3600000;writer!.end(JSON.stringify(dto).slice(1));const result=await response;assert.equal(result.status,401,result.body);assert.match(result.body,/expired/);const after=await app.store.snapshot('aster');assert.deepEqual(after.workshop,before.workshop);assert.deepEqual(after.position,before.position);assert.deepEqual((await login()).snapshot.position,feetBefore,'Expired movement must not change in-memory feet either.');assert.equal((await pool.query('select count(*)::int as count from ih2.command_receipts where command_id=$1',['slow-body-expired'])).rows[0].count,0);}finally{app.server.off('request',observe);writer!.destroy();}
  }
 });
 await t.test('identity, origin and payload boundaries reject forged client authority',async()=>{
  assert.equal((await fetch(base+'/api/town/snapshot')).status,401);assert.equal((await post('login',{fixtureId:'administrator'})).status,400);
  const a=await login();assert.match(a.cookie,/ih2_fixture=/);const forged=a.cookie.slice(0,-1)+(a.cookie.endsWith('a')?'b':'a');assert.equal((await fetch(base+'/api/town/snapshot',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:forged}})).status,401);
  assert.equal((await fetch(base+'/api/town/command',{method:'POST',headers:{'X-IH2-Schema':TOWN_SCHEMA,Origin:'https://unrelated.example','Content-Type':'application/json',Cookie:a.cookie},body:'{}'})).status,403);
  clock+=250;assert.equal((await post('movement',{room:'square',position:{x:25,y:25}},a.cookie)).status,200);await login('bea');const back=await login('aster');assert.deepEqual(back.snapshot.position,{room:'square',position:{x:25,y:25}});
  const before=await snapshot(a.cookie);const r=await post('command',{kind:'gather',resource:'scrap',id:'forged',expectedRevision:0,playerId:'bea',now:clock+9e10},a.cookie);assert.equal((await r.json()).ok,false);assert.deepEqual((await snapshot(a.cookie)).workshop,before.workshop);
 });
 await t.test('movement checks speed, collision, room transitions and sustained packet credit',async()=>{
  const a=await login();assert.equal((await post('movement',{room:'square',position:{x:21,y:30}},a.cookie)).status,409);
  for(let n=1;n<=3;n++){const r=await post('movement',{room:'square',position:{x:24+n*.55,y:25}},a.cookie);if(n===1)assert.equal(r.status,200);else assert.equal(r.status,409);}
  assert.equal((await post('movement',{room:'workshop',position:{x:9,y:11}},a.cookie)).status,409);
  await move(a.cookie,{room:'square',position:{x:20,y:22}});await move(a.cookie,{room:'workshop',position:{x:9,y:11}});assert.equal((await snapshot(a.cookie)).position.room,'workshop');assert.equal(app.metrics.positionCheckpoints,1);
 });
 await t.test('Nearby chat delivers and recovers a receipt only for the original authenticated audience',async()=>{
  const subscribe=async(cookie:string)=>{
   const abort=new AbortController(),frames:string[]=[];
   const response=await fetch(base+'/api/town/events?schema='+TOWN_SCHEMA,{headers:{Cookie:cookie},signal:abort.signal});
   assert.equal(response.status,200);
   void response.body?.pipeTo(new WritableStream({write(bytes){frames.push(new TextDecoder().decode(bytes));}})).catch(()=>{});
   return {abort,frames};
  };
  // Casey starts in the workshop even though all three have valid sessions.
  await app.store.ensurePlayer('casey','Casey');
  await app.store.savePosition('casey',{room:'workshop',position:{x:9,y:11}});
  const [author,listener,away]=await Promise.all([login(),login('bea'),login('casey')]);
  const [a,b,c]=await Promise.all([author,listener,away].map(actor=>subscribe(actor.cookie)));
  const history=async(cookie:string)=>{
   const response=await fetch(base+'/api/town/chat',{headers:{Cookie:cookie}});
   assert.equal(response.status,200);
   return (await response.json()).messages;
  };
  try{
   const input={id:crypto.randomUUID(),room:'square',text:'Bring a spare clipboard <please>.',serverInstance:author.snapshot.serverInstance};
   assert.equal((await post('chat',input)).status,401);
   assert.equal((await post('chat',{...input,senderName:'A different resident'},author.cookie)).status,400);
   assert.equal((await post('chat',{...input,serverInstance:crypto.randomUUID()},author.cookie)).status,409);
   assert.equal((await post('chat',input,away.cookie)).status,409);
   const before=app.metrics.snapshots;
   const sent=await post('chat',input,author.cookie);
   assert.equal(sent.status,200);
   const {entry}=await sent.json();
   assert.equal(entry.senderName,'Aster');
   assert.equal(entry.text,input.text);
   const repeat=await post('chat',input,author.cookie);
   assert.deepEqual((await repeat.json()).entry,entry);
   assert.equal((await post('chat',{...input,text:'Different words'},author.cookie)).status,409);
   assert.deepEqual(await history(author.cookie),[entry]);
   assert.deepEqual(await history(listener.cookie),[entry]);
   assert.deepEqual(await history(away.cookie),[]);
   assert.equal(app.metrics.snapshots,before);
   for(let count=0;count<20&&!b.frames.join('').includes('event: nearby-chat');count++)
    await new Promise(resolve=>setTimeout(resolve,20));
   assert.equal(b.frames.join('').split('event: nearby-chat').length,2);
   assert.equal(c.frames.join('').includes('event: nearby-chat'),false);
   assert.ok((await post('logout',{},listener.cookie)).ok);
   b.abort.abort();
   clock+=3000;
   assert.ok((await post('chat',{...input,id:crypto.randomUUID(),text:'While Bea is away'},author.cookie)).ok);
   assert.deepEqual(await history(listener.cookie),[entry]);
   clock+=30*60_000;
   assert.deepEqual(await history(listener.cookie),[]);
  }finally{for(const stream of [a,b,c])stream.abort.abort();}
 });
 await t.test('Supply favors transfer only on consent and survive failed, repeated and expired requests',async()=>{
  const onShelf={room:'square',position:{x:30,y:22}} as const;
  await Promise.all(['aster','bea','casey'].map(async id=>{
   const current=await app.store.ensurePlayer(id,id);
   current.workshop.inventory.timber=id==='aster'?2:0;
   await pool.query('update ih2.players set workshop=$2 where id=$1',[id,current.workshop]);
   await app.store.savePosition(id,onShelf);
  }));
  const [a,b,c]=await Promise.all([login(),login('bea'),login('casey')]);
  const read=async(cookie:string)=>{
   const reply=await fetch(base+'/api/town/supply-favors',{headers:{Cookie:cookie}});
   assert.equal(reply.status,200);
   return (await reply.json()).favors;
  };
  const command=async(actor:{cookie:string;snapshot:{playerId:string}},action:Record<string,unknown>)=>({
   kind:'supply-favor',id:crypto.randomUUID(),expectedPlayerId:actor.snapshot.playerId,
   expectedRevision:(await read(actor.cookie)).revision,action,
  });
  const ready={kind:'offer',recipientId:'bea',resource:'timber'};
  const offered=await command(a,ready);
  const posted=await(await post('command',offered,a.cookie)).json();
  assert.equal(posted.ok,true);
  const waiting=await read(b.cookie);
  assert.equal(waiting.incoming.length,1);
  assert.equal(waiting.incoming[0].expiresAt-waiting.incoming[0].placedAt,SUPPLY_FAVOR_MS);
  assert.equal((await snapshot(b.cookie)).incomingFavorUntil,waiting.incoming[0].expiresAt);
  assert.equal((await snapshot(a.cookie)).incomingFavorUntil,undefined);
  assert.equal((await snapshot(c.cookie)).incomingFavorUntil,undefined);
  const id=waiting.incoming[0].id;
  assert.equal((await read(a.cookie)).outgoing.id,id);
  assert.deepEqual((await read(c.cookie)).incoming,[]);
  assert.equal((await snapshot(a.cookie)).workshop.inventory.timber,2);
  assert.equal((await snapshot(b.cookie)).workshop.inventory.timber,0);
  const accept={kind:'accept',offerId:id};
  const intrusion=await command(c,accept);
  assert.equal((await(await post('command',intrusion,c.cookie)).json()).ok,false);
  await move(b.cookie,{room:'square',position:{x:30,y:25}});
  assert.equal((await read(b.cookie)).incoming[0].id,id);
  const tooFar=await(await post('command',await command(b,accept),b.cookie)).json();
  assert.equal(tooFar.ok,false);
  assert.match(tooFar.message,/Walk to the café shelf/);
  await move(b.cookie,onShelf);
  const [fromBag,toBag]=await Promise.all([snapshot(a.cookie),snapshot(b.cookie)]);
  const setBag=(id:string,state:unknown)=>pool.query('update ih2.players set workshop=$2 where id=$1',[id,state]);
  await setBag('aster',{...fromBag.workshop,inventory:{...fromBag.workshop.inventory,timber:0}});
  const spent=await(await post('command',await command(b,accept),b.cookie)).json();
  assert.equal(spent.ok,false);
  assert.match(spent.message,/sender used/);
  await setBag('aster',fromBag.workshop);
  await setBag('bea',{...toBag.workshop,inventory:{scrap:60,timber:0,supplies:0}});
  const full=await(await post('command',await command(b,accept),b.cookie)).json();
  assert.equal(full.ok,false);
  assert.match(full.message,/Make room/);
  assert.equal((await snapshot(a.cookie)).workshop.inventory.timber,2);
  await setBag('bea',toBag.workshop);
  const own=await command(b,accept);
  const abortFunction="ih2.favor_receipt_failure";
  await pool.query(`create function ${abortFunction}() returns trigger language plpgsql as
   $$begin raise exception 'isolated favor receipt failure';end$$;
   create trigger favor_receipt_failure before insert on ih2.command_receipts
   for each row when (new.player_id='bea') execute function ${abortFunction}()`);
  try{
   assert.equal((await post('command',own,b.cookie)).status,500);
   assert.equal((await snapshot(a.cookie)).workshop.inventory.timber,2);
   assert.equal((await snapshot(b.cookie)).workshop.inventory.timber,0);
   assert.equal((await read(b.cookie)).incoming[0].id,id);
  }finally{await pool.query(`drop function ${abortFunction}() cascade`);}
  const accepted=await(await post('command',own,b.cookie)).json();
  assert.equal(accepted.ok,true);
  assert.equal(accepted.snapshot.workshop.inventory.timber,1);
  assert.equal(accepted.snapshot.incomingFavorUntil,undefined);
  assert.equal(accepted.favorPeerId,undefined);
  assert.equal(accepted.favorStockChanged,undefined);
  assert.equal((await(await post('command',own,b.cookie)).json()).replayed,true);
  assert.equal((await snapshot(a.cookie)).workshop.inventory.timber,1);
  assert.equal((await snapshot(b.cookie)).workshop.inventory.timber,1);
  assert.deepEqual((await read(b.cookie)).incoming,[]);
  assert.equal((await read(a.cookie)).outgoing,null);
  assert.equal((await(await post('command',await command(a,ready),a.cookie)).json()).ok,true);
  const second=(await read(b.cookie)).incoming[0];
  clock+=SUPPLY_FAVOR_MS;
  assert.deepEqual((await read(b.cookie)).incoming,[]);
  assert.equal((await snapshot(b.cookie)).incomingFavorUntil,undefined);
  const expired=await command(b,{kind:'accept',offerId:second.id});
  assert.equal((await(await post('command',expired,b.cookie)).json()).ok,false);
  assert.equal((await snapshot(a.cookie)).workshop.inventory.timber,1);
  assert.equal((await snapshot(b.cookie)).workshop.inventory.timber,1);
  assert.equal((await(await post('command',await command(a,ready),a.cookie)).json()).ok,true);
  const finalOffer=(await read(b.cookie)).incoming[0];
  assert.ok(finalOffer);
  const [decline,withdraw]=await Promise.all([
   command(b,{kind:'decline',offerId:finalOffer.id}),
   command(a,{kind:'withdraw',offerId:finalOffer.id}),
  ]);
  const race=await Promise.all([post('command',decline,b.cookie),post('command',withdraw,a.cookie)]);
  assert.equal((await Promise.all(race.map(reply=>reply.json()))).filter(result=>result.ok).length,1);
  assert.equal((await snapshot(a.cookie)).workshop.inventory.timber,1);
  assert.equal((await snapshot(b.cookie)).workshop.inventory.timber,1);
  assert.equal((await pool.query("select relrowsecurity from pg_class where oid='ih2.supply_favors'::regclass")).rows[0].relrowsecurity,true);
 });
 await t.test('movement and command rate limits bound repeated input without changing progress',async()=>{
  const a=await login(),before=await snapshot(a.cookie);for(let n=0;n<10;n++)assert.equal((await post('movement',before.position,a.cookie)).status,200);assert.equal((await post('movement',before.position,a.cookie)).status,429);
  for(let n=0;n<30;n++)assert.equal((await post('command',{kind:'claim',id:'rate-'+n,expectedRevision:0},a.cookie)).status,200);assert.equal((await post('command',{kind:'claim',id:'rate-over',expectedRevision:0},a.cookie)).status,429);assert.deepEqual((await snapshot(a.cookie)).workshop,before.workshop);clock+=61000;assert.equal((await post('movement',before.position,a.cookie)).status,200);
 });
 await t.test('server proximity and replay reject false gathering, stale cost and duplicate claims',async()=>{
  const a=await login();let r=await post('command',{kind:'gather',resource:'scrap',id:'too-far',expectedRevision:0},a.cookie);assert.equal((await r.json()).ok,false);
  await move(a.cookie,{room:'square',position:{x:21,y:30}});const command={kind:'gather',resource:'scrap',id:'gather-once',expectedRevision:0};r=await post('command',command,a.cookie);assert.equal((await r.json()).ok,true);r=await post('command',command,a.cookie);assert.equal((await r.json()).replayed,true);assert.equal((await snapshot(a.cookie)).workshop.inventory.scrap,6);
  r=await post('command',{...command,resource:'timber'},a.cookie);assert.equal((await r.json()).ok,false);assert.equal((await snapshot(a.cookie)).workshop.revision,1);
 });
 await t.test('off-bench studies require real proximity, reject wrong choices, replay once and survive login/weekly return',async()=>{
  const a=await login(),b=await login('bea');const command={id:'study-oak',expectedRevision:0,kind:'survey',station:'oak',choice:'broad-crown'};
  assert.equal((await(await post('command',command,a.cookie)).json()).ok,false);
  const act=async(value:Record<string,unknown>)=>{const current=await snapshot(a.cookie);const response=await(await post('command',{...value,id:'queued-'+current.workshop.revision,expectedRevision:current.workshop.revision},a.cookie)).json();assert.equal(response.ok,true,response.message);return response.snapshot;};
  for(const resource of ['scrap','timber','supplies']){await move(a.cookie,{room:'square',position:{x:resource==='scrap'?21:resource==='timber'?23:25,y:30}});await act({kind:'gather',resource});}
  await move(a.cookie,{room:'square',position:{x:20,y:22}});await move(a.cookie,{room:'workshop',position:{x:9,y:11}});await move(a.cookie,{room:'workshop',position:{x:5,y:5}});
  await act({kind:'craft',recipe:'planter'});clock+=5000;await act({kind:'claim'});await act({kind:'place',prop:'planter',slot:'north-west'});const queued=await act({kind:'craft',recipe:'bridge-kit'});const originalJob=queued.workshop.job;
  await move(a.cookie,{room:'workshop',position:{x:9,y:13}});await move(a.cookie,{room:'square',position:{x:19.5,y:22.3}});command.expectedRevision=queued.workshop.revision;
  await move(a.cookie,{room:'square',position:SURVEYS.oak.point});
  const wrong=await(await post('command',{...command,id:'wrong-study',choice:'pale-bark'},a.cookie)).json();assert.equal(wrong.ok,false);assert.equal(wrong.snapshot.workshop.revision,queued.workshop.revision);
  const result=await(await post('command',{...command,id:'correct-study'},a.cookie)).json();assert.equal(result.ok,true);assert.deepEqual(result.snapshot.workshop.sketches,['oak']);assert.deepEqual(result.snapshot.workshop.skills,queued.workshop.skills);assert.deepEqual(result.snapshot.workshop.job,originalJob);
  const replay=await(await post('command',{...command,id:'correct-study'},a.cookie)).json();assert.equal(replay.replayed,true);assert.equal(replay.snapshot.workshop.revision,queued.workshop.revision+1);
  const other=await snapshot(b.cookie);assert.deepEqual(other.workshop.sketches,[]);
  // A different UUID cannot record the same study a second time, including concurrent requests.
  const replies=await Promise.all(['duplicate-a','duplicate-b'].map(id=>post('command',{...command,id,expectedRevision:queued.workshop.revision+1},a.cookie).then(r=>r.json())));assert.ok(replies.every(r=>!r.ok));
  for(const station of SURVEY_IDS.slice(1)){await move(a.cookie,{room:'square',position:SURVEYS[station].point});const current=await snapshot(a.cookie);if(station==='birch'){const raced=await Promise.all(['first-a','first-b'].map(id=>post('command',{kind:'survey',station,choice:SURVEYS[station].answer,id,expectedRevision:current.workshop.revision},a.cookie).then(r=>r.json())));assert.equal(raced.filter(r=>r.ok).length,1);assert.equal(raced.filter(r=>!r.ok).length,1);}else{const r=await(await post('command',{kind:'survey',station,choice:SURVEYS[station].answer,id:'study-'+station,expectedRevision:current.workshop.revision},a.cookie)).json();assert.equal(r.ok,true,r.message);}}
  await app.close();await start();clock+=8*86400_000;const returned=await login();assert.deepEqual(returned.snapshot.workshop.sketches,[...SURVEY_IDS]);assert.deepEqual(returned.snapshot.workshop.inventory,queued.workshop.inventory);assert.deepEqual(returned.snapshot.workshop.job,originalJob);assert.equal(returned.snapshot.workshop.revision,queued.workshop.revision+3);
 });
 await t.test('scoped presence omits private workshop residents and performs no movement database checkpoints',async()=>{
  const a=await login(),b=await login('bea'),controller=new AbortController();const response=await fetch(base+'/api/town/events',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:a.cookie},signal:controller.signal});const reader=response.body!.getReader();
  const beaStream=new AbortController();const peer=await fetch(base+'/api/town/events',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:b.cookie},signal:beaStream.signal});
  let text='';for(let n=0;n<5&&!text.includes('Bea');n++){const chunk=await reader.read();text+=new TextDecoder().decode(chunk.value);}assert.match(text,/Bea/);
  const checkpoints=app.metrics.positionCheckpoints;await move(b.cookie,{room:'square',position:{x:20,y:22}});assert.equal(app.metrics.positionCheckpoints,checkpoints);await move(b.cookie,{room:'workshop',position:{x:9,y:11}});
  text='';for(let n=0;n<10&&!text.includes('data: []');n++){const chunk=await reader.read();text+=new TextDecoder().decode(chunk.value);}assert.match(text,/data: \[\]/);controller.abort();beaStream.abort();await reader.cancel().catch(()=>{});await peer.body?.cancel().catch(()=>{});
 });
 await t.test('home instances authorize entry, scope presence and reconcile visitors after owner expansion',async()=>{
  const a=await login(),b=await login('bea'),c=await login('casey');await fixtureKits('aster',48);await fixtureKits('casey',48);
  async function command(cookie:string,action:Record<string,unknown>){if(action.kind==='claim-plot'||action.kind==='upgrade-plot')return (await construct(cookie,action.kind==='claim-plot'?'pocket-cottage-1':'pocket-cottage-2')).result;const s=await snapshot(cookie);const r=await post('command',{...action,id:crypto.randomUUID(),expectedRevision:s.workshop.revision},cookie);assert.equal(r.status,200);return await r.json();}
  await move(a.cookie,{room:'square',position:{x:30,y:29}});let result=await command(a.cookie,{kind:'claim-plot'});assert.ok(result.ok);const home=result.snapshot.plot.id;
  await move(c.cookie,{room:'square',position:{x:30,y:29}});result=await command(c.cookie,{kind:'claim-plot'});const other=result.snapshot.plot.id;
  assert.equal((await post('movement',{room:'home',homePlotId:home,position:{x:9,y:11}},b.cookie)).status,409);
  for(const [cookie,plotId]of[[a.cookie,home],[b.cookie,home],[c.cookie,other]]){await move(cookie,{room:'square',position:{x:30,y:35.5}});result=await command(cookie,{kind:'enter-home',plotId});assert.ok(result.ok,JSON.stringify(result));assert.equal(result.snapshot.position.homePlotId,plotId);}
  assert.equal((await post('movement',{room:'home',homePlotId:other,position:{x:9,y:11}},b.cookie)).status,409);
  const controllers=[new AbortController(),new AbortController(),new AbortController()];const streams=await Promise.all([a,b,c].map((actor,i)=>fetch(base+'/api/town/events',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:actor.cookie},signal:controllers[i].signal})));const reader=streams[0].body!.getReader();let text='';for(let n=0;n<8&&!text.includes('Bea');n++)text+=new TextDecoder().decode((await reader.read()).value);assert.match(text,/Bea/);assert.doesNotMatch(text,/Casey/);
  assert.equal((await command(b.cookie,{kind:'edit-plot',plotId:home,action:'place',prop:'rug',slot:'south-west'})).ok,false);
  const upgrade=await command(a.cookie,{kind:'upgrade-plot',plotId:home});assert.ok(upgrade.ok,JSON.stringify(upgrade));assert.equal(upgrade.snapshot.position.room,'home-expanded');const visitor=await snapshot(b.cookie);assert.equal(visitor.position.room,'home-expanded');assert.equal(visitor.position.homePlotId,home);
  for(const controller of controllers)controller.abort();await reader.cancel().catch(()=>{});for(const stream of streams.slice(1))await stream.body?.cancel().catch(()=>{});
  await move(b.cookie,{room:'home-expanded',homePlotId:home,position:{x:9,y:13}});await move(b.cookie,{room:'square',position:{x:30,y:35.5}});assert.deepEqual((await snapshot(b.cookie)).position,{room:'square',position:{x:30,y:35.5}});
  await app.close();await start();const resumed=await snapshot(a.cookie);assert.equal(resumed.position.room,'home-expanded');assert.equal(resumed.position.homePlotId,home);
 });
 await t.test('funded trail stays gated until deadline, then public presence and personal stamps are scoped safely',async()=>{
  const a=await login(),b=await login('bea'),c=await login('casey');await fixtureKits('aster',1);await pool.query('update ih2.bridge set contributed=2 where id=1');await move(a.cookie,{room:'square',position:{x:24,y:13}});let s=await snapshot(a.cookie);let r=await post('command',{kind:'contribute',id:'trail-fund',expectedRevision:s.workshop.revision},a.cookie);const funded=await r.json();assert.ok(funded.ok);assert.equal(funded.snapshot.bridge.phase,'building');assert.equal(funded.snapshot.bridge.restored,false);const ready=funded.snapshot.bridge.readyAt;
  await move(a.cookie,{room:'square',position:{x:25.5,y:12.25}});clock=ready-1;r=await post('movement',{room:'trail',position:{x:9,y:22}},a.cookie);assert.equal(r.status,409);assert.equal((await snapshot(a.cookie)).bridge.restored,false);clock=ready;s=await snapshot(a.cookie);assert.equal(s.bridge.phase,'open');assert.equal(s.projectJournal.length,1);await move(a.cookie,{room:'trail',position:{x:9,y:22}});
  assert.equal((await post('movement',{room:'trail',homePlotId:'1',position:{x:9,y:22}},b.cookie)).status,400);await move(b.cookie,{room:'square',position:{x:25.5,y:12.25}});await move(b.cookie,{room:'trail',position:{x:9,y:22}});
  const controllers=[new AbortController(),new AbortController(),new AbortController()];const streams=await Promise.all([a,b,c].map((actor,index)=>fetch(base+'/api/town/events',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:actor.cookie},signal:controllers[index].signal})));const reader=streams[0].body!.getReader();let text='';for(let n=0;n<8&&!text.includes('Bea');n++)text+=new TextDecoder().decode((await reader.read()).value);assert.match(text,/Bea/);assert.doesNotMatch(text,/Casey/);for(const controller of controllers)controller.abort();await reader.cancel().catch(()=>{});for(const stream of streams.slice(1))await stream.body?.cancel().catch(()=>{});
  const before=await snapshot(a.cookie);for(const[landmarkId,x,y]of[['trailhead',6,18],['old-sign',12,12],['lookout',4,8]] as const){await move(a.cookie,{room:'trail',position:{x,y}});s=await snapshot(a.cookie);r=await post('command',{kind:'stamp-trail',landmarkId,id:'stamp-'+landmarkId,expectedRevision:s.workshop.revision},a.cookie);assert.equal((await r.json()).ok,true);}
  s=await snapshot(a.cookie);assert.ok(s.trail.pennantOwned);assert.equal(s.trail.stamps.length,3);assert.deepEqual(s.workshop.inventory,before.workshop.inventory);assert.equal(s.workshop.bridgeKits,before.workshop.bridgeKits);assert.equal((await snapshot(b.cookie)).trail.stamps.length,0);
  assert.deepEqual(s.headwear,{owned:true,clerkOwned:false,worn:null});
  const peerBefore=await snapshot(b.cookie);
  const forbidden=await(await post('command',{kind:'wear-headwear',item:'inkwood',id:'unearned-hood',expectedRevision:peerBefore.workshop.revision},b.cookie)).json();
  assert.equal(forbidden.ok,false);
  assert.deepEqual(forbidden.snapshot.headwear,{owned:false,clerkOwned:false,worn:null});
  const dress={kind:'wear-headwear',item:'inkwood',id:'wear-earned-hood',expectedRevision:s.workshop.revision};
  const capWithoutEasel=await(await post('command',{...dress,item:'clerk',id:'unearned-cap'},a.cookie)).json();
  assert.equal(capWithoutEasel.ok,false);
  assert.deepEqual(capWithoutEasel.snapshot.headwear,s.headwear);
  const publicContexts=[b,c,a],observers=publicContexts.map(()=>new AbortController());
  const observerStreams=await Promise.all(publicContexts.map((actor,i)=>fetch(base+'/api/town/events',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:actor.cookie},signal:observers[i].signal})));
  const readers=observerStreams.map(stream=>stream.body!.getReader()),captured=publicContexts.map(()=>'');
  const pumps=readers.map(async(reader,i)=>{
   const decoder=new TextDecoder();
   try{while(true){const {done,value}=await reader.read();if(done)break;captured[i]+=decoder.decode(value,{stream:true});}}catch(error){if(!observers[i].signal.aborted)throw error;}
  });
  const frames=(i:number)=>[...captured[i].matchAll(/event: presence\ndata: (.*)\n/g)].map(match=>JSON.parse(match[1]));
  async function waitForFrame(predicate:()=>boolean){for(let n=0;n<60&&!predicate();n++)await new Promise(resolve=>setTimeout(resolve,25));assert.ok(predicate(),'Expected scoped presence frame');}
  try{
   await waitForFrame(()=>frames(0).some(frame=>frame.some((peer:{id:string})=>peer.id==='aster'))&&frames(1).length>0);
   const worn=await(await post('command',dress,a.cookie)).json();
   assert.ok(worn.ok,worn.message);
   assert.deepEqual(worn.snapshot.headwear,{owned:true,clerkOwned:false,worn:'inkwood'});
   assert.deepEqual(worn.snapshot.workshop.inventory,s.workshop.inventory);
   assert.equal((await(await post('command',dress,a.cookie)).json()).replayed,true);
   await waitForFrame(()=>frames(0).some(frame=>frame.some((peer:{headwear?:string})=>peer.headwear==='inkwood')));
   const shown=frames(0).flat().find(peer=>peer.headwear==='inkwood');
   assert.deepEqual(Object.keys(shown).sort(),['headwear','id','name','position','room']);
   assert.ok(frames(1).every(frame=>frame.every((peer:{id:string})=>peer.id!=='aster')));
   const putAway=await(await post('command',{...dress,item:null,id:'put-away-hood',expectedRevision:worn.snapshot.workshop.revision},a.cookie)).json();
   assert.ok(putAway.ok,putAway.message);
   assert.deepEqual(putAway.snapshot.headwear,{owned:true,clerkOwned:false,worn:null});
   await waitForFrame(()=>frames(0).at(-1)?.some((peer:{id:string;headwear?:string})=>peer.id==='aster'&&!peer.headwear));
   const reworn=await(await post('command',{...dress,id:'restart-hood',expectedRevision:putAway.snapshot.workshop.revision},a.cookie)).json();
   assert.ok(reworn.ok,reworn.message);
  }finally{
   for(const controller of observers)controller.abort();
   await Promise.all(readers.map(reader=>reader.cancel().catch(()=>{})));
   await Promise.all(pumps);
  }
  await app.close();await start();
  assert.deepEqual((await snapshot(a.cookie)).headwear,{owned:true,clerkOwned:false,worn:'inkwood'});
  await move(a.cookie,{room:'trail',position:{x:9,y:24}});await move(a.cookie,{room:'square',position:{x:25.5,y:12.6}});assert.deepEqual((await snapshot(a.cookie)).position,{room:'square',position:{x:25.5,y:12.6}});
 });
 await t.test('only a new final pennant stamp invalidates a home visitor, not private stamps or receipt replay',async()=>{
  const a=await login(),b=await login('bea');await fixtureKits('aster',12);
  async function command(cookie:string,action:Record<string,unknown>){if(action.kind==='claim-plot'||action.kind==='upgrade-plot')return construct(cookie,action.kind==='claim-plot'?'pocket-cottage-1':'pocket-cottage-2');const s=await snapshot(cookie);const dto={...action,id:crypto.randomUUID(),expectedRevision:s.workshop.revision};const response=await post('command',dto,cookie);assert.equal(response.status,200);return{dto,result:await response.json()};}
  await move(a.cookie,{room:'square',position:{x:30,y:29}});const claimed=await command(a.cookie,{kind:'claim-plot'});assert.ok(claimed.result.ok);const plotId=claimed.result.snapshot.plot.id;
  await move(b.cookie,{room:'square',position:{x:30,y:35.5}});assert.ok((await command(b.cookie,{kind:'enter-home',plotId})).result.ok);
  await pool.query("update ih2.bridge set contributed=3,phase='open',grandfathered=true where id=1");await snapshot(a.cookie);await move(a.cookie,{room:'square',position:{x:25.5,y:12.25}});await move(a.cookie,{room:'trail',position:{x:9,y:22}});
  const controller=new AbortController();const stream=await fetch(base+'/api/town/events',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:b.cookie},signal:controller.signal});const reader=stream.body!.getReader();let text='';const pump=(async()=>{try{while(true){const value=await reader.read();if(value.done)break;text+=new TextDecoder().decode(value.value);}}catch{/* Controlled stream cancellation ends the fixture. */}})();const count=()=>[...text.matchAll(/event: invalidate/g)].length;
  try{
   for(const[landmarkId,x,y]of[['trailhead',6,18],['old-sign',12,12]] as const){await move(a.cookie,{room:'trail',position:{x,y}});assert.ok((await command(a.cookie,{kind:'stamp-trail',landmarkId})).result.ok);}await new Promise(resolve=>setTimeout(resolve,50));assert.equal(count(),0,'Private partial stamp progress must not broadcast invalidation.');
   await move(a.cookie,{room:'trail',position:{x:4,y:8}});const final=await command(a.cookie,{kind:'stamp-trail',landmarkId:'lookout'});assert.ok(final.result.ok);assert.ok(final.result.snapshot.trail.pennantOwned);for(let n=0;n<40&&!count();n++)await new Promise(resolve=>setTimeout(resolve,25));assert.equal(count(),1);
   const visitor=await snapshot(b.cookie);assert.equal(visitor.position.homePlotId,plotId);assert.ok(visitor.plots.find((plot:{id:string})=>plot.id===plotId).pennantOwned);assert.deepEqual(visitor.trail.stamps,[],'Public cosmetic refresh does not disclose another resident’s private trail journal.');
   const replay=await(await post('command',final.dto,a.cookie)).json();assert.ok(replay.replayed);await new Promise(resolve=>setTimeout(resolve,50));assert.equal(count(),1,'Replaying the final receipt must not broadcast another award event.');
  }finally{controller.abort();await reader.cancel().catch(()=>{});await pump;}
 });
 await t.test('garden uses real HTTP movement, private presence, explicit public refresh and once-only persistent requests',async()=>{
  const a=await login(),b=await login('bea');
  const stop=(room:'square'|'garden',id:string):TownPosition=>({room,position:{...worlds[room].stops.find(s=>s.id===id)!.point}});
  let next=0;
  async function garden(action:unknown){const current=await snapshot(a.cookie);const dto={kind:'garden',gardenAction:action,id:'http-garden-'+(++next),expectedRevision:current.workshop.revision};const response=await post('command',dto,a.cookie);assert.equal(response.status,200);return{dto,data:await response.json()};}
  async function enter(cookie:string){await move(cookie,stop('square','allotment'));await move(cookie,{room:'garden',position:{x:9,y:14}});await move(cookie,stop('garden','garden-desk'));}
  async function leave(cookie:string){await move(cookie,stop('garden','garden-exit'));await move(cookie,{room:'square',position:{x:17,y:36.3}});}
  assert.equal((await garden({action:'plant',bed:0,crop:'radish'})).data.ok,false);
  await enter(a.cookie);assert.equal((await garden({action:'accept-errand'})).data.ok,true);await enter(b.cookie);
  const controllers=[new AbortController(),new AbortController()];
  const streams=await Promise.all([a,b].map((actor,i)=>fetch(base+'/api/town/events',{headers:{'X-IH2-Schema':TOWN_SCHEMA,Cookie:actor.cookie},signal:controllers[i].signal})));const readers=streams.map(r=>r.body!.getReader());const texts=['',''];
  const pumps=readers.map((reader,i)=>(async()=>{try{for(;;){const value=await reader.read();if(value.done)break;texts[i]+=new TextDecoder().decode(value.value);}}catch{}})());
  const invalidations=()=>texts[1].match(/event: invalidate/g)?.length??0;
  try{
   await new Promise(resolve=>setTimeout(resolve,240));for(const text of texts){const values=[...text.matchAll(/event: presence\ndata: (.*)\n/g)].map(m=>JSON.parse(m[1]));assert.ok(values.length>0);assert.ok(values.every(v=>Array.isArray(v)&&v.length===0),'Separate private gardens must not share presence.');}
   await leave(a.cookie);await move(a.cookie,stop('square','garden-field'));assert.equal((await garden({action:'make-marker',marker:'sunburst'})).data.ok,true);assert.equal(invalidations(),0);assert.deepEqual((await snapshot(b.cookie)).gardenTown.markers,[]);
   for(const station of STAKE_IDS){await move(a.cookie,stop('square','stake-'+station));if(station==='forked')assert.equal((await garden({action:'inspect-stake',station,choice:'paint-mark'})).data.ok,false);assert.equal((await garden({action:'inspect-stake',station,choice:STAKE_STUDIES[station].answer})).data.ok,true);}
   await enter(a.cookie);assert.equal((await garden({action:'assemble-marker'})).data.ok,true);assert.equal(invalidations(),0);
   const selected=await garden({action:'display-marker',marker:'almost-straight'});assert.equal(selected.data.ok,true);for(let n=0;n<100&&invalidations()<1;n++)await new Promise(resolve=>setTimeout(resolve,5));assert.equal(invalidations(),1);
   assert.deepEqual((await snapshot(b.cookie)).gardenTown.markers,[{ownerId:'aster',ownerName:'Aster',marker:'almost-straight'}]);assert.equal((await(await post('command',selected.dto,a.cookie)).json()).replayed,true);await new Promise(resolve=>setTimeout(resolve,30));assert.equal(invalidations(),1);
   await move(a.cookie,stop('garden','garden-beds'));for(const [bed,crop]of [[0,'radish'],[1,'radish'],[2,'marigold']] as const)assert.equal((await garden({action:'plant',bed,crop})).data.ok,true);
   // Declared isolated server clock; not an actual four-hour browser wait or progress grant.
   clock+=4*3600000;const current=await snapshot(a.cookie);const harvest={kind:'garden',gardenAction:{action:'harvest',bed:0},id:'http-garden-harvest-once',expectedRevision:current.workshop.revision};const results=await Promise.all([post('command',harvest,a.cookie),post('command',harvest,a.cookie)]);const receipts=await Promise.all(results.map(r=>r.json()));assert.ok(receipts.every(r=>r.ok));assert.equal(receipts.filter(r=>r.replayed).length,1);assert.equal((await snapshot(a.cookie)).workshop.garden.produce.radish,1);
   assert.equal((await garden({action:'harvest',bed:2})).data.ok,true);await move(a.cookie,stop('garden','garden-desk'));const request=await garden({action:'submit-request'});assert.equal(request.data.ok,true);assert.equal(request.data.snapshot.gardenTown.credits,1);for(let n=0;n<100&&invalidations()<2;n++)await new Promise(resolve=>setTimeout(resolve,5));assert.equal(invalidations(),2);
   const before=await snapshot(a.cookie);for(const controller of controllers)controller.abort();for(const reader of readers)await reader.cancel().catch(()=>{});await Promise.all(pumps);await app.close();await start();const replay=await(await post('command',request.dto,a.cookie)).json();assert.equal(replay.replayed,true);assert.deepEqual(replay.snapshot.workshop.garden,before.workshop.garden);assert.equal(replay.snapshot.gardenTown.credits,1);assert.notEqual(replay.snapshot.serverInstance,before.serverInstance);
  }finally{for(const controller of controllers)controller.abort();for(const reader of readers)await reader.cancel().catch(()=>{});await Promise.all(pumps);}
 });
 await t.test('commission HTTP uses actual NPC routes and atomic payment; only deliberate public styles invalidate peers',async()=>{
  const a=await login(),b=await login('bea');let serial=0;
  const stop=(id:string):TownPosition=>({room:'square',position:{...worlds.square.stops.find(s=>s.id===id)!.point}});
  const cmd=async(raw:Record<string,unknown>)=>{const current=await snapshot(a.cookie),dto={...raw,id:'http-post-'+(++serial),expectedRevision:current.workshop.revision};const response=await post('command',dto,a.cookie);assert.equal(response.status,200);return{dto,result:await response.json()};};
  const postAction=(commissionAction:unknown)=>cmd({kind:'commission',commissionAction});
  assert.equal((await postAction({action:'accept'})).result.ok,false);
  const controller=new AbortController(),stream=await fetch(base+'/api/town/events',{headers:{Cookie:b.cookie},signal:controller.signal}),reader=stream.body!.getReader();let text='';const pump=(async()=>{try{for(;;){const r=await reader.read();if(r.done)break;text+=new TextDecoder().decode(r.value);}}catch{}})();const events=()=>text.match(/event: invalidate/g)?.length??0;
  try{await move(a.cookie,stop('courier'));assert.equal((await postAction({action:'accept'})).result.ok,true);await move(a.cookie,stop('clerk'));const before=await snapshot(a.cookie);assert.equal((await postAction({action:'handover',parcel:'caretaker',recipient:'clerk'})).result.ok,false);assert.deepEqual((await snapshot(a.cookie)).workshop,before.workshop);
   for(const parcel of ['clerk','caretaker','carpentry-desk']){await move(a.cookie,stop(parcel));assert.equal((await postAction({action:'handover',parcel,recipient:parcel})).result.ok,true);}await move(a.cookie,stop('courier'));assert.equal((await postAction({action:'complete'})).result.ok,true);
   await move(a.cookie,stop('carpentry-desk'));for(const carpentryAction of [{action:'learn-saw'},{action:'equip-saw',equipped:true}])assert.equal((await cmd({kind:'carpentry',carpentryAction})).result.ok,true);await move(a.cookie,stop('pine-crooked'));assert.equal((await cmd({kind:'carpentry',carpentryAction:{action:'gather-pine',station:'crooked'}})).result.ok,true);
   await move(a.cookie,stop('allotment'));await move(a.cookie,{room:'garden',position:{x:9,y:14}});await move(a.cookie,{room:'garden',position:{x:9,y:10}});assert.equal((await cmd({kind:'garden',gardenAction:{action:'plant',bed:0,crop:'radish'}})).result.ok,true);clock+=300000;assert.equal((await cmd({kind:'garden',gardenAction:{action:'harvest',bed:0}})).result.ok,true);await move(a.cookie,{room:'garden',position:{x:9,y:16}});await move(a.cookie,{room:'square',position:{x:17,y:36.3}});await move(a.cookie,stop('courier'));
   const paid=await postAction({action:'make',motif:'moth'});assert.equal(paid.result.ok,true);assert.equal(paid.result.snapshot.workshop.owned.letterbox,1);const replay=await(await post('command',paid.dto,a.cookie)).json();assert.equal(replay.replayed,true);assert.equal(replay.snapshot.workshop.carpentry.pine.carried,4);await new Promise(r=>setTimeout(r,25));assert.equal(events(),0,'Private deliveries and owned rental box do not broadcast.');assert.deepEqual((await snapshot(b.cookie)).commissionTown.styles,[]);
   assert.equal((await postAction({action:'publish',enabled:true})).result.ok,true);for(let i=0;i<100&&events()<1;i++)await new Promise(r=>setTimeout(r,2));assert.equal(events(),1);assert.deepEqual((await snapshot(b.cookie)).commissionTown.styles,[{ownerId:'aster',ownerName:'Aster',motif:'moth'}]);assert.equal((await postAction({action:'publish',enabled:false})).result.ok,true);for(let i=0;i<100&&events()<2;i++)await new Promise(r=>setTimeout(r,2));assert.equal(events(),2);assert.equal((await postAction({action:'style',motif:'sun'})).result.ok,true);await new Promise(r=>setTimeout(r,25));assert.equal(events(),2);assert.deepEqual((await snapshot(b.cookie)).commissionTown.styles,[]);
  }finally{controller.abort();await reader.cancel().catch(()=>{});await pump;}
 });
 await t.test('the Brass Visor requires both private expeditions and swaps headwear once',async()=>{
  const owner=await login('aster'),guest=await login('bea');
  const command=async(cookie:string,item:'brass'|null,id:string)=>{
   const before=await snapshot(cookie);
   const raw={id,expectedRevision:before.workshop.revision,kind:'wear-headwear',item};
   const response=await post('command',raw,cookie);
   assert.equal(response.status,200);
   return {raw,result:await response.json()};
  };
  const stage=async(archive:boolean)=>{
   const state={...freshLowerProgress(),revision:2,collectorCleared:true,collectorClaim:randomUUID(),
    ...(archive?{crawlerCleared:true,archiveClaim:randomUUID()}:{}),
   };
   await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2) on conflict(player_id) do update set progress=excluded.progress',['aster',state]);
  };
  assert.equal((await command(owner.cookie,'brass','before-survey')).result.ok,false);
  await stage(false);
  assert.equal((await command(owner.cookie,'brass','one-find')).result.ok,false);
  const before=(await snapshot(owner.cookie)).workshop;
  await stage(true);
  assert.equal((await snapshot(owner.cookie)).headwear.brassOwned,true);
  assert.equal((await snapshot(guest.cookie)).headwear.brassOwned,undefined);
  assert.equal((await command(guest.cookie,'brass','another-resident')).result.ok,false);
  const fitted=await command(owner.cookie,'brass','fit-brass');
  assert.ok(fitted.result.ok,fitted.result.message);
  assert.equal(fitted.result.snapshot.headwear.worn,'brass');
  const retry=await(await post('command',fitted.raw,owner.cookie)).json();
  assert.ok(retry.replayed);
  assert.deepEqual(retry.snapshot.workshop.owned,before.owned);
  const after=await new TownStore(pool,{now:()=>clock}).snapshot('aster');
  assert.equal(after.headwear?.worn,'brass');
  const packed=await command(owner.cookie,null,'pack-brass');
  assert.ok(packed.result.ok);
  assert.equal(packed.result.snapshot.headwear.worn,null);
  assert.equal(packed.result.snapshot.headwear.brassOwned,true);
 });
 await t.test('the Valve-runner Helmet follows only the owner’s confirmed Mite cache',async()=>{
  const owner=await login('aster'),guest=await login('bea');
  const command=async(cookie:string,item:'valve'|null,id:string)=>{
   const before=await snapshot(cookie);
   const raw={id,expectedRevision:before.workshop.revision,kind:'wear-headwear',item};
   const response=await post('command',raw,cookie);
   assert.equal(response.status,200);
   return {raw,result:await response.json()};
  };
  const store=new TownStore(pool,{now:()=>clock});
  const initial=await snapshot(owner.cookie);
  const before=initial.workshop;
  const previous=(await pool.query('select progress from ih2.lower_pumpworks_outings where player_id=$1',['aster'])).rows[0]?.progress;
  const defeated={...freshLowerProgress(),revision:1,miteCleared:true};
  const cache={...defeated,revision:2,miteKeyClaim:randomUUID()};
  try{
   await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2) on conflict(player_id) do update set progress=excluded.progress',['aster',defeated]);
   assert.equal((await command(owner.cookie,'valve','mite-only')).result.ok,false);
   await pool.query('update ih2.lower_pumpworks_outings set progress=$2 where player_id=$1',['aster',cache]);
   assert.equal((await snapshot(owner.cookie)).headwear.valveOwned,true);
   assert.equal((await snapshot(guest.cookie)).headwear.valveOwned,undefined);
   assert.equal((await command(guest.cookie,'valve','not-your-helmet')).result.ok,false);
   const fitted=await command(owner.cookie,'valve','fit-valve');
   assert.ok(fitted.result.ok,fitted.result.message);
   assert.equal(fitted.result.snapshot.headwear.worn,'valve');
   const replay=await(await post('command',fitted.raw,owner.cookie)).json();
   assert.equal(replay.replayed,true);
   assert.deepEqual(replay.snapshot.workshop.inventory,before.inventory);
   assert.deepEqual(replay.snapshot.workshop.owned,before.owned);
   assert.equal((await store.snapshot('aster')).headwear?.worn,'valve');
   assert.equal((await command(owner.cookie,null,'pack-valve')).result.snapshot.headwear.worn,null);
   assert.equal((await store.snapshot('aster')).headwear?.valveOwned,true);
   assert.deepEqual((await pool.query('select progress from ih2.lower_pumpworks_outings where player_id=$1',['aster'])).rows[0].progress,cache);
  }finally{
   await pool.query('update ih2.players set worn_headwear=$2 where id=$1',['aster',initial.headwear.worn]);
   if(previous)await pool.query('update ih2.lower_pumpworks_outings set progress=$2 where player_id=$1',['aster',previous]);
   else await pool.query('delete from ih2.lower_pumpworks_outings where player_id=$1',['aster']);
  }
 });
 await t.test('fresh service restart preserves identity, committed costs and deterministic retry receipts',async()=>{
  const a=await login();await move(a.cookie,{room:'square',position:{x:21,y:30}});const command={kind:'gather',resource:'scrap',id:'restart-receipt',expectedRevision:0};const grant=(await(await post('command',command,a.cookie)).json()).collection;assert.equal(grant.quantity,6);const before=await snapshot(a.cookie);await app.close();await start();const replay=await(await post('command',command,a.cookie)).json();assert.equal(replay.replayed,true);assert.deepEqual(replay.collection,grant);assert.deepEqual(replay.snapshot.workshop,before.workshop);assert.equal(replay.snapshot.playerId,'aster');
 });
 await t.test('a new Node process resumes durable progress and its prior signed session',async()=>{
  await app.store.ensurePlayer('aster','Aster');await app.store.savePosition('aster',{room:'square',position:{x:21,y:30}});
  let child:ChildProcess|null=null;
  async function launch(){const process_=spawn(process.execPath,['--experimental-strip-types','server/index.ts'],{env:{...process.env,IH2_SYNTHETIC_MODE:'1',IH2_DATABASE_URL:url!,IH2_PORT:'0'},stdio:['ignore','pipe','pipe']});child=process_;const endpoint=await new Promise<string>((resolve,reject)=>{let output='';const timeout=setTimeout(()=>reject(new Error('Isolated restart fixture did not boot.')),10000);process_.stdout!.on('data',chunk=>{output+=chunk;const match=output.match(/http:\/\/127\.0\.0\.1:(\d+)/);if(match){clearTimeout(timeout);resolve('http://127.0.0.1:'+match[1]);}});process_.once('exit',()=>{clearTimeout(timeout);reject(new Error('Isolated restart fixture exited before boot.'));});});base=endpoint;}
  async function stop(){const current=child;if(!current)return;child=null;current.kill('SIGTERM');await new Promise<void>(resolve=>{if(current.exitCode!==null)return resolve();current.once('exit',()=>resolve());});}
  const parentBase=base;try{await launch();const a=await login();const command={kind:'gather',resource:'scrap',id:'process-restart',expectedRevision:0};const grant=(await(await post('command',command,a.cookie)).json()).collection;assert.equal(grant.quantity,6);await stop();await launch();const s=await snapshot(a.cookie);assert.equal(s.workshop.inventory.scrap,6);const replay=await(await post('command',command,a.cookie)).json();assert.equal(replay.replayed,true);assert.deepEqual(replay.collection,grant);assert.equal(replay.snapshot.workshop.inventory.scrap,6);}finally{await stop();base=parentBase;}
 });
 await t.test('dump, restore and migration replay preserve shared state and committed receipt',async()=>{
  const a=await login();await fixtureKits('aster',48);const command={kind:'contribute',id:'restore-receipt',expectedRevision:0};
  await move(a.cookie,{room:'square',position:{x:30,y:29}});await construct(a.cookie,'pocket-cottage-1');await construct(a.cookie,'pocket-cottage-2');a.cookie=(await login('aster')).cookie;{const current=await app.store.snapshot('aster');assert.equal((await(await post('command',{kind:'edit-plot',plotId:current.plot!.id,action:'place',prop:'planter',slot:'north-west',id:'restore-edit-plot',expectedRevision:current.workshop.revision},a.cookie)).json()).ok,true);}
  await move(a.cookie,{room:'square',position:{x:20,y:22}});await move(a.cookie,{room:'workshop',position:{x:9,y:11}});await move(a.cookie,{room:'workshop',position:{x:5,y:5}});const prepared=await app.store.snapshot('aster');prepared.workshop.inventory={scrap:4,timber:3,supplies:2};prepared.workshop.stats.plantersCrafted=1;prepared.workshop.stats.crafted=1;prepared.workshop.stats.placed=1;prepared.workshop.stats.planterPlacedAfterCraft=true;await pool.query('update ih2.players set workshop=$2 where id=$1',['aster',prepared.workshop]);assert.equal((await(await post('command',{kind:'craft',recipe:'bridge-kit',id:'restore-queued-job',expectedRevision:prepared.workshop.revision},a.cookie)).json()).ok,true);let lesson=await app.store.snapshot('aster');assert.equal((await(await post('command',{kind:'start-lesson',...lesson.lessonQuote,id:'restore-lesson-start',expectedRevision:lesson.workshop.revision},a.cookie)).json()).ok,true);clock+=60_000;lesson=await app.store.snapshot('aster');assert.equal((await(await post('command',{kind:'complete-lesson',id:'restore-lesson-complete',expectedRevision:lesson.workshop.revision},a.cookie)).json()).ok,true);await move(a.cookie,{room:'workshop',position:{x:9,y:13}});await move(a.cookie,{room:'square',position:{x:19.5,y:22.3}});await move(a.cookie,{room:'square',position:{x:24,y:13}});command.expectedRevision=(await snapshot(a.cookie)).workshop.revision;assert.equal((await(await post('command',command,a.cookie)).json()).ok,true);lesson=await app.store.snapshot('aster');assert.equal(lesson.lesson.legacySatisfied,false);assert.equal((await(await post('command',{kind:'redeem-lesson',...lesson.lessonQuote,id:'restore-lesson-redeem',expectedRevision:lesson.workshop.revision},a.cookie)).json()).ok,true);let opening=await app.store.snapshot('aster');assert.equal(opening.bridge.contributed,2);assert.equal((await(await post('command',{kind:'contribute',id:'restore-final-funding',expectedRevision:opening.workshop.revision},a.cookie)).json()).ok,true);opening=await app.store.snapshot('aster');clock=opening.bridge.readyAt!;await snapshot(a.cookie);await move(a.cookie,{room:'square',position:{x:25.5,y:12.25}});await move(a.cookie,{room:'trail',position:{x:9,y:22}});for(const[landmarkId,x,y]of[['trailhead',6,18],['old-sign',12,12],['lookout',4,8]] as const){await move(a.cookie,{room:'trail',position:{x,y}});const current=await snapshot(a.cookie);assert.equal((await(await post('command',{kind:'stamp-trail',landmarkId,id:'restore-stamp-'+landmarkId,expectedRevision:current.workshop.revision},a.cookie)).json()).ok,true);}// Garden additions use actual HTTP movement/commands; existing house/material fixtures above remain disclosed.
  await move(a.cookie,{room:'trail',position:{x:9,y:24}});await move(a.cookie,{room:'square',position:{x:25.5,y:12.6}});
  async function gardenProof(action:unknown){const current=await snapshot(a.cookie);const dto={kind:'garden',gardenAction:action,id:'restore-garden-'+String((action as {action:string}).action)+'-'+current.workshop.revision,expectedRevision:current.workshop.revision};const result=await(await post('command',dto,a.cookie)).json();assert.equal(result.ok,true,result.message);}
  await move(a.cookie,{room:'square',position:{x:12,y:37}});await gardenProof({action:'make-marker',marker:'sunburst'});await move(a.cookie,{room:'square',position:{x:17,y:36}});await move(a.cookie,{room:'garden',position:{x:9,y:14}});await move(a.cookie,{room:'garden',position:{x:9,y:13}});await gardenProof({action:'plant',bed:0,crop:'radish'});await gardenProof({action:'plant',bed:2,crop:'marigold'});clock+=4*3600000;await gardenProof({action:'harvest',bed:0});await gardenProof({action:'harvest',bed:2});await gardenProof({action:'plant',bed:1,crop:'radish'});await move(a.cookie,{room:'garden',position:{x:5,y:14}});await gardenProof({action:'submit-request'});await gardenProof({action:'display-marker',marker:'sunburst'});
  // New carpentry is exercised through actual HTTP movement/commands at
  // explicitly advanced fixture times, alongside the old held ordinary job.
  let pineSerial=0;const pineProof=async(action:Record<string,unknown>)=>{const current=await app.store.snapshot('aster');const r=await(await post('command',{kind:'carpentry',carpentryAction:action,id:'restore-pine-'+(++pineSerial),expectedRevision:current.workshop.revision},a.cookie)).json();assert.equal(r.ok,true,r.message);};
  const outGarden=async()=>{await move(a.cookie,{room:'garden',position:{x:9,y:16}});await move(a.cookie,{room:'square',position:{x:17,y:36.3}});};
  const inGarden=async()=>{await move(a.cookie,{room:'square',position:{x:17,y:36}});await move(a.cookie,{room:'garden',position:{x:9,y:14}});await move(a.cookie,{room:'garden',position:{x:9,y:13}});};
  const inRack=async()=>{await move(a.cookie,{room:'square',position:{x:20,y:22}});await move(a.cookie,{room:'workshop',position:{x:9,y:11}});await move(a.cookie,{room:'workshop',position:{x:12,y:6.5}});};
  const outRack=async()=>{await move(a.cookie,{room:'workshop',position:{x:9,y:13}});await move(a.cookie,{room:'square',position:{x:19.5,y:22.3}});};
  const nella=async()=>move(a.cookie,{room:'square',position:{...worlds.square.stops.find(s=>s.id==='carpentry-desk')!.point}});
  const pine=async()=>move(a.cookie,{room:'square',position:{...worlds.square.stops.find(s=>s.id==='pine-crooked')!.point}});
  await move(a.cookie,{room:'garden',position:{x:9,y:13}});await gardenProof({action:'plant',bed:0,crop:'radish'});await gardenProof({action:'plant',bed:2,crop:'marigold'});clock+=4*3600000;for(const bed of [0,1,2])await gardenProof({action:'harvest',bed});await gardenProof({action:'plant',bed:1,crop:'radish'});await gardenProof({action:'plant',bed:2,crop:'marigold'});
  await outGarden();await nella();await pineProof({action:'learn-saw'});await pineProof({action:'equip-saw',equipped:true});await pine();await pineProof({action:'gather-pine',station:'crooked'});await inRack();await pineProof({action:'start-easel'});clock+=12*3600000;a.cookie=(await login('aster')).cookie;await pineProof({action:'claim-easel'});await outRack();await nella();await pineProof({action:'record-easel'});
  const clerk=await snapshot(a.cookie);
  assert.deepEqual(clerk.headwear,{owned:true,clerkOwned:true,worn:null});
  let wearing=clerk;
  for(const [item,id] of [['clerk','restore-wear-cap'],['inkwood','restore-switch-hood'],['clerk','restore-switch-cap']] as const){
   const result=await(await post('command',{kind:'wear-headwear',item,id,expectedRevision:wearing.workshop.revision},a.cookie)).json();
   assert.ok(result.ok,result.message);
   assert.deepEqual(result.snapshot.headwear,{owned:true,clerkOwned:true,worn:item});
   assert.deepEqual(result.snapshot.workshop.owned,clerk.workshop.owned);
   wearing=result.snapshot;
  }

  await inGarden();await gardenProof({action:'harvest',bed:2});await gardenProof({action:'plant',bed:2,crop:'marigold'});await outGarden();await nella();await pineProof({action:'deliver-hamper'});clock+=4*3600000;await inGarden();await gardenProof({action:'harvest',bed:2});await outGarden();await pine();await pineProof({action:'gather-pine',station:'crooked'});await inRack();await pineProof({action:'start-easel'});await outRack();await move(a.cookie,{room:'square',position:{x:30,y:29}});const keep=await app.store.snapshot('aster');assert.equal((await(await post('command',{kind:'edit-plot',plotId:keep.plot!.id,action:'place',prop:'easel',slot:'north-middle',id:'restore-placed-easel',expectedRevision:keep.workshop.revision},a.cookie)).json()).ok,true);
  // Commission extension uses real HTTP movement/commands and the existing
  // disclosed elapsed-crop clock. No new stock or physical reward is seeded.
  clock+=4*3600000;await pine();await pineProof({action:'gather-pine',station:'crooked'});await inGarden();await gardenProof({action:'harvest',bed:1});await gardenProof({action:'plant',bed:1,crop:'radish'});await outGarden();
  let postSerial=0;const postProof=async(action:unknown)=>{const current=await snapshot(a.cookie);const r=await(await post('command',{kind:'commission',commissionAction:action,id:'restore-post-'+(++postSerial),expectedRevision:current.workshop.revision},a.cookie)).json();assert.equal(r.ok,true,r.message);};
  const person=async(id:string)=>move(a.cookie,{room:'square',position:{...worlds.square.stops.find(s=>s.id===id)!.point}});
  await person('courier');await postProof({action:'accept'});for(const parcel of ['clerk','caretaker','carpentry-desk']){await person(parcel);await postProof({action:'handover',parcel,recipient:parcel});}await person('courier');await postProof({action:'complete'});await postProof({action:'make',motif:'moth'});await postProof({action:'publish',enabled:true});await move(a.cookie,{room:'square',position:{x:30,y:29}});const box=await snapshot(a.cookie);assert.equal((await(await post('command',{kind:'edit-plot',plotId:box.plot.id,action:'place',prop:'letterbox',slot:'north-east',id:'restore-placed-letterbox',expectedRevision:box.workshop.revision},a.cookie)).json()).ok,true);
  for(const[prop,fromSlot,slot]of[['letterbox','north-east','workroom-north'],['easel','north-middle','workroom-south']]){const current=await snapshot(a.cookie);const moved=await(await post('command',{kind:'edit-plot',plotId:current.plot.id,action:'place',prop,fromSlot,slot,id:'restore-extra-'+prop,expectedRevision:current.workshop.revision},a.cookie)).json();assert.ok(moved.ok,moved.message);}
  await move(a.cookie,{room:'square',position:{x:21,y:30}});const collectionState=await snapshot(a.cookie),collectionCommand={kind:'gather',resource:'scrap',id:'restore-collection-grant',expectedRevision:collectionState.workshop.revision};const originalCollection=(await(await post('command',collectionCommand,a.cookie)).json()).collection;assert.ok(originalCollection.quantity>0);
  const before=await app.store.snapshot('aster');assert.equal(before.workshop.owned.letterbox,1);assert.equal(before.workshop.carpentry.commissionPine,2);assert.equal(before.workshop.garden.consumed.commission.radish,1);assert.equal(before.workshop.commission.order.length,3);assert.equal(before.commissionTown.styles[0].motif,'moth');assert.equal(before.plot!.letterboxMotif,'moth');assert.equal(before.plot!.workroomPlacements['workroom-north'],'letterbox');assert.equal(before.noticeboard.credits,1);assert.equal(before.workshop.owned.easel,1);assert.equal(before.workshop.carpentry.recorded,1);assert.equal(before.workshop.carpentry.hampers,1);assert.ok(before.workshop.carpentry.job);assert.equal(before.plot!.workroomPlacements['workroom-south'],'easel');assert.equal(before.gardenTown.credits,1);assert.equal(before.workshop.garden.requests,1);assert.equal(before.workshop.garden.selectedMarker,'sunburst');assert.ok(before.workshop.garden.beds[1]);assert.ok(before.trail.pennantOwned);assert.equal(before.projectJournal.length,1);assert.ok(before.lesson.redeemed);assert.equal(before.lesson.route,'construction');assert.equal(before.plot!.level,2);assert.equal(before.plot!.placements['north-west'],'planter');assert.equal(before.workshop.job!.recipe,'bridge-kit');
  const restoreUrl=new URL(url!);restoreUrl.pathname='/ih2_restore';const restored=database(restoreUrl.toString());
  try{const dump=fixturePgTool('pg_dump',url!,['--format=custom','--no-owner']);await restored.query('drop schema if exists ih2 cascade;drop schema if exists ih2_meta cascade');fixturePgTool('pg_restore',restoreUrl.toString(),['--no-owner','--exit-on-error'],dump);await migrate(restored);const store=new TownStore(restored,{now:()=>clock});assert.deepEqual(await store.snapshot('aster'),before);const collectionReplay=await store.execute('aster',collectionCommand,before.position);assert.equal(collectionReplay.replayed,true);assert.deepEqual(collectionReplay.collection,originalCollection);const replay=await store.execute('aster',command,before.position);assert.equal(replay.replayed,true);assert.equal(replay.snapshot.bridge.contributed,3);assert.equal((await restored.query('select count(*)::int as n from ih2.maintenance_events')).rows[0].n,1);const versions=(await restored.query('select version,checksum from ih2_meta.migrations order by version')).rows;assert.deepEqual(versions,await expectedMigrationLedger());await migrate(restored);assert.deepEqual((await restored.query('select version,checksum from ih2_meta.migrations order by version')).rows,versions);const forward=versions.find(row=>row.version.includes('starter_homes_maintenance'));assert.ok(forward);await restored.query('update ih2_meta.migrations set checksum=$2 where version=$1',[forward.version,'invalid-fixture-checksum']);try{await assert.rejects(()=>migrate(restored),/differs from source/);}finally{await restored.query('update ih2_meta.migrations set checksum=$2 where version=$1',[forward.version,forward.checksum]);}}finally{await restored.end();}
 });
 const sorted=samples.map(s=>s.milliseconds).sort((a,b)=>a-b);mkdirSync('test-results/server',{recursive:true});writeFileSync('test-results/server/http-metrics.json',JSON.stringify({method:'Node fetch loopback request-to-response-headers RTT across synthetic functional command cases, not a load or device benchmark. PostgreSQL16.15; local Node '+process.version,samples:samples.length,caseMetrics,p50Ms:sorted[Math.floor(sorted.length*.5)],p95Ms:sorted[Math.floor(sorted.length*.95)],maxMs:sorted.at(-1),fixtureOnly:true,countsScope:'Counters cover the parent service adapter; restarted child-process calls have RTT samples only.'},null,2)+'\n');
 await pool.end();
});
