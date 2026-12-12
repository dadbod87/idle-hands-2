import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {test} from 'node:test';
import {database,migrate} from '../server/db.ts';
import {createTownServer} from '../server/http.ts';
import {BRIAR_HOLLOW,HOLLOW_INKWOOD_FRONT,HOLLOW_START,INKWOOD_BRIAR_PATH} from '../src/game/briar-hollow-room.ts';
import {briarEnvelopeSchema} from '../src/game/briar-practice-protocol.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';

const target=process.env.IH2_TEST_DATABASE_URL;

test('the town admits Briar practice only through Inkwood and keeps each private stream scoped',{skip:!target,timeout:15000},async()=>{
 const pool=database(target);
 const residents=[{id:'briar-http-fern',name:'Fern'},{id:'briar-http-ash',name:'Ash'}];
 let transport=0;
 const app=createTownServer({pool,secret:randomUUID()+randomUUID(),port:0,fixtureResidents:residents,
  transportNow:()=>transport+=175});
 const streams=new AbortController();
 let bridge:Record<string,unknown>|undefined;
 try{
  await migrate(pool);
  bridge=(await pool.query('select * from ih2.bridge where id=1')).rows[0];
  await pool.query("update ih2.bridge set contributed=target,phase='open',grandfathered=true,started_at=null,ready_at=null,opened_at=null where id=1");
  for(const resident of residents){
   await app.store.ensurePlayer(resident.id,resident.name);
   await app.store.savePosition(resident.id,{room:'trail',position:INKWOOD_BRIAR_PATH.point});
  }
  const base='http://127.0.0.1:'+await app.listen();
  const send=(route:string,data:unknown,cookie?:string)=>fetch(base+'/api/town/'+route,{
   method:'POST',headers:{Origin:base,'X-IH2-Schema':TOWN_SCHEMA,'Content-Type':'application/json',...(cookie?{Cookie:cookie}:{})},
   body:JSON.stringify(data),
  });
  async function login(id:string){
   const response=await send('login',{fixtureId:id});
   assert.equal(response.status,200);
   return response.headers.get('set-cookie')!.split(';')[0]!;
  }
  const fern=await login(residents[0]!.id),ash=await login(residents[1]!.id);
  const connect=(cookie:string)=>fetch(base+'/api/town/events?schema='+TOWN_SCHEMA,{
   headers:{Cookie:cookie},signal:streams.signal,
  });
  const [fernEvents,ashEvents]=await Promise.all([connect(fern),connect(ash)]);
  assert.equal(fernEvents.status,200);assert.equal(ashEvents.status,200);
  const fernReader=fernEvents.body!.getReader(),ashReader=ashEvents.body!.getReader();
  const fernText:string[]=[],ashText:string[]=[];
  const read=async(reader:ReadableStreamDefaultReader<Uint8Array>,sink:string[])=>{
   const decoder=new TextDecoder();
   try{
    while(true){const message=await reader.read();if(message.done)break;sink.push(decoder.decode(message.value,{stream:true}));}
   }catch{/* The explicit fixture shutdown aborts both streams. */}
  };
  const readers=[read(fernReader,fernText),read(ashReader,ashText)];
  try{
   const inventory=(await app.store.snapshot(residents[0]!.id)).workshop.inventory;
   assert.equal((await send('movement',{room:BRIAR_HOLLOW,position:{x:HOLLOW_START.x,y:HOLLOW_START.y-2}},fern)).status,409);
   assert.equal((await send('movement',{room:BRIAR_HOLLOW,position:HOLLOW_START},fern)).status,200);
   let raw:string|undefined;
   for(let retry=0;retry<15&&!raw;retry++){
    raw=fernText.join('').match(/event: briar-practice\ndata: (\{[^\n]+\})/)?.[1];
    if(!raw)await new Promise(resolve=>setTimeout(resolve,20));
   }
   assert.ok(raw,'The entering resident gets an authenticated private view');
   const practice=briarEnvelopeSchema.parse(JSON.parse(raw));
   assert.ok(practice.view);
   assert.equal(practice.playerId,residents[0]!.id);
   assert.ok(!ashText.join('').includes('event: briar-practice'));
   const intent={id:randomUUID(),encounter:practice.view.encounter,action:'strike'};
   assert.equal((await send('briar-practice',intent)).status,401);
   assert.equal((await (await send('briar-practice',intent,ash)).json()).ok,false);
   assert.equal((await (await send('briar-practice',{...intent,position:HOLLOW_START},fern)).json()).ok,false);
   const safe=await (await send('briar-practice',intent,fern)).json();
   assert.equal(safe.ok,false);
   assert.equal(safe.practice.view.field.foe.health,7);
   assert.equal((await (await send('briar-practice',intent,fern)).json()).replayed,true);
   assert.deepEqual((await app.store.snapshot(residents[0]!.id)).workshop.inventory,inventory);
   assert.equal((await send('movement',{room:'trail',position:HOLLOW_INKWOOD_FRONT},fern)).status,200);
   const late=await (await send('briar-practice',intent,fern)).json();
   assert.equal(late.ok,false);
   assert.equal(late.practice.view,null);
  }finally{streams.abort();await Promise.allSettled(readers);}
 }finally{
  streams.abort();
  await app.close();
  if(bridge)await pool.query('update ih2.bridge set contributed=$1,phase=$2,started_at=$3,ready_at=$4,opened_at=$5,grandfathered=$6 where id=1',
   [bridge.contributed,bridge.phase,bridge.started_at,bridge.ready_at,bridge.opened_at,bridge.grandfathered]);
  await pool.end();
 }
});
