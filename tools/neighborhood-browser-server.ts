import{mkdirSync,writeFileSync}from'node:fs';
import{migrate}from'../server/db.ts';import{HOLLOW_INKWOOD_FRONT}from'../src/game/briar-hollow-room.ts';import{createTownServer}from'../server/http.ts';import{TownStore}from'../server/store.ts';import{NEIGHBOR_ROSTER,populateNeighborhoodFixture}from'./neighborhood-home-fixture.ts';
import{openBrowserDatabase}from'./browser-target.ts';
const {url,pool}=await openBrowserDatabase('ih2_neighborhood_browser',process.env.IH2_NEIGHBORHOOD_BROWSER_DATABASE_URL??process.env.IH2_BROWSER_DATABASE_URL);
await pool.query('drop schema if exists ih2 cascade;drop schema if exists ih2_meta cascade');await migrate(pool);const proof=await populateNeighborhoodFixture(pool,new TownStore(pool),url,Date.now());mkdirSync('test-results/server',{recursive:true});writeFileSync('test-results/server/neighborhood-browser-fixture.json',JSON.stringify(proof,null,2)+'\n');const woodlandResidents=[
 {id:'briar-rowan',name:'Briar Rowan'},{id:'briar-moss',name:'Briar Moss'},
];
const app=createTownServer({pool,secret:'isolated-neighborhood-browser-signing-key-088',port:4199,
 fixtureResidents:[...NEIGHBOR_ROSTER,...woodlandResidents],allowedOrigins:['http://127.0.0.1:4196']});
await pool.query("update ih2.bridge set contributed=target,phase='open',grandfathered=true where id=1");
for(const resident of woodlandResidents){
 await app.store.ensurePlayer(resident.id,resident.name);
 await app.store.savePosition(resident.id,{room:'trail',position:HOLLOW_INKWOOD_FRONT});
}await app.listen();console.log('Separate historical neighborhood fixture ready:25earned fictional homes/two blocks and one ordinary guest; no practice data used.');
for(const signal of['SIGTERM','SIGINT']as const)process.once(signal,()=>{void app.close().then(()=>pool.end()).then(()=>process.exit(0));});
