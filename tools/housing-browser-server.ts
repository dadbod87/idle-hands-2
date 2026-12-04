import {RECOVERY_WINDOW_MS} from '../src/game/lower-recovery.ts';
import {LANTERN_MS} from '../src/game/field-lantern.ts';
import {RIVER_GAUGES} from '../src/game/river-crew.ts';
import {MARKET_SHELTER} from '../src/game/market-shelter.ts';
import {FIELD_DRESSING_TIME} from '../src/game/field-dressing.ts';
import {JERKIN_ORDER_MS,newJerkinCondition} from '../src/game/hedgehide-jerkin.ts';
import {MOSSBANK_AWARDS} from '../src/game/mossbank.ts';
import {STORMGLASS_ORDER_MS} from '../src/game/stormglass-caster.ts';
import {applyWorkshop,createWorkshop,RECIPES,type WorkshopCommand} from '../src/game/live-workshop.ts';
import {newPlateCondition,PLATE_HOUR} from '../src/game/sluicekeepers-plate.ts';
import {randomUUID} from 'node:crypto';
import {NOTICE_HANGING_MS,SEWING_TABLE,TAILOR_MS} from '../src/game/tailoring.ts';
import {FINISHING_MS} from '../src/game/trade-practice.ts';
import {WORKSHOP_COAT_MS} from '../src/game/workshop-coat.ts';
import {MARKET_SHIRT_MS} from '../src/game/market-shirt.ts';
/** Explicit disposable fixture. No route/clock override is registered in the game server. */
import{migrate}from'../server/db.ts';import{createTownServer}from'../server/http.ts';import{createServer}from'node:http';
import{openBrowserDatabase}from'./browser-target.ts';
import {PIKE_ORDER_MS} from '../src/game/ditch-keeper-pike.ts';
import {BUCKLER_ORDER_MS} from '../src/game/wicket-buckler.ts';
import {FORGE_ORDER_MS} from '../src/game/forge-order.ts';
import {COMMONS_STOPS} from '../src/game/town-expansion.ts';
import {wieldWeapon} from '../src/game/field-weapons.ts';
import {FORGE_STOP,PUMPWORKS_DOOR,PUMPWORKS_SAFE_BENCH} from '../src/game/pumpworks-room.ts';
import {freshPumpworks,pumpworksRecordSchema} from '../src/game/pumpworks.ts';
import {freshLowerProgress} from '../src/game/lower-pumpworks.ts';
import {COLLECTOR_BELL,LANDING_BENCH,LOWER_ROOMS} from '../src/game/lower-pumpworks-room.ts';
import {OUTING_STOPS,createOuting} from '../src/game/outing.ts';
import {worlds} from '../src/game/world.ts';
import {VALLEY_PRESS_AWARD} from '../src/game/valley-print.ts';
const extraResidents=[{id:'dove',name:'Dove'},{id:'rowan',name:'Rowan'},{id:'linn',name:'Linn'}];
const riverPinOwner={id:'river-pebble',name:'Pebble'};
const riverPinPeer={id:'river-brook',name:'Brookwatch'};
const nightLanternResident={id:'night-lantern-ida',name:'Night Clerk'};
const homeJournalResident={id:'home-journal-hollis',name:'Hollis'};
const pondResident={id:'pond-kettle',name:'Kettle'};
const riverRunnerOwner={id:'river-runner',name:'Reed Weaver'};
const riverResidents=[{id:'river-purl',name:'Purlbank'},{id:'river-rill',name:'Bankside'},riverPinOwner,riverPinPeer,riverRunnerOwner];
const trouserTailor={id:'trousers-twill',name:'Twillmark'};
const trouserVisitor={id:'trousers-hem',name:'Hemlock Row'};
const gloveOwner={id:'glove-copper',name:'Copper Heddle'};
const gloveObserver={id:'glove-weft',name:'Quiet Weft'};
const apronOwner={id:'apron-birch',name:'Birch Ledger'};
const plateOwner={id:'plate-gasket',name:'Gasket'};
const repeaterOwner={id:'repeater-sprocket',name:'Sprocket'};
const casterOwner={id:'caster-rill',name:'Millrace'};
const casterFighter={id:'caster-sleet',name:'Sleet'};
const platePeer={id:'plate-hetty',name:'Hetty'};
const plateFighter={id:'plate-barrel',name:'Barrel'};
const jerkinFighter={id:'jerkin-hazel',name:'Hazel Brace'};
const plateService={id:'plate-service',name:'Copper Needle'};
const jerkinService={id:'jerkin-service',name:'Hedge Pocket'};
const dressingTailor={id:'field-dressing-tailor',name:'Bramble Stitch'};
const marketMaker={id:'market-maker-finch',name:'Market Finch'};
const marketGuest={id:'market-guest-ivy',name:'Market Ivy'};
const annexSurveyor={id:'annex-surveyor',name:'Surveyor Avery'};
const annexVisitor={id:'annex-visitor',name:'Surveyor Fern'};
const upstreamCrew={id:'crew-upstream',name:'Upstream Rowan'};
const downstreamCrew={id:'crew-downstream',name:'Downstream Fern'};
const pikeCombatResident={id:'depth-fixture-elder',name:'Elder'};
const pondHomeowner={id:'pond-print-owner',name:'Bank Keeper'};
const pondHomeGuest={id:'pond-print-guest',name:'Bank Guest'};
const pikeOwner={id:'pike-point',name:'Point'};
const pikePeer={id:'pike-ash',name:'Ash'};
const recoveryResident={id:'depth-fixture-tern',name:'Tern'};
const dressingRunner={id:'depth-dressing-runner',name:'Dressing Runner'};
const satchelResidents=[
 {id:'field-cattail',name:'Cattail',expired:false},
 {id:'field-rill',name:'Rill',expired:true},
];
const review=process.env.IH2_HOUSING_REVIEW==='1',apiPort=review?4240:4230,controlPort=review?4242:4232,gamePort=review?4241:4231;
const {pool}=await openBrowserDatabase(review?'ih2_housing_review':'ih2_housing_browser');
await pool.query('drop schema if exists ih2 cascade;drop schema if exists ih2_meta cascade');await migrate(pool);
let offset=0;const now=()=>Date.now()+offset;const app=createTownServer({pool,secret:'isolated-housing-browser-synthetic-key-116',port:apiPort,now,fixtureResidents:[{id:'aster',name:'Aster'},{id:'bea',name:'Bea'},{id:'casey',name:'Casey'},{id:'drew',name:'Drew'},recoveryResident,dressingRunner,pikeOwner,pikePeer,pikeCombatResident,trouserTailor,trouserVisitor,gloveOwner,gloveObserver,apronOwner,plateOwner,platePeer,plateFighter,jerkinFighter,plateService,jerkinService,dressingTailor,marketMaker,marketGuest,annexSurveyor,annexVisitor,upstreamCrew,downstreamCrew,repeaterOwner,casterOwner,casterFighter,pondHomeowner,pondHomeGuest,pondResident,homeJournalResident,nightLanternResident,...riverResidents,...extraResidents,...satchelResidents.map(({id,name})=>({id,name}))],allowedOrigins:['http://127.0.0.1:'+gamePort]});
for(const id of ['aster','bea']){const s=await app.store.ensurePlayer(id,id==='aster'?'Aster':'Bea');s.workshop.bridgeKits=48;s.workshop.owned.planter=2;await pool.query('update ih2.players set workshop=$2 where id=$1',[id,s.workshop]);}
// A fictional resident who already earned the pattern. The browser performs the actual work and placement.
const linn=await app.store.ensurePlayer('linn','Linn');
linn.workshop.owned.planter=1;
await pool.query('update ih2.players set workshop=$2 where id=$1',['linn',linn.workshop]);
await pool.query('insert into ih2.quest_awards(player_id,quest_id,content_version) values($1,$2,1)',['linn',VALLEY_PRESS_AWARD]);
await pool.query('insert into ih2.plots(owner_id,level,placements) values($1,1,$2)',['linn',linn.workshop.placements]);
await app.store.savePosition('linn',{room:'workshop',position:worlds.workshop.stops.find(site=>site.id==='bench')!.point});
// Keep the actual sewing commands under test. Only the prior fictional repairs and materials are seeded.
const dove=await app.store.ensurePlayer('dove','Dove');
dove.workshop.inventory.scrap=2;
dove.workshop.inventory.supplies=4;
await pool.query('update ih2.players set workshop=$2 where id=$1',['dove',dove.workshop]);
const observedAt=now();
await pool.query('insert into ih2.outings(player_id,state) values($1,$2)',['dove',{
 ...createOuting(observedAt),runs:2,revision:14,journal:[
  {id:'dove-wind',variant:'wind',route:'main',finishedAt:observedAt},
  {id:'dove-bank',variant:'soft-bank',route:'detour',finishedAt:observedAt},
 ],
}]);
await app.store.savePosition('dove',{room:'square',position:OUTING_STOPS[0].point});
await app.store.ensurePlayer('rowan','Rowan');
await app.store.savePosition('rowan',{room:'square',position:worlds.workshop.stops.find(site=>site.id==='door')!.arrival!});
// The primary browser roster is full. Keep this independent encounter here.
await app.store.ensurePlayer(recoveryResident.id,recoveryResident.name);
await app.store.savePosition(recoveryResident.id,{room:LOWER_ROOMS[0],position:LANDING_BENCH.point});
await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[recoveryResident.id,{
 ...freshPumpworks(),rod:'equipped',satchel:'carried',oatcake:'packed',
}]);
await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2)',[
 recoveryResident.id,{...freshLowerProgress(),revision:1,health:1},
]);
for(const {id,name,expired} of satchelResidents){
 await app.store.ensurePlayer(id,name);
 await app.store.savePosition(id,{room:'square',position:PUMPWORKS_DOOR.point});
 // Leave room for the housing suite's shared clock advances.
 const satchelRecoverBy=now()+(expired?-1000:72*3600_000);
 await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[
  id,{...freshPumpworks(),revision:3,rod:'equipped',oatcake:'packed',satchel:'at-pump',satchelRecoverBy},
 ]);
}
// These scenarios use the spacious housing fixture to keep the primary practice roster at its limit.
await app.store.ensurePlayer(pondResident.id,pondResident.name);
const pond=COMMONS_STOPS.find(stop=>stop.id==='commons-pond')!;
await app.store.savePosition(pondResident.id,{room:'square',position:pond.point});
const riverWalk=COMMONS_STOPS.find(stop=>stop.id==='commons-riverwalk')!;
for(const {id,name} of riverResidents){
 await app.store.ensurePlayer(id,name);
 await app.store.savePosition(id,{room:'square',position:riverWalk.point});
}
await pool.query('update ih2.players set river_survey=$2 where id=$1',[riverPinOwner.id,{
 version:1,recorded:['reeds','bridge'],cast:{spot:'riffle',readyAt:now()-1_000},
}]);
const runnerMaker=await app.store.snapshot(riverRunnerOwner.id);
const planterAt=now()-10_000;
let runnerBench=createWorkshop(planterAt);
runnerBench.inventory={scrap:3,timber:4,supplies:3};
for(const [intent,at] of [
 [{kind:'craft',recipe:'planter'},planterAt],
 [{kind:'claim'},planterAt+5000],
 [{kind:'place',prop:'planter',slot:'south-west'},planterAt+6000],
] as const){
 const result=applyWorkshop(runnerBench,{...intent,id:randomUUID(),expectedRevision:runnerBench.revision},at);
 if(!result.ok)throw Error('The river furnishing fixture needs a placed starter planter: '+result.message);
 runnerBench=result.state;
}
await pool.query('update ih2.players set workshop=$2,river_survey=$3 where id=$1',[runnerMaker.playerId,runnerBench,{
 version:1,recorded:['reeds','bridge'],cast:{spot:'riffle',readyAt:now()-1_000},
}]);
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
const pikeReady=now()-2_000;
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
await app.store.ensurePlayer(pikeCombatResident.id,pikeCombatResident.name);
await app.store.savePosition(pikeCombatResident.id,{room:'pumpworks-depths',position:{x:45.7,y:24.1}});
const pikeGear={...freshPumpworks(),rod:'equipped',oatcake:'packed',satchel:'carried',reported:true,cleared:true,
 pike:'packed',pikeOrder:{startedAt:pikeStarted,readyAt:pikeReady},
 forge:{startedAt:pikeStarted-FORGE_ORDER_MS,readyAt:pikeStarted,phase:'packed'}} as const;
await pool.query('insert into ih2.field_outings (player_id,state) values($1,$2)',[
 pikeCombatResident.id,{...pikeGear,...wieldWeapon(pikeGear,'pike')},
]);
// Seed the prior wardrobe and ongoing ordinary job. The tests use real sewing commands for the trousers.
const tailor=await app.store.ensurePlayer(trouserTailor.id,trouserTailor.name);
const priorCut=now()-TAILOR_MS-MARKET_SHIRT_MS-1000;
const started=tailor.workshop.observedAt-60_000;
const kitCost=RECIPES['bridge-kit'].cost,planterCost=RECIPES.planter.cost;
let tailorBench=createWorkshop(started);
tailorBench.inventory={
 scrap:kitCost.scrap+planterCost.scrap,timber:kitCost.timber+planterCost.timber,
 supplies:kitCost.supplies+planterCost.supplies,
};
const prepareTailor=(intent:object,at:number)=>{
 const result=applyWorkshop(tailorBench,{
  ...intent,id:randomUUID(),expectedRevision:tailorBench.revision,
 } as WorkshopCommand,at);
 if(!result.ok)throw Error('The fictional tailoring resident needs a valid ordinary job: '+result.message);
 tailorBench=result.state;
};
prepareTailor({kind:'craft',recipe:'planter'},started);
const claimedAt=tailorBench.job!.readyAt;
prepareTailor({kind:'claim'},claimedAt);
prepareTailor({kind:'place',prop:'planter',slot:'north-west'},claimedAt);
prepareTailor({kind:'craft',recipe:'bridge-kit'},tailor.workshop.observedAt);
await pool.query('update ih2.players set workshop=$2,worn_mosswalk_boots=true where id=$1',[trouserTailor.id,tailorBench]);
await pool.query(`insert into ih2.tailored_kerchiefs(player_id,started_at,ready_at,collected_at,worn,market_shirt)
 values($1,$2,$3,$3,'none',$4)`,[trouserTailor.id,priorCut,priorCut+TAILOR_MS,{
  startedAt:priorCut+TAILOR_MS,readyAt:priorCut+TAILOR_MS+MARKET_SHIRT_MS,
  collectedAt:priorCut+TAILOR_MS+MARKET_SHIRT_MS,wear:true,dye:'moss',
 }]);
await pool.query('insert into ih2.outings(player_id,state) values($1,$2)',[trouserTailor.id,{
 ...createOuting(now()),runs:2,revision:14,journal:[
  {id:'twillmark-wind',variant:'wind',route:'main',finishedAt:now()},
  {id:'twillmark-bank',variant:'soft-bank',route:'detour',finishedAt:now()},
 ],
}]);
await app.store.savePosition(trouserTailor.id,{room:'workshop',position:SEWING_TABLE.point});
const tailorNeighbor=await app.store.ensurePlayer(trouserVisitor.id,trouserVisitor.name);
await pool.query('insert into ih2.plots(owner_id,level,placements) values($1,2,$2)',
 [tailorNeighbor.playerId,tailorNeighbor.workshop.placements]);
await app.store.savePosition(trouserVisitor.id,{room:'square',position:worlds.workshop.stops.find(site=>site.id==='door')!.arrival!});
const gloveTailor=await app.store.ensurePlayer(gloveOwner.id,gloveOwner.name);
const cutAt=now()-TAILOR_MS-MARKET_SHIRT_MS-FINISHING_MS-1000;
const scarfAt=cutAt+TAILOR_MS;
const edgeAt=scarfAt+FINISHING_MS;
const shirtAt=edgeAt+MARKET_SHIRT_MS;
await pool.query('update ih2.players set workshop=$2 where id=$1',[gloveOwner.id,{
 ...gloveTailor.workshop,inventory:{...gloveTailor.workshop.inventory,supplies:3},
}]);
await pool.query(`insert into ih2.tailored_kerchiefs(
 player_id,started_at,ready_at,collected_at,worn,edging_started_at,edging_ready_at,edging_collected_at,market_shirt
) values($1,$2,$3,$3,'none',$3,$4,$4,$5)`,[gloveOwner.id,cutAt,scarfAt,edgeAt,{
 startedAt:edgeAt,readyAt:shirtAt,collectedAt:shirtAt,dye:'moss',wear:true,
}]);
await app.store.savePosition(gloveOwner.id,{room:'workshop',position:SEWING_TABLE.point});
await app.store.ensurePlayer(gloveObserver.id,gloveObserver.name);
await app.store.savePosition(gloveObserver.id,{room:'square',position:worlds.workshop.stops.find(site=>site.id==='door')!.arrival!});
// The apron scenario begins after two ordinary furnishing crafts and with a dyed coat equipped.
const apronMaker=await app.store.ensurePlayer(apronOwner.id,apronOwner.name);
apronMaker.workshop.stats.planterPlacedAfterCraft=true;
Object.assign(apronMaker.workshop.owned,{planter:1,'two-person-bench':1,'damp-boot-rack':1});
apronMaker.workshop.inventory.supplies=4;
await pool.query('update ih2.players set workshop=$2 where id=$1',[apronOwner.id,apronMaker.workshop]);
const coatReady=now()-1000,coatStart=coatReady-WORKSHOP_COAT_MS,hangingStart=coatStart-NOTICE_HANGING_MS;
const apronEdgingStart=hangingStart-FINISHING_MS,apronKerchiefStart=apronEdgingStart-TAILOR_MS;
await pool.query(`insert into ih2.tailored_kerchiefs(player_id,started_at,ready_at,collected_at,worn,
 edging_started_at,edging_ready_at,edging_collected_at,hanging_started_at,hanging_ready_at,hanging_collected_at,workshop_coat)
 values($1,$2,$3,$3,'none',$3,$4,$4,$4,$5,$5,$6)`,[apronOwner.id,apronKerchiefStart,apronEdgingStart,hangingStart,coatStart,{
  startedAt:coatStart,readyAt:coatReady,collectedAt:coatReady,dye:'oxide',wear:true,
 }]);
await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[apronOwner.id,pumpworksRecordSchema.parse({
 ...freshPumpworks(),rod:'packed',vest:'equipped',satchel:'carried',
})]);
await app.store.savePosition(apronOwner.id,{room:'workshop',position:SEWING_TABLE.point});
const plateMaker=await app.store.ensurePlayer(plateOwner.id,plateOwner.name);
plateMaker.workshop.inventory.scrap=3;
plateMaker.workshop.inventory.supplies=3;
await pool.query('update ih2.players set workshop=$2 where id=$1',[plateOwner.id,plateMaker.workshop]);
await app.store.savePosition(plateOwner.id,{room:'pumpworks',position:FORGE_STOP.point});
await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[plateOwner.id,{
 ...freshPumpworks(),revision:1,rod:'equipped',vest:'equipped',satchel:'carried',reported:true,cleared:true,
}]);
await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2)',[plateOwner.id,{
 ...freshLowerProgress(),revision:1,collectorCleared:true,collectorClaim:randomUUID(),
}]);
const repeaterMaker=await app.store.ensurePlayer(repeaterOwner.id,repeaterOwner.name);
repeaterMaker.workshop.inventory.scrap=3;
repeaterMaker.workshop.inventory.supplies=3;
await pool.query('update ih2.players set workshop=$2 where id=$1',[repeaterOwner.id,repeaterMaker.workshop]);
await app.store.savePosition(repeaterOwner.id,{room:'pumpworks',position:PUMPWORKS_SAFE_BENCH});
await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[repeaterOwner.id,{
 ...freshPumpworks(),revision:1,rod:'equipped',satchel:'carried',reported:true,cleared:true,
}]);
await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2)',[repeaterOwner.id,{
 ...freshLowerProgress(),revision:1,crawlerCleared:true,archiveClaim:randomUUID(),
}]);
const casterMaker=await app.store.ensurePlayer(casterOwner.id,casterOwner.name);
casterMaker.workshop.inventory={scrap:3,timber:0,supplies:2};
await pool.query('update ih2.players set workshop=$2 where id=$1',[casterOwner.id,casterMaker.workshop]);
await app.store.savePosition(casterOwner.id,{room:'pumpworks',position:PUMPWORKS_SAFE_BENCH});
await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[casterOwner.id,{
 ...freshPumpworks(),revision:1,rod:'equipped',satchel:'carried',reported:true,cleared:true,
}]);
for(const award of Object.values(MOSSBANK_AWARDS))
 await pool.query('insert into ih2.quest_awards(player_id,quest_id,content_version) values($1,$2,1)',[casterOwner.id,award]);
await app.store.ensurePlayer(casterFighter.id,casterFighter.name);
await app.store.savePosition(casterFighter.id,{room:LOWER_ROOMS[1],position:COLLECTOR_BELL.point});
await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2)',[casterFighter.id,{
 ...freshLowerProgress(),revision:1,collectorCleared:true,collectorClaim:randomUUID(),
}]);
const casterReady=now()-1_000;
await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[casterFighter.id,{
 ...freshPumpworks(),revision:2,rod:'packed',satchel:'carried',reported:true,cleared:true,stormglass:'equipped',
 stormglassOrder:{startedAt:casterReady-STORMGLASS_ORDER_MS,readyAt:casterReady},
 training:{strength:0,dexterity:0,intelligence:1},
}]);
await app.store.ensurePlayer(platePeer.id,platePeer.name);
await app.store.savePosition(platePeer.id,{room:'square',position:{x:PUMPWORKS_DOOR.point.x+1,y:PUMPWORKS_DOOR.point.y}});
const fitting=now()-1000;
for(const resident of [plateFighter,jerkinFighter]){
 await app.store.ensurePlayer(resident.id,resident.name);
 await app.store.savePosition(resident.id,{room:'pumpworks-sluice',position:COLLECTOR_BELL.point});
 const torso=resident===plateFighter?{
  plate:{startedAt:fitting-PLATE_HOUR,readyAt:fitting,phase:'equipped'},armorCondition:{plate:newPlateCondition()},
 }:{
  jerkin:{startedAt:fitting-JERKIN_ORDER_MS,readyAt:fitting,phase:'equipped'},armorCondition:{jerkin:newJerkinCondition()},
 };
 await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[resident.id,{
  ...freshPumpworks(),revision:1,rod:'equipped',vest:'packed',satchel:'carried',reported:true,cleared:true,...torso,
 }]);
 await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2)',[resident.id,{
  ...freshLowerProgress(),revision:1,collectorCleared:true,collectorClaim:randomUUID(),
 }]);
}
// Used gear starts below the maintenance threshold. Each resident carries the same small stock.
for(const resident of [plateService,jerkinService]){
 const player=await app.store.ensurePlayer(resident.id,resident.name);
 const plate=resident===plateService;
 const position=plate?{room:'pumpworks',position:PUMPWORKS_SAFE_BENCH}:{room:'square',position:worlds.workshop.stops.find(stop=>stop.id==='door')!.arrival!};
 await app.store.savePosition(resident.id,position);
 await pool.query('update ih2.players set workshop=$2 where id=$1',[resident.id,{
  ...player.workshop,inventory:{scrap:2,timber:0,supplies:2},
 }]);
 await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[resident.id,{
  ...freshPumpworks(),revision:1,rod:'equipped',vest:'packed',satchel:'carried',reported:true,cleared:true,
  ...(plate?{
   plate:{startedAt:fitting-PLATE_HOUR,readyAt:fitting,phase:'equipped'},armorCondition:{plate:{...newPlateCondition(),current:50}},
  }:{
   jerkin:{startedAt:fitting-JERKIN_ORDER_MS,readyAt:fitting,phase:'equipped'},armorCondition:{jerkin:{...newJerkinCondition(),current:24}},
  }),
 }]);
 if(plate)await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2)',[resident.id,{
  ...freshLowerProgress(),revision:1,collectorCleared:true,collectorClaim:randomUUID(),
 }]);
}
const dresser=await app.store.ensurePlayer(dressingTailor.id,dressingTailor.name);
await app.store.savePosition(dresser.playerId,{room:'workshop',position:SEWING_TABLE.point});
await pool.query('update ih2.players set workshop=$2 where id=$1',[dresser.playerId,{
 ...dresser.workshop,inventory:{scrap:0,timber:0,supplies:2},
}]);
await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[dresser.playerId,{
 ...freshPumpworks(),revision:1,rod:'equipped',satchel:'carried',oatcake:'used',reported:true,cleared:true,
}]);
await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2)',[dresser.playerId,{
 ...freshLowerProgress(),revision:1,health:5,
}]);
await app.store.ensurePlayer(dressingRunner.id,dressingRunner.name);
await app.store.savePosition(dressingRunner.id,{room:LOWER_ROOMS[0],position:LANDING_BENCH.point});
await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[dressingRunner.id,{
 ...freshPumpworks(),revision:1,rod:'equipped',satchel:'carried',oatcake:'used',reported:true,cleared:true,
 fieldDressing:{phase:'packed'},
}]);
await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2)',[dressingRunner.id,{
 ...freshLowerProgress(),revision:1,health:1,
}]);
// The maker arrived with an actual planted and harvested crop, and a finished and placed bench project.
const marketResident=await app.store.ensurePlayer(marketMaker.id,marketMaker.name);
await app.store.ensurePlayer(marketGuest.id,marketGuest.name);
const marketArrival={room:'square',position:{x:MARKET_SHELTER.point.x-2.2,y:MARKET_SHELTER.point.y}} as const;
await app.store.savePosition(marketMaker.id,marketArrival);
await app.store.savePosition(marketGuest.id,marketArrival);
const marketStarted=now()-3600_000;
let marketWork=createWorkshop(marketStarted);
marketWork.inventory={
 scrap:RECIPES.planter.cost.scrap+RECIPES['bridge-kit'].cost.scrap,
 timber:RECIPES.planter.cost.timber+RECIPES['bridge-kit'].cost.timber,
 supplies:RECIPES.planter.cost.supplies+RECIPES['bridge-kit'].cost.supplies,
};
function marketFixtureAction(action:object,at:number){
 const result=applyWorkshop(marketWork,{...action,id:randomUUID(),expectedRevision:marketWork.revision} as WorkshopCommand,at);
 if(!result.ok)throw Error('Market proof setup failed: '+result.message);
 marketWork=result.state;
}
marketFixtureAction({kind:'craft',recipe:'planter'},marketStarted);
const marketPlanterReady=marketWork.job!.readyAt;
marketFixtureAction({kind:'claim'},marketPlanterReady);
marketFixtureAction({kind:'place',prop:'planter',slot:'north-west'},marketPlanterReady);
marketFixtureAction({kind:'garden',gardenAction:{action:'plant',bed:0,crop:'radish'}},marketPlanterReady);
marketFixtureAction({kind:'garden',gardenAction:{action:'harvest',bed:0}},marketWork.garden.beds[0]!.readyAt);
marketFixtureAction({kind:'craft',recipe:'bridge-kit'},now());
await pool.query('update ih2.players set workshop=$2 where id=$1',[marketMaker.id,marketWork]);
await pool.query('insert into ih2.plots(owner_id,level,placements) values($1,1,$2)',[marketResident.playerId,createWorkshop(marketStarted).placements]);
// Staged prior chart; the browser walks from the landing and does each Annex action.
for(const resident of [annexSurveyor,annexVisitor]){
 await app.store.ensurePlayer(resident.id,resident.name);
 const chart=resident===annexSurveyor;
 await app.store.savePosition(resident.id,{room:'pumpworks-depths',
  position:chart?{x:8.4,y:26.6}:{x:27.3,y:15.7}});
 await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2)',[resident.id,{
  ...freshLowerProgress(),miteCleared:true,crawlerCleared:chart,archiveClaim:chart?randomUUID():null,
 }]);
}
// The two independent browsers perform all crew reads and claims.
for(const actor of [
 {...upstreamCrew,side:'upstream'},
 {...downstreamCrew,side:'downstream'},
] as const){
 await app.store.ensurePlayer(actor.id,actor.name);
 await app.store.savePosition(actor.id,{room:'square',position:RIVER_GAUGES[actor.side].point});
 await pool.query('update ih2.players set river_survey=$2 where id=$1',[actor.id,{version:1,recorded:['reeds'],cast:null}]);
}
// The crew test earns the award in real time before taking it to this pre-existing fictional home.
const crewHost=(await app.store.snapshot(upstreamCrew.id)).workshop;
await pool.query('insert into ih2.plots(owner_id,level,placements) values($1,2,$2)',
 [upstreamCrew.id,crewHost.placements]);
// Kettle still records all three shores. Stage only the already-finished introductory planter and an empty yard.
await pool.query('update ih2.players set workshop=$2 where id=$1',[pondResident.id,{...runnerBench,inventory:{...runnerBench.inventory,scrap:3}}]);
await pool.query('insert into ih2.plots(owner_id,level,placements) values($1,1,$2)',
 [pondResident.id,createWorkshop(planterAt).placements]);
const homeJournalStart=await app.store.ensurePlayer(homeJournalResident.id,homeJournalResident.name);
await pool.query('update ih2.players set workshop=$2 where id=$1',[homeJournalResident.id,{
 ...homeJournalStart.workshop,bridgeKits:48,
}]);
await app.store.savePosition(homeJournalResident.id,{room:'square',position:worlds.square.stops.find(stop=>stop.id==='plot')!.point});
const nightClerk=await app.store.ensurePlayer(nightLanternResident.id,nightLanternResident.name);
nightClerk.workshop.inventory.scrap=4;nightClerk.workshop.inventory.supplies=3;
await pool.query('update ih2.players set workshop=$2 where id=$1',[nightClerk.playerId,nightClerk.workshop]);
await app.store.savePosition(nightClerk.playerId,{room:'pumpworks',position:FORGE_STOP.point});
const lensReady=now()-1500;
const brassReady=lensReady-LANTERN_MS;
await pool.query('insert into ih2.field_outings(player_id,state) values($1,$2)',[nightClerk.playerId,{
 ...freshPumpworks(),revision:1,cleared:true,reported:true,rod:'equipped',satchel:'carried',
 forge:{phase:'packed',startedAt:brassReady-FINISHING_MS-FORGE_ORDER_MS,readyAt:brassReady-FINISHING_MS},
 stamp:{startedAt:brassReady-FINISHING_MS,readyAt:brassReady,collectedAt:brassReady},
 lantern:{phase:'equipped',startedAt:brassReady,readyAt:lensReady},
}]);
await pool.query('insert into ih2.lower_pumpworks_outings(player_id,progress) values($1,$2)',[nightClerk.playerId,{
 ...freshLowerProgress(),collectorCleared:true,collectorClaim:randomUUID(),
}]);
// Separate fixture-only time control; never part of accepted game/API. All data is synthetic.
const control=createServer((req,res)=>{
 const shifts={'/advance-six-hours':6*3600_000,'/advance-field-dressing':FIELD_DRESSING_TIME,'/advance-recovery-window':RECOVERY_WINDOW_MS} as const;
 const added=shifts[req.url as keyof typeof shifts];
 if(req.headers.host!=='127.0.0.1:'+controlPort||req.method!=='POST'||!added){res.writeHead(404);res.end();return;}
 offset+=added;
 res.setHeader('Content-Type','application/json');
 res.end(JSON.stringify({fictionalClock:true,serverTime:now()}));
});control.listen(controlPort,'127.0.0.1');await app.listen();console.log('Synthetic housing'+gamePort+':48kits/2planters; separate fixture clock'+controlPort+'. No protected progress or real time changed.');
for(const signal of ['SIGINT','SIGTERM']as const)process.once(signal,()=>{control.close();void app.close().then(()=>pool.end()).then(()=>process.exit(0));});
