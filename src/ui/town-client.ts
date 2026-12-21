import {MARKS,VISIT_MS} from '../game/quay.ts';
import type {GlassStep} from '../game/salt-glass.ts';
import type {Mark} from '../game/quay.ts';
import type {BorderFinish} from '../game/garden-fence.ts';
import {readOutfits,type Dress} from '../game/traveler-style.ts';
import {readLights,type LanternLook} from '../game/lantern-look.ts';
import {meadowSignal} from '../art/storm-weather.ts';
import {lowerRecoverySchema,type LowerRecovery} from '../game/lower-recovery.ts';
import {ciderBatchSchema,type CiderBatch,type CiderCommand} from '../game/cider-court-batch.ts';
import {riverCrewSchema,type RiverCrew} from '../game/river-crew.ts';
import {alderJoinerySchema,alderReturnDeadline,type AlderJoinery} from '../game/alder-joinery.ts';
import {surveyAnnexSchema,type SurveyAnnex} from '../game/survey-annex.ts';
import {marketExhibitionSchema,type MarketExhibition} from '../game/market-exhibition.ts';
import {marketFairSchema,type MarketFair} from '../game/market-fair.ts';
import {briarEnvelopeSchema,type BriarIntent,type BriarPracticeView} from '../game/briar-practice-protocol.ts';
import {ownsFirstPressing} from '../game/valley-print.ts';
import type {townMosswalkBoots} from '../game/mosswalk-boots.ts';
import type {CollectorDialSummary} from '../game/collector-dial.ts';
import {homeGuestbookSchema,type HomeGuestbook} from '../game/home-guestbook.ts';
import {supplyFavorsSchema,type SupplyFavorAction} from '../game/supply-favors.ts';
import {valleyCourtStateSchema,type ValleyCourtState} from '../game/valley-court.ts';
import {valleyGraftSchema,type GraftId,type ValleyGraft} from '../game/valley-graft.ts';
import {lowerViewSchema, type LowerInput, type LowerReply, type LowerView} from '../game/lower-pumpworks.ts';
import {fieldMaterialCost,pumpworksRecordSchema} from '../game/pumpworks.ts';
import type {SharedFieldInput,SharedFieldReply,SharedFieldView} from '../game/shared-field.ts';
import {sewingJob,tailoringSchema,type Tailoring,type TailoringAction} from '../game/tailoring.ts';
import type {SurveyAction} from '../game/mossbank.ts';
import {inkmintSchema,type Inkmint} from '../game/nursery-inkmint.ts';
import {CHAT_HISTORY_LIMIT,nearbyChatMessageSchema,type ChatInput,type NearbyMessage} from '../game/nearby-chat.ts';
import {activeWave,type Gesture} from '../game/town-wave.ts';
import type {TownHeadwear} from '../game/earned-headwear.ts';
import {glasshousePlantSchema,type GlasshousePlant} from '../game/glasshouse-plants.ts';
import {glasshouseSnapshotSchema,type GlasshouseSnapshot} from '../game/glasshouse.ts';
import {displayedHomeKeepsake,HOME_KEEPSAKE_IDS,isWallKeepsake, type HomeKeepsakeProjection} from '../game/home-keepsake.ts';
import {snackShelfSchema,type SnackAction,type SnackShelf} from '../game/snack-shelf.ts';
import {completePondWatch,pondWatchSchema,type PondWatchId,type SharedPondWatch} from '../game/pond-watch.ts';
import {waterlinePin} from '../game/waterline-pin.ts';
import {riverSurveySchema,type RiverAction,type SharedRiverSurvey} from '../game/river-survey.ts';
import {sharedPantrySchema,type OrchardPantry,type OrchardAction} from '../game/orchard.ts';
import{outingSchema,type OutingState}from'../game/outing.ts';
import{validPublicHouse,validPrivateHousing}from'../game/live-housing.ts';
import type{HousingBuild,HousingQuote,emptyYard}from'../design/housing-contract.ts';
import {cafePublicSchema,type CafePublicState} from '../game/cafe-public.ts';
import {collectionGrantSchema,type CollectionGrant} from '../game/collection-receipt.ts';
import {isCurrentHomeLayout,homeAllocation,homeAllocationValid,type HomeLayout} from '../game/live-home-layout.ts';
import type {LetterboxMotif} from '../game/commission.ts';
import {nextGardenDeadline,type MarkerId} from '../game/live-garden.ts';
import {isCurrentWorkshop,type WorkshopState} from '../game/live-workshop.ts';
import {nextCarpentryDeadline,noticeboardSchema,type NoticeboardState} from '../game/carpentry.ts';
import {TOWN_SCHEMA} from '../game/protocol-version.ts';
import type {Room,Point} from '../game/world.ts';
import type {RemoteWorkshopAdapter} from './workshop.ts';
export type TownPosition={room:Room;position:Point;homePlotId?:string;districtId?:string};
export type TownPlot={fenceFinish?:BorderFinish;birdBox?:true;id:string;ownerId:string|null;ownerName?:string;tier?:number;level:1|2;placements:HomeLayout['placements'];workroomPlacements:HomeLayout['workroomPlacements'];pennantOwned?:boolean;letterboxMotif?:LetterboxMotif|null;planId?:string|null;yard?:ReturnType<typeof emptyYard>;keepsake?:HomeKeepsakeProjection['keepsake'];wallDisplay?:HomeKeepsakeProjection['wallDisplay'];workroomDisplay?:HomeKeepsakeProjection['workroomDisplay'];windowsillPlant?:GlasshousePlant;windowsillStriped?:true};
export type TownLesson={startedAt:number|null;readyAt:number|null;completed:boolean;redeemed:boolean;route:'construction'|'upkeep'|null;legacySatisfied:boolean};
export type TownSnapshot={lowerRecovery?:LowerRecovery;ciderBatch?:CiderBatch;marketFair?:MarketFair;riverCrew?:RiverCrew;surveyAnnex?:SurveyAnnex;alderJoinery?:AlderJoinery;marketExhibition?:MarketExhibition;mosswalkBoots?:ReturnType<typeof townMosswalkBoots>;homeGuestbook?:HomeGuestbook;supplyFavors?:true;incomingFavorUntil?:number;nearbyChat?:true;sharedPumpworks?:true;collectorGaugeOwned?:true;archiveChartOwned?:true;kilnScreenPattern?:true;filterMiteKeyOwned?:true;collectorDial?:CollectorDialSummary;valleyGraft?:ValleyGraft;valleyCourt?:ValleyCourtState;tailoring?:Tailoring|null;headwear?:TownHeadwear;glasshouse?:GlasshouseSnapshot;glasshousePlant?:GlasshousePlant;inkmint?:Inkmint;homeKeepsakes?:true;homeKeepsakeChoices?:true;plantWindowsill?:true;riverSurvey?:SharedRiverSurvey;pondWatch?:SharedPondWatch;orchard?:OrchardPantry|'unavailable'|null;outing?:OutingState;housingSites?:Array<{plotId:string;ownerId:string;ownerName:string;phase:string}>;housing?:{build:HousingBuild|null;quote:HousingQuote|null;nextPlotId:string};cafe?:CafePublicState;commissionTown?:{styles:Array<{ownerId:string;ownerName:string;motif:LetterboxMotif}>};serverInstance?:string;noticeboard?:NoticeboardState;playerId:string;name:string;workshop:WorkshopState;position:TownPosition;quest:{contentVersion:string|number;awarded:unknown};bridge:{contributed:number;target:number;restored:boolean;phase?:'collecting'|'building'|'open';startedAt?:number|null;readyAt?:number|null;openedAt?:number|null;grandfathered?:boolean};trail?:{stamps:string[];pennantOwned:boolean};projectJournal?:Array<{id:string;kind:'opened'|'grandfathered';effectiveAt:number|null;recordedAt:number}>;plot:TownPlot|null;plots:TownPlot[];seasonKey:string;scores:unknown;serverTime:number;gardenTown?:{credits:number;target:6;markers:Array<{ownerId:string;ownerName:string;marker:MarkerId}>};lesson?:TownLesson;lessonQuote?:{route:'construction'|'upkeep';expectedBridgeContributed:number}};
export type TownCommand=Record<string,unknown>&{kind:string;id?:string;expectedRevision?:number};
export type TownHooks={onQuayVisit?:(peer:string,until:number)=>void;onOutfits?:(looks:Map<string,Dress>)=>void;onLights?:(looks:Map<string,LanternLook>)=>void;onPondCharms?:(ids:string[])=>void;onMill?:(phase:import('../phaser/RiverMill.ts').MillView)=>void;onGuestbookScope?:()=>void;onConfirmedCommand?:(command:TownCommand, reward:{collection:boolean;teapot:boolean})=>void;beforeCommand?:()=>Promise<void>;onSnapshot?:(snapshot:TownSnapshot,previous?:TownSnapshot|null)=>void;onPresence?:(presence:unknown)=>void;onNearbyChat?:(entry:NearbyMessage)=>void;onChatReconnect?:()=>void;onSupplyFavors?:(offered?:boolean)=>void;onField?:(view:SharedFieldView,previous:SharedFieldView|null)=>void;onDepths?:(view:LowerView)=>void;onBriar?:(view:BriarPracticeView|null)=>void;onConnection?:(state:string)=>void};
type CommandOutcome={snapshot:TownSnapshot;message:string;ok:boolean;replayed:boolean;command:TownCommand;playerId:string;collection?:CollectionGrant};
type Provenance={generation:number;epoch:number;playerId?:string;positionEpoch?:number;guestbookEpoch?:number};
type TownRequestError=Error&{movementCorrection?:boolean;definite?:boolean;staleBoot?:boolean};
const marker=(snapshot:TownSnapshot|null|undefined)=>typeof snapshot?.serverInstance==='string'&&snapshot.serverInstance.length>0?snapshot.serverInstance:null;
export const PUBLIC_REFRESH_WINDOW_MS = 75;
export class TownClient {
 snapshot:TownSnapshot|null=null;
 fieldView:SharedFieldView|null=null;
 depthsView:LowerView|null=null;
 private fieldLoading:Promise<SharedFieldView>|null=null;
 lastMessage='';
 private loading:Promise<TownSnapshot>|null=null;
 private refreshDirty=false;
 private refreshRecovery=false;
 private refreshTimer:number|null=null;
 private pending:TownCommand|null=null;
 private inFlight:Promise<TownSnapshot>|null=null;
 private outcomes=new WeakMap<Promise<TownSnapshot>,Promise<CommandOutcome>>();
 private listeners=new Set<(snapshot:TownSnapshot)=>void>();
 private events:EventSource|null=null;
 private offset=0;
 private generation=0;
 private bootEpoch=0;
 private positionEpoch=0;
 private briarView:BriarPracticeView|null=null;
 private guestbookEpoch=0;
 private guestbookStream=false;
 private retiredBoots=new Set<string>();
 private recovery='';
 get recoveryNotice(){return this.recovery;}
 private message(value:string){return this.recovery?this.recovery+' '+value:value;}
 private notify(value:string){this.hooks.onConnection?.(this.message(value));}
 private identityAbort=new AbortController();
 private closed=false;
 private clockTimer:number|null=null;
 private streamRetryTimer:number|null=null;
 private streamRetryDelay=5_000;
 private hooks:TownHooks;
 constructor(hooks:TownHooks={}){this.hooks=hooks;document.addEventListener('visibilitychange',()=>{if(document.hidden){this.clearBriar();this.guestbookStream=false;this.revokeGuestbook();this.events?.close();this.events=null;this.cancelClock();this.cancelStreamRetry();this.cancelPublicRefresh();}else if(this.snapshot&&!this.closed){this.connect();}});}
 serverNow=()=>Date.now()+this.offset;
 private cancelClock(){if(this.clockTimer!==null)window.clearTimeout(this.clockTimer);this.clockTimer=null;}
 private cancelStreamRetry(reset=false){if(this.streamRetryTimer!==null)window.clearTimeout(this.streamRetryTimer);this.streamRetryTimer=null;if(reset)this.streamRetryDelay=5_000;}
 private retryClosedStream(generation:number,epoch:number){if(this.streamRetryTimer!==null||this.closed||document.hidden)return;const delay=this.streamRetryDelay;this.streamRetryDelay=Math.min(30_000,delay*2);const handle=window.setTimeout(()=>{if(this.streamRetryTimer!==handle)return;this.streamRetryTimer=null;if(generation===this.generation&&epoch===this.bootEpoch&&!this.closed&&!document.hidden)this.connect();},delay);this.streamRetryTimer=handle;}
 private scheduleClock(){this.cancelClock();if(!this.snapshot||this.closed||document.hidden)return;const now=this.serverNow(),state=this.snapshot.workshop;const deadlines=Object.values(state.nodes).filter(node=>node.stock<6).map(node=>node.lastAt+4*3600_000);if(state.job&&state.job.readyAt>now)deadlines.push(state.job.readyAt);const sewing=sewingJob(this.snapshot.tailoring);if(sewing&&sewing.readyAt>now)deadlines.push(sewing.readyAt);if(this.snapshot.lesson?.readyAt&&this.snapshot.lesson.readyAt>now)deadlines.push(this.snapshot.lesson.readyAt);if(this.snapshot.bridge.phase==='building'&&this.snapshot.bridge.readyAt&&this.snapshot.bridge.readyAt>now)deadlines.push(this.snapshot.bridge.readyAt);if(state.garden&&now>=state.garden.observedAt){const garden=nextGardenDeadline(state.garden,Math.floor(now));if(garden!==null)deadlines.push(garden);}if(state.carpentry&&now>=state.carpentry.observedAt){const nextCarpentry=nextCarpentryDeadline(state.carpentry,Math.floor(now));if(nextCarpentry!==null)deadlines.push(nextCarpentry);}if(this.snapshot.noticeboard?.phase==='installing'&&this.snapshot.noticeboard.readyAt!==null&&this.snapshot.noticeboard.readyAt>now)deadlines.push(this.snapshot.noticeboard.readyAt);if(this.snapshot.cafe?.readyAt&&this.snapshot.cafe.phase==='opening'&&this.snapshot.cafe.readyAt>now)deadlines.push(this.snapshot.cafe.readyAt);if(this.snapshot.housing?.build&&this.snapshot.housing.build.readyAt>now)deadlines.push(this.snapshot.housing.build.readyAt);const reviewUntil=this.snapshot.glasshouse?.review?.expiresAt;if(reviewUntil&&reviewUntil>now)deadlines.push(reviewUntil);const alderAt=alderReturnDeadline(this.snapshot.alderJoinery);if(alderAt!==null&&alderAt>now)deadlines.push(alderAt);const duck=this.snapshot.homeGuestbook?.duck;if(duck?.active&&duck.active.until>now)deadlines.push(duck.active.until);if(duck&&duck.readyAt>now)deadlines.push(duck.readyAt);const crewAt=this.snapshot.riverCrew?.hold?.until;if(crewAt!=null&&crewAt>now)deadlines.push(crewAt);const fairAt=this.snapshot.marketFair?.readyAt;if(fairAt!=null&&fairAt>now)deadlines.push(fairAt);const opensAt=this.snapshot.glasshouse?.project.opensAt;if(opensAt&&opensAt>now&&this.snapshot.glasshouse?.project.phase==='under-repair')deadlines.push(opensAt);const next=Math.min(...deadlines.filter(time=>time>now));if(Number.isFinite(next))this.clockTimer=window.setTimeout(()=>{this.clockTimer=null;void this.load().catch(error=>this.notify(error.message));},Math.min(2_147_483_647,Math.max(100,next-now+50)));}

 get isSaving(){return!!this.inFlight;}
 get pendingTideMark(){
  return this.retryAvailable&&this.pending?.kind==='quay-mark'?MARKS.find(mark=>mark===this.pending?.mark):undefined;
 }
 get retryAvailable(){return !!this.pending&&!this.inFlight;}
 get orchardRetryAvailable(){return this.retryAvailable&&this.pending?.kind==='orchard';}
 async orchardCommand(action:OrchardAction|null,present:()=>boolean){
  const snapshot=this.snapshot;
  if(!snapshot||this.inFlight||action&&this.pending||!action&&!this.orchardRetryAvailable)throw new Error('Confirm the current town request before continuing.');
  const run=action?this.command({kind:'orchard',action,expectedPlayerId:snapshot.playerId,
   expectedRevision:snapshot.workshop.revision},present):this.retry(present);
  await run;
  const result=await this.outcomes.get(run);
  if(!result||result.command.kind!=='orchard')throw new Error('The town did not confirm this orchard request.');
  return result;
 }
 get pondRetryAvailable(){return this.retryAvailable&&this.pending?.kind==='pond-watch';}
 savePondWatch(input:{observation:PondWatchId;choice:string}|null,present:()=>boolean){
  const snapshot=this.snapshot;
  if(!snapshot||this.inFlight||input&&this.pending||!input&&!this.pondRetryAvailable)
   throw new Error('Confirm the current town request before recording the clue.');
  return this.workshopOutcome(input?this.command({kind:'pond-watch',...input,expectedPlayerId:snapshot.playerId},present):this.retry(present));
 }
 get pinRetryAvailable(){return this.retryAvailable&&this.pending?.kind==='wear-waterline-pin';}
 saveWaterlinePin(wear:boolean|null,expectedRevision:number,present:()=>boolean){
  if(wear===null&&!this.pinRetryAvailable)throw new Error('There is no pin request to retry.');
  return this.workshopOutcome(wear===null?this.retry(present):
   this.command({kind:'wear-waterline-pin',wear,expectedRevision,expectedPlayerId:this.snapshot?.playerId},present));
 }
 get riverRetryAvailable(){return this.retryAvailable&&this.pending?.kind==='river-survey';}
 async riverCommand(action:RiverAction|null,present:()=>boolean){
  const snapshot=this.snapshot;
  if(!snapshot||this.inFlight||action&&this.pending||!action&&!this.riverRetryAvailable)
   throw new Error('Confirm the current town request before using the rod.');
  const run=action?this.command({kind:'river-survey',action,expectedPlayerId:snapshot.playerId,
   expectedRevision:snapshot.workshop.revision},present):this.retry(present);
  await run;
  const result=await this.outcomes.get(run);
  if(!result||result.command.kind!=='river-survey')throw new Error('The town did not confirm the river request.');
  return {ok:result.ok,message:result.message,action:result.command.action as RiverAction};
 }
 get supplyFavorRetryAvailable(){return this.retryAvailable&&this.pending?.kind==='supply-favor';}
 async supplyFavors(){
  const snapshot=this.snapshot,service=marker(snapshot);
  if(!snapshot?.supplyFavors||!service)throw Error('The supply shelf is unavailable.');
  const {data}=await this.request('supply-favors');
  this.verifyPrivateEnvelope(data,snapshot.playerId,service);
  return supplyFavorsSchema.parse(data.favors);
 }
 async supplyFavor(action:SupplyFavorAction|null,expectedRevision:number,present:()=>boolean){
  const snapshot=this.snapshot;
  if(!snapshot?.supplyFavors||this.inFlight||action&&this.pending||!action&&!this.supplyFavorRetryAvailable)
   throw Error('Confirm the current town request before moving a supply favor.');
  const run=action?this.command({kind:'supply-favor',action,expectedPlayerId:snapshot.playerId,expectedRevision},present):
   this.retry(present);
  await run;
  const result=await this.outcomes.get(run);
  if(!result||result.command.kind!=='supply-favor')throw Error('The supply favor has not been confirmed.');
  return result;
 }
 get snackRetryAvailable(){return this.retryAvailable&&this.pending?.kind==='snack-parcel';}
 async snackShelf():Promise<SnackShelf>{
  const before=this.snapshot;
  if(!before)throw new Error('Choose a practice resident first.');
  const {data}=await this.request('snack-shelf');
  if(data.playerId!==before.playerId||data.serverInstance!==before.serverInstance||
     this.snapshot?.playerId!==before.playerId||this.snapshot?.serverInstance!==before.serverInstance)throw this.staleBoot();
  const result=snackShelfSchema.safeParse(data.shelf);
  if(!result.success)throw new Error('The café parcel shelf could not be read.');
  return result.data;
 }
 async snackCommand(action:SnackAction|null,expectedRevision:number,present:()=>boolean){
  const snapshot=this.snapshot;
  if(!snapshot||this.inFlight||action&&this.pending||!action&&!this.snackRetryAvailable){
   throw new Error('Confirm the current town request before moving a parcel.');
  }
  const run=action?this.command({kind:'snack-parcel',action,expectedPlayerId:snapshot.playerId,expectedRevision},present):this.retry(present);
  await run;
  const result=await this.outcomes.get(run);
  if(!result||result.command.kind!=='snack-parcel')throw new Error('The parcel request has not been confirmed.');
  return result;
 }
 private revokeGuestbook(plotId?:string){
  const snapshot=this.snapshot;
  this.guestbookEpoch++;
  if(!snapshot?.position.homePlotId||plotId!==undefined&&snapshot.position.homePlotId!==plotId)return plotId!==undefined;
  if(snapshot.homeGuestbook){
   this.snapshot={...snapshot};
   delete this.snapshot.homeGuestbook;
  }
  this.hooks.onGuestbookScope?.();
  return true;
 }
 private obsolete(){return new DOMException('The practice resident changed; the old request was discarded.','AbortError');}
 private changeIdentity(){this.clearBriar();this.fieldView=null;this.fieldLoading=null;this.depthsView=null;this.generation++;this.identityAbort.abort();this.identityAbort=new AbortController();this.loading=null;this.refreshDirty=false;this.refreshRecovery=false;this.cancelPublicRefresh();this.cancelClock();this.cancelStreamRetry(true);this.events?.close();this.events=null;this.bootEpoch++;this.positionEpoch=0;this.guestbookEpoch=0;this.guestbookStream=false;this.retiredBoots.clear();this.recovery='';}
 private staleBoot():TownRequestError{return Object.assign(new Error('The service changed before this reply could be confirmed. Retry the same request to confirm it.'),{staleBoot:true});}
 private provenance(generation=this.generation,playerId=this.snapshot?.playerId):Provenance{return{generation,epoch:this.bootEpoch,playerId,positionEpoch:this.positionEpoch,guestbookEpoch:this.guestbookEpoch};}
 private validateReply(context:Provenance,snapshot?:TownSnapshot){
  if(context.generation!==this.generation)throw this.obsolete();
  if(snapshot&&context.playerId&&snapshot.playerId!==context.playerId)throw new Error('The town returned a different resident. Refresh before continuing.');
  const incoming=marker(snapshot),current=marker(this.snapshot);
  if(snapshot?.serverInstance!==undefined&&(typeof snapshot.serverInstance!=='string'||!incoming||incoming.length>128))throw new Error('The town returned an unreadable service identity.');
  if(incoming&&this.retiredBoots.has(incoming))throw this.staleBoot();
  if(snapshot&&current&&!incoming)throw this.staleBoot();
  // An old request cannot introduce a new process, even after its retired ID
  // leaves the bounded set. An explicit current-process reply is still useful.
  if(context.epoch!==this.bootEpoch&&(!incoming||incoming!==current))throw this.staleBoot();
 }
 private withPosition(snapshot:TownSnapshot,position:TownPosition):TownSnapshot{
  const outside=(plot:TownPlot)=>{
   if(plot.id===position.homePlotId)return plot;
   const plate={...plot};
   delete plate.keepsake;delete plate.wallDisplay;delete plate.workroomDisplay;delete plate.windowsillPlant;delete plate.windowsillStriped;
   return plate;
  };
  const next={...snapshot,position,plot:snapshot.plot?outside(snapshot.plot):null,plots:snapshot.plots.map(outside)};
  if(next.homeGuestbook&&next.homeGuestbook.plotId!==position.homePlotId)delete next.homeGuestbook;
  if(position.room!=='hidden-valley')delete next.ciderBatch;
  return next;
 }
 private accept(snapshot:TownSnapshot,context=this.provenance()){
  this.validateReply(context,snapshot);
  if(!snapshot?.workshop||!isCurrentWorkshop(snapshot.workshop))throw new Error('The town service and this game use different save versions. Reload after the service update; saved progress has not been replaced.');
  if(!Number.isFinite(snapshot.serverTime)||!Number.isSafeInteger(snapshot.workshop.revision)||typeof snapshot.playerId!=='string')throw new Error('The town returned an unreadable snapshot. Refresh before continuing.');
  if(snapshot.lowerRecovery!==undefined&&!lowerRecoverySchema.safeParse(snapshot.lowerRecovery).success)throw new Error('The ration recovery record could not be confirmed.');
  if(snapshot.marketFair!==undefined&&!marketFairSchema.safeParse(snapshot.marketFair).success)throw new Error('The Market Fair could not be confirmed.');
  if(snapshot.riverCrew!==undefined&&!riverCrewSchema.safeParse(snapshot.riverCrew).success)throw new Error('The Riverwalk reading could not be confirmed.');
  if(snapshot.surveyAnnex!==undefined&&!surveyAnnexSchema.safeParse(snapshot.surveyAnnex).success)throw new Error('The Survey Annex could not be confirmed.');
  if(snapshot.alderJoinery!==undefined&&!alderJoinerySchema.safeParse(snapshot.alderJoinery).success)throw new Error('The drying rack could not be confirmed.');
  if(snapshot.marketExhibition!==undefined&&!marketExhibitionSchema.safeParse(snapshot.marketExhibition).success)throw new Error('The Market exhibits could not be confirmed.');
  if(snapshot.ciderBatch!==undefined&&!ciderBatchSchema.safeParse(snapshot.ciderBatch).success)throw new Error('The cider batch could not be confirmed.');
  if(snapshot.valleyCourt!==undefined&&!valleyCourtStateSchema.safeParse(snapshot.valleyCourt).success)throw new Error('The Cider court could not be confirmed.');
  if(snapshot.valleyGraft!==undefined&&!valleyGraftSchema.safeParse(snapshot.valleyGraft).success)throw new Error('The saved graft could not be confirmed.');
  if(snapshot.glasshousePlant!==undefined&&!glasshousePlantSchema.safeParse(snapshot.glasshousePlant).success)throw new Error('The nursery keepsake could not be confirmed.');
  if(snapshot.tailoring!==undefined&&!tailoringSchema.nullable().safeParse(snapshot.tailoring).success)throw new Error('The sewing order could not be confirmed.');
  if(snapshot.inkmint!==undefined&&(!snapshot.glasshousePlant||!inkmintSchema.safeParse(snapshot.inkmint).success))throw new Error('The Inkmint record could not be confirmed.');
  if(snapshot.glasshouse&&!glasshouseSnapshotSchema.safeParse(snapshot.glasshouse).success)throw new Error('The Glasshouse record could not be confirmed.');
  if(snapshot.noticeboard&&!noticeboardSchema.safeParse(snapshot.noticeboard).success)throw new Error('The town returned an unreadable noticeboard. Refresh before continuing.');
  const windowsillLocal=(p:TownPlot)=>p.windowsillPlant===undefined||(snapshot.plantWindowsill===true&&
   snapshot.position?.homePlotId===p.id&&['home','home-expanded'].includes(snapshot.position.room)&&glasshousePlantSchema.safeParse(p.windowsillPlant).success);
  if(snapshot.homeGuestbook!==undefined){
   const book=homeGuestbookSchema.safeParse(snapshot.homeGuestbook);
   const visited=book.success&&snapshot.plots.find(plot=>plot.id===book.data.plotId);
   if(!book.success||!visited||snapshot.position?.homePlotId!==book.data.plotId||
      !['home','home-expanded'].includes(snapshot.position.room)||
      !book.data.open&&visited.ownerId!==snapshot.playerId&&book.data.notes.length)
    throw new Error('The home guestbook could not be verified.');
  }
  const validPlot=(p:TownPlot)=>{
   if(!validPublicHouse(p)||!windowsillLocal(p)||(p.windowsillStriped!==undefined&&(p.windowsillStriped!==true||!p.windowsillPlant)))return false;
   const inside=snapshot.position?.homePlotId===p.id&&['home','home-expanded'].includes(snapshot.position.room);
   if(p.workroomDisplay!==undefined&&(!inside||p.level!==2||snapshot.homeKeepsakes!==true||snapshot.homeKeepsakeChoices!==true||
     !HOME_KEEPSAKE_IDS.includes(p.workroomDisplay)||p.workroomDisplay===displayedHomeKeepsake(p)))return false;
   if(p.keepsake==null&&p.wallDisplay==null)return true;
   if(!inside||snapshot.homeKeepsakes!==true)return false;
   return p.wallDisplay==null?p.keepsake==='naturalist'
    :p.keepsake==null&&isWallKeepsake(p.wallDisplay)&&snapshot.homeKeepsakeChoices===true;
  };
  if(!Array.isArray(snapshot.plots)||snapshot.plots.some(p=>!validPlot(p))||snapshot.plot!==null&&!validPlot(snapshot.plot))throw new Error('The town returned an incompatible home layout. Reload after the service update; progress has not been replaced.');
  if(snapshot.plot&&!homeAllocationValid(snapshot.workshop,snapshot.plot))throw new Error('The town returned an invalid furniture allocation. Saved progress was not replaced.');
  if(snapshot.housing&&!validPrivateHousing(snapshot.playerId,snapshot.workshop,snapshot.plot,snapshot.housing))throw Error('The housing record could not be confirmed. Reload; progress has not been replaced.');
  const previous=this.snapshot,incoming=marker(snapshot),old=marker(previous),changed=!!incoming&&incoming!==old;
  if(snapshot.homeGuestbook){
   const ownBook=snapshot.plot?.id===snapshot.homeGuestbook.plotId&&snapshot.plot.ownerId===snapshot.playerId;
   if(context.guestbookEpoch!==this.guestbookEpoch||!ownBook&&(!this.guestbookStream||changed)){
    snapshot={...snapshot};
    delete snapshot.homeGuestbook;
   }
  }
  if(!changed&&previous?.playerId===snapshot.playerId&&(snapshot.serverTime<previous.serverTime||snapshot.workshop.revision<previous.workshop.revision))return previous;
  if(!changed&&previous?.playerId===snapshot.playerId&&context.positionEpoch!==undefined&&context.positionEpoch!==this.positionEpoch)
   snapshot=this.withPosition(snapshot,previous.position);
  if(!changed&&previous?.playerId===snapshot.playerId){const prior=previous.bridge,next=snapshot.bridge;if(prior.restored||prior.phase==='building'&&next.phase==='collecting'||next.contributed<prior.contributed)snapshot={...snapshot,bridge:prior,...(prior.restored?{projectJournal:previous.projectJournal}: {})};}
  if(!changed&&previous?.playerId===snapshot.playerId&&previous.noticeboard&&snapshot.noticeboard){const prior=previous.noticeboard,next=snapshot.noticeboard;if(prior.phase==='open'||next.credits<prior.credits||prior.phase==='installing'&&next.phase==='collecting')snapshot={...snapshot,noticeboard:prior};}
  if(!changed&&previous?.playerId===snapshot.playerId&&previous.cafe&&snapshot.cafe){const prior=previous.cafe,next=snapshot.cafe;if(next.credits<prior.credits||prior.readyAt!==null&&next.readyAt!==prior.readyAt||prior.phase==='open'&&next.phase!=='open')snapshot={...snapshot,cafe:prior};}
  let reconnect=false;
  if(changed){
   this.clearBriar();this.fieldView=null;this.fieldLoading=null;this.depthsView=null;this.positionEpoch=0;
   if(old){this.retiredBoots.add(old);if(this.retiredBoots.size>16)this.retiredBoots.delete(this.retiredBoots.values().next().value!);}
   this.bootEpoch++;
   if(previous?.playerId===snapshot.playerId&&(snapshot.workshop.revision<previous.workshop.revision||snapshot.serverTime<previous.serverTime))this.recovery='The service recovered an earlier saved state. The confirmed town below may have older progress.';
   reconnect=!!this.events||this.streamRetryTimer!==null;this.cancelPublicRefresh();this.cancelStreamRetry(true);this.events?.close();this.events=null;
  }
  if(snapshot.cafe&&!cafePublicSchema.safeParse(snapshot.cafe).success)throw new Error('The café project could not be confirmed.');
  if(snapshot.outing&&!outingSchema.safeParse(snapshot.outing).success)throw new Error('The outing record could not be confirmed.');
  if(snapshot.mosswalkBoots&&(snapshot.mosswalkBoots.owned!==true||typeof snapshot.mosswalkBoots.worn!=='boolean'))
   throw new Error('The footwear record could not be confirmed.');
  if(snapshot.pondWatch!==undefined&&snapshot.pondWatch!=='unavailable'&&!pondWatchSchema.safeParse(snapshot.pondWatch).success)
   throw new Error('The Pond Watch notes could not be confirmed.');
  if(snapshot.riverSurvey!==undefined&&snapshot.riverSurvey!=='unavailable'&&!riverSurveySchema.safeParse(snapshot.riverSurvey).success)
   throw new Error('The river notebook could not be confirmed.');
  if(snapshot.orchard!==undefined&&snapshot.orchard!==null&&snapshot.orchard!=='unavailable'&&!sharedPantrySchema.safeParse(snapshot.orchard).success){
   throw new Error('The orchard record could not be confirmed.');
  }
  this.snapshot=snapshot;this.offset=snapshot.serverTime-Date.now();this.scheduleClock();this.hooks.onSnapshot?.(snapshot,previous);for(const listener of this.listeners)listener(snapshot);
  if(changed&&this.recovery)this.notify('Confirmed state loaded.');
  if(reconnect){const generation=this.generation,epoch=this.bootEpoch;queueMicrotask(()=>{if(generation===this.generation&&epoch===this.bootEpoch&&!this.closed&&!document.hidden)this.connect();});}
  return snapshot;
 }
 private async request(path:string,body?:unknown,generation=this.generation,playerId=this.snapshot?.playerId){
  const context=this.provenance(generation,playerId);if(generation!==this.generation)throw this.obsolete();
  let response:Response;
  try{response=await fetch('/api/town/'+path,{method:body===undefined?'GET':'POST',credentials:'same-origin',signal:this.identityAbort.signal,headers:{'X-IH2-Schema':TOWN_SCHEMA,...(body===undefined?{}:{'Content-Type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body)});}catch(error){this.validateReply(context);throw error;}
  const data=await response.json().catch(()=>({message:'The town could not be reached.'}));
  const snapshot=data.snapshot??(data.workshop?data:undefined);this.validateReply(context,snapshot);
  if(!response.ok){if(snapshot)this.accept(snapshot,context);const error:TownRequestError=new Error(data.message??data.error??'The town request failed.');error.definite=response.status>=400&&response.status<500;
   if(path==='movement'&&response.status===409&&data.position&&!snapshot)error.movementCorrection=true;
   throw error;}
  return{data,context};
 }
 private acceptField(value:unknown){
  const view=value as SharedFieldView|null;
  if(!view||view.playerId!==this.snapshot?.playerId||view.serverInstance!==marker(this.snapshot)||
   !Number.isSafeInteger(view.sequence)||!Number.isSafeInteger(view.serverAt))
   throw new Error('The field view could not be confirmed.');
  if(this.fieldView&&view.sequence<=this.fieldView.sequence)return this.fieldView;
  if(!this.fieldView||view.state?.revision!==this.fieldView.state.revision){
   if(!pumpworksRecordSchema.safeParse(view.state).success)throw new Error('The saved field record could not be confirmed.');
  }else view.state=this.fieldView.state;
  if(view.returnTo){
   const {room,position}=view.returnTo;
   if(!view.state.recovering||(room!=='lodging'&&room!=='pumpworks')||
      !Number.isFinite(position?.x)||!Number.isFinite(position?.y))throw Error('The field recovery position could not be confirmed.');
   const previous=this.snapshot!.position;
   if(previous.room!==room||previous.position.x!==position.x||previous.position.y!==position.y){
    this.positionEpoch++;
    this.snapshot=this.withPosition(this.snapshot!,view.returnTo);
   }
  }
  const previous=this.fieldView;
  this.fieldView=view;
  this.hooks.onField?.(view,previous);
  return view;
 }
 loadField():Promise<SharedFieldView>{
  if(this.fieldLoading)return this.fieldLoading;
  if(!this.snapshot?.sharedPumpworks)return Promise.reject(new Error('Shared field practice is unavailable.'));
  const run=this.request('field').then(({data})=>this.acceptField(data.view))
   .finally(()=>{if(this.fieldLoading===run)this.fieldLoading=null;});
  this.fieldLoading=run;return run;
 }
 async sendField(input:SharedFieldInput):Promise<SharedFieldReply>{
  const generation=this.generation,boot=marker(this.snapshot);
  if(!boot||!this.snapshot?.sharedPumpworks)throw new Error('Shared field practice is unavailable.');
  let data:SharedFieldReply;
  try{data=(await this.request('field',input,generation)).data;}
  catch(error){
   if((error as TownRequestError).definite||generation!==this.generation||marker(this.snapshot)!==boot)throw error;
   // A lost response can follow a confirmed hit. Retry the identical envelope once.
   data=(await this.request('field',input,generation)).data;
  }
  const view=this.acceptField(data.view);
  if(data.ok&&input.kind==='station'&&fieldMaterialCost(input.action))this.refreshFromEvent();
  return {...data,view};
 }
 private acceptDepths(raw:unknown){
  const checked=lowerViewSchema.safeParse(raw);
  if(!checked.success||checked.data.playerId!==this.snapshot?.playerId||checked.data.serverInstance!==marker(this.snapshot))
   throw Error('The Lower Pumpworks view could not be confirmed.');
  const view=checked.data;
  if(this.depthsView&&view.sequence<=this.depthsView.sequence)return this.depthsView;
  const previousView=this.depthsView,previous=previousView?.progress;
  this.depthsView=view;
  if(previous&&(!previous.miteCleared&&view.progress.miteCleared||
    !previous.crawlerCleared&&view.progress.crawlerCleared||
    !previous.collectorCleared&&view.progress.collectorCleared||
    !previous.oatcakeReceipt&&view.progress.oatcakeReceipt||
    previous.recovery?.receipt!==view.progress.recovery?.receipt||
    previousView?.armorCondition?.current!==view.armorCondition?.current)){
   const refresh=()=>{
    if(!this.closed&&this.snapshot?.playerId===view.playerId&&marker(this.snapshot)===view.serverInstance)
     void this.loadField().catch(()=>{});
   };
   if(this.fieldLoading)void this.fieldLoading.then(refresh,refresh);
   else refresh();
  }
  this.hooks.onDepths?.(view);
  return view;
 }
 async loadDepths(){
  const {data}=await this.request('depths');
  return this.acceptDepths(data.view);
 }
 async sendDepths(input:LowerInput):Promise<LowerReply>{
  const generation=this.generation,boot=marker(this.snapshot);
  if(!boot||!this.snapshot?.sharedPumpworks)throw Error('Shared field practice is unavailable.');
  let data:LowerReply;
  try{data=(await this.request('depths',input,generation)).data;}
  catch(error){
   if((error as TownRequestError).definite||generation!==this.generation||marker(this.snapshot)!==boot)throw error;
   data=(await this.request('depths',input,generation)).data;
  }
  const view=this.acceptDepths(data.view);
  if(data.stockChanged){
   // The claim is already settled. A delayed refresh must never unclaim it.
   void this.load().catch(()=>{});
  }
  return {...data,view};
 }
 private clearBriar(){
  if(!this.briarView)return;
  this.briarView=null;
  this.hooks.onBriar?.(null);
 }
 private acceptBriar(raw:unknown){
  const result=briarEnvelopeSchema.safeParse(raw);
  const current=this.snapshot;
  if(!result.success||result.data.playerId!==current?.playerId||result.data.serverInstance!==marker(current))
   throw Error('The woodland practice update could not be confirmed.');
  const view=result.data.view;
  if(!view){this.clearBriar();return null;}
  if(this.briarView&&view.sequence<=this.briarView.sequence)return this.briarView;
  this.briarView=view;
  this.hooks.onBriar?.(view);
  return view;
 }
 get activeBriar(){return this.briarView;}
 async briarPractice(intent:BriarIntent){
  const generation=this.generation,boot=marker(this.snapshot);
  if(!boot||this.briarView?.encounter!==intent.encounter)throw Error('Confirm the current woodland practice first.');
  const send=()=>this.request('briar-practice',intent,generation);
  let response:Awaited<ReturnType<typeof send>>;
  try{response=await send();}
  catch(error){
   if((error as TownRequestError).definite||generation!==this.generation||marker(this.snapshot)!==boot)throw error;
   response=await send();
  }
  const active=this.briarView?.encounter;
  if(active!==intent.encounter){
   const receipt=briarEnvelopeSchema.safeParse(response.data.practice);
   const arrived=intent.action==='restart'&&response.data.ok===true&&!!active&&
    receipt.success&&receipt.data.view?.encounter===active;
   if(!arrived)throw Error('That woodland practice ended.');
  }
  const view=this.acceptBriar(response.data.practice);
  return {ok:response.data.ok===true,firstPrint:response.data.firstPrint===true,message:String(response.data.message??''),view};
 }
 async fixtures(){const {data}=await this.request('fixtures');return (data.fixtures??data) as Array<{id:string;name:string}>;}
 async login(fixtureId:string){if(this.pending)throw new Error('Resolve the previous resident’s pending request before switching residents.');this.changeIdentity();this.snapshot=null;this.closed=false;const generation=this.generation;const {data,context}=await this.request('login',{fixtureId},generation,fixtureId);const snapshot=data.snapshot??data;this.accept(snapshot,context);this.connect();return snapshot as TownSnapshot;}
 load():Promise<TownSnapshot>{if(this.loading)return this.loading;const generation=this.generation;const run=this.request('snapshot',undefined,generation).then(({data,context})=>this.accept(data.snapshot??data,context)).catch((error:TownRequestError)=>{if(error.staleBoot&&generation===this.generation&&this.snapshot)return this.snapshot;throw error;}).finally(()=>{if(this.loading===run){this.loading=null;if(this.refreshDirty&&generation===this.generation&&!this.closed&&!document.hidden)this.refreshFromEvent();}});this.loading=run;return run;}
 refreshAfterRoomChange(){this.refreshFromEvent(true);}
 private cancelPublicRefresh(){
  if(this.refreshTimer!==null)window.clearTimeout(this.refreshTimer);
  this.refreshTimer=null;
 }
 private canRefreshPublic(){
  return this.refreshDirty&&!this.loading&&(!this.pending||this.refreshRecovery)&&!this.closed&&!document.hidden;
 }
 private refreshFromEvent(recovery=false){
  this.refreshDirty=true;
  this.refreshRecovery||=recovery;
  if(this.refreshRecovery)this.cancelPublicRefresh();
  if(!this.canRefreshPublic())return;
  if(this.refreshRecovery){this.readPublicRefresh();return;}
  if(this.refreshTimer!==null)return;
  // Keep the first event's deadline. A busy stream cannot keep postponing it.
  const handle=window.setTimeout(()=>{
   if(this.refreshTimer!==handle)return;
   this.refreshTimer=null;
   this.readPublicRefresh();
  },PUBLIC_REFRESH_WINDOW_MS);
  this.refreshTimer=handle;
 }
 private readPublicRefresh(){
  if(!this.canRefreshPublic())return;
  this.refreshDirty=false;
  this.refreshRecovery=false;
  const generation=this.generation;
  void this.load().catch(error=>{if(generation===this.generation&&!this.pending)this.notify(error.message);});
 }
 command(command:TownCommand,present:()=>boolean=()=>true):Promise<TownSnapshot>{if(this.inFlight)return this.inFlight;if(this.pending)return Promise.reject(new Error('Retry the previous request before making another change.'));if(!this.snapshot)return Promise.reject(new Error('Choose a practice player first.'));this.pending={...command,id:command.id??crypto.randomUUID(),expectedRevision:command.expectedRevision??this.snapshot.workshop.revision};return this.sendPending(present);}
 retry(present:()=>boolean=()=>true){if(this.inFlight)return this.inFlight;if(!this.pending)return this.load();return this.sendPending(present);}
 private sendPending(present:()=>boolean){
  const command={...this.pending!},generation=this.generation;if(present())this.notify('Saving…');
  const outcome=Promise.resolve().then(()=>this.hooks.beforeCommand?.()).then(()=>this.request('command',command,generation)).then(async({data,context})=>{
   const incoming=data.snapshot??data;let snapshot=this.accept(incoming,context);
   // A concurrent public read can have a newer observation time but predate
   // this transaction's commit. Keep the coherent-snapshot/time guards, then
   // confirm the higher committed revision with one fresh read instead of
   // clearing the UUID while the screen still shows older personal progress.
   if(snapshot.workshop.revision<incoming.workshop.revision){
    try{if(this.loading)await this.loading.catch(()=>{});this.validateReply(context,incoming);snapshot=await this.load();this.validateReply(context,incoming);if(snapshot.workshop.revision<incoming.workshop.revision)throw Error('Personal progress is not yet confirmed.');}
    catch(error){if(generation!==this.generation)throw this.obsolete();if((error as TownRequestError).staleBoot)throw error;throw Error('The reply arrived before updated progress could be confirmed. Retry the same request.');}
   }
   const ok=data.ok!==false,message=this.message(data.message??snapshot.workshop.lastMessage),parsed=collectionGrantSchema.safeParse(data.collection);
   const collection=data.ok===true&&command.kind==='gather'&&parsed.success&&parsed.data.commandId===command.id&&parsed.data.playerId===snapshot.playerId&&parsed.data.resource===command.resource&&parsed.data.revision===data.revision?parsed.data:undefined;
   this.lastMessage=message;this.pending=null;if(present())this.notify(data.message??'Saved to the local town server.');
   if(data.ok===true&&generation===this.generation){
    // Presentation must never turn a confirmed transaction into a failed request.
    try{this.hooks.onConfirmedCommand?.(command,{collection:!!collection,teapot:data.teapotAwarded===true});}catch{/* Keep the confirmed receipt. */}
   }
   return{snapshot,message,ok,replayed:data.replayed===true,command,playerId:snapshot.playerId,collection};
  }).catch((error:Error&{definite?:boolean})=>{if(generation===this.generation){if(error.definite)this.pending=null;if(present())this.notify(command.kind==='snack-parcel'&&!error.definite?'Parcel reply interrupted. Confirm the same request.':error.message);}throw error;});
  const run=outcome.then(result=>result.snapshot).finally(()=>{if(this.inFlight===run){this.inFlight=null;if(this.refreshDirty&&!this.pending&&generation===this.generation&&!this.closed&&!document.hidden)this.refreshFromEvent();}});this.inFlight=run;this.outcomes.set(run,outcome);return run;
 }
 private async workshopOutcome(operation:Promise<TownSnapshot>){
  const snapshot=await operation,outcome=await this.outcomes.get(operation);
  return outcome?{state:outcome.snapshot.workshop,message:outcome.message,ok:outcome.ok,command:outcome.command,playerId:outcome.playerId,collection:outcome.collection}:{state:snapshot.workshop,message:'Town state refreshed.',ok:false};
 }

 get bootsRetryAvailable(){return this.retryAvailable&&this.pending?.kind==='wear-mosswalk-boots';}
 saveMosswalkBoots(wear:boolean|null,expectedRevision:number,present:()=>boolean){
  if(wear===null&&!this.bootsRetryAvailable)throw new Error('There is no footwear request to retry.');
  return this.workshopOutcome(wear===null?this.retry(present):
   this.command({kind:'wear-mosswalk-boots',wear,expectedRevision,expectedPlayerId:this.snapshot?.playerId},present));
 }

 get tailoringRetryAvailable(){return this.retryAvailable&&this.pending?.kind==='tailoring';}
 saveTailoring(action:TailoringAction|null,expectedRevision:number,present:()=>boolean){
  if(!action&&!this.tailoringRetryAvailable)throw new Error('There is no sewing request to retry.');
  return this.workshopOutcome(action?this.command({kind:'tailoring',action,expectedRevision,expectedPlayerId:this.snapshot?.playerId},present):this.retry(present));
 }
 async valleyCommand(input:{kind:'valley-graft';variety:GraftId}|{kind:'valley-press'|'valley-court'}|CiderCommand,present:()=>boolean){
  if(!this.snapshot||this.inFlight||this.pending)throw new Error('Confirm the current town request before using this station.');
  const command=input.kind==='cider-press'||input.kind==='cider-collect'?{...input,expectedPlayerId:this.snapshot.playerId}:input;
  const run=this.command(command,present);
  await run;
  const result=await this.outcomes.get(run);
  if(!result||result.command.kind!==input.kind)throw new Error('The town did not confirm the orchard request.');
  return result;
 }

 saveGlass(step:GlassStep,turns:readonly number[]|undefined,expectedPlayerId:string,expectedRevision:number,present:()=>boolean){
  return this.workshopOutcome(this.command({kind:'salt-glass',step,...(turns?{turns}:{}),expectedPlayerId,expectedRevision},present));
 }
 recordTideMark(mark:Mark,expectedPlayerId:string,expectedRevision:number,present:()=>boolean){
  return this.workshopOutcome(this.command({kind:'quay-mark',mark,expectedPlayerId,expectedRevision},present));
 }
 saveMossbankSurvey(action:SurveyAction,expectedRevision:number,present:()=>boolean){
  return this.workshopOutcome(this.command({kind:'mossbank-survey',action,expectedRevision},present));
 }
 async movement(position:TownPosition){
  const generation=this.generation,fromFirstAid=this.snapshot?.position.room==='lodging';
  const {data,context}=await this.request('movement',position,generation);
  if(data.snapshot)this.accept(data.snapshot,context);
  if(fromFirstAid&&context.positionEpoch===this.positionEpoch&&this.snapshot&&data.ok===true&&
     position.room==='square'&&data.position?.room==='square'){
   this.positionEpoch++;
   this.snapshot=this.withPosition(this.snapshot,data.position);
  }
  return data;
 }
 private verifyPrivateEnvelope(data:{playerId?:string;serverInstance?:string},playerId:string,service:string){
  if(data.playerId!==playerId||data.serverInstance!==service||
     this.snapshot?.playerId!==playerId||marker(this.snapshot)!==service)throw this.staleBoot();
 }
 async nearbyHistory(){
  const snapshot=this.snapshot,service=marker(snapshot);
  if(!snapshot?.nearbyChat||!service)return [];
  const {data}=await this.request('chat');
  this.verifyPrivateEnvelope(data,snapshot.playerId,service);
  if(!Array.isArray(data.messages)||data.messages.length>CHAT_HISTORY_LIMIT)
   throw new Error('Nearby chat history could not be read.');
  return data.messages.map((message:unknown)=>nearbyChatMessageSchema.parse(message)) as NearbyMessage[];
 }
 async sendNearby(input:ChatInput){
  const snapshot=this.snapshot,service=marker(snapshot),generation=this.generation;
  if(!snapshot?.nearbyChat||!service||input.serverInstance!==service)
   throw Object.assign(new Error('The town changed. This draft was left unsent.'),{definite:true});
  const send=()=>this.request('chat',input,generation).then(({data})=>{
   this.verifyPrivateEnvelope(data,snapshot.playerId,service);
   const accepted=nearbyChatMessageSchema.parse(data.entry);
   if(accepted.senderId!==snapshot.playerId||accepted.id!==input.id||accepted.room!==input.room||accepted.text!==input.text)
    throw new Error('That chat reply could not be confirmed.');
   return accepted;
  });
  try{return await send();}
  catch(error){
   if((error as TownRequestError).definite||generation!==this.generation||marker(this.snapshot)!==service)throw error;
   return send();
  }
 }
 async wave(gesture:Gesture='wave'){const {data}=await this.request('wave',gesture==='wave'?{}:{gesture});if(!activeWave(data.waveUntil,this.serverNow()))throw new Error('The wave has already passed.');return data.waveUntil;}
 async logout(){this.changeIdentity();await this.request('logout',{});this.close();this.snapshot=null;this.pending=null;}
 close(){this.closed=true;this.changeIdentity();}
 connect(){if(this.guestbookStream)this.revokeGuestbook();this.guestbookStream=false;this.cancelPublicRefresh();this.cancelStreamRetry();this.events?.close();this.events=null;if(this.closed||document.hidden)return;const generation=this.generation,epoch=this.bootEpoch;const source=new EventSource('/api/town/events?schema='+TOWN_SCHEMA,{withCredentials:true});this.events=source;const current=()=>generation===this.generation&&epoch===this.bootEpoch&&this.events===source;const reload=()=>{if(current())this.refreshFromEvent();};source.onopen=()=>{
  if(!current())return;
  // Reads started before the stream handshake cannot establish current visitor consent.
  this.guestbookEpoch++;
  this.guestbookStream=true;
  this.cancelStreamRetry(true);if(!this.pending)this.notify('Connected · practice town');this.refreshFromEvent(true);this.hooks.onChatReconnect?.();this.hooks.onSupplyFavors?.();};source.onerror=()=>{if(!current())return;this.clearBriar();this.guestbookStream=false;this.revokeGuestbook();if(!this.pending)this.notify('Connection interrupted. Reconnecting; changes require server confirmation.');if(source.readyState===2){this.cancelPublicRefresh();source.close();this.events=null;this.retryClosedStream(generation,epoch);}};source.addEventListener('invalidate',reload);
 source.addEventListener('outfits',event=>{
  if(!current())return;
  try{
   const looks=readOutfits(JSON.parse((event as MessageEvent).data));
   if(looks)this.hooks.onOutfits?.(looks);
  }catch{/* Cosmetic state is resent on connection. */}
 });
 source.addEventListener('lantern-looks',event=>{
  if(!current())return;
  try{
   const looks=readLights(JSON.parse((event as MessageEvent).data));
   if(looks)this.hooks.onLights?.(looks);
  }catch{/* Cosmetic state is resent on connection. */}
 });
 source.addEventListener('quay-visit',event=>{
  if(!current())return;
  try{
   const {peer,until}=JSON.parse((event as MessageEvent).data);
   const remaining=until-this.serverNow();
   if(typeof peer==='string'&&Number.isSafeInteger(until)&&remaining>0&&remaining<=VISIT_MS+1000)
    this.hooks.onQuayVisit?.(peer,until);
  }catch{/* A missed greeting has no effect on saved progress. */}
 });
 source.addEventListener('pond-charms',event=>{
  if(!current())return;
  try{
   const ids:unknown=JSON.parse((event as MessageEvent).data);
   if(Array.isArray(ids)&&ids.length<=10&&ids.every(id=>typeof id==='string'))this.hooks.onPondCharms?.(ids);
  }catch{/* Current cosmetic state is resent on connection. */}
 });
 source.addEventListener('river-mill',event=>{
  if(!current())return;
  try{this.hooks.onMill?.(JSON.parse((event as MessageEvent).data));}catch{/* The next stream handshake restores the mill. */}
 });
 source.addEventListener('stormhart',event=>{
  if(!current()||typeof document==='undefined')return;
  try{const detail=JSON.parse((event as MessageEvent).data);meadowSignal(detail,performance.now());document.dispatchEvent(new CustomEvent('ih2-storm',{detail}));}
  catch{/* A new stream or Atlas read restores the fight. */}
 });
 source.addEventListener('guestbook-scope',event=>{
  if(!current())return;
  try{
   const {plotId}=JSON.parse((event as MessageEvent).data);
   if(typeof plotId==='string'&&/^[1-9][0-9]{0,17}$/.test(plotId)&&this.revokeGuestbook(plotId))this.refreshFromEvent(true);
  }catch{/* Continue waiting for the next verified snapshot. */}
 });
 source.addEventListener('snapshot',event=>{if(!current())return;try{const data=JSON.parse((event as MessageEvent).data);this.accept(data.snapshot??data,{generation,epoch,playerId:this.snapshot?.playerId,guestbookEpoch:this.guestbookEpoch});}catch{reload();}});source.addEventListener('field',event=>{
  if(!current()||!this.snapshot?.sharedPumpworks)return;
  try{this.acceptField(JSON.parse((event as MessageEvent).data));}catch{/* A later authoritative view will replace it. */}
 });source.addEventListener('depths',event=>{
  if(!current()||!this.snapshot?.sharedPumpworks)return;
  try{this.acceptDepths(JSON.parse((event as MessageEvent).data));}catch{/* A later authoritative view will replace it. */}
 });source.addEventListener('supply-favors',event=>{
  if(!current()||!this.snapshot?.supplyFavors)return;
  try{this.hooks.onSupplyFavors?.(JSON.parse((event as MessageEvent).data).offered===true);}
  catch{/* The shelf can refresh on its next visit. */}
 });
 source.addEventListener('briar-practice',event=>{
  if(!current())return;
  try{this.acceptBriar(JSON.parse((event as MessageEvent).data));}
  catch{/* Wait for the next confirmed practice frame. */}
 });
 source.addEventListener('nearby-chat',event=>{
  if(!current()||!this.snapshot?.nearbyChat)return;
  try{
   const parsed=nearbyChatMessageSchema.safeParse(JSON.parse((event as MessageEvent).data));
   if(parsed.success)this.hooks.onNearbyChat?.(parsed.data);
  }catch{/* The chat panel can fetch the bounded journal when opened. */}
 });source.addEventListener('presence',event=>{if(!current())return;try{this.hooks.onPresence?.(JSON.parse((event as MessageEvent).data));}catch{/* Next presence update replaces this one. */}});}
 subscribe(listener:(snapshot:TownSnapshot)=>void){
  this.listeners.add(listener);
  return ()=>{this.listeners.delete(listener);};
 }
 workshopAdapter():RemoteWorkshopAdapter{return{hasSnapshot:()=>this.snapshot!==null,ownsFirstPressing:()=>ownsFirstPressing(this.snapshot?.quest.awarded),ownsRiverRunnerPattern:()=>waterlinePin(this.snapshot?.riverSurvey).owned,ownsKilnScreenPattern:()=>this.snapshot?.kilnScreenPattern===true,ownsPondChimePattern:()=>completePondWatch(this.snapshot?.pondWatch),allocatedElsewhere:prop=>this.snapshot?.plot?homeAllocation(this.snapshot.plot,prop):0,initial:this.snapshot?.workshop,load:async()=>{try{return (await this.load()).workshop;}catch(error){if((error as Error).name==='AbortError'&&this.snapshot)return this.snapshot.workshop;throw error;}},command:(command,present)=>this.workshopOutcome(this.command(command as TownCommand,present)),retry:(present)=>this.workshopOutcome(this.retry(present)),busy:()=>!!this.inFlight,canRetry:()=>this.retryAvailable,now:this.serverNow,subscribe:listener=>this.subscribe(snapshot=>listener(snapshot.workshop))};}
}
