import {onSignalBeach,ShoreGreetings,VISIT_MS} from '../src/game/quay.ts';
import {crewArea} from '../src/game/river-crew.ts';
import {isBreezePreparation} from '../src/game/breeze-spells.ts';
import {isFieldDressingAction} from '../src/game/field-dressing.ts';
import {wornGloves,type GloveDye} from '../src/game/copperwork-gloves.ts';
import {BRIAR_HOLLOW} from '../src/game/briar-hollow-room.ts';
import {briarIntentSchema,type BriarPracticeView} from '../src/game/briar-practice-protocol.ts';
import {BriarHollowPractice} from './briar-hollow-practice.ts';
import {isNightLanternAction} from '../src/game/field-lantern.ts';
import {isStormglassAction} from '../src/game/stormglass-caster.ts';
import {isRepeaterAction} from '../src/game/hedgerow-repeater.ts';
import {isPlateAction} from '../src/game/sluicekeepers-plate.ts';
import {wornTrousers,type TrousersDye} from '../src/game/work-trousers.ts';
import {isJerkinAction} from '../src/game/hedgehide-jerkin.ts';
import {wornMarketShirt,type MarketShirtDye} from '../src/game/market-shirt.ts';
import {wornRainCape,type CapeColor} from '../src/game/rain-cape.ts';
import {CollectorDialStore} from './collector-dial-store.ts';
import type {WorkshopOuterwear} from '../src/game/workshop-coat.ts';
import {wornWorkshopOuterwear} from '../src/game/tailoring.ts';
import {MOSSBANK_VALLEY_ROAD} from '../src/game/hidden-valley-room.ts';
import {isTrainingAction} from '../src/game/adventurer-attributes.ts';
import {LowerWorksOuting, LowerWorksDenied} from './lower-pumpworks-outing.ts';
import {LowerWorksStore} from './lower-pumpworks-store.ts';
import {lowerInputSchema, type LowerView} from '../src/game/lower-pumpworks.ts';
import {DEPTHS_HATCH, LOWER_ROOMS, isFieldRoute, isLowerRoom} from '../src/game/lower-pumpworks-room.ts';
import {OUTFIT_INSPECTION_RADIUS,type FieldKerchief,type KerchiefTie,type WornArmor} from '../src/game/field-appearance.ts';
import type {EarnedHeadwear} from '../src/game/earned-headwear.ts';
import{housingWorld}from'../src/game/housing-world.ts';
import{positionContextValid,exitForHome}from'../src/game/neighborhood.ts';
import {TOWN_SCHEMA} from '../src/game/protocol-version.ts';
import {NearbyChat} from './nearby-chat.ts';
import {canHearChat,chatInputSchema} from '../src/game/nearby-chat.ts';
import {WAVE_VISIBLE_MS,WAVE_COOLDOWN_MS,waveRoom,otherGestures} from '../src/game/town-wave.ts';
import {createServer,type IncomingMessage,type ServerResponse} from 'node:http';
import {createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import type {Pool} from 'pg';
import {z} from 'zod';
import {TransportAdmission,BoundedStream} from './transport.ts';
import {SharedField} from './field-outing.ts';
import {FieldStore} from './field-store.ts';
import {fieldMaterialCost,equippedArmor,fieldArmorFinish,type PumpworksState} from '../src/game/pumpworks.ts';
import {waterlinePin} from '../src/game/waterline-pin.ts';
import {isTwoHandFit,equippedFieldWeapon,type FieldWeapon} from '../src/game/field-weapons.ts';
import {PUMPWORKS_DOOR} from '../src/game/pumpworks-room.ts';
import {FIRST_AID_CHECKPOINT,sharedFieldInputSchema,type FieldRecoveryCheckpoint,type SharedFieldView} from '../src/game/shared-field.ts';
import {GlasshouseClosed,MossbankClosed,HiddenValleyClosed,TownStore,isHome,canonicalHomePosition,type TownPlot,type TownSnapshot,type TownPosition} from './live-store.ts';
import {canStand,clearSegment,routeTo,SHARED_FIRST_AID_STOPS,worlds} from '../src/game/world.ts';
const DEFAULT_FIXTURES=[{id:'aster',name:'Aster'},{id:'bea',name:'Bea'},{id:'casey',name:'Casey'}];
const positionSchema=z.object({room:z.enum(['square','workshop','home','home-expanded','trail','garden','neighborhood','glasshouse','mossbank','quay','hidden-valley','pumpworks','lodging',BRIAR_HOLLOW,...LOWER_ROOMS]),districtId:z.string().regex(/^[1-9][0-9]{0,17}$/).optional(),homePlotId:z.string().regex(/^[1-9][0-9]{0,17}$/).optional(),position:z.object({x:z.number().finite(),y:z.number().finite()}).strict()}).strict().refine(positionContextValid);
import {companyArrival,type Company} from './company.ts';
const waveSchema=z.object({gesture:z.enum(otherGestures).optional()}).strict();
function json(res:ServerResponse,status:number,data:unknown){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));}
async function body(req:IncomingMessage){let text='';for await(const chunk of req){text+=chunk;if(Buffer.byteLength(text)>16384)throw new Error('Body too large');}return JSON.parse(text||'{}') as unknown;}
export const MAX_FIXTURE_RESIDENTS=48;

export function createTownServer(options:{pool:Pool;secret:string;company?:Company;web?:(path:string,res:ServerResponse)=>Promise<void>;origin?:string;now?:()=>number;transportNow?:()=>number;port?:number;allowedOrigins?:string[];fixtureResidents?:ReadonlyArray<{id:string;name:string}>}){
 if(options.secret.length<32)throw new Error('Use an isolated synthetic signing key of at least32 characters.');
 const company=options.company;
 const COOKIE=company?'ih2_company':'ih2_fixture';
 const secure=options.origin?.startsWith('https://')?'; Secure':'';
 const rosterSchema=z.array(z.object({id:z.string().regex(/^[a-z][a-z0-9-]{0,31}$/),name:z.string().trim().min(1).max(40)}).strict()).min(1).max(MAX_FIXTURE_RESIDENTS).refine(rows=>new Set(rows.map(row=>row.id)).size===rows.length,'Fixture resident IDs must be unique.');
 const fixtures=Object.freeze(rosterSchema.parse(company?.roster??options.fixtureResidents??DEFAULT_FIXTURES).map(row=>Object.freeze({...row})));
 const admission=new TransportAdmission(fixtures.map(f=>f.id),options.transportNow);
 const serverInstance=randomUUID();
 const now=options.now??Date.now;
 const chat=new NearbyChat();
 const fieldStore=new FieldStore(options.pool);
 const field=new SharedField(fieldStore,serverInstance);
 const briar=new BriarHollowPractice();
 const depths=new LowerWorksOuting(new LowerWorksStore(options.pool),fieldStore,serverInstance,id=>field.invalidate(id),
  new CollectorDialStore(options.pool,options.secret),invalidateResident);
 const store=new TownStore(options.pool,{now,roster:fixtures.map(f=>f.id),crewPosition:id=>fieldConnected(id)?residents.get(id)?.value??null:null,occupants:()=>[...residents.values()].filter(r=>r.value.room==='neighborhood'&&(now()-r.at<60000||[...connections].some(c=>residents.get(c.id)===r))).map(r=>({districtId:r.value.districtId!,point:{x:r.value.position.x+.5,y:r.value.position.y+.5}}))});
 const homes=new Map<string,TownPlot>();let bridgeOpen=false;let cafeOpened=false;
 function cacheHomes(snapshot:Pick<TownSnapshot,'plots'|'bridge'>&{cafe?:TownSnapshot['cafe']}){if(snapshot.cafe?.phase==='open'&&!cafeOpened){cafeOpened=true;invalidate('');}bridgeOpen=bridgeOpen||snapshot.bridge.phase==='open';for(const plot of snapshot.plots){const previous=homes.get(plot.id);if(!previous||plot.level>=previous.level&&(plot.housingRevision??0)>=(previous.housingRevision??0)){if(plot.keepsake!==undefined||plot.windowsillPlant!==undefined||plot.wallDisplay!==undefined||plot.workroomDisplay!==undefined){const publicPlot={...plot};delete publicPlot.keepsake;delete publicPlot.windowsillPlant;delete publicPlot.windowsillStriped;delete publicPlot.wallDisplay;delete publicPlot.workroomDisplay;homes.set(plot.id,publicPlot);}else homes.set(plot.id,plot);}}for(const entry of residents.values()){const normalized=canonicalHomePosition(entry.value,[...homes.values()],{allowFirstAidRoom:true});if(JSON.stringify(normalized)!==JSON.stringify(entry.value)){entry.value=normalized;entry.credit=1;entry.at=now();dirty=true;}}}
 function clientSnapshot(snapshot:TownSnapshot){
  return {...snapshot,serverInstance,homeKeepsakes:true,homeKeepsakeChoices:true,sharedPumpworks:true,nearbyChat:true,supplyFavors:true};
 }
 function alignSnapshotPosition(snapshot:TownSnapshot,position:TownPosition){
  snapshot.position=position;
  if(position.room!=='hidden-valley')delete snapshot.ciderBatch;
  const visiblePlotId=isHome(position.room)?position.homePlotId:undefined;
  if(snapshot.homeGuestbook&&snapshot.homeGuestbook.plotId!==visiblePlotId)delete snapshot.homeGuestbook;
  for(const plot of snapshot.plots)if(plot.id!==visiblePlotId){
   if(plot.keepsake!==undefined)delete plot.keepsake;
   if(plot.wallDisplay!==undefined)delete plot.wallDisplay;
   if(plot.workroomDisplay!==undefined)delete plot.workroomDisplay;
   if(plot.windowsillPlant!==undefined)delete plot.windowsillPlant;
   if(plot.windowsillStriped!==undefined)delete plot.windowsillStriped;
  }
 }
 type Resident={value:TownPosition;at:number;credit:number;headwear:EarnedHeadwear|null;kerchief:FieldKerchief;kerchiefTie:KerchiefTie;kerchiefGoldEdge:boolean;workshopCoat?:WorkshopOuterwear;rainCape?:CapeColor;marketShirt?:MarketShirtDye;workTrousers?:TrousersDye;copperworkGloves?:GloveDye;wornBuckler?:true;wornMosswalkBoots?:true;wornWaterlinePin?:true;wornArmor?:WornArmor;wornWeapon?:FieldWeapon};
 const residents=new Map<string,Resident>();
 const residentLoads=new Map<string,Promise<Resident>>();
 type Connection={id:string;res:ServerResponse;stream:BoundedStream};
 const connections=new Set<Connection>();
 const interruptedFields=new Set<string>();
 const beachCalls=new ShoreGreetings();
 const limits=new Map<string,number[]>(),waves=new Map<string,{waveUntil:number;gesture?:typeof otherGestures[number]}>();let dirty=false;
 let presenceGate=Promise.resolve();
 const pendingBodies=new Map<string,number>();
 const operations=new Map<string,Promise<void>>(),queued=new Map<string,number>();
 function serial(id:string,res:ServerResponse,work:()=>Promise<unknown>,protectPresence=true){
  if((queued.get(id)??0)>=4)return json(res,429,{message:'The town is still confirming your last position. Try again shortly.'});
  return actorWork(id,()=>protectPresence?withPresence(work):work());
 }
 async function actorWork<T>(id:string,work:()=>Promise<T>){
  const prior=operations.get(id)??Promise.resolve();let release!:()=>void;const gate=new Promise<void>(resolve=>release=resolve);operations.set(id,gate);queued.set(id,(queued.get(id)??0)+1);
  await prior;try{return await work();}finally{
   release();const remaining=(queued.get(id)??1)-1;if(remaining)queued.set(id,remaining);else queued.delete(id);
   if(operations.get(id)===gate)operations.delete(id);
  }
 }
 async function withPresence<T>(work:()=>Promise<T>){
  const prior=presenceGate;let release!:()=>void;presenceGate=new Promise<void>(resolve=>release=resolve);
  await prior;try{return await work();}finally{release();}
 }
 const metrics={commands:0,snapshots:0,movementAccepted:0,movementRejected:0,presenceEvents:0,positionCheckpoints:0,transport:admission.metrics,sseSubmittedBytes:0,sseSubmittedFrames:0,sseSuppressedPresence:0,sseExpired:0,sseBackpressure:0,sseOversize:0,fieldFrames:0,fieldBytes:0,fieldUpdates:0,fieldErrors:0,depthsFrames:0,depthsUpdates:0,depthsErrors:0};
 const sign=(value:string)=>createHmac('sha256',options.secret).update(value).digest('base64url');
 function cookie(id:string){const payload=Buffer.from(JSON.stringify({id,key:company?.issue(id),expires:now()+24*3600_000})).toString('base64url');return payload+'.'+sign(payload);}
 function identity(req:IncomingMessage){try{const token=req.headers.cookie?.split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);if(!token)return null;const[payload,mac]=token.split('.');if(!payload||!mac)return null;const expected=Buffer.from(sign(payload)),actual=Buffer.from(mac);if(expected.length!==actual.length||!timingSafeEqual(expected,actual))return null;const data=JSON.parse(Buffer.from(payload,'base64url').toString());return (!company||company.valid(data.id,data.key))&&fixtures.some(f=>f.id===data.id)&&Number.isSafeInteger(data.expires)&&data.expires>now()?{id:data.id as string,expires:data.expires as number}:null;}catch{return null;}}
 function rate(id:string,kind:string,max:number,window:number){const key=id+':'+kind,t=now(),recent=(limits.get(key)??[]).filter(v=>t-v<window);if(recent.length>=max)return false;recent.push(t);limits.set(key,recent);return true;}
 async function resident(id:string){
  const existing=residents.get(id);
  if(existing)return existing;
  let pending=residentLoads.get(id);
  if(!pending){
   pending=Promise.all([store.snapshot(id),fieldStore.readOutfitState(id)]).then(([snapshot,fieldState])=>{
    cacheHomes(snapshot);
    const entry:Resident={value:snapshot.position,at:now(),credit:1,headwear:snapshot.headwear?.worn??null,
     kerchief:snapshot.tailoring?.worn??'none',kerchiefTie:snapshot.tailoring?.tie??'knot',kerchiefGoldEdge:snapshot.tailoring?.goldEdge===true,workshopCoat:wornWorkshopOuterwear(snapshot.tailoring),rainCape:wornRainCape(snapshot.tailoring?.cape),marketShirt:wornMarketShirt(snapshot.tailoring?.shirt),workTrousers:wornTrousers(snapshot.tailoring?.trousers),copperworkGloves:wornGloves(snapshot.tailoring?.gloves),wornMosswalkBoots:snapshot.mosswalkBoots?.worn?true:undefined,wornWaterlinePin:waterlinePin(snapshot.riverSurvey).worn?true:undefined};
    if(fieldState)publishFieldOutfit(entry,fieldState);
    residents.set(id,entry);
    return entry;
   }).finally(()=>residentLoads.delete(id));
   residentLoads.set(id,pending);
  }
  return pending;
 }
 function throttled(res:ServerResponse){res.setHeader('Retry-After','1');return json(res,429,{message:'The local town is busy. Please retry shortly.'});}
 function send(item:{stream:BoundedStream},name:string,data:unknown){const before={...item.stream.metrics};const ok=name==='presence'?item.stream.presence(data):name==='heartbeat'?item.stream.heartbeat():item.stream.event(name,data);metrics.sseSubmittedBytes+=item.stream.metrics.submittedBytes-before.submittedBytes;metrics.sseSubmittedFrames+=item.stream.metrics.submittedFrames-before.submittedFrames;metrics.sseSuppressedPresence+=item.stream.metrics.suppressedPresence-before.suppressedPresence;return ok;}
 function invalidate(except:string,homePlotId?:string){
  for(const item of connections)
   if(item.id!==except&&(!homePlotId||residents.get(item.id)?.value.homePlotId===homePlotId))send(item,'invalidate',{});
 }
 function invalidateResident(id:string){for(const item of connections)if(item.id===id)send(item,'invalidate',{});}
 function revokeGuestbook(plotId:string,scope:{resident:string}|{except:string}){
  for(const item of connections){
   const applies='resident' in scope?item.id===scope.resident:
    item.id!==scope.except&&residents.get(item.id)?.value.homePlotId===plotId;
   if(applies)send(item,'guestbook-scope',{plotId});
  }
 }
 function presence(){
  for(const item of connections)item.stream.check();
  if(!dirty)return;
  dirty=false;
  const active=new Set([...connections].map(c=>c.id)),at=now();
  for(const item of connections){
   const own=residents.get(item.id);if(!own)continue;
   const others=[...residents].filter(([id,entry])=>id!==item.id&&active.has(id)&&
    ((['square','trail','neighborhood','glasshouse','mossbank','quay','hidden-valley'].includes(entry.value.room)&&entry.value.room===own.value.room&&
    (entry.value.room!=='neighborhood'||entry.value.districtId===own.value.districtId))||
     isHome(entry.value.room)&&entry.value.room===own.value.room&&entry.value.homePlotId===own.value.homePlotId))
    .map(([id,entry])=>{
     const wave=waveRoom(entry.value.room)?waves.get(id):undefined;
     const near=Math.hypot(entry.value.position.x-own.value.position.x,entry.value.position.y-own.value.position.y)<=OUTFIT_INSPECTION_RADIUS;
     return {id,name:company?.member(id)?.name??fixtures.find(f=>f.id===id)!.name,...entry.value,
      ...(near&&entry.wornWeapon?{wornWeapon:entry.wornWeapon}:{}),
      ...(entry.headwear?{headwear:entry.headwear}:{}),...(entry.wornArmor?{wornArmor:entry.wornArmor}:{}),
      ...(entry.wornBuckler?{wornBuckler:true}:{}),...(entry.wornMosswalkBoots?{wornMosswalkBoots:true}:{}),...(entry.wornWaterlinePin?{wornWaterlinePin:true}:{}),...(entry.workshopCoat?{workshopCoat:entry.workshopCoat}:{}),...(entry.rainCape?{rainCape:entry.rainCape}:{}),...(entry.marketShirt?{marketShirt:entry.marketShirt}:{}),...(entry.workTrousers?{workTrousers:entry.workTrousers}:{}),...(entry.copperworkGloves?{copperworkGloves:entry.copperworkGloves}:{}),...(entry.kerchief!=='none'?{kerchief:entry.kerchief,...(entry.kerchiefTie==='wrap'?{kerchiefTie:'wrap'}:{}),...(entry.kerchiefGoldEdge?{kerchiefGoldEdge:true}:{})}:{}),...(wave&&wave.waveUntil>at?wave:{})};
    });
   if(send(item,'presence',others))metrics.presenceEvents++;
  }
 }

 function fieldConnected(id:string){
  return [...connections].some(connection=>connection.id===id&&connection.stream.expires>now());
 }
 function applyPositionCheckpoint(current:Resident,{room,position}:TownPosition){
  if(room===current.value.room&&Math.hypot(position.x-current.value.position.x,position.y-current.value.position.y)<.001)return false;
  current.value={room,position};current.credit=1;current.at=now();dirty=true;metrics.positionCheckpoints++;
  return true;
 }
 function fieldPosition(current:Resident,checkpoint:FieldRecoveryCheckpoint|null){
  return !!checkpoint&&(current.value.room==='pumpworks'||current.value.room==='lodging')&&applyPositionCheckpoint(current,checkpoint);
 }
 function publishFieldOutfit(current:Resident,state:PumpworksState){
  const armor=equippedArmor(state)??undefined;
  const finish=armor?fieldArmorFinish(state,armor):undefined;
  const weapon=equippedFieldWeapon(state)??undefined;
  const buckler=state.buckler?.phase==='equipped'?true as const:undefined;
  if(current.wornArmor?.armor===armor&&current.wornArmor?.finish===finish&&current.wornWeapon===weapon&&current.wornBuckler===buckler)return;
  current.wornArmor=armor&&finish?{armor,finish}:undefined;
  current.wornWeapon=weapon;
  current.wornBuckler=buckler;
  dirty=true;
 }
 function sendFieldView(connection:Connection,view:SharedFieldView){
  const before=connection.stream.metrics.submittedBytes;
  if(send(connection,'field',view))metrics.fieldFrames++;
  metrics.fieldBytes+=connection.stream.metrics.submittedBytes-before;
 }
 function sendField(id:string,view:SharedFieldView){
  for(const connection of connections)if(connection.id===id)sendFieldView(connection,view);
 }
 function sendDepths(id:string,view:LowerView){
  for(const connection of connections)if(connection.id===id&&send(connection,'depths',view))metrics.depthsFrames++;
 }
 function moveToDepthsLanding(id:string,current:Resident,view:LowerView){
  if(!view.returnTo||!view.room||!isLowerRoom(current.value.room))return false;
  depths.confirmLanding(id);
  return applyPositionCheckpoint(current,{room:view.room,position:view.returnTo});
 }
 async function moveToDepthsFirstAid(id:string,current:Resident,at:number){
  applyPositionCheckpoint(current,FIRST_AID_CHECKPOINT);
  depths.leave(id);
  const recovering=await field.get(id,current.value,at);
  sendField(id,field.view(id,recovering,at));
 }
 function briarView(id:string,view:BriarPracticeView|null){
  return {playerId:id,serverInstance,view};
 }
 function sendBriar(id:string,view:BriarPracticeView|null){
  for(const connection of connections)if(connection.id===id)send(connection,'briar-practice',briarView(id,view));
 }
 function fieldFailure(id:string){field.invalidate(id);metrics.fieldErrors++;}
 async function settleFieldInterruption(id:string){
  if(!interruptedFields.has(id))return;
  await field.leave(id,now());
  interruptedFields.delete(id);
 }
 const fieldTicker=setInterval(()=>{
  for(const [id,current] of residents){
   if(operations.has(id))continue;
   if(current.value.room===BRIAR_HOLLOW){
    if(!fieldConnected(id))continue;
    const view=briar.tick(id,current.value,now());
    if(view)sendBriar(id,view);
    continue;
   }
   if(isLowerRoom(current.value.room)){
    if(!fieldConnected(id)||!depths.tickDue(id,current.value,now()))continue;
    metrics.depthsUpdates++;
    void actorWork(id,async()=>{
     if(!fieldConnected(id))return;
     const at=now(),outing=await depths.tick(id,current.value,at);
     if(outing.firstAid){await moveToDepthsFirstAid(id,current,at);return;}
     if(depths.due(outing,at)){
      const view=depths.view(id,outing,current.value.position,at);
      moveToDepthsLanding(id,current,view);
      sendDepths(id,view);
     }
    }).catch(()=>{depths.leave(id);metrics.depthsErrors++;});
    continue;
   }
   if(current.value.room!=='pumpworks')continue;
   const connected=fieldConnected(id),interrupted=interruptedFields.has(id);
   if(!connected&&!field.inRoom(id)&&!interrupted)continue;
   if(connected&&!interrupted&&!field.tickDue(id,now()))continue;
   metrics.fieldUpdates++;
   void actorWork(id,async()=>{
    await settleFieldInterruption(id);
    if(!fieldConnected(id)){await field.leave(id,now());return;}
    const at=now(),run=await field.tick(id,current.value,at);
    const relocated=fieldPosition(current,run.recovery);
    if(relocated||field.due(run,at))sendField(id,field.view(id,run,at));
   }).catch(()=>fieldFailure(id));
  }
 },50);fieldTicker.unref();
 const ticker=setInterval(presence,200);ticker.unref();const heartbeat=setInterval(()=>{chat.expire(now());for(const item of connections)send(item,'heartbeat',null);},15000);heartbeat.unref();
 const server=createServer(async(req,res)=>{
  try{
   const host=req.headers.host??'';if(!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host))return json(res,403,{message:'Loopback host required.'});
   const path=new URL(req.url??'/',`http://${host}`).pathname;
   if(options.web&&req.method==='GET'&&!path.startsWith('/api/'))return await options.web(path,res);
   if(!path.startsWith('/api/town/'))return json(res,404,{message:'Unknown local route.'});
   if(req.method==='POST'){
    const allowed=company?new Set([options.origin??('http://'+host)]):new Set([`http://${host}`,'http://127.0.0.1:4175','http://127.0.0.1:4198','http://127.0.0.1:5173',...(options.allowedOrigins??[])]);
    if(!req.headers.origin||!allowed.has(req.headers.origin))return json(res,403,{message:'This fixture request must come from the local game.'});
    if(!req.headers['content-type']?.startsWith('application/json'))return json(res,415,{message:'JSON required.'});
   }
   if(!company&&path==='/api/town/fixtures'&&req.method==='GET'){if(!admission.rate('fixtures'))return throttled(res);return json(res,200,{fixtures,disclosure:'Local synthetic players. No real accounts.'});}
   const schema=req.headers['x-ih2-schema']??(path==='/api/town/events'?new URL(req.url??'/',`http://${host}`).searchParams.get('schema'):null);
   if(schema!==TOWN_SCHEMA)return json(res,426,{message:'This town service requires the updated game. Reload the game before continuing. Your saved progress has not been changed.',requiredSchema:TOWN_SCHEMA});
   const payload=req.method==='POST'?body(req):null;void payload?.catch(()=>{}); // Attach the bounded body reader before any other async work.
   if(path==='/api/town/login'&&req.method==='POST'){
    if(!admission.rate('login'))return throttled(res);const release=admission.acquire('login');if(!release)return throttled(res);try{
    const zFixture=company?null:z.object({fixtureId:z.string().refine(id=>fixtures.some(f=>f.id===id))}).strict().parse(await payload).fixtureId;
    const fixture=company?await company.authenticate(await payload):fixtures.find(f=>f.id===zFixture)!;
    if(!fixture)return json(res,403,{message:'Could not enter. Check your details or try again in a minute. Registration also requires a free seat and an unused name.'});
    if(!admission.memberRate('login',fixture.id))return throttled(res);const snapshot=await store.ensurePlayer(fixture.id,fixture.name,()=>residents.get(fixture.id)?.value,company?companyArrival(fixture.id):undefined);cacheHomes(snapshot);const current=await resident(fixture.id);alignSnapshotPosition(snapshot,current.value);
    // Enrollment may have committed before a failed first snapshot. Only a
    // password-authenticated resident with no visits resumes the guided landing.
    const firstArrival=company?.member(fixture.id)?.marks.length===0;
    if(company){
     if(await company.visit(fixture.id,current.value)){
      const charms=company.pondCharms();
      for(const peer of connections)send(peer,'pond-charms',charms);
     }
     for(const c of connections)if(c.id===fixture.id)c.stream.close();
    }
    res.setHeader('Set-Cookie',`${COOKIE}=${cookie(fixture.id)}; HttpOnly; SameSite=Strict; Path=/api/town; Max-Age=86400${secure}`);return json(res,200,{snapshot:clientSnapshot(snapshot),...(firstArrival?{firstArrival:true}:{})});
    }finally{release();}
   }
   const session=identity(req);if(!session)return json(res,401,{message:'Choose a synthetic practice resident to continue.'});
   const {id}=session;
   if(company&&path==='/api/town/wardrobe'){
    if(!rate(id,'wardrobe',12,5000))return throttled(res);
    if(req.method==='GET')return json(res,200,{...company.wearing(id),...await company.pigments(id,now())});
    if(req.method==='POST'){
     const input=await payload;
     return await serial(id,res,async()=>{
      if(!identity(req))return json(res,401,{message:'Sign in again.'});
      const result=await company.changeOutfit(id,input,now());
      if(result==='locked')return json(res,403,{message:'Earn that dye before applying it.'});
      if(!result)return json(res,409,company.wearing(id));
      const looks=company.outfits();
      for(const peer of connections)send(peer,'outfits',looks);
      return json(res,200,result);
     },false);
    }
   }
   if(company&&path==='/api/town/atlas'&&req.method==='GET'){
    if(!rate(id,'atlas',30,10000))return throttled(res);
    const current=await resident(id);
    return json(res,200,{...company.member(id),garden:await company.garden(id),storm:company.stormView(id,now()),mill:company.millView(id,now()),location:current.value,now:now()});
   }
   if(company&&path==='/api/town/mill'&&req.method==='POST'){
    if(!rate(id,'mill',6,10000))return throttled(res);
    const input=await payload;
    const current=await resident(id);
    return await serial(id,res,async()=>{
     if(!identity(req))return json(res,401,{message:'Sign in again.'});
     if(!await company.millWork(id,current.value,now(),input))return json(res,409,{message:'Check the latest mill order and your position.'});
     for(const peer of connections)send(peer,'river-mill',company.millSignal(now()));
     return json(res,200,{ok:true});
    });
   }
   if(company&&path==='/api/town/storm'&&req.method==='POST'){
    if(!rate(id,'storm',12,10000))return throttled(res);
    const input=await payload;
    const current=await resident(id);
    return await serial(id,res,async()=>{
     if(identity(req)?.id!==id)return json(res,401,{message:'Sign in again.'});
     const accepted=await company.stormMove(id,current.value,now(),input);
     if(accepted)for(const peer of connections)send(peer,'stormhart',company.stormView(peer.id,now()));
     return json(res,accepted?200:409,company.stormView(id,now()));
    });
   }
   if(company&&path==='/api/town/wick'&&req.method==='POST'){
    if(!rate(id,'wick',12,1000))return throttled(res);
    const input=await payload;
    const current=await resident(id);
    return await serial(id,res,async()=>{
     if(!identity(req))return json(res,401,{message:'Sign in again.'});
     const before=JSON.stringify(company.lights());
     const garden=await company.tend(id,current.value,now(),input);
     if(!garden)return json(res,409,{message:'Check your location and reopen the Atlas for the latest garden state.'});
     const lights=company.lights();
     if(before!==JSON.stringify(lights))for(const peer of connections)send(peer,'lantern-looks',lights);
     return json(res,200,{garden});
    },false);
   }
   if(path==='/api/town/snapshot'&&req.method==='GET'){if(!admission.rate('snapshot',id))return throttled(res);const release=admission.acquire('snapshot',id);if(!release)return throttled(res);try{const current=await resident(id);if(session.expires<=now())return json(res,401,{message:'Your practice session expired.'});metrics.snapshots++;const snapshot=await store.snapshot(id,()=>current.value);cacheHomes(snapshot);alignSnapshotPosition(snapshot,current.value);return json(res,200,{snapshot:clientSnapshot(snapshot)});}finally{release();}}
   if(path==='/api/town/briar-practice'&&req.method==='POST'){
    if(!admission.rate('depths',id))return throttled(res);
    const release=admission.acquire('depths',id);if(!release)return throttled(res);
    try{
     const intent=await payload;
     const current=await resident(id);
     return await serial(id,res,async()=>{
      const at=now();
      if(session.expires<=at)return json(res,401,{message:'Your practice session expired.'});
      if(!fieldConnected(id))return json(res,409,{message:'Reconnect before using the practice controls.'});
      const parsed=briarIntentSchema.safeParse(intent);
      if(parsed.success&&parsed.data.action==='press-print'){
       const allowed=briar.atPrintPress(id,current.value,at,parsed.data.encounter);
       const view=briar.snapshot(id,current.value,at);
       if(!allowed)return json(res,200,{
        ok:false,message:'Walk to the print press below the posts.',practice:briarView(id,view),
       });
       const {eligible,firstPrint}=await store.saveBriarPrint(id);
       if(!eligible)return json(res,200,{
        ok:false,message:'Win your own bout before pulling this print.',practice:briarView(id,view),
       });
       if(firstPrint)invalidateResident(id);
       return json(res,200,{ok:true,firstPrint,
        message:firstPrint?'Officially Outdoors saved. The forest has signed your paperwork.':'Your woodland print is already in the Journal.',
        practice:briarView(id,view)});
      }
      const allowsMossward=parsed.success&&parsed.data.action==='practice-mossward'&&await store.hasBriarWin(id);
      const result=await briar.submit(id,current.value,at,intent,async variant=>{
       if(await store.recordBriarWin(id,variant))invalidateResident(id);
      },allowsMossward);
      if(result.view)sendBriar(id,result.view);
      const {view,...outcome}=result;
      return json(res,200,{...outcome,practice:briarView(id,view)});
     },false);
    }finally{release();}
   }
   if(path==='/api/town/depths'&&(req.method==='GET'||req.method==='POST')){
    if(!admission.rate('depths',id))return throttled(res);
    const release=admission.acquire('depths',id);if(!release)return throttled(res);
    try{
     const intent=payload?lowerInputSchema.parse(await payload):null;
     if(intent?.kind==='use-field-dressing'&&intent.expectedPlayerId!==id)
      return json(res,409,{message:'The active resident changed. No dressing was used.'});
     if((intent?.kind==='eat-orchard-snack'||intent?.kind==='collect-rematch-salvage'||intent?.kind==='collect-collector-dial'||intent?.kind==='recover-oatcake'||intent?.kind==='recover-field-dressing')&&intent.expectedPlayerId!==id)
      return json(res,409,{message:intent.kind==='eat-orchard-snack'?
        'The active resident changed. No snack was used.':(intent.kind==='recover-oatcake'||intent.kind==='recover-field-dressing')?'The active resident changed. No supply was recovered.':intent.kind==='collect-rematch-salvage'?
        'The active resident changed. No Scrap was collected.':'The active resident changed. No dial was collected.'});
     const current=await resident(id);
     return await serial(id,res,async()=>{
      if(session.expires<=now())return json(res,401,{message:'Your practice session expired.'});
      try{
      const at=now();
      const connected=fieldConnected(id);
      const outing=connected&&isLowerRoom(current.value.room)
       ?await depths.tick(id,current.value,at):await depths.get(id,current.value,at);
      const view=depths.view(id,outing,current.value.position,at);
      if(outing.firstAid){
       await moveToDepthsFirstAid(id,current,at);
       if(intent)return json(res,200,{ok:false,message:'First aid brought you to town. Get up when ready.',view});
      }
      if(moveToDepthsLanding(id,current,view)){
       sendDepths(id,view);
       if(intent)return json(res,200,{ok:false,message:'Back at the landing. Take a breath before heading down again.',view});
      }
      if(!intent)return json(res,200,{view});
      const result=await depths.input(id,current.value,intent,at,connected);
      if(result.view.room)sendDepths(id,result.view);
      if(result.stockChanged&&!result.replayed&&['eat-orchard-snack','collect-rematch-salvage'].includes(intent.kind))invalidateResident(id);
      return json(res,200,result);
      }catch(error){depths.leave(id);metrics.depthsErrors++;throw error;}
     },false);
    }finally{release();}
   }
   if(path==='/api/town/field'&&(req.method==='GET'||req.method==='POST')){
    if(!admission.rate('field',id))return throttled(res);
    const release=admission.acquire('field',id);if(!release)return throttled(res);
    try{
     const intent=payload?sharedFieldInputSchema.parse(await payload):null;
     if(intent?.kind==='station'&&(intent.action==='wake'||isTwoHandFit(intent.action)||isJerkinAction(intent.action)||isFieldDressingAction(intent.action)||isBreezePreparation(intent.action)||isPlateAction(intent.action)||isRepeaterAction(intent.action)||isStormglassAction(intent.action)||isNightLanternAction(intent.action))&&intent.expectedPlayerId!==id)
      return json(res,409,{message:intent.action==='wake'?'The active resident changed. Reopen first aid for the current resident.':'The active resident changed. Review your fit again.'});
     if(session.expires<=now())return json(res,401,{message:'Your practice session expired.'});
     const current=await resident(id);
     return await serial(id,res,async()=>{
      if(session.expires<=now())return json(res,401,{message:'Your practice session expired.'});
      try{
       await settleFieldInterruption(id);
       const at=now();
       if(!intent){
        const run=await field.get(id,current.value,at);
        const view=field.view(id,run,at);fieldPosition(current,view.returnTo);publishFieldOutfit(current,view.state);return json(res,200,{view});
       }
       if(isLowerRoom(current.value.room))return json(res,409,{message:'Change field equipment near the survey locker upstairs.'});
       const result=await field.input(id,current.value,intent,at,fieldConnected(id));
       const relocated=fieldPosition(current,result.view.returnTo);publishFieldOutfit(current,result.view.state);
       const confirmedStation=result.ok&&!result.replayed&&intent.kind==='station'?intent.action:null;
       const privateGearChanged=isJerkinAction(confirmedStation)||isFieldDressingAction(confirmedStation)||isBreezePreparation(confirmedStation)||isPlateAction(confirmedStation)||isTrainingAction(confirmedStation)||confirmedStation==='equip-lantern'||confirmedStation==='pack-lantern'||confirmedStation==='equip-buckler'||confirmedStation==='pack-buckler'||confirmedStation==='equip-maul'||confirmedStation==='pack-maul'||confirmedStation==='equip-pike'||confirmedStation==='pack-pike'||isRepeaterAction(confirmedStation)||isStormglassAction(confirmedStation)||isNightLanternAction(confirmedStation)||isTwoHandFit(confirmedStation);
       if(result.view.inRoom||relocated||privateGearChanged||intent.kind==='station'&&intent.action==='wake')sendField(id,result.view);
       if(fieldMaterialCost(confirmedStation))invalidateResident(id);
       return json(res,200,result);
      }catch(error){fieldFailure(id);throw error;}
     },false);
    }finally{release();}
   }
   if(path==='/api/town/supply-favors'&&req.method==='GET'){
    if(!admission.rate('shelf',id))return throttled(res);
    const release=admission.acquire('shelf',id);if(!release)return throttled(res);
    try{
     const favors=await store.supplyFavors(id);
     if(session.expires<=now())return json(res,401,{message:'Your practice session expired.'});
     return json(res,200,{favors,playerId:id,serverInstance});
    }finally{release();}
   }
   if(path==='/api/town/snack-shelf'&&req.method==='GET'){
    if(!admission.rate('shelf',id))return throttled(res);
    const release=admission.acquire('shelf',id);
    if(!release)return throttled(res);
    try{
     const shelf=await store.snackShelf(id);
     if(session.expires<=now())return json(res,401,{message:'Your practice session expired.'});
     return json(res,200,{shelf,playerId:id,serverInstance});
    }finally{release();}
   }
   if(path==='/api/town/events'&&req.method==='GET'){
    if(!admission.rate('events',id))return throttled(res);const release=admission.acquire('events',id);if(!release)return throttled(res);
    const current=await resident(id).catch(error=>{release();throw error;});
    if(session.expires<=now()){release();return json(res,401,{message:'Your practice session expired.'});}
    res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache,no-transform','Connection':'keep-alive','X-Accel-Buffering':'no'});res.flushHeaders();
    const connection={id,res,stream:null as unknown as BoundedStream};connection.stream=new BoundedStream(res,session.expires,now,reason=>{release();connections.delete(connection);dirty=true;
    const room=residents.get(id)?.value.room;
    if(room&&!fieldConnected(id)){
     if(room==='quay')beachCalls.leave(id);
     if(room==='pumpworks')interruptedFields.add(id);
     if(isLowerRoom(room))depths.leave(id);
     if(room===BRIAR_HOLLOW)briar.pause(id);
    }
    if(reason==='expired')metrics.sseExpired++;if(reason==='backpressure')metrics.sseBackpressure++;if(reason==='oversize')metrics.sseOversize++;});connections.add(connection);dirty=true;req.on('close',()=>connection.stream.close());res.on('error',()=>connection.stream.close());send(connection,'ready',{synthetic:true});
    if(company){
     send(connection,'river-mill',company.millSignal(now()));
     send(connection,'outfits',company.outfits());
     send(connection,'lantern-looks',company.lights());
     send(connection,'pond-charms',company.pondCharms());
    }
    if(company)send(connection,'stormhart',company.stormView(id,now()));
    if(current.value.room===BRIAR_HOLLOW){
     const view=briar.snapshot(id,current.value,now());
     if(view)send(connection,'briar-practice',briarView(id,view));
    }
    // The first-aid room has no combat tick. A reconnect starts with its current private field view.
    if(current.value.room==='lodging')void actorWork(id,async()=>{
     if(current.value.room!=='lodging'||!connection.stream.check())return;
     const at=now(),run=await field.get(id,current.value,at);
     sendFieldView(connection,field.view(id,run,at));
    }).catch(()=>fieldFailure(id));
    return;
   }
   if(path==='/api/town/chat'&&(req.method==='POST'||req.method==='GET')){
    if(!admission.rate('chat',id))return throttled(res);
    const release=admission.acquire('chat',id);if(!release)return throttled(res);
    try{
     if(req.method==='GET')return json(res,200,{messages:chat.history(id,now()),serverInstance,playerId:id});
     const parsed=chatInputSchema.safeParse(await payload);
     if(!parsed.success)return json(res,400,{message:'Write one line of up to 180 characters.'});
     const input=parsed.data;
     if(input.serverInstance!==serverInstance)return json(res,409,{message:'The town restarted. This draft was left unsent.'});
     const sender={id,name:company?.member(id)?.name??fixtures.find(item=>item.id===id)!.name};
     return await serial(id,res,async()=>{
      const at=now();
      if(session.expires<=at)return json(res,401,{message:'Your practice session expired.'});
      const recipients:Connection[]=[];
      const result=chat.submit(sender,input,at,()=>{
       const position=residents.get(id)?.value;
       if(position?.room!==input.room)return new Set();
       for(const item of connections){
        const listener=residents.get(item.id)?.value;
        if(listener&&canHearChat(position,listener)&&item.stream.check())recipients.push(item);
       }
       return new Set(recipients.map(item=>item.id));
      });
      if(!result.ok){if(result.status===429)res.setHeader('Retry-After','2');return json(res,result.status,{message:result.message});}
      if(!result.replayed)for(const item of recipients)send(item,'nearby-chat',result.entry);
      return json(res,200,{entry:result.entry,serverInstance,playerId:id});
     },false);
    }finally{release();}
   }
   if(path==='/api/town/wave'&&req.method==='POST'){
    if(!admission.rate('wave',id))return throttled(res);
    const release=admission.acquire('wave',id);if(!release)return throttled(res);
    try{
     const {gesture}=waveSchema.parse(await payload);
     const at=now();
     if(session.expires<=at)return json(res,401,{message:'Your practice session expired.'});
     const room=residents.get(id)?.value.room;
     const active=waveRoom(room)?[...connections].filter(item=>item.stream.check()&&residents.get(item.id)?.value.room===room):[];
     if(!active.some(item=>item.id===id)||!active.some(item=>item.id!==id))
      return json(res,409,{message:room==='quay'?'A wave needs another resident at Bellwether Quay.':room==='mossbank'?'A wave needs another resident in Mossbank.':room==='hidden-valley'?'A wave needs another resident in Hidden Valley.':'A wave needs another resident in the square.'});
     if(!rate(id,'wave',1,WAVE_COOLDOWN_MS))return json(res,429,{message:'Give your waving arm a moment.'});
     const waveUntil=at+WAVE_VISIBLE_MS;
     waves.set(id,gesture?{waveUntil,gesture}:{waveUntil});dirty=true;
     if(room==='quay'&&!gesture){
      const here=new Set(active.filter(item=>onSignalBeach(residents.get(item.id)!.value.position)).map(item=>item.id));
      const peer=beachCalls.wave(id,at,here);
      if(peer)for(const item of active){
       if(item.id===id||item.id===peer)send(item,'quay-visit',{peer:item.id===id?peer:id,until:at+VISIT_MS});
      }
     }
     return json(res,200,{waveUntil});
    }finally{release();}
   }
   const current=await resident(id);
   if(path==='/api/town/logout'&&req.method==='POST'){company?.revoke(id);waves.delete(id);beachCalls.leave(id);res.setHeader('Set-Cookie',`${COOKIE}=; HttpOnly; SameSite=Strict; Path=/api/town; Max-Age=0${secure}`);for(const c of connections)if(c.id===id)c.stream.close();return json(res,200,{ok:true});}
   if(path==='/api/town/movement'&&req.method==='POST'){
    if(!rate(id,'movement',10,1000))return json(res,429,{message:'Movement is arriving too quickly.'});
    return await serial(id,res,async()=>{
    if(session.expires<=now())return json(res,401,{message:'Your practice session expired.'});
    // Keep this actor's order while reading; other residents must not wait for its network body.
    const rawPosition=await payload;if(session.expires<=now())return json(res,401,{message:'Your practice session expired.'});
    const next=positionSchema.parse(rawPosition);
    if(current.value.room==='pumpworks'||current.value.room==='lodging'){
     try{
      await settleFieldInterruption(id);
      const at=now(),run=fieldConnected(id)?await field.tick(id,current.value,at):await field.get(id,current.value,at);
      const view=field.view(id,run,at);
      if(view.state.recovering){
       fieldPosition(current,view.returnTo);sendField(id,view);
       metrics.movementRejected++;
       return json(res,409,{message:'Get up and recover before walking.',position:current.value});
      }
     }catch(error){fieldFailure(id);throw error;}
    }
    if(isLowerRoom(current.value.room)&&fieldConnected(id)){
     const at=now(),outing=await depths.tick(id,current.value,at);
     const view=depths.view(id,outing,current.value.position,at);
     if(outing.firstAid){
      await moveToDepthsFirstAid(id,current,at);
      metrics.movementRejected++;
      return json(res,409,{message:'Get up and recover before walking.',position:current.value});
     }
     if(moveToDepthsLanding(id,current,view)){
      sendDepths(id,view);metrics.movementRejected++;
      return json(res,409,{message:'Back at the landing.',position:current.value});
     }
    }
    return await withPresence(async()=>{
    if(session.expires<=now())return json(res,401,{message:'Your practice session expired.'});
    const previous=current.value,elapsed=Math.max(0,(now()-current.at)/1000);const credit=Math.min(2,current.credit+elapsed*5);const geometry=next.room==='neighborhood'?housingWorld([...homes.values()],next.districtId!):(isFieldRoute(next.room)||next.room==='lodging'||next.room==='hidden-valley')?worlds[next.room]:undefined;let spent=0,valid=canStand(next.room,next.position,geometry)&&((next.room!=='trail'&&next.room!=='mossbank'&&next.room!=='quay')||bridgeOpen)&&(!isHome(next.room)||next.homePlotId===previous.homePlotId&&!!homes.get(next.homePlotId!)&&next.room===(homes.get(next.homePlotId!)!.level===2?'home-expanded':'home'));
    const usesValley=next.room!==previous.room&&(next.room==='hidden-valley'||previous.room==='hidden-valley');
    const usesBriar=next.room!==previous.room&&(next.room===BRIAR_HOLLOW||previous.room===BRIAR_HOLLOW);
    let crossingPortal:typeof DEPTHS_HATCH|undefined;
    if(next.room===previous.room){valid=valid&&next.homePlotId===previous.homePlotId&&next.districtId===previous.districtId;const distance=Math.hypot(next.position.x-previous.position.x,next.position.y-previous.position.y),route=distance<.0001?[]:routeTo(next.room,previous.position,next.position,geometry);let prior=previous.position;const travelled=route.reduce((total,p)=>{const step=Math.hypot(p.x-prior.x,p.y-prior.y);prior=p;return total+step;},0);valid=valid&&(distance<.0001||route.length>0)&&travelled<=credit+.001;spent=travelled;}
    else{
     if(isHome(next.room)||next.room==='neighborhood'&&!isHome(previous.room))valid=false;
     const portals=previous.room==='square'&&next.room==='pumpworks'?[PUMPWORKS_DOOR]:previous.room==='pumpworks'?[...worlds.pumpworks.stops,DEPTHS_HATCH]:previous.room==='lodging'?SHARED_FIRST_AID_STOPS:
       previous.room==='mossbank'&&next.room==='hidden-valley'?[MOSSBANK_VALLEY_ROAD]:worlds[previous.room].stops;
     const portal=portals.find(s=>(isHome(previous.room)?s.id==='home-door':s.transition===next.room)&&Math.hypot(previous.position.x-s.point.x,previous.position.y-s.point.y)<=1.9);
     crossingPortal=portal;
     if(portal&&(isLowerRoom(previous.room)||isLowerRoom(next.room)||previous.room==='lodging'||usesValley||usesBriar||previous.room==='quay'||next.room==='quay')&&
       !clearSegment(previous.room,previous.position,portal.point,worlds[previous.room]))valid=false;
     const expected=isHome(previous.room)?exitForHome(previous):portal?.arrival?{room:portal.transition,position:portal.arrival,districtId:undefined}:null;
     valid=valid&&!!portal&&!!expected&&expected.room===next.room&&expected.districtId===next.districtId&&Math.hypot(next.position.x-expected.position.x,next.position.y-expected.position.y)<.05;
    }
    if(!valid){metrics.movementRejected++;return json(res,409,{message:'That move was not accepted. Returning to the last confirmed position.',position:previous});}
    // No optimistic position update for a doorway that still needs to check
    // its durable opening deadline and write the confirmed checkpoint.
    const crossing=next.room!==previous.room;
    const fieldExit=crossing&&previous.room==='pumpworks';
    const usesDepths=crossing&&(isLowerRoom(previous.room)||isLowerRoom(next.room));
    const gatedEntry=crossing&&(next.room==='quay'||next.room==='glasshouse'||next.room==='mossbank'||next.room==='pumpworks'||fieldExit||usesDepths||usesValley||usesBriar||previous.room==='lodging');
    if(fieldExit){
     try{await field.leave(id,now());}catch(error){fieldFailure(id);throw error;}
    }
    if(gatedEntry){
     try{
      const alreadySaved=usesDepths&&crossingPortal&&await depths.cross(id,previous,next,crossingPortal,now());
      if(!alreadySaved)await store.savePosition(id,next);
     }
     catch(error){
      if(!(error instanceof GlasshouseClosed||error instanceof MossbankClosed||error instanceof HiddenValleyClosed||error instanceof LowerWorksDenied))throw error;
      metrics.movementRejected++;
      return json(res,409,{message:error.message,position:previous});
     }
     metrics.positionCheckpoints++;
    }
    current.value=next;current.at=now();current.credit=next.room===previous.room?Math.max(0,credit-spent):1;dirty=true;metrics.movementAccepted++;
    if(company&&await company.visit(id,next)){
     const charms=company.pondCharms();
     for(const peer of connections)send(peer,'pond-charms',charms);
    }
    if(crossing)waves.delete(id);
    if(previous.room==='quay'&&(crossing||!onSignalBeach(next.position)))beachCalls.leave(id);
    if(usesBriar){
     briar.leave(id);
     sendBriar(id,next.room===BRIAR_HOLLOW?briar.snapshot(id,next,now()):null);
    }
    if(usesDepths){
     depths.leave(id);
     if(isLowerRoom(next.room)){const entered=await depths.get(id,next,now());sendDepths(id,depths.view(id,entered,next.position,now()));}
    }
    if(fieldExit){
     const run=await field.get(id,next,now());sendField(id,field.view(id,run,now()));
    }
    if(next.room!==previous.room&&!gatedEntry){await store.savePosition(id,next);metrics.positionCheckpoints++;}
    if(previous.homePlotId&&previous.homePlotId!==next.homePlotId)revokeGuestbook(previous.homePlotId,{resident:id});
    return json(res,200,{ok:true,position:next});
    });
    },false);
   }
   if(path==='/api/town/command'&&req.method==='POST'){
    if(!rate(id,'command',30,60000))return json(res,429,{message:'Please give the clerk a moment before more requests.'});
    if((pendingBodies.get(id)??0)>=4)return json(res,429,{message:'The town is confirming your previous requests. Try again shortly.'});pendingBodies.set(id,(pendingBodies.get(id)??0)+1);try{
    const command=await payload;
    if(session.expires<=now())return json(res,401,{message:'Your practice session expired.'});
    const roomWrite=command as {kind?:unknown;slot?:unknown;action?:{kind?:unknown;open?:unknown}}|undefined;
    const closingGuestbook=roomWrite?.kind==='home-guestbook'&&roomWrite.action?.kind==='set-open'&&roomWrite.action.open===false;
    // Closing and entry share the presence gate so a just-entered visitor receives the revocation.
    const protectPresence=closingGuestbook||['housing-finish','enter-home','enter-neighborhood'].includes(String(roomWrite?.kind));
    return await serial(id,res,async()=>{
    if(session.expires<=now())return json(res,401,{message:'Your practice session expired.'});
    metrics.commands++;const result=await store.execute(id,command,current.value);cacheHomes(result.snapshot);const worn=result.snapshot.headwear?.worn??null;if(current.headwear!==worn){current.headwear=worn;dirty=true;}const cloth=result.snapshot.tailoring?.worn??'none';
    const tie=cloth==='none'?'knot':result.snapshot.tailoring?.tie??'knot';
    const goldEdge=cloth!=='none'&&result.snapshot.tailoring?.goldEdge===true;
    const coat=wornWorkshopOuterwear(result.snapshot.tailoring);
    if(current.workshopCoat!==coat){current.workshopCoat=coat;dirty=true;}
    const cape=wornRainCape(result.snapshot.tailoring?.cape);
    if(current.rainCape!==cape){current.rainCape=cape;dirty=true;}
    const shirt=wornMarketShirt(result.snapshot.tailoring?.shirt);
    if(current.marketShirt!==shirt){current.marketShirt=shirt;dirty=true;}
    const trousers=wornTrousers(result.snapshot.tailoring?.trousers);
    if(current.workTrousers!==trousers){current.workTrousers=trousers;dirty=true;}
    const gloves=wornGloves(result.snapshot.tailoring?.gloves);
    if(current.copperworkGloves!==gloves){current.copperworkGloves=gloves;dirty=true;}
    const boots=result.snapshot.mosswalkBoots?.worn?true:undefined;
    const pin=waterlinePin(result.snapshot.riverSurvey).worn?true as const:undefined;
    if(current.wornWaterlinePin!==pin){current.wornWaterlinePin=pin;dirty=true;}
    if(current.wornMosswalkBoots!==boots){current.wornMosswalkBoots=boots;dirty=true;}
    if(result.ok&&!result.replayed&&['wear-mosswalk-boots','river-survey','wear-waterline-pin','pond-watch','mossbank-alder'].includes(String(roomWrite?.kind)))invalidateResident(id);
    if(result.ok&&!result.replayed&&['start-coat','collect-coat','style-coat','start-cape','collect-cape','style-cape','start-shirt','collect-shirt','wear-shirt'].includes(String((command as {action?:{kind?:unknown}})?.action?.kind)))
      invalidateResident(id);

    if(current.kerchief!==cloth||current.kerchiefTie!==tie||current.kerchiefGoldEdge!==goldEdge){current.kerchief=cloth;current.kerchiefTie=tie;current.kerchiefGoldEdge=goldEdge;dirty=true;}if(result.ok&&!result.replayed&&command&&typeof command==='object'&&['enter-home','enter-neighborhood'].includes(String((command as {kind?:unknown}).kind))){waves.delete(id);current.value=result.snapshot.position;current.credit=1;current.at=now();dirty=true;metrics.positionCheckpoints++;}alignSnapshotPosition(result.snapshot,current.value);
    if(result.ok&&!result.replayed&&(command as {kind?:unknown})?.kind==='valley-court'){
     for(const item of connections)if(residents.get(item.id)?.value.room==='hidden-valley')send(item,'invalidate',{});
    }
    if(result.ok&&!result.replayed&&result.publicChanged&&(roomWrite?.kind==='cider-press'||roomWrite?.kind==='cider-collect')){
     for(const item of connections)if(item.id!==id&&residents.get(item.id)?.value.room==='hidden-valley')send(item,'invalidate',{});
    }
    if(result.ok&&!result.replayed&&result.publicChanged&&roomWrite?.kind==='riverwalk-crew'){
     for(const item of connections){
      const peer=residents.get(item.id)?.value;
      if(item.id!==id&&peer&&crewArea(peer))send(item,'invalidate',{});
     }
    }
    if(result.ok&&!result.replayed&&['valley-graft','valley-press'].includes(String((command as {kind?:unknown})?.kind)))invalidateResident(id);
    if(result.ok&&!result.replayed&&result.publicChanged&&current.value.homePlotId&&roomWrite){
     if(closingGuestbook)
      revokeGuestbook(current.value.homePlotId,{except:id});
     else if(['display-home-keepsake','home-guestbook','glasshouse-display-plant','glasshouse-inkmint'].includes(String(roomWrite.kind)))
      invalidate(id,current.value.homePlotId);
    }
    if(result.ok&&!result.replayed&&command&&typeof command==='object'&&(['contribute','claim-plot','upgrade-plot','edit-plot','housing-confirm','housing-finish','housing-arrange','housing-fence','redeem-lesson'].includes(String((command as {kind?:unknown}).kind))||((command as {kind?:unknown}).kind==='stamp-trail'&&result.snapshot.trail.pennantOwned)||(['garden','carpentry','commission','cafe-serve','glasshouse-confirm','claim-makers-ribbon','display-market-exhibit','mount-alder-bird-box'].includes(String((command as {kind?:unknown}).kind))&&result.publicChanged)))invalidate(id);
    if(result.ok&&!result.replayed&&(roomWrite?.kind==='home-guestbook'||
       roomWrite?.kind==='display-home-keepsake'&&roomWrite.slot!==undefined))invalidateResident(id);
    const {favorPeerId,favorStockChanged,...reply}=result;
    if(result.ok&&!result.replayed&&favorPeerId){
     const actionKind=(command as {action?:{kind?:unknown}})?.action?.kind;
     const offered=actionKind==='offer';
     for(const item of connections)if(item.id===id||item.id===favorPeerId)
      send(item,'supply-favors',{offered:offered&&item.id===favorPeerId});
     invalidateResident(id);
     if(offered||actionKind==='withdraw'||favorStockChanged)invalidateResident(favorPeerId);
    }
    return json(res,200,{...reply,snapshot:clientSnapshot(reply.snapshot)});
    },protectPresence);
    }finally{const remaining=(pendingBodies.get(id)??1)-1;if(remaining)pendingBodies.set(id,remaining);else pendingBodies.delete(id);}
   }
   return json(res,404,{message:'Unknown fixture route.'});
  }catch(error){const bad=error instanceof z.ZodError||error instanceof SyntaxError;json(res,bad?400:500,{message:bad?'That local request is not valid. No progress was changed.':'The town could not confirm this request. Retry the same request before making another change.'});}
 });
 return{server,store,metrics,listen:()=>new Promise<number>(resolve=>server.listen(options.port??4186,'127.0.0.1',()=>resolve((server.address() as {port:number}).port))),close:async()=>{clearInterval(ticker);clearInterval(heartbeat);clearInterval(fieldTicker);for(const c of connections)c.stream.close();await new Promise<void>(resolve=>server.close(()=>resolve()));server.closeAllConnections();}};
}
