import {PIKE_ORDER_MS} from '../src/game/ditch-keeper-pike.ts';
import {FORGE_ORDER_MS} from '../src/game/forge-order.ts';
import {migrate} from '../server/db.ts';
import {createTownServer} from '../server/http.ts';
import {openBrowserDatabase} from './browser-target.ts';
import {COMMONS_STOPS} from '../src/game/town-expansion.ts';
import {ORCHARD_STOPS,newOrchard} from '../src/game/orchard.ts';
import {PUMPWORKS_DOOR,PUMPWORKS_ROOM} from '../src/game/pumpworks-room.ts';
import {freshPumpworks} from '../src/game/pumpworks.ts';
import {wieldWeapon,type FieldWeapon} from '../src/game/field-weapons.ts';
import {prepareTradeBrowserFixture,TRADE_BROWSER_RESIDENTS} from './trade-browser-fixture.ts';
const {pool}=await openBrowserDatabase();
await pool.query('drop schema if exists ih2 cascade; drop schema if exists ih2_meta cascade');await migrate(pool);
const riverPinOwner={id:'river-pebble',name:'Pebble'};
const riverPinPeer={id:'river-brook',name:'Brookwatch'};
const pondResident={id:'pond-kettle',name:'Kettle'};
const riverResidents=[{id:'river-purl',name:'Purlbank'},{id:'river-rill',name:'Rill'},riverPinOwner,riverPinPeer];
const orchardResidents=[{id:'orchard-sorrel',name:'Sorrel'},{id:'orchard-flint',name:'Flint'}];
const parcelResidents=[{id:'parcel-fern',name:'Fern'},{id:'parcel-cedar',name:'Cedar'}];
const archiveResidents=[
 {id:'depth-fixture-juniper',name:'Juniper',weapon:'rod'},
 {id:'depth-fixture-fir',name:'Fir',weapon:'bow'},
 {id:'depth-fixture-hemlock',name:'Hemlock',weapon:'staff'},
 {id:'depth-fixture-elder',name:'Elder',weapon:'pike'},
] satisfies Array<{id:string;name:string;weapon:FieldWeapon}>;
const bladeResident={id:'depth-fixture-sedge',name:'Sedge'};
const depthResidents=[{id:'depth-fixture-hazel',name:'Hazel'},{id:'depth-fixture-birch',name:'Birch'},{id:'depth-fixture-cypress',name:'Cypress'},
 ...archiveResidents.map(({id,name})=>({id,name})),bladeResident];
const fieldResidents=[{id:'field-tamsin',name:'Tamsin'},{id:'field-milo',name:'Milo'}];
const app=createTownServer({pool,secret:'isolated-browser-fixture-signing-key-040',port:4197,fixtureResidents:[...depthResidents,...TRADE_BROWSER_RESIDENTS,...fieldResidents,...orchardResidents,...riverResidents,pondResident,...parcelResidents,{id:'outing-walker',name:'Wren'},{id:'craft-maker',name:'Ivy'},{id:'receipt-maker',name:'Mira'},{id:'receipt-other',name:'Sol'},{id:'aster',name:'Aster'},{id:'bea',name:'Bea'},{id:'casey',name:'Casey'},{id:'drew',name:'Drew'},{id:'pine-maker',name:'Ember'},{id:'pine-visitor',name:'Finch'},{id:'clarity-gardener',name:'Rowan'},{id:'post-maker',name:'Jules'},{id:'post-visitor',name:'Kit'},{id:'box-owner',name:'Robin'},{id:'box-visitor',name:'Vale'},{id:'workroom-owner',name:'Lark'},{id:'workroom-visitor',name:'Moss'}]});
for(const[id,name]of [['aster','Aster'],['bea','Bea'],['casey','Casey']]){const snapshot=await app.store.ensurePlayer(id,name);const state=snapshot.workshop;state.bridgeKits=48;state.owned.planter=2;await pool.query('update ih2.players set workshop=$2 where id=$1',[id,state]);}
await app.store.ensurePlayer(pondResident.id,pondResident.name);
const pond=COMMONS_STOPS.find(stop=>stop.id==='commons-pond')!;
await app.store.savePosition(pondResident.id,{room:'square',position:pond.point});
const riverWalk=COMMONS_STOPS.find(stop=>stop.id==='commons-riverwalk')!;
for(const {id,name} of riverResidents){
 await app.store.ensurePlayer(id,name);
 await app.store.savePosition(id,{room:'square',position:riverWalk.point});
}
await pool.query('update ih2.players set river_survey=$2 where id=$1',[riverPinOwner.id,{
 version:1,recorded:['reeds','bridge'],cast:{spot:'riffle',readyAt:Date.now()-1_000},
}]);
for(const {id,name} of orchardResidents){
 await app.store.ensurePlayer(id,name);
 await pool.query('update ih2.players set position=$2 where id=$1',[id,{room:'square',position:ORCHARD_STOPS[0].point}]);
}
for(const {id,name} of parcelResidents){
 await app.store.ensurePlayer(id,name);
 const pantry=id==='parcel-fern'?{...newOrchard(),picked:2,packed:1,snacks:1}:null;
 await pool.query('update ih2.players set position=$2,orchard=$3 where id=$1',[id,{room:'square',position:{x:30,y:22}},pantry]);
}
for(const {id,name} of [...fieldResidents,...depthResidents]){
 await app.store.ensurePlayer(id,name);
 await app.store.savePosition(id,{room:'square',position:PUMPWORKS_DOOR.point});
}
for(const {id,weapon} of archiveResidents){
 await app.store.savePosition(id,{room:'pumpworks-depths',position:{x:45.7,y:24.1}});
 const pikeReady=Date.now()-2_000,pikeStarted=pikeReady-PIKE_ORDER_MS;
 const state={...freshPumpworks(),rod:'equipped' as const,oatcake:'packed',satchel:'carried',
  ...(weapon==='pike'?{pike:'packed' as const,reported:true,cleared:true,
   pikeOrder:{startedAt:pikeStarted,readyAt:pikeReady},
   forge:{startedAt:pikeStarted-FORGE_ORDER_MS,readyAt:pikeStarted,phase:'packed'}}:{})};
 await pool.query('insert into ih2.field_outings (player_id,state) values($1,$2)',[
  id,{...state,...wieldWeapon(state,weapon)},
 ]);
}
const surveyLocker=PUMPWORKS_ROOM.stops.find(stop=>stop.id==='pumpworks-locker')!;
await app.store.savePosition(bladeResident.id,{room:'pumpworks',position:surveyLocker.point});
await pool.query('insert into ih2.field_outings (player_id,state) values($1,$2)',[
 bladeResident.id,{...freshPumpworks(),rod:'equipped',oatcake:'packed',satchel:'carried',cleared:true,reported:true},
]);
await prepareTradeBrowserFixture(pool,app.store,Date.now());
await app.listen();console.log('Browser-only synthetic fixtures ready: Aster/Bea/Casey start with48 bridge kits and2 planters; Drew is created on login with ordinary zero-progress defaults. Not a live economy.');
for(const signal of ['SIGTERM','SIGINT'] as const)process.once(signal,()=>{void app.close().then(()=>pool.end()).then(()=>process.exit(0));});
