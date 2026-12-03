import {PIKE_ORDER_MS} from '../src/game/ditch-keeper-pike.ts';
import {FORGE_STOP,PUMPWORKS_DOOR} from '../src/game/pumpworks-room.ts';
import {MARKET_SHIRT_MS} from '../src/game/market-shirt.ts';
import {createOuting} from '../src/game/outing.ts';
import {MAUL_ORDER_MS} from '../src/game/gatekeeper-maul.ts';
import {BUCKLER_ORDER_MS} from '../src/game/wicket-buckler.ts';
import {RAIN_CAPE_MS} from '../src/game/rain-cape.ts';
/** Browser-only current-café fixtures. Never targets protected practice/tour. */
import {randomUUID} from 'node:crypto';
import {migrate} from '../server/db.ts';import {createTownServer} from '../server/http.ts';
import {DIAL_INTERVAL_MS} from '../src/game/collector-dial.ts';
import {STORAGE_LIMIT} from '../src/game/live-workshop.ts';
import {freshLowerProgress} from '../src/game/lower-pumpworks.ts';
import {LANDING_BENCH} from '../src/game/lower-pumpworks-room.ts';
import {newOrchard} from '../src/game/orchard.ts';
import {NOTICE_HANGING_MS,SEWING_TABLE,TAILOR_MS} from '../src/game/tailoring.ts';
import {FINISHING_MS} from '../src/game/trade-practice.ts';
import {WORKSHOP_COAT_MS} from '../src/game/workshop-coat.ts';
import {freshPumpworks} from '../src/game/pumpworks.ts';
import {FORGE_ORDER_MS} from '../src/game/forge-order.ts';
import {SURVEY_IDS} from '../src/game/fieldwork.ts';
import {openBrowserDatabase} from './browser-target.ts';
const {pool}=await openBrowserDatabase('ih2_cafe_browser');
if((await pool.query('select current_database() as name')).rows[0].name!=='ih2_cafe_browser')throw new Error('Wrong café fixture database.');
await pool.query('drop schema if exists ih2 cascade;drop schema if exists ih2_meta cascade');await migrate(pool);
const neighbors=[{id:'nearby-nell',name:'Nell'},{id:'nearby-box',name:'Box'},{id:'nearby-fern',name:'Fern'}] as const;
const favorResidents=[{id:'favor-clove',name:'Clove'},{id:'favor-rae',name:'Rae'},{id:'favor-finch',name:'Finch'}] as const;
const snackResident={id:'snack-quince',name:'Quince'};
const coatTailor={id:'coat-twill',name:'Twill'};
const coatStarter={id:'coat-hem',name:'Hem'};
const coatViewer={id:'coat-button',name:'Button'};
const capeTailor={id:'cape-purl',name:'Purl'};
const capeViewer={id:'cape-watch',name:'Watch'};
const galleryOwner={id:'gallery-frame',name:'Frame'};
const galleryVisitor={id:'gallery-guest',name:'Visitor'};
const salvageResident={id:'salvage-bram',name:'Bram'};
const dialResident={id:'rare-dial-cora',name:'Cora'};
const dialHouse={id:'dial-keeper',name:'Dial Keeper'};
const dialGuest={id:'dial-guest',name:'Dial Guest'};
const statsResident={id:'weapon-tilly',name:'Tilly'};
const forgeResident={id:'forge-mend',name:'Mend'};
const bucklerOwner={id:'buckler-reed',name:'Reed'};
const bucklerPeer={id:'buckler-knit',name:'Knit'};
const maulOwner={id:'maul-iron',name:'Iron'};
const maulPeer={id:'maul-elm',name:'Elm'};
const pondHomeowner={id:'pond-print-owner',name:'Bank Keeper'};
const pondHomeGuest={id:'pond-print-guest',name:'Bank Guest'};
const pikeOwner={id:'pike-point',name:'Point'};
const pikePeer={id:'pike-ash',name:'Ash'};
const bootsOwner={id:'mosswalk-briar',name:'Briar'};
const bootsPeer={id:'mosswalk-pip',name:'Pipwatch'};
const wearResidents=[{id:'worn-thread',name:'Thread',condition:2},{id:'broken-snap',name:'Snap',condition:0}];
const app=createTownServer({pool,secret:'isolated-cafe-browser-signing-key-111',port:4207,allowedOrigins:['http://127.0.0.1:4208'],
 fixtureResidents:[{id:'aster',name:'Aster'},{id:'bea',name:'Bea'},{id:'casey',name:'Casey'},...neighbors,...favorResidents,snackResident,coatTailor,coatStarter,coatViewer,capeTailor,capeViewer,galleryOwner,galleryVisitor,salvageResident,dialResident,dialHouse,dialGuest,statsResident,forgeResident,bucklerOwner,bucklerPeer,maulOwner,maulPeer,pikeOwner,pikePeer,pondHomeowner,pondHomeGuest,bootsOwner,bootsPeer,...wearResidents.map(({id,name})=>({id,name}))],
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
await app.store.ensurePlayer(coatTailor.id,coatTailor.name);
await app.store.savePosition(coatTailor.id,{room:'workshop',position:SEWING_TABLE.point});
await app.store.ensurePlayer(coatViewer.id,coatViewer.name);
await app.store.savePosition(coatViewer.id,{room:'square',position:{x:21,y:23}});
const sewingStarted=Date.now()-TAILOR_MS-FINISHING_MS-NOTICE_HANGING_MS-WORKSHOP_COAT_MS-1000;
const kerchiefReady=sewingStarted+TAILOR_MS,edgingReady=kerchiefReady+FINISHING_MS,hangingReady=edgingReady+NOTICE_HANGING_MS;
await pool.query(`insert into ih2.tailored_kerchiefs(player_id,started_at,ready_at,collected_at,worn,dye,tie,edging_started_at,
 edging_ready_at,edging_collected_at,gold_edge,hanging_started_at,hanging_ready_at,hanging_collected_at,workshop_coat)
 values($1,$2,$3,$3,'fern','fern','wrap',$3,$4,$4,true,$4,$5,$5,$6)`,[
 coatTailor.id,sewingStarted,kerchiefReady,edgingReady,hangingReady,
 {startedAt:hangingReady,readyAt:hangingReady+WORKSHOP_COAT_MS,collectedAt:null,dye:'reed',wear:false},
]);
await pool.query('insert into ih2.field_outings (player_id,state) values($1,$2)',[
 coatTailor.id,{...freshPumpworks(),revision:1,rod:'packed',vest:'equipped',satchel:'carried'},
]);
const newOrder=await app.store.ensurePlayer(coatStarter.id,coatStarter.name);
await app.store.savePosition(coatStarter.id,{room:'workshop',position:SEWING_TABLE.point});
newOrder.workshop.inventory.supplies=2;
await pool.query('update ih2.players set workshop=$2 where id=$1',[coatStarter.id,newOrder.workshop]);
await pool.query(`insert into ih2.tailored_kerchiefs(player_id,started_at,ready_at,collected_at,edging_started_at,edging_ready_at,
 edging_collected_at,hanging_started_at,hanging_ready_at,hanging_collected_at)
 values($1,$2,$3,$3,$3,$4,$4,$4,$5,$5)`,[coatStarter.id,sewingStarted,kerchiefReady,edgingReady,hangingReady]);
await app.store.ensurePlayer(capeTailor.id,capeTailor.name);
await app.store.savePosition(capeTailor.id,{room:'workshop',position:SEWING_TABLE.point});
await app.store.ensurePlayer(capeViewer.id,capeViewer.name);
await app.store.savePosition(capeViewer.id,{room:'square',position:{x:21,y:23}});
await pool.query(`insert into ih2.tailored_kerchiefs(player_id,started_at,ready_at,collected_at,worn,dye,tie,edging_started_at,
 edging_ready_at,edging_collected_at,hanging_started_at,hanging_ready_at,hanging_collected_at,workshop_coat,rain_cape)
 values($1,$2,$3,$3,'fern','fern','wrap',$3,$4,$4,$4,$5,$5,$6,$7)`,[
 capeTailor.id,sewingStarted,kerchiefReady,edgingReady,hangingReady,
 {startedAt:hangingReady,readyAt:hangingReady+WORKSHOP_COAT_MS,collectedAt:hangingReady+WORKSHOP_COAT_MS,dye:'reed',wear:true},
 {startedAt:edgingReady,readyAt:edgingReady+RAIN_CAPE_MS,collectedAt:null,dye:'storm',wear:false},
]);
await pool.query('insert into ih2.field_outings (player_id,state) values($1,$2)',[
 capeTailor.id,{...freshPumpworks(),revision:1,rod:'packed',vest:'equipped',satchel:'carried'},
]);
const gallery=await app.store.ensurePlayer(galleryOwner.id,galleryOwner.name);
await app.store.ensurePlayer(galleryVisitor.id,galleryVisitor.name);
await pool.query('update ih2.players set workshop=$2 where id=$1',[
 galleryOwner.id,{...gallery.workshop,sketches:SURVEY_IDS},
]);
await pool.query(`insert into ih2.tailored_kerchiefs(player_id,started_at,ready_at,collected_at,edging_started_at,edging_ready_at,
 edging_collected_at,hanging_started_at,hanging_ready_at,hanging_collected_at)
 values($1,$2,$3,$3,$3,$4,$4,$4,$5,$5)`,[galleryOwner.id,sewingStarted,kerchiefReady,edgingReady,hangingReady]);
const galleryPlot=await pool.query('insert into ih2.plots(owner_id,level,placements) values($1,2,$2) returning id::text',
 [galleryOwner.id,gallery.workshop.placements]);
const galleryHome={room:'home-expanded',homePlotId:galleryPlot.rows[0].id,position:{x:18.5,y:7.5}} as const;
await app.store.savePosition(galleryOwner.id,galleryHome);
await app.store.savePosition(galleryVisitor.id,galleryHome);
await app.store.ensurePlayer(salvageResident.id,salvageResident.name);
await app.store.savePosition(salvageResident.id,{room:'pumpworks-sluice',position:{x:25.5,y:14.85}});
await pool.query('insert into ih2.field_outings (player_id,state) values($1,$2)',[
 salvageResident.id,{...freshPumpworks(),revision:1,rod:'equipped',oatcake:'used',satchel:'carried'},
]);
await pool.query('insert into ih2.lower_pumpworks_outings (player_id,progress) values($1,$2)',[
 salvageResident.id,{...freshLowerProgress(),revision:1,collectorCleared:true,collectorClaim:randomUUID(),
  rematchSalvage:{ready:true,lastClaim:null}},
]);
const dialOwner=await app.store.ensurePlayer(dialResident.id,dialResident.name);
dialOwner.workshop.inventory.scrap=STORAGE_LIMIT;
await pool.query('update ih2.players set workshop=$2 where id=$1',[dialResident.id,dialOwner.workshop]);
await app.store.savePosition(dialResident.id,{room:'pumpworks-sluice',position:{x:25.5,y:14.85}});
const lastEligibleWin=Date.now()-1000;
await pool.query('insert into ih2.lower_pumpworks_outings (player_id,progress) values($1,$2)',[
 dialResident.id,{...freshLowerProgress(),revision:1,collectorCleared:true,collectorClaim:randomUUID(),
  rematchSalvage:{ready:true,lastClaim:null},
  collectorDial:{version:1,wins:Array.from({length:5},(_,i)=>({encounter:randomUUID(),at:lastEligibleWin-(4-i)*DIAL_INTERVAL_MS,outcome:'note'}))}},
]);
const dialHomeowner=await app.store.ensurePlayer(dialHouse.id,dialHouse.name);
await app.store.ensurePlayer(dialGuest.id,dialGuest.name);
const dialHousePlot=(await pool.query('insert into ih2.plots(owner_id,level,placements) values($1,2,$2) returning id::text',
 [dialHouse.id,dialHomeowner.workshop.placements])).rows[0].id;
const dialHomePosition={room:'home-expanded',homePlotId:dialHousePlot,position:{x:18.5,y:7.5}} as const;
await app.store.savePosition(dialHouse.id,dialHomePosition);
await app.store.savePosition(dialGuest.id,dialHomePosition);
await pool.query('insert into ih2.lower_pumpworks_outings (player_id,progress) values($1,$2)',[
 dialHouse.id,{...freshLowerProgress(),revision:1,collectorCleared:true,collectorClaim:randomUUID(),
  collectorDial:{version:1,wins:[{encounter:randomUUID(),at:lastEligibleWin,outcome:'drop'}]}},
]);
const pondHome=await app.store.ensurePlayer(pondHomeowner.id,pondHomeowner.name);
await app.store.ensurePlayer(pondHomeGuest.id,pondHomeGuest.name);
await pool.query('update ih2.players set pond_watch=$2 where id=$1',[pondHomeowner.id,{
 version:1,recorded:['pond-reeds','pond-water','pond-bank'],
}]);
const pondHomePlot=(await pool.query('insert into ih2.plots(owner_id,level,placements) values($1,2,$2) returning id::text',
 [pondHomeowner.id,pondHome.workshop.placements])).rows[0].id;
const pondHomePosition={room:'home-expanded',homePlotId:pondHomePlot,position:{x:9,y:11}} as const;
await app.store.savePosition(pondHomeowner.id,pondHomePosition);
await app.store.savePosition(pondHomeGuest.id,pondHomePosition);
for(const resident of wearResidents){
 await app.store.ensurePlayer(resident.id,resident.name);
 await app.store.savePosition(resident.id,{room:'pumpworks',position:{x:4.4,y:9.2}});
 await pool.query('insert into ih2.field_outings (player_id,state) values($1,$2)',[
  resident.id,{...freshPumpworks(),revision:1,rod:'equipped',vest:'equipped',satchel:'carried',
   armorCondition:{padded:{current:resident.condition,ceiling:24}}},
 ]);
}
for(const [resident,x] of [[bucklerOwner,20],[bucklerPeer,21]] as const){
 await app.store.ensurePlayer(resident.id,resident.name);
 await app.store.savePosition(resident.id,{room:'square',position:{x,y:23}});
}
const shirtStarted=Date.now()-MARKET_SHIRT_MS-1000;
const bucklerStarted=Date.now()-BUCKLER_ORDER_MS-2000;
await pool.query('insert into ih2.field_outings (player_id,state) values($1,$2)',[
 bucklerOwner.id,{...freshPumpworks(),revision:1,rod:'equipped',bow:'packed',satchel:'carried',
 forge:{startedAt:bucklerStarted-FORGE_ORDER_MS,readyAt:bucklerStarted,phase:'packed'},
 buckler:{startedAt:bucklerStarted,readyAt:bucklerStarted+BUCKLER_ORDER_MS,phase:'packed'}},
]);
for(const [resident,x] of [[maulOwner,20],[maulPeer,21]] as const){
 await app.store.ensurePlayer(resident.id,resident.name);
 await app.store.savePosition(resident.id,{room:'square',position:{x,y:23}});
}
const maulStarted=Date.now()-MAUL_ORDER_MS-2000;
await pool.query('insert into ih2.field_outings (player_id,state) values($1,$2)',[
 maulOwner.id,{...freshPumpworks(),revision:1,rod:'equipped',maul:'packed',satchel:'carried',reported:true,cleared:true,
 forge:{startedAt:maulStarted-FORGE_ORDER_MS,readyAt:maulStarted,phase:'packed'},
 maulOrder:{startedAt:maulStarted,readyAt:maulStarted+MAUL_ORDER_MS}},
]);
const pikeReady=Date.now()-2_000;
const pikeStarted=pikeReady-PIKE_ORDER_MS;
const pikeResident=await app.store.ensurePlayer(pikeOwner.id,pikeOwner.name);
const pikeCarpentry=pikeResident.workshop.carpentry;
pikeCarpentry.lessonAt=pikeCarpentry.observedAt;
pikeCarpentry.saw={owned:true,equipped:false};
pikeCarpentry.pine={...pikeCarpentry.pine,gathered:1,spent:1};
pikeCarpentry.pikePine=1;
await pool.query('update ih2.players set workshop=$2 where id=$1',[pikeOwner.id,pikeResident.workshop]);
await app.store.savePosition(pikeOwner.id,{room:'pumpworks',position:FORGE_STOP.point});
await app.store.ensurePlayer(pikePeer.id,pikePeer.name);
await app.store.savePosition(pikePeer.id,{room:'square',position:{x:PUMPWORKS_DOOR.point.x+1,y:PUMPWORKS_DOOR.point.y}});
await pool.query('insert into ih2.field_outings (player_id,state) values($1,$2)',[
 pikeOwner.id,{...freshPumpworks(),revision:1,rod:'equipped',satchel:'carried',reported:true,cleared:true,
 forge:{startedAt:pikeStarted-BUCKLER_ORDER_MS-FORGE_ORDER_MS,readyAt:pikeStarted-BUCKLER_ORDER_MS,phase:'packed'},
 pikeOrder:{startedAt:pikeStarted,readyAt:pikeReady},
 buckler:{startedAt:pikeStarted-BUCKLER_ORDER_MS,readyAt:pikeStarted,phase:'equipped'}},
]);
for(const [resident,x] of [[bootsOwner,20],[bootsPeer,21]] as const){
 await app.store.ensurePlayer(resident.id,resident.name);
 await app.store.savePosition(resident.id,{room:'square',position:{x,y:23}});
}
await pool.query(`insert into ih2.tailored_kerchiefs(player_id,started_at,ready_at,collected_at,worn,market_shirt)
 values($1,$2,$3,$3,'none',$4)`,[
 bootsOwner.id,shirtStarted-TAILOR_MS,shirtStarted,
 {startedAt:shirtStarted,readyAt:shirtStarted+MARKET_SHIRT_MS,collectedAt:null,wear:false},
]);

const bootLearned=Date.now()-500;
await pool.query('insert into ih2.outings (player_id,state) values($1,$2)',[
 bootsOwner.id,{...createOuting(bootLearned),runs:2,revision:12,journal:[
  {id:randomUUID(),variant:'wind',route:'main',finishedAt:bootLearned-1},
  {id:randomUUID(),variant:'soft-bank',route:'detour',finishedAt:bootLearned},
 ]},
]);
await pool.query('insert into ih2.lower_pumpworks_outings (player_id,progress) values($1,$2)',[
 bootsOwner.id,{...freshLowerProgress(),revision:2,collectorCleared:true,collectorClaim:randomUUID(),
  crawlerCleared:true,archiveClaim:randomUUID()},
]);
await pool.query('insert into ih2.field_outings (player_id,state) values($1,$2)',[
 bootsOwner.id,{...freshPumpworks(),revision:1,rod:'equipped',bow:'packed',staff:'packed',blade:'packed',maul:'packed',
  vest:'equipped',satchel:'carried',reported:true,cleared:true,
  forge:{startedAt:maulStarted-BUCKLER_ORDER_MS-FORGE_ORDER_MS,readyAt:maulStarted-BUCKLER_ORDER_MS,phase:'packed'},
  buckler:{startedAt:maulStarted-BUCKLER_ORDER_MS,readyAt:maulStarted,phase:'packed'},
  maulOrder:{startedAt:maulStarted,readyAt:maulStarted+MAUL_ORDER_MS}},
]);
const mender=await app.store.ensurePlayer(forgeResident.id,forgeResident.name);
mender.workshop.inventory.scrap=2;
await pool.query('update ih2.players set workshop=$2 where id=$1',[forgeResident.id,mender.workshop]);
await app.store.savePosition(forgeResident.id,{room:'pumpworks',position:{x:4.4,y:9.2}});
const readyAt=Date.now()-1000;
await pool.query('insert into ih2.field_outings (player_id,state) values($1,$2)',[
 forgeResident.id,{...freshPumpworks(),revision:1,rod:'equipped',satchel:'carried',
  forge:{phase:'equipped',startedAt:readyAt-FORGE_ORDER_MS,readyAt},armorCondition:{riveted:{current:20,ceiling:100}}},
]);
await app.store.ensurePlayer(statsResident.id,statsResident.name);
await app.store.savePosition(statsResident.id,{room:'pumpworks',position:{x:4.4,y:9.2}});
await pool.query('insert into ih2.field_outings (player_id,state) values($1,$2)',[
 statsResident.id,{...freshPumpworks(),revision:1,rod:'equipped',bow:'packed',staff:'packed',blade:'packed',satchel:'carried',
  cleared:true,reported:true,
  training:{strength:0,dexterity:2},weaponPractice:{rod:22,bow:11}},
]);
await app.listen();
console.log('Dedicated café and nearby chat browser fixture API4207 with fictional residents.');
for(const s of ['SIGINT','SIGTERM'] as const)process.once(s,()=>{void app.close().then(()=>pool.end()).then(()=>process.exit(0));});
