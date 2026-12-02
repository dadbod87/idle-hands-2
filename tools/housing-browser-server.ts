/** Explicit disposable fixture. No route/clock override is registered in the game server. */
import{migrate}from'../server/db.ts';import{createTownServer}from'../server/http.ts';import{createServer}from'node:http';
import{openBrowserDatabase}from'./browser-target.ts';
import {PUMPWORKS_DOOR} from '../src/game/pumpworks-room.ts';
import {freshPumpworks} from '../src/game/pumpworks.ts';
import {freshLowerProgress} from '../src/game/lower-pumpworks.ts';
import {LANDING_BENCH,LOWER_ROOMS} from '../src/game/lower-pumpworks-room.ts';
const recoveryResident={id:'depth-fixture-tern',name:'Tern'};
const satchelResident={id:'field-cattail',name:'Cattail'};
const review=process.env.IH2_HOUSING_REVIEW==='1',apiPort=review?4240:4230,controlPort=review?4242:4232,gamePort=review?4241:4231;
const {pool}=await openBrowserDatabase(review?'ih2_housing_review':'ih2_housing_browser');
await pool.query('drop schema if exists ih2 cascade;drop schema if exists ih2_meta cascade');await migrate(pool);
let offset=0;const now=()=>Date.now()+offset;const app=createTownServer({pool,secret:'isolated-housing-browser-synthetic-key-116',port:apiPort,now,fixtureResidents:[{id:'aster',name:'Aster'},{id:'bea',name:'Bea'},{id:'casey',name:'Casey'},{id:'drew',name:'Drew'},recoveryResident,satchelResident],allowedOrigins:['http://127.0.0.1:'+gamePort]});
for(const id of ['aster','bea']){const s=await app.store.ensurePlayer(id,id==='aster'?'Aster':'Bea');s.workshop.bridgeKits=48;s.workshop.owned.planter=2;await pool.query('update ih2.players set workshop=$2 where id=$1',[id,s.workshop]);}
// The primary browser roster is full. Keep this independent encounter here.
await app.store.ensurePlayer(recoveryResident.id,recoveryResident.name);
await app.store.savePosition(recoveryResident.id,{room:LOWER_ROOMS[0],position:LANDING_BENCH.point});
await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2)',[
 recoveryResident.id,{...freshLowerProgress(),revision:1,health:1},
]);
await app.store.ensurePlayer(satchelResident.id,satchelResident.name);
await app.store.savePosition(satchelResident.id,{room:'square',position:PUMPWORKS_DOOR.point});
await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[
 // Leave room for the housing suite's shared clock advances.
 satchelResident.id,{...freshPumpworks(),revision:3,rod:'equipped',oatcake:'packed',satchel:'at-pump',satchelRecoverBy:now()+72*3600_000},
]);
// Separate fixture-only time control; never part of accepted game/API. All data is synthetic.
const control=createServer((req,res)=>{if(req.headers.host!=='127.0.0.1:'+controlPort||req.method!=='POST'||req.url!=='/advance-six-hours'){res.writeHead(404);res.end();return;}offset+=6*3600_000;res.setHeader('Content-Type','application/json');res.end(JSON.stringify({fictionalClock:true,serverTime:now()}));});control.listen(controlPort,'127.0.0.1');await app.listen();console.log('Synthetic housing'+gamePort+':48kits/2planters; separate fixture clock'+controlPort+'. No protected progress or real time changed.');
for(const signal of ['SIGINT','SIGTERM']as const)process.once(signal,()=>{control.close();void app.close().then(()=>pool.end()).then(()=>process.exit(0));});
