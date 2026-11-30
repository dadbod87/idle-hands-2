/** Browser-only current-café fixtures. Never targets protected practice/tour. */
import {migrate} from '../server/db.ts';import {createTownServer} from '../server/http.ts';
import {openBrowserDatabase} from './browser-target.ts';
const {pool}=await openBrowserDatabase('ih2_cafe_browser');
if((await pool.query('select current_database() as name')).rows[0].name!=='ih2_cafe_browser')throw new Error('Wrong café fixture database.');
await pool.query('drop schema if exists ih2 cascade;drop schema if exists ih2_meta cascade');await migrate(pool);
const neighbors=[{id:'nearby-nell',name:'Nell'},{id:'nearby-box',name:'Box'},{id:'nearby-fern',name:'Fern'}] as const;
const app=createTownServer({pool,secret:'isolated-cafe-browser-signing-key-111',port:4207,allowedOrigins:['http://127.0.0.1:4208'],
 fixtureResidents:[{id:'aster',name:'Aster'},{id:'bea',name:'Bea'},{id:'casey',name:'Casey'},...neighbors],
});
for(const neighbor of neighbors){
 await app.store.ensurePlayer(neighbor.id,neighbor.name);
 if(neighbor.name==='Fern')await app.store.savePosition(neighbor.id,{room:'workshop',position:{x:9,y:11}});
 else await app.store.savePosition(neighbor.id,{room:'square',position:{x:neighbor.name==='Nell'?23:25,y:25}});
}
await app.listen();
console.log('Dedicated café and nearby chat browser fixture API4207 with fictional residents.');
for(const s of ['SIGINT','SIGTERM'] as const)process.once(s,()=>{void app.close().then(()=>pool.end()).then(()=>process.exit(0));});
