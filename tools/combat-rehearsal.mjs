// Local only. The companion launcher creates an empty cluster for this process.
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {realpath,readFile} from 'node:fs/promises';
import {extname} from 'node:path';
import {database,migrate} from '../server/db.ts';
import {createCompany} from '../server/company.ts';
import {createTownServer} from '../server/http.ts';
import {companyPage} from '../server/company-page.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import {BRIAR_HOLLOW,HOLLOW_START} from '../src/game/briar-hollow-room.ts';
import {freshPumpworks} from '../src/game/pumpworks.ts';
import {MEADOW} from '../src/game/stormhart.ts';

const url=new URL(process.env.IH2_DATABASE_URL);
assert.equal(url.hostname,'127.0.0.1');
assert.equal(url.port,'56382');
assert.equal(url.pathname,'/ih2_combat_rehearsal');
const root=await realpath(process.env.IH2_REHEARSAL_DATA);
assert.match(root,/^\/(private\/)?tmp\/ih2-fight\.[a-zA-Z0-9]+\/data$/);
const pool=database(url.href);
const secret=()=>randomBytes(24).toString('hex');
const invite=secret(),password=secret(),port=4396,origin='http://127.0.0.1:'+port;
const types={'.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg','.json':'application/json'};
const seats=[
 {name:'Fern',path:'/hopper',room:'pumpworks',position:{x:12.42,y:11.85}},
 {name:'Rowan',path:'/bear',room:BRIAR_HOLLOW,position:HOLLOW_START},
 {name:'Lark',path:'/hart-peer',room:'square',position:{x:MEADOW.point.x+.65,y:MEADOW.point.y}},
 {name:'Hazel',path:'/hart',room:'square',position:MEADOW.point}
];
let app;
try{
 assert.equal(await realpath((await pool.query('show data_directory')).rows[0].data_directory),root);
 assert.equal((await pool.query("select count(*) from pg_tables where schemaname not in ('pg_catalog','information_schema')")).rows[0].count,'0');
 await migrate(pool);
 const {entry,bundles}=await companyPage();
 const start=async(web)=>{
  const company=await createCompany(pool,invite);
  app=createTownServer({company,pool,secret:secret(),port:web?port:0,web});
  return 'http://127.0.0.1:'+await app.listen();
 };
 const initial=await start();
 for(const seat of seats){
  const res=await fetch(initial+'/api/town/login',{method:'POST',headers:{origin:initial,'content-type':'application/json','x-ih2-schema':TOWN_SCHEMA},body:JSON.stringify({name:seat.name,password,invite,look:'bea'})});
  assert.equal(res.status,200);
  seat.id=(await res.json()).snapshot.playerId;
 }
 await app.close();app=undefined;
 await pool.query("update ih2.bridge set contributed=target,phase='open',grandfathered=true where id=1");
 for(const {room,position,id} of seats){
  if(room==='pumpworks'){
   await pool.query('insert into ih2.field_outings (player_id,state) values($1,$2)',[
    id,{...freshPumpworks(),rod:'equipped',oatcake:'packed',satchel:'carried'}]);
  }
  assert.equal((await pool.query('update ih2.players set position=$1 where id=$2',[{room,position},id])).rowCount,1);
 }
 await start(async(path,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('X-Content-Type-Options','nosniff');
  const seat=seats.find(s=>path===s.path);
  if(seat){
   res.setHeader('Content-Type','text/html; charset=utf-8');
   res.end(`<!doctype html><title>Idle Hands II</title><body style="background:#143332;color:#fff5d2"><script type="module">
    const reply=await fetch('/api/town/login',{method:'POST',headers:{'Content-Type':'application/json','X-IH2-Schema':${JSON.stringify(TOWN_SCHEMA)}},body:JSON.stringify(${JSON.stringify({name:seat.name,password})})});
    if(reply.ok)location.replace('/play?town&company');else document.body.textContent='Could not enter practice. Reopen the local launcher.';
   </script>`);return;
  }
  if(path==='/play'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end(entry);return;}
  if(path==='/ready'){res.end('IH2 combat rehearsal');return;}
  const type=types[extname(path)];
  if(type&&/^\/(art|assets|audio|fonts)\/[\w./-]+$/.test(path)&&!path.includes('..')){
   try{const data=bundles.get(path)??await readFile('dist'+path);res.setHeader('Content-Type',type);res.end(data);return;}catch{}
  }
  res.writeHead(404).end();
 });
 console.log('Briar Hollow '+origin+'/bear\nSouth Meadow '+origin+'/hart\nPumpworks '+origin+'/hopper');
 await new Promise(done=>{for(const signal of ['SIGTERM','SIGINT','SIGHUP'])process.once(signal,done);});
}finally{await app?.close();await pool.end();}
