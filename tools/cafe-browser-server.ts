/** Browser-only current-café fixtures. Never targets protected practice/tour. */
import {migrate} from '../server/db.ts';import {createTownServer} from '../server/http.ts';
import {freshLowerProgress} from '../src/game/lower-pumpworks.ts';
import {LANDING_BENCH} from '../src/game/lower-pumpworks-room.ts';
import {newOrchard} from '../src/game/orchard.ts';
import {freshPumpworks} from '../src/game/pumpworks.ts';
import {openBrowserDatabase} from './browser-target.ts';
const {pool}=await openBrowserDatabase('ih2_cafe_browser');
if((await pool.query('select current_database() as name')).rows[0].name!=='ih2_cafe_browser')throw new Error('Wrong café fixture database.');
await pool.query('drop schema if exists ih2 cascade;drop schema if exists ih2_meta cascade');await migrate(pool);
const neighbors=[{id:'nearby-nell',name:'Nell'},{id:'nearby-box',name:'Box'},{id:'nearby-fern',name:'Fern'}] as const;
const favorResidents=[{id:'favor-clove',name:'Clove'},{id:'favor-rae',name:'Rae'},{id:'favor-finch',name:'Finch'}] as const;
const snackResident={id:'snack-quince',name:'Quince'};
const app=createTownServer({pool,secret:'isolated-cafe-browser-signing-key-111',port:4207,allowedOrigins:['http://127.0.0.1:4208'],
 fixtureResidents:[{id:'aster',name:'Aster'},{id:'bea',name:'Bea'},{id:'casey',name:'Casey'},...neighbors,...favorResidents,snackResident],
});
for(const neighbor of neighbors){
 await app.store.ensurePlayer(neighbor.id,neighbor.name);
 if(neighbor.name==='Fern')await app.store.savePosition(neighbor.id,{room:'workshop',position:{x:9,y:11}});
 else await app.store.savePosition(neighbor.id,{room:'square',position:{x:neighbor.name==='Nell'?23:25,y:25}});
}
for(const resident of favorResidents){
 const {workshop}=await app.store.ensurePlayer(resident.id,resident.name);
 if(resident.name==='Clove'){workshop.inventory.timber=3;workshop.inventory.supplies=2;}
 await pool.query('update ih2.players set workshop=$2 where id=$1',[resident.id,workshop]);
 await app.store.savePosition(resident.id,{room:'square',position:{x:30,y:resident.name==='Finch'?25:22}});
}
await app.store.ensurePlayer(snackResident.id,snackResident.name);
await app.store.savePosition(snackResident.id,{room:'pumpworks-depths',position:LANDING_BENCH.point});
await pool.query('update ih2.players set orchard=$2 where id=$1',[
 snackResident.id,{...newOrchard(),picked:4,packed:2,snacks:2},
]);
await pool.query('insert into ih2.field_outings (player_id,state) values($1,$2)',[
 snackResident.id,{...freshPumpworks(),rod:'equipped',oatcake:'used',satchel:'carried'},
]);
await pool.query('insert into ih2.lower_pumpworks_outings (player_id,progress) values($1,$2)',[
 snackResident.id,{...freshLowerProgress(),revision:1,health:5},
]);
await app.listen();
console.log('Dedicated café and nearby chat browser fixture API4207 with fictional residents.');
for(const s of ['SIGINT','SIGTERM'] as const)process.once(s,()=>{void app.close().then(()=>pool.end()).then(()=>process.exit(0));});
