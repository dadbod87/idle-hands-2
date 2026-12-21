import {homeItemIcon} from '../art/joinery.ts';
import {hearingDestination} from '../game/mouse-hearing.ts';
import {roomPlans} from './room-plans.ts';
import {mouseHearing,residentDeeds} from './mouse-hearing.ts';
import {titleOffice,selectedTitle,reviewTitle} from './title-office.ts';
import type {Fitting} from './fitting.ts';
import {roomSample} from './workshop-plan.ts';
import {journalFinder} from './journal-finder.ts';
import {journalRound} from './journal-round.ts';
import {benchPlan,type Project} from './bench-plan.ts';
import {roomPreview} from './workshop-plan.ts';
import {workshopRugs,type RugControls} from './workshop-rugs.ts';
import {RecipePin,nextIngredient} from './recipe-pin.ts';
import {workshopSources} from './workshop-placement.ts';
import {furnishingIcon} from '../game/home-identity.ts';
import {matchesRecipe,recipeWords} from './recipe-search.ts';
import {cookingPattern,orientationMaterials,practiceDepot,paintSkills,promotionReceipt,tradeProgress} from './workshop-progress.ts';
import {pocketNote,pocketNames} from '../game/maker-pocket.ts';
import {readPocket} from './maker-pocket.ts';
import type {AlderBag} from '../game/bag.ts';
import {KILN_SCREEN_ID} from '../game/kiln-screen.ts';
import {RIVER_RUNNER_ID} from '../game/river-reed-runner.ts';
import {CABINET_ID,isBenchFurnishing,TRELLIS_ID,TRELLIS_COST,POND_CHIME_ID,YARD_ONLY_FURNISHING,isYardOnlyFurnishing} from '../game/bench-furnishings.ts';
import type {PaperDollView} from './bag-paper-doll.ts';
import {INKMINT_FINISH,type Inkmint} from '../game/nursery-inkmint.ts';
import {GLASSHOUSE_PLANTS,glasshousePlantArt,type GlasshousePlant} from '../game/glasshouse-plants.ts';
import {CAST_MS,RIVER_SPOT_IDS,type RiverSurvey} from '../game/river-survey.ts';
import {createRiverFindList,updateRiverFinds} from './river-survey.ts';
import {WorkshopPrintControls} from './workshop-print.ts';
import type {WorkshopPrint} from '../game/workshop-print.ts';
import type {FieldNote} from '../game/recent-field-notes.ts';
import {ownsHeadwear,type EarnedHeadwear,type TownHeadwear} from '../game/earned-headwear.ts';
import { gardenBedView } from '../game/garden-view.ts';
import {APPLE_CAP,ORCHARD_BRANCHES,SNACK_CAP,type BranchId,type OrchardPantry} from '../game/orchard.ts';
import { rewardCue, type WorldCue } from '../audio/world-sounds.ts';
import {CafeWriterCandidate,type WriterOutcome} from '../persistence/cafe-writer-candidate.ts';
import {collectionGrant,type CollectionGrant} from '../game/collection-receipt.ts';
import {nextCropBed} from '../game/garden-view.ts';
import {recipeView,benchWork,craftDuration,FURNISHING_ROUTES,type FurnishingRoute} from '../game/crafting-view.ts';
import {BagView} from './bag.ts';
import {ActivityNotebook} from './activity-notebook.ts';
import {activityNotes} from '../game/activity-notebook.ts';
import {CollectionReceiptView} from './collection-receipt.ts';
import {residentArt} from '../art/variety.ts';
import type {CommissionAction} from '../game/commission.ts';
import type {CarpentryAction} from '../game/carpentry.ts';
import type {CropId,GardenAction} from '../game/garden.ts';
import {SURVEY_IDS,SURVEYS,SURVEY_CHOICES,CHOICE_LABELS,type SurveyId} from '../game/fieldwork.ts';
import { createWorkshop, loadWorkshop, settleWorkshop, applyWorkshop, questStep, RECIPES, RECIPE_IDS, type RecipeId, RESOURCE_IDS, PROP_IDS, INDOOR_PROPS, PROPS, PLACEMENT_SLOTS, type WorkshopState, type WorkshopCommand, type PropId, type SlotId } from '../game/live-workshop.ts';
import './workshop.css';
export const WORKSHOP_SAVE_KEY='ih2:workshop:v2';
const SAVE_KEY=WORKSHOP_SAVE_KEY,LEGACY_SAVE_KEY='ih2:workshop:v1';
const names:Record<string,string>={scrap:'Scrap',timber:'Timber',supplies:'Supplies',...Object.fromEntries(PROP_IDS.map(id=>[id,PROPS[id].name]))};
function paintText(element:Element|null|undefined,text:string){if(element&&element.textContent!==text)element.textContent=text;}
export const duration=(ms:number)=>{const seconds=Math.max(0,Math.ceil(ms/1000));return seconds>=3600?`${Math.floor(seconds/3600)}h ${Math.floor(seconds%3600/60)}m`:`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;};
type RemoteOutcome={state:WorkshopState;message:string;ok?:boolean;command?:Record<string,unknown>;playerId?:string;collection?:CollectionGrant};
export type RemoteWorkshopAdapter={hasSnapshot?:()=>boolean;ownsFirstPressing?:()=>boolean;ownsRiverRunnerPattern?:()=>boolean;ownsKilnScreenPattern?:()=>boolean;ownsPondChimePattern?:()=>boolean;busy?:()=>boolean;allocatedElsewhere?:(prop:string)=>number;initial?:WorkshopState;load:()=>Promise<WorkshopState>;command:(command:Record<string,unknown>,present?:()=>boolean)=>Promise<RemoteOutcome>;retry:(present?:()=>boolean)=>Promise<RemoteOutcome>;canRetry:()=>boolean;now:()=>number;subscribe:(listener:(state:WorkshopState)=>void)=>()=>void};
type StarterDestination=typeof RESOURCE_IDS[number]|'bench';
type WorkshopTrip={text:string;label:string;walk:()=>void};
type MaterialRoute={depot:(resource:typeof RESOURCE_IDS[number],arrive:VoidFunction)=>void;bench:VoidFunction;furnishing?:(target:FurnishingRoute,recipe:RecipeId)=>void};
type PanelHost={viewNook?:(spot:typeof PLACEMENT_SLOTS[number])=>void;lunch?:VoidFunction;parcelBench?:VoidFunction;parcelJournal?:VoidFunction;rugs?:RugControls;orchardFirst?:{read:()=>boolean;set:(value:boolean)=>boolean};alderBag?:()=>AlderBag|undefined;alderRack?:()=>void;birdBox?:()=>void;quayTrip?:()=>WorkshopTrip|undefined;marketTrip?:(recipe:RecipeId)=>WorkshopTrip|undefined;seedRoute?:(crop:CropId)=>{label:string;open:()=>void};benchAccess?:{at:()=>boolean;label:()=>string;walk:VoidFunction;directReturn?:()=>boolean};materialRoute?:MaterialRoute;supplyFavors?:()=>{open:VoidFunction;waiting:boolean}|undefined;nearbyChat?:()=>VoidFunction|undefined;fieldGear?:()=>HTMLElement[]|undefined;paperDoll?:()=>PaperDollView;fieldJournal?:(body:HTMLElement)=>void;inkmint?:()=>{state:Inkmint;tray:()=>void;pottery:()=>void;home?:()=>void}|undefined;nurseryPlant?:()=>{plant:GlasshousePlant;striped?:boolean;walk?:()=>void}|undefined;townHeadwear?:()=>TownHeadwear|undefined;readyWork?:(ready:boolean)=>void;recentFieldNotes?:()=>readonly FieldNote[];river?:{read:()=>RiverSurvey|null;walk:()=>void};savedMarigold?:(earned:boolean)=>void;prints?:{visit:VoidFunction;earned:()=>WorkshopPrint[];selected:()=>WorkshopPrint|null;choose:(print:WorkshopPrint|null)=>boolean};wardrobe?:()=>{label:string;open:()=>void};orchard?:()=>OrchardPantry|null|undefined;orchardWalk?:()=>void;walkToOrchardBranch?:(branch:BranchId)=>void;cafeParcels?:()=>void;cue?:(cue:WorldCue)=>void;outings?:()=>void;pondWatch?:()=>void;pondTrip?:()=>WorkshopTrip|undefined;woodlandTrip?:()=>WorkshopTrip|undefined;owner?:()=>string;rig?:()=>string;open:(heading:string)=>void;body:HTMLElement;feedback:(message:string)=>void;inside:()=>boolean;changed:()=>void;teaching?:()=>void;maintenance?:()=>number|'offer'|'collected'|undefined;discoveries?:()=>void;returns?:()=>void;home?:()=>void;homeAvailable?:()=>boolean;yard?:()=>((id:PropId)=>void)|undefined;objective?:()=>{title:string;detail:string;complete?:boolean};commission?:()=>void;finishing?:()=>void;carpentry?:()=>void;garden?:()=>void;atStation?:(id:'bench'|'garden-beds')=>boolean;walkToPlanter?:(arrive:()=>void)=>void;walkToWorkshop?:()=>void;walkToStarter?:(destination:StarterDestination)=>void;walkToStudy?:(id:SurveyId)=>void;walkToCafe?:()=>void;walkToAllotment?:()=>void;kitUse?:()=>string};
export type WorkshopCommandResult={ok:boolean;message:string;state:WorkshopState;retry:boolean};
export class WorkshopUI {
 state:WorkshopState;
 private localWriter:CafeWriterCandidate|null=null;
 private localOutcome:WriterOutcome|null=null;
 private serialized='';
 private active:(()=>void)|null=null;
 private recipePin=new RecipePin();
 private receiptPin?:RecipeId;
 private selected:string='planter';
 private preview:SlotId|null=null;
 private status:HTMLElement|null=null;
 private ownsSave=false;
 private localReadOnlyReason='';
 private releaseLock:(()=>void)|null=null;
 private saved=true;
 private lastSlot:string|null=null;
 private ticker:number;
 private notebook:ActivityNotebook|null=null;
 private recentNotes?:{panel:HTMLDetailsElement;list:HTMLOListElement;entries?:readonly FieldNote[]};
 private fitting:Fitting={};
 private bag:BagView|null=null;
 private collectionView:CollectionReceiptView|null=null;
 private collectionIntent:{id:string;owner:string;rig:string;view:CollectionReceiptView}|null=null;
 private remoteBusy=false;
 private remoteError='';
 private remoteMessage='Town state confirmed.';
 private keepBenchFocus(target:EventTarget|null){if(!(target instanceof HTMLElement)||!this.host.body.contains(target)||!this.host.body.querySelector('[data-recipe-card]'))return;const dialog=target.closest('dialog'),header=dialog?.querySelector('header');if(!dialog?.open||!header)return;const h=header.getBoundingClientRect(),d=dialog.getBoundingClientRect();let b=target.getBoundingClientRect();if(b.y<h.bottom+8)dialog.scrollTop-=h.bottom+8-b.y;b=target.getBoundingClientRect();if(b.height<=d.bottom-h.bottom-20&&b.bottom>d.bottom-12)dialog.scrollTop+=b.bottom-(d.bottom-12);}
 private benchFocused=(event:FocusEvent)=>{if(event.target instanceof HTMLElement&&event.target.matches(':focus-visible'))this.keepBenchFocus(event.target);};
 constructor(private host:PanelHost,private remote?:RemoteWorkshopAdapter){
  this.host.body.addEventListener('focusin',this.benchFocused);
  new ResizeObserver(()=>this.keepBenchFocus(document.activeElement)).observe(this.host.body);
  if(remote){
   this.state=remote.initial??createWorkshop(Date.now());
   remote.subscribe(state=>this.acceptRemote(state));
   this.ticker=window.setInterval(()=>this.updateClocks(),1000);
   window.addEventListener('pagehide',event=>{if(!event.persisted)clearInterval(this.ticker);});
   window.addEventListener('pageshow',event=>{if(event.persisted){this.updateClocks();void remote.load().then(state=>this.acceptRemote(state)).catch(error=>this.host.feedback(error.message));}});
   if(!remote.initial){this.remoteBusy=true;void remote.load().then(state=>this.acceptRemote(state)).catch(error=>{this.remoteError=error.message;this.host.feedback(error.message);}).finally(()=>{this.remoteBusy=false;this.updateClocks();});}
   return;
  }
  this.state=createWorkshop(Date.now());
  try{const text=localStorage.getItem(SAVE_KEY)??localStorage.getItem(LEGACY_SAVE_KEY);if(text){const loaded=loadWorkshop(JSON.parse(text),Date.now());this.state=loaded.state;if(loaded.recovered)this.localReadOnlyReason='Unsupported save kept unchanged · read-only.';}}catch{this.localReadOnlyReason='Local save cannot be read · kept unchanged.';}
  this.localWriter=new CafeWriterCandidate({storage:()=>window.localStorage,locks:()=>navigator.locks,now:Date.now,initialize:()=>createWorkshop(Date.now())});
  const acquire=()=>void this.localWriter!.connect().then(r=>this.acceptLocal(r));acquire();
  window.addEventListener('pagehide',()=>{this.localWriter?.suspend();this.ownsSave=false;});
  window.addEventListener('pageshow',e=>{if(e.persisted)acquire();});
  window.addEventListener('storage',e=>{if(e.key===SAVE_KEY||e.key===LEGACY_SAVE_KEY){const r=this.localWriter?.reload();if(r)this.acceptLocal(r);}});
  this.ticker=window.setInterval(()=>{const state=this.localWriter?.snapshot();if(state)this.state=settleWorkshop(state,Date.now());this.updateClocks();},1000);
 }
 private acceptLocal(r:WriterOutcome){if(r.status==='saved'&&r.teapotAwarded)this.host.cue?.('craft');this.localOutcome=r;this.host.savedMarigold?.(!!r.state?.garden.harvested.marigold);this.ownsSave=r.ownsLease&&r.working!==null;this.saved=!r.dirty&&!['save-failed','unreadable','unavailable','conflict'].includes(r.status);if(r.working)this.state=r.working;this.localReadOnlyReason=['ready','saved','unsaved'].includes(r.status)?'':r.message+(r.status==='unreadable'?' Saved data kept unchanged; actions are read-only.':'');if(this.localReadOnlyReason)this.host.feedback(this.localReadOnlyReason);const tag=document.querySelector('.pilot-tag span');if(tag)tag.textContent=r.dirty?'Unsaved practice · keep tab open':r.status==='ready'||r.status==='saved'?'Local workshop · saved here':'Kept save · read-only';this.host.changed();this.updateClocks();}
 public localSaveRecovery(action:'retry'|'flush'|'reload'|'cancel'){if(!this.localWriter)return;const r=action==='retry'?this.localWriter.retry():action==='flush'?this.localWriter.flush():action==='reload'?this.localWriter.discardAndReload():null;if(action==='cancel'&&this.localWriter.cancelPending())this.acceptLocal(this.localWriter.reload());if(r)this.acceptLocal(r);}

 confirmedBenchState(){
  if(this.remote)return this.remote.hasSnapshot?.()?this.state:undefined;
  return this.localOutcome?.state??undefined;
 }
 confirmedBenchJob():WorkshopState['job']{
  return this.confirmedBenchState()?.job??null;
 }
 snapshot(){return JSON.parse(JSON.stringify(this.state));}
 closed(){this.recentNotes=undefined;this.prints=undefined;this.bag?.destroy();this.bag=null;this.notebook?.destroy();this.notebook=null;this.host.body.closest('dialog')?.classList.remove('notebook-dialog');this.collectionView?.destroy();this.collectionView=null;this.host.body.classList.remove('collection-panel');this.host.body.closest('dialog')?.classList.remove('collection-dialog');this.active=null;this.status=null;this.preview=null;this.lastSlot=null;}
 private acceptRemote(state:WorkshopState){this.state=state;if(!this.remote?.canRetry())this.remoteError='';this.host.changed();this.updateClocks();this.host.body.querySelectorAll<HTMLElement>('[data-quantity]').forEach(el=>paintText(el,String(state.inventory[el.dataset.quantity as typeof RESOURCE_IDS[number]])));}
 private remoteNotice(){
  if(!this.remote||!this.status)return;
  const busy=this.remoteBusy||!!this.remote.busy?.(),unresolved=this.remote.canRetry();
  if(this.collectionView){this.collectionView.retry.textContent=unresolved?'Retry the same request':'Refresh town state';if(busy||this.remoteError)this.collectionView.message(busy?'Waiting for server confirmation…':this.remoteError+(unresolved?' The request may have saved. Retry the same request.':''));else if(!this.collectionView.started)this.collectionView.message(unresolved?'A request is unresolved. Retry the same request before collecting.':'Choose Collect to gather the available material.');return;}
  // Transient transport notices must not replace the confirmed outcome we restore.
  const message=busy?'Waiting for server confirmation…':this.remoteError|| (unresolved?'A request is unresolved. Retry the same request.':this.remoteMessage);
  if(this.status.textContent!==message)this.status.textContent=message;
  let retry=this.host.body.querySelector<HTMLButtonElement>('.remote-retry');
  if(!retry){retry=this.button('Retry the same request',()=>void this.remoteDispatch(null),'remote-retry');this.status.after(retry);}
  retry.hidden=!this.remoteError&&!unresolved;retry.disabled=busy;
 }
 private async remoteDispatch(command:Record<string,unknown>|null,present:()=>boolean=()=>true):Promise<WorkshopCommandResult>{
  const failed=(message:string):WorkshopCommandResult=>({ok:false,state:this.state,message,retry:!!this.remote?.canRetry()});
  if(!this.remote||this.remoteBusy)return failed('A change is still being confirmed.');
  if(command&&this.remote.canRetry()){this.remoteError='Retry the previous request before making another change.';this.remoteNotice();return failed(this.remoteError);}
  const placementFocus=document.activeElement?.closest('#placement');
  const benchOrigin=this.host.body.querySelector<HTMLElement>('[data-bench-work]');const prior=this.state,before=prior.revision;this.remoteBusy=true;this.remoteError='';this.updateClocks();const focusAnchor=document.activeElement;let reveal:(()=>void)|undefined;
  try{
   const receipt:RemoteOutcome=command?await this.remote.command(command,this.collectionView?()=>false:present):this.remote.canRetry()?await this.remote.retry(this.collectionView?()=>false:present):{state:await this.remote.load(),message:'Town state refreshed.',ok:false};
   if(!present()){this.finishCollection(receipt);return failed('The submitting panel changed. Confirmed state is kept.');}
   const matched=command?.kind!=='gather'||receipt.collection?.revision===receipt.state.revision;
   const rank=command&&receipt.ok&&matched?promotionReceipt(prior,receipt.state,command.kind):undefined;
   const promotion=rank?.message??'';
   if(rank)this.host.cue?.(rank.cue);
   const message=receipt.message+promotion;
   this.acceptRemote(receipt.state);
   if(command?.kind==='claim'&&rank)this.showBenchPromotion(benchOrigin,rank.message);
   const shown=this.finishCollection(receipt,true,promotion);if(this.collectionView&&!shown)this.collectionView.message(receipt.command?.kind==='gather'?'Original request resolved. '+receipt.message:receipt.message);this.host.feedback(message);this.remoteMessage=message;if(this.status&&!this.collectionView)this.status.textContent=message;this.preview=null;
   const placement=this.host.body.querySelector('#placement');
   if(placement)this.renderPlacement(placement===placementFocus);
   reveal=()=>{if(present())this.revealBenchWork(benchOrigin,receipt.ok??receipt.state.revision>before,receipt.command??command,focusAnchor);};return{ok:receipt.ok??receipt.state.revision>before,state:this.state,message,retry:false};
  }catch(error){if(!this.remote.canRetry())this.collectionIntent=null;if(!present())return failed('The submitting panel changed. Confirmed state is kept.');this.remoteError=(error as Error).message;this.host.feedback(this.remoteError+(this.collectionView&&this.remote.canRetry()?' The request may have saved. Retry the same request.':''));return failed(this.remoteError);}
  finally{this.remoteBusy=false;this.updateClocks();if(this.remoteError)this.remoteNotice();reveal?.();}
 }
 public async runCommission(action:CommissionAction,expectedRevision?:number,present:()=>boolean=()=>true):Promise<WorkshopCommandResult>{
  const command={kind:'commission',commissionAction:action,...(expectedRevision===undefined?{}:{expectedRevision})};
  if(this.remote)return this.remoteDispatch(command,present);
  const result=this.dispatch(command);return{ok:result?.ok??false,message:result?.message??'No change was made.',state:this.state,retry:false};
 }
 public async runCarpentry(action:CarpentryAction,present:()=>boolean=()=>true):Promise<WorkshopCommandResult>{if(this.remote)return this.remoteDispatch({kind:'carpentry',carpentryAction:action},present);const result=this.dispatch({kind:'carpentry',carpentryAction:action});return{ok:result?.ok??false,message:result?.message??'No change was made.',state:this.state,retry:false};}
 public async runGarden(action:GardenAction):Promise<WorkshopCommandResult>{
  if(this.remote)return this.remoteDispatch({kind:'garden',gardenAction:action});
  const result=this.dispatch({kind:'garden',gardenAction:action});return{ok:result?.ok??false,message:result?.message??'No change was made.',state:this.state,retry:false};
 }
 public async retryCommission(present:()=>boolean):Promise<WorkshopCommandResult>{return this.remote?this.remoteDispatch(null,present):{ok:false,message:'There is no shared request to retry.',state:this.state,retry:false};}
 public async retryGarden():Promise<WorkshopCommandResult>{return this.remote?this.remoteDispatch(null):{ok:false,message:'There is no shared request to retry.',state:this.state,retry:false};}
 public async serveCafe(presentation:'slices'|'soup'|'formal',expectedRevision:number,present:()=>boolean):Promise<WorkshopCommandResult>{
  if(this.remote)return this.remoteDispatch({kind:'cafe-serve',presentation,expectedRevision},present);
  const before=this.state,r=this.localWriter?.serve({presentation,expectedRevision});if(!r)return{ok:false,message:'The save is unavailable.',state:this.state,retry:false};this.acceptLocal(r);
  const rank=r.status==='saved'?promotionReceipt(before,this.state,'cafe-serve'):undefined;
  if(rank)this.host.cue?.(rank.cue);
  const message=r.message+(rank?.message??'');
  return{ok:r.status==='saved',message,state:this.state,retry:r.canRetry};
 }
 public async retryCafe(present:()=>boolean):Promise<WorkshopCommandResult>{if(this.remote)return this.remoteDispatch(null,present);const r=this.localWriter?.retry();if(!r)return{ok:false,message:'No request to retry.',state:this.state,retry:false};this.acceptLocal(r);return{ok:r.status==='saved',message:r.message,state:this.state,retry:r.canRetry};}
 public cafeTeapotAvailable(){return this.state.owned.teapot-Object.values(this.state.placements).filter(p=>p==='teapot').length-(this.remote?.allocatedElsewhere?.('teapot')??0);}
 public cafeLocalStatus(){return this.localOutcome;}
 public gardenClock(){return Math.floor(this.remote?.now()??Date.now());}
 public gardenSaveStatus(){return{busy:this.remoteBusy,canRetry:!!this.remote?.canRetry()||!!this.localOutcome?.canRetry,readOnly:!this.remote&&!this.ownsSave,error:this.remoteError||this.localReadOnlyReason||(!this.remote&&!this.ownsSave?'This tab is read-only while another tab owns the save, or this browser cannot coordinate saves. Reload after closing other game tabs.':'')};}

 private freezeLocalSave(){this.saved=false;const tag=document.querySelector('.pilot-tag span');if(tag)tag.textContent='Saved data kept · read-only';this.localReadOnlyReason='This local save could not be read safely. It has been kept unchanged; actions are read-only.';this.ownsSave=false;this.releaseLock?.();this.releaseLock=null;this.host.feedback(this.localReadOnlyReason);}
 private synchronize(){if(this.localWriter)this.acceptLocal(this.localWriter.reload());}
 private persist(_quiet=false){return this.saved;}
 private button(text:string,handler:()=>void,className=''){const b=document.createElement('button');b.type='button';b.textContent=text;b.className=className;b.onclick=handler;return b;}
 private p(text:string,className=''){const p=document.createElement('p');p.textContent=text;p.className=className;return p;}
 private begin(title:string,render:()=>void){if(!this.remote)this.state=settleWorkshop(this.state,Date.now());this.persist();this.host.open(title);this.active=render;this.status=null;this.remoteMessage='Town state confirmed.';if(this.remote)this.remoteBusy=true;render();if(this.remote){void this.remote.load().then(state=>this.acceptRemote(state)).catch(error=>{this.remoteError=error.message;this.host.feedback(error.message);}).finally(()=>{this.remoteBusy=false;this.updateClocks();});}}
 private notice(){this.status=this.p('','workshop-status');this.status.setAttribute('role','status');this.host.body.append(this.status);this.remoteNotice();}
 private dispatch(command:Record<string,unknown>){
  if(this.remote){void this.remoteDispatch(command);return;}
  if(!this.ownsSave){const message=this.localReadOnlyReason||'Workshop open in another tab, or local-save coordination unavailable. Close other game tabs and reload this one to continue.';this.host.feedback(message);if(this.status)this.status.textContent=message;return{ok:false,message};}
  const benchOrigin=this.host.body.querySelector<HTMLElement>('[data-bench-work]');const before=this.state,id=typeof command.id==='string'?command.id:crypto.randomUUID();
  const receipt=this.localWriter!.command({...command,id,expectedRevision:typeof command.expectedRevision==='number'?command.expectedRevision:this.state.revision});this.acceptLocal(receipt);
  const rank=receipt.status==='saved'&&receipt.ordinaryAccepted?promotionReceipt(before,this.state,command.kind):undefined;
  const promotion=rank?.message??'';
  const message=receipt.message+promotion;this.host.feedback(message);this.host.changed();
  // Keep the action controls stable: update quantities/timers without rebuilding the form.
  const grant=receipt.ordinaryAccepted&&command.kind==='gather'?collectionGrant(id,this.host.owner?.()??'local',command.resource,before,this.state):undefined;
  if(receipt.status==='saved'&&receipt.ordinaryAccepted&&(command.kind!=='gather'||grant)){
   const cue=rewardCue(command);
   if(cue)this.host.cue?.(cue);
   if(rank)this.host.cue?.(rank.cue);
  }
  this.finishCollection({state:this.state,message:receipt.message,ok:receipt.ordinaryAccepted,command:{...command,id},playerId:this.host.owner?.()??'local',collection:grant},this.saved,promotion);
  this.updateClocks();if(this.status&&!this.collectionView)this.status.textContent=message;
  this.host.body.querySelectorAll<HTMLElement>('[data-quantity]').forEach(el=>{el.textContent=String(this.state.inventory[el.dataset.quantity as typeof RESOURCE_IDS[number]]);});
  if(command.kind==='claim'&&rank)this.showBenchPromotion(benchOrigin,rank.message);
  this.revealBenchWork(benchOrigin,receipt.ordinaryAccepted,command);return{ok:receipt.ordinaryAccepted,message};
 }
 private showBenchPromotion(origin:HTMLElement|null,message:string){
  if(!origin||this.host.body.querySelector('[data-bench-work]')!==origin||this.state.job)return;
  const banner=origin.querySelector<HTMLElement>('.bench-promotion');
  if(banner){banner.textContent=message.trim();banner.hidden=false;}
 }

 private revealBenchWork(origin:HTMLElement|null,ok:boolean,command:Record<string,unknown>|null|undefined,focusAnchor?:Element|null){
  if(!ok||!['craft','claim'].includes(String(command?.kind))||!origin||document.hidden||this.host.body.querySelector('[data-bench-work]')!==origin)return;
  const dialog=origin.closest('dialog'),head=dialog?.querySelector('header');if(!dialog?.open||!head)return;
  // Disabling the submitting button can move focus to the modal/body while a
  // real reply is pending. Preserve an explicitly chosen different control.
  const active=document.activeElement;if(focusAnchor&&active!==focusAnchor&&active!==document.body&&active!==dialog)return;
  const target=origin.querySelector<HTMLElement>(command?.kind==='claim'?'[data-bench-bag]':'[data-bench-title]');if(!target||target.hidden)return;target.tabIndex=command?.kind==='claim'?0:-1;target.focus({preventScroll:true});
  if(command?.kind==='craft')dialog.scrollTop+=origin.getBoundingClientRect().top-head.getBoundingClientRect().bottom-12;
  else{dialog.scrollTop+=origin.getBoundingClientRect().top-head.getBoundingClientRect().bottom-12;const h=head.getBoundingClientRect(),d=dialog.getBoundingClientRect();let b=target.getBoundingClientRect();if(b.y<h.bottom+8)dialog.scrollTop-=h.bottom+8-b.y;b=target.getBoundingClientRect();if(b.bottom>d.bottom-12)dialog.scrollTop+=b.bottom-(d.bottom-12);}
 }
 private disclosure(){return this.p(this.remote?'Shared practice town · fictional residents. Confirmed changes are saved here.':'Local practice save · this browser only. No account, trading or shared town progress.','disclosure');}
 private resources(){const list=document.createElement('dl');list.className='resource-list';for(const id of RESOURCE_IDS){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=names[id];const icon=document.createElement('img');icon.src=homeItemIcon(id);icon.alt='';icon.width=32;icon.height=32;icon.className='item-icon';dt.prepend(icon);dd.dataset.quantity=id;dd.textContent=String(this.state.inventory[id]);list.append(dt,dd);}return list;}
 showSketchbook(station?:SurveyId){const render=()=>{
  const b=this.host.body;b.replaceChildren();
  b.append(this.p('The grounds committee needs three observations. Trees cannot fill out forms. Apparently that makes it your job. Explore the square in any order; looking is free, and your bench keeps working.'));
  const progress=this.p('');progress.dataset.sketchProgress='';progress.className='quest-card';b.append(progress);
  const job=this.p('');job.dataset.job='';b.append(job);
  if(station){const study=SURVEYS[station];b.append(this.p(study.question),this.p(study.hint,'disclosure'));
   for(const choice of SURVEY_CHOICES){const answer=this.button(CHOICE_LABELS[choice],()=>this.dispatch({kind:'survey',station,choice}),'destination');answer.dataset.surveyChoice=station;b.append(answer);}
   b.append(this.button('Back to town sketchbook',()=>this.showSketchbook(),'destination'));
  }
  for(const id of station?[station]:SURVEY_IDS){const section=document.createElement('section');section.className='sketch-card';
   const image=document.createElement('img');image.src='/art/fieldwork/study-'+id+'.svg';image.alt=SURVEYS[id].name+' — earned field sketch';image.width=160;image.height=192;image.dataset.sketchImage=id;
   const note=this.p('');note.dataset.sketchRecord=id;section.append(image,note);
   if(!station&&this.host.walkToStudy)section.append(this.button('Find '+SURVEYS[id].name,()=>this.host.walkToStudy?.(id),'destination'));b.append(section);
  }
  const certificate=document.createElement('img');certificate.src='/art/fieldwork/naturalist-keepsake.svg';certificate.alt='Neighborhood Naturalist — honorary department of looking at things';certificate.width=240;certificate.height=160;certificate.dataset.sketchKeepsake='';certificate.className='sketch-keepsake';b.append(certificate);
  b.append(this.p('Three studies earn a keepsake for your journal. It stays saved; it is not furniture or a production bonus. No weather window or bridge access needed. When your fieldwork is done, redecorate, meet the residents, or head home. The trees will manage.','disclosure'));this.notice();b.append(this.disclosure());this.updateClocks();
 };this.begin(station?SURVEYS[station].name:'Town sketchbook',render);}
 private collectionCurrent(view:CollectionReceiptView,owner:string,rig:string){return this.collectionView===view&&view.root.isConnected&&(this.host.owner?.()??'local')===owner&&residentArt(this.host.rig?.()??'devon')===rig;}
 private gather(resource:CollectionGrant['resource'],view:CollectionReceiptView){
  if(!view.usable||this.collectionView!==view||this.remote?.busy?.()||this.remoteBusy||this.remoteError||this.remote?.canRetry()||!this.state.nodes[resource].stock||Object.values(this.state.inventory).reduce((a,v)=>a+v,0)>=60)return;
  const owner=this.host.owner?.()??'local',rig=residentArt(this.host.rig?.()??'devon');
  if(!this.remote&&!this.ownsSave){view.begin('');this.dispatch({kind:'gather',resource});return;}
  const id=crypto.randomUUID();this.collectionIntent={id,owner,rig,view};view.begin(id);this.host.feedback('Confirming collection…');
  if(this.remote)void this.remoteDispatch({kind:'gather',resource,id},()=>this.collectionCurrent(view,owner,rig));else this.dispatch({kind:'gather',resource,id});
 }
 private finishCollection(receipt:RemoteOutcome,saved=true,promotion=''){
  const intent=this.collectionIntent;if(!intent)return false;
  if(receipt.command?.id!==intent.id){if(!this.remote?.canRetry())this.collectionIntent=null;return false;}
  this.collectionIntent=null;
  if(!this.collectionCurrent(intent.view,intent.owner,intent.rig))return false;
  const g=receipt.collection;
  if(receipt.ok&&g&&g.commandId===intent.id&&g.playerId===intent.owner&&g.resource===intent.view.resource){
   // A retried receipt may be older than the current snapshot. Never attach
   // a level earned by a later action to that collection.
   const earned=saved&&g.revision===receipt.state.revision?promotion:'';
   const confirmed=intent.view.confirm(g,saved,receipt.message,earned);
   if(confirmed&&saved)this.offerStarterRoute(intent.view);
  }else intent.view.message(receipt.message);
  return true;
 }
 private starterDestination(view:CollectionReceiptView):StarterDestination|undefined{
  if(this.state.stats.plantersCrafted||this.state.job||this.host.body.querySelector('[data-depot-return]'))return;
  const needed=RESOURCE_IDS.filter(resource=>this.state.inventory[resource]<RECIPES.planter.cost[resource]);
  return needed.length?needed.find(resource=>resource!==view.resource&&this.state.nodes[resource].stock>0):'bench';
 }
 private openRecipeDepot(resource:typeof RESOURCE_IDS[number],recipe:RecipeId){
  const route=this.host.materialRoute,owner=this.host.owner?.()??'local';
  if(!route)return;
  route.depot(resource,()=>{
   if((this.host.owner?.()??'local')!==owner)return;
   this.showResource(resource,{label:'Walk back to the work bench',walk:route.bench,recipe});
  });
 }
 private offerStarterRoute(view:CollectionReceiptView){
  const id=this.receiptPin,route=this.host.materialRoute,owner=this.host.owner?.()??'local';
  if(id&&route&&this.recipePin.read(owner)===id){
   const next=nextIngredient(this.state,id,!!route.furnishing);
   if(next.action.kind!=='depot'||next.action.id===view.resource){view.clearNext();return;}
   const target=next.action.id;
   view.offerNext('Next · '+names[target]+' depot',()=>{
    const ready=this.remote?this.remote.hasSnapshot?.()&&!this.remote.canRetry()&&!this.remoteBusy&&!this.remote.busy?.():this.ownsSave&&this.saved;
    if(!ready||owner!==(this.host.owner?.()??'local')||this.recipePin.read(owner)!==id)return;
    const current=nextIngredient(this.state,id,!!route.furnishing).action;
    if(current.kind!=='depot'||current.id!==target){this.offerStarterRoute(view);return;}
    this.openRecipeDepot(target,id);
   },!this.remote);
   return;
  }
  const walk=this.host.walkToStarter,next=this.starterDestination(view);
  if(!walk||!next){view.clearNext();return;}
  view.offerNext(next==='bench'?'Walk to the work bench':'Walk to '+names[next]+' depot',()=>{
   const settled=this.remote?this.remote.hasSnapshot?.()&&!this.remote.canRetry()&&!this.remoteBusy&&!this.remote.busy?.():this.ownsSave&&this.saved;
   if(!settled)return;
   if(this.starterDestination(view)!==next){this.offerStarterRoute(view);return;}
   walk(next);
  },!this.remote);
 }
 showResource(resource:typeof RESOURCE_IDS[number],returnRoute?:{label:string;walk:VoidFunction;recipe?:RecipeId}){const render=()=>{
  this.collectionView?.destroy();const b=this.host.body;b.replaceChildren();b.classList.add('collection-panel');b.closest('dialog')?.classList.add('collection-dialog');b.append(this.p('Rescued from the company’s extremely ambitious disposal policy.'),this.resources());
  const stock=this.p('');stock.dataset.node=resource;b.append(stock);const owner=this.host.owner?.()??'local',rig=residentArt(this.host.rig?.()??'devon');
  this.receiptPin=returnRoute?.recipe===this.recipePin.read(owner)?returnRoute?.recipe:undefined;
  const reserveRoute=!!this.receiptPin||!returnRoute&&!!this.host.walkToStarter&&!this.state.stats.plantersCrafted&&!this.state.job;
  const view=new CollectionReceiptView(resource,rig,()=>this.collectionCurrent(view,owner,rig),()=>this.gather(resource,view),()=>void this.remoteDispatch(null,()=>this.collectionCurrent(view,owner,rig)),reserveRoute||!!this.remote);
  this.collectionView=view;b.append(view.root);this.status=view.status;
  if(returnRoute){const back=this.button(returnRoute.label,returnRoute.walk,'destination');back.dataset.depotReturn='';b.append(back);}
  b.append(this.p('Each depot holds at most 6. One unit returns every 4 real hours, for up to 24 real hours per absence. Bag capacity: 60 materials. Returning often does not speed it up.','disclosure'),this.disclosure());this.updateClocks();queueMicrotask(()=>{if(this.collectionCurrent(view,owner,rig))view.focus();});
 };this.begin(names[resource]+' depot',render);}

 private project:Project=new Map();
 private planner?:ReturnType<typeof benchPlan>;
 showBench(focusRecipe?:RecipeId){const render=()=>{
  const b=this.host.body;b.replaceChildren();b.classList.add('bench-panel');
  const access=this.remote?this.host.benchAccess:undefined;
  if(access&&!access.at()){
   const preview=document.createElement('section');
   preview.className='bench-approach';
   preview.append(this.p('Preview recipes here. Make and collect at the workshop bench.'),
    this.button(access.label(),access.walk,'destination'));
   b.append(preview);
  }else b.append(this.p('One job at a time. The forms can wait.','bench-intro'));
  const materials=document.createElement('div');materials.className='bench-materials';materials.setAttribute('aria-label','Materials in your bag');
  for(const id of RESOURCE_IDS){const card=document.createElement('div'),label=document.createElement('span'),icon=document.createElement('img'),quantity=document.createElement('strong');icon.src=homeItemIcon(id);icon.alt='';icon.width=20;icon.height=20;label.append(icon,names[id]);quantity.dataset.quantity=id;quantity.textContent=String(this.state.inventory[id]);card.append(label,quantity);materials.append(card);}b.append(materials);
  const work=document.createElement('section');work.className='bench-work';work.dataset.benchWork='';work.dataset.seen=this.state.job?'1':'0';work.hidden=!this.state.job;
  const title=document.createElement('h3');title.dataset.benchTitle='';const job=this.p('','bench-clock');job.dataset.job='';job.tabIndex=0;const detail=this.p('','bench-output');detail.dataset.benchWorkDetail='';
  const claim=this.button('Collect finished work',()=>this.dispatch({kind:'claim'}),'destination');claim.dataset.claim='';claim.setAttribute('aria-describedby','bench-work-detail');detail.id='bench-work-detail';detail.tabIndex=0;const bag=this.button('Open bag',()=>{
   const recipe=work.dataset.recipe;
   this.showInventory(false,RECIPE_IDS.includes(recipe as RecipeId)?recipe as RecipeId:undefined);
  },'destination');bag.dataset.benchBag='';bag.hidden=true;
  const rank=this.p('','bench-promotion');rank.id='bench-promotion';rank.hidden=true;
  const practice=document.createElement('div');
  practice.className='bench-practice';practice.hidden=true;
  const caption=document.createElement('strong'),meter=document.createElement('progress'),next=document.createElement('span');
  meter.setAttribute('aria-label','Making progress toward the next rank');
  practice.append(caption,meter,next);
  bag.setAttribute('aria-describedby','bench-work-detail bench-promotion bench-practice');
  practice.id='bench-practice';
  // Keep the replacement action in the same slot even on a first mark or promotion.
  work.append(title,job,detail,claim,bag,rank,practice);b.append(work);
  this.host.parcelBench?.();
  const outing=document.createElement('section');
  outing.className='bench-outing';
  outing.dataset.benchOuting='';
  outing.hidden=true;
  b.append(outing);
  const recipeHeading=document.createElement('h3');recipeHeading.textContent='Choose a recipe';b.append(recipeHeading);
  const cards:Array<{name:string;section:HTMLElement;heading:HTMLElement;action:HTMLButtonElement}>=[];
  for(const id of RECIPE_IDS){
   if(id===TRELLIS_ID?!this.remote?.ownsFirstPressing?.():isBenchFurnishing(id)&&!this.state.stats.planterPlacedAfterCraft)continue;
   if(id===RIVER_RUNNER_ID&&!this.remote?.ownsRiverRunnerPattern?.()&&!(this.state.owned[id]??0)&&this.state.job?.recipe!==id)continue;
   if(id===KILN_SCREEN_ID&&!this.remote?.ownsKilnScreenPattern?.()&&!(this.state.owned[id]??0)&&this.state.job?.recipe!==id)continue;
   if(id===POND_CHIME_ID&&!this.remote?.ownsPondChimePattern?.()&&!(this.state.owned[id]??0)&&this.state.job?.recipe!==id)continue;
   const view=recipeView(this.state,id),section=document.createElement('section');section.className='recipe recipe-card';section.dataset.recipeCard=id;
   const header=document.createElement('div');header.className='recipe-heading';const icon=document.createElement('img');icon.src=homeItemIcon(id==='bridge-kit'?'crate':id);icon.alt='';icon.width=40;icon.height=40;const name=document.createElement('h4');name.textContent='1 '+view.name;header.append(icon,name);
   const output=this.p(isYardOnlyFurnishing(id)?YARD_ONLY_FURNISHING:'Bag · '+view.pocket+' pocket','recipe-output'),time=this.p('','recipe-time');time.dataset.recipeTime=id;const cost=this.p('Cost: '+(id===TRELLIS_ID?TRELLIS_COST:RESOURCE_IDS.filter(key=>view.cost[key]>0).map(key=>view.cost[key]+' '+key).join(' · ')),'recipe-cost'),reason=this.p('','recipe-reason');reason.dataset.recipeReason=id;reason.id='recipe-reason-'+id;reason.tabIndex=0;
   const craft=this.button('Make '+view.name,()=>this.dispatch({kind:'craft',recipe:id}),'destination');craft.dataset.craft=id;craft.setAttribute('aria-describedby',reason.id);section.append(header,output,time,cost,craft,reason);
   const route=this.host.materialRoute;
   if(route){
    const depot=this.button('',()=>{
     const resource=recipeView(this.state,id).depot;
     if(resource)this.openRecipeDepot(resource,id);
     else{const target=recipeView(this.state,id).furnishingRoute;if(target)route.furnishing?.(target,id);}
    },'destination recipe-depot');
    depot.dataset.recipeDepot=id;depot.hidden=true;depot.setAttribute('aria-describedby',reason.id);section.append(depot);
   }
   cards.push({name:recipeWords(view),section,heading:name,action:craft});
   b.append(section);
  }
  let reviewing:HTMLElement|undefined;
  let applyFilter:(()=>void)|undefined;
  const endReview=()=>{reviewing=undefined;back.remove();applyFilter?.();};
  const back=document.createElement('button');
  back.type='button';back.className='destination plan-return';back.textContent='Back to plan';
  const review=(id:RecipeId,source:HTMLButtonElement)=>{
   const card=cards.find(c=>c.section.dataset.recipeCard===id);
   if(!card||!card.section.isConnected)return;
   reviewing=card.section;applyFilter?.();
   card.section.append(back);
   back.onclick=()=>{
    endReview();
    const plan=source.closest('details');
    if(plan)plan.open=true;
    const target=source.closest('[hidden]')?plan?.querySelector('summary'):source;
    target?.focus({preventScroll:true});
    target?.scrollIntoView({block:'center'});
   };
   this.focusBenchRecipe(id);
  };
  this.planner=benchPlan(()=>this.state,cards.map(c=>c.section.dataset.recipeCard as RecipeId),this.project,review);
  recipeHeading.before(this.planner.root);
  if(this.state.stats.planterPlacedAfterCraft&&cards.length>=6){
   const label=document.createElement('label');label.className='bench-find-recipe';label.textContent='Find a recipe';
   const search=document.createElement('input');search.type='search';search.autocomplete='off';search.enterKeyHint='search';
   const result=this.p('','bench-search-status');result.setAttribute('role','status');
   search.placeholder='Name, ingredient, indoor or yard';
   const stock=document.createElement('select');
   stock.setAttribute('aria-label','Filter by materials');
   stock.className='bench-stock';
   stock.append(new Option('All recipes','all'),new Option('Enough materials','enough'),new Option('Missing materials','short'));
   label.append(search);recipeHeading.after(label,stock,result);
   const filter=()=>{
    const query=search.value.toLowerCase().trim();

    let matches=0,extra=false;
    for(const {name,section} of cards){
     const match=matchesRecipe(name,query,stock.value,section.dataset.missing==='yes');
     const visible=match||section===reviewing;
     if(visible&&!match)extra=true;
     if(section.hidden===visible)section.hidden=!visible;
     if(match)matches++;
    }
    const message=extra?'Showing a planned recipe outside your filters.':!query&&stock.value==='all'?'':matches?matches+' '+(matches===1?'recipe':'recipes')+' found.':'No recipes match.';
    if(result.textContent!==message)result.textContent=message;
   };
   applyFilter=filter;
   search.oninput=endReview;
   stock.onchange=endReview;
   stock.addEventListener('stockchange',filter);
   search.onkeydown=event=>{
    if(event.isComposing)return;
    if(event.key==='Enter'){
     event.preventDefault();
     endReview();
     const first=cards.find(card=>!card.section.hidden);
     if(first){
      const target=first.action.disabled?first.heading:first.action;
      if(target===first.heading)target.tabIndex=-1;
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'center'});
     }
    }else if(event.key==='Escape'&&(search.value||stock.value!=='all')){
     event.preventDefault();
     event.stopPropagation();
     search.value='';stock.value='all';endReview();
    }
   };
  }
  if(this.host.materialRoute&&cards.length){
   const recipes=cards.map(card=>card.section.dataset.recipeCard as RecipeId);
   cards[0]!.section.before(this.recipePin.picker(this.host.owner?.()??'local',recipes));
  }
  if(this.host.teaching){
   const action=this.button('Orientation maintenance',()=>this.host.teaching?.(),'destination');
   const line=this.p('','maintenance-note');
   line.id='bench-maintenance-note';
   action.setAttribute('aria-describedby',line.id);
   const ticket=document.createElement('div');
   ticket.className='bench-maintenance';
   ticket.append(line,action);b.append(ticket);
  }
  const activities=document.createElement('details'),summary=document.createElement('summary');activities.className='bench-activities';summary.textContent='Other things to do';activities.append(summary);
  if(this.host.commission)activities.append(this.button('Pip’s post · route & letterbox',()=>this.host.commission!(),'destination'));
  activities.append(this.button('While work runs · town sketchbook',()=>this.showSketchbook(),'destination'));if(this.host.carpentry)activities.append(this.button('Pine workshop · tools, easels & hampers',()=>this.host.carpentry!()));if(this.host.garden)activities.append(this.button('While work runs · your allotment',()=>this.host.garden?.(),'destination'));b.append(activities);
  const rules=document.createElement('details'),rulesTitle=document.createElement('summary');rules.className='bench-rules';rulesTitle.textContent='How crafting works';rules.append(rulesTitle,this.p('Materials are spent when a job starts. Time is real, even while you are away. Finished work waits for you to collect it into your bag. Jobs never repeat automatically. Your first planter takes five seconds; later ones take eight hours.'),this.p('This bench is extremely optimistic.'));b.append(rules);this.notice();b.append(this.disclosure());this.updateClocks();
 };this.begin('Your work bench',render);
 if(focusRecipe)this.focusBenchRecipe(focusRecipe);
 }
 private focusBenchRecipe(focusRecipe:RecipeId){
  const card=this.host.body.querySelector<HTMLElement>('[data-recipe-card="'+focusRecipe+'"]');
  const heading=card?.querySelector<HTMLElement>('h4');
  if(heading&&card){
   heading.tabIndex=-1;
   heading.focus({preventScroll:true});
   const dialog=card.closest('dialog'),header=dialog?.querySelector('header');
   if(dialog&&header){
    const top=header.getBoundingClientRect().bottom+6;
    const room=dialog.getBoundingClientRect().bottom-top;
    const box=card.getBoundingClientRect();
    dialog.scrollTop+=box.top-top-Math.max(0,(room-box.height)/2);
   }else heading.scrollIntoView({block:'center'});
  }
 }
 private switchPersonalTool(open:()=>void){
  open();
  this.host.body.closest('dialog')?.querySelector<HTMLButtonElement>('[aria-label="Close panel"]')?.focus({preventScroll:true});
 }
 private toolSwitch(){
  const row=document.createElement('div');
  row.className='personal-tool-switch';
  row.append(journalFinder(this.host.body),this.button('Open bag',()=>this.switchPersonalTool(()=>this.showInventory())));
  return row;
 }
 get clerkCapOwned(){return this.host.townHeadwear?.()?.clerkOwned===true;}
 showEquipment(backToWork?:()=>void){this.showInventory(false,undefined,{backToWork});}
 refreshPaperDoll(){this.bag?.refreshPaperDoll();}
 showFieldGear(item?:string){this.showInventory(false,undefined,{field:true,fieldItem:item});}
 showTailoringGear(tailored:'shirt'|'trousers'|'gloves'|'apron'){this.showInventory(false,undefined,{tailored});}
 showHeadwear(item:EarnedHeadwear){this.showInventory(false,undefined,{item});}
 showInventory(arrange=false,received?:PropId|'bridge-kit'|'orchard-snack',equipment?:{backToWork?:()=>void;item?:EarnedHeadwear;field?:boolean;fieldItem?:string;boots?:boolean;tailored?:'shirt'|'trousers'|'gloves'|'apron'}){const render=()=>{
  const b=this.host.body;b.replaceChildren();b.closest('dialog')?.classList.add('notebook-dialog');
  const chooseFurniture=this.host.inside()?(id:PropId)=>{
   this.selected=id;
   select.value=id;
   const planned=this.recipePin.planned(this.host.owner?.()??'local',id,this.state.placements);
   this.preview=planned?.id??null;
   this.renderPlacement();
   const firstEmpty=planned??this.firstEmptyWorkshopSlot();
   this.bag?.arrange(firstEmpty?'[data-slot="'+firstEmpty.id+'"]':'[data-placement-hint]');
  }:undefined;
  this.bag?.destroy();
  const owner=this.host.owner?.();
  const present=()=>this.bag===bag&&owner===this.host.owner?.();
  const preference=this.host.orchardFirst;
  const paperDoll=this.host.paperDoll;
  const titleOwner=this.host.owner?.()??'local';
  const chosenTitle=selectedTitle(titleOwner,residentDeeds(titleOwner,this.state,paperDoll?.().deeds,!this.remote));
  if(this.fitting.owner!==owner)this.fitting={owner};
  const fitting=this.fitting;
  const bag=new BagView(this.state,this.host.orchard?.()!==undefined?()=>this.host.orchard?.()??null:undefined,chooseFurniture,owner,{
   alder:this.host.alderBag,alderRack:this.host.alderRack,birdBox:this.host.birdBox,
   orchardFirst:preference&&{read:preference.read,set:value=>present()&&preference.set(value)},
   seedRoute:this.host.seedRoute,fieldGear:this.host.fieldGear?.(),paperDoll:paperDoll?()=>({...paperDoll(),chosenTitle:this.host.owner&&this.host.owner()!==titleOwner?undefined:chosenTitle,...(!this.remote?{makerPocket:true}:{}),fitting}):undefined,wardrobe:this.host.wardrobe?.(),openSawLesson:this.host.carpentry,backToWork:equipment?.backToWork,
   townHeadwear:this.remote?{trail:this.host.discoveries,carpentry:this.host.carpentry,wear:item=>{
    const owned=this.host.townHeadwear?.();
    const target=item??owned?.worn;
    if(!present()||!owned||!target||!ownsHeadwear(owned,target)||item===owned.worn||this.remoteBusy||this.remote?.busy?.()||this.remoteError||this.remote?.canRetry())return;
    bag.headwearNotice(target,'Saving headwear…');
    void this.remoteDispatch({kind:'wear-headwear',item},present).then(result=>{
     if(present())bag.headwearNotice(target,result.ok?'':result.message);
    });
   }}:undefined,
   equipSaw:()=>{
   const save=this.gardenSaveStatus(),saw=this.state.carpentry.saw;
   if(!present()||!saw.owned||save.busy||save.canRetry||save.readOnly||(this.remote&&(this.remote.busy?.()||this.remoteError)))return;
   bag.equipmentStatus('Saving equipment…');
   const action={action:'equip-saw',equipped:!saw.equipped} as const;
   void this.runCarpentry(action,present).then(result=>{
    if(!present())return;
    bag.equipmentStatus(result.ok&&this.saved?'':result.message);
   });
  }},this.host.yard?.());
  this.bag=bag;
  const nursery=this.host.nurseryPlant?.();
  if(nursery){
   const card=document.createElement('section');
   card.className='bag-nursery-keepsake';
   const icon=document.createElement('img');
   icon.src=glasshousePlantArt(nursery.plant,nursery.striped);
   icon.alt='';
   icon.width=48;
   icon.height=48;
   const label=document.createElement('div');
   const title=document.createElement('strong');
   title.textContent=GLASSHOUSE_PLANTS[nursery.plant].name;
   label.append(title,this.p(nursery.striped?INKMINT_FINISH:'Glasshouse keepsake'));
   card.append(icon,label);
   if(nursery.walk)card.append(this.button('Walk to your windowsill',nursery.walk,'destination'));
   b.append(card);
  }
  b.append(bag.root);
  if(this.host.home&&this.host.homeAvailable?.()){
   const home=this.button('Inspect or arrange a house',()=>this.host.home?.(),'destination');
   home.dataset.bagArrange='';
   b.append(home);
  }
  const arrangement=document.createElement('details');arrangement.className='bag-arrangement';arrangement.dataset.bagArrange='';
  const summary=document.createElement('summary');summary.textContent='Arrange workshop furniture';arrangement.append(summary);
  if(!this.host.inside())arrangement.append(this.p('Enter your workshop to arrange furniture.'));
  const select=document.createElement('select');select.setAttribute('aria-label','Furniture to place');
  for(const id of INDOOR_PROPS){const opt=document.createElement('option');opt.value=id;opt.textContent=names[id];select.append(opt);}select.value=this.selected;select.onchange=()=>{this.selected=select.value;this.preview=null;this.renderPlacement();};arrangement.append(select);
  const placement=document.createElement('div');placement.id='placement';arrangement.append(placement);b.append(arrangement,this.button('Open journal',()=>this.switchPersonalTool(()=>this.showJournal())));this.renderPlacement();this.notice();b.append(this.disclosure());this.updateClocks();
 };
 this.begin('Bag',render);
 if(arrange){
  this.bag?.openPocket('furniture');
  this.bag?.arrange();
 }else if(received){
  this.bag?.focusReceived(received);
 }else if(equipment){
  this.bag?.openPocket('equipment',true);
  if(equipment.item)this.bag?.focusHeadwear(equipment.item);
  if(equipment.boots)this.bag?.focusGear('[data-mosswalk-gear]');
  if(equipment.field)this.bag?.focusGear(equipment.fieldItem?'[data-pump-bag='+CSS.escape(equipment.fieldItem)+']':undefined);
  if(equipment.tailored)this.bag?.focusGear(({shirt:'[data-market-shirt-bag]',trousers:'[data-work-trousers-bag]',gloves:'[data-copperwork-gloves-bag]',apron:'[data-catalog-apron-bag]'})[equipment.tailored]);
 }
 }
 private prints?:WorkshopPrintControls;
 private firstRiverwalk(river:RiverSurvey|null|undefined){
  const canRead=this.remote?this.remote.hasSnapshot?.()===true&&!this.remote.canRetry():this.saved&&this.ownsSave;
  return canRead&&!this.state.job&&this.state.stats.planterPlacedAfterCraft
   &&this.state.stats.bridgeJobsStarted===0&&!!river&&!river.cast&&!river.recorded.length;
 }
 private canPreviewFirstPlanter(){
  return !this.remote&&this.saved&&this.ownsSave&&!this.localReadOnlyReason&&
   questStep(this.state).id==='place'&&this.state.owned.planter>0;
 }
 private previewFirstPlanter(){
  if(!this.canPreviewFirstPlanter()||!this.host.inside())return;
  this.selected='planter';
  const owner=this.host.owner?.()??'local';
  const planned=this.recipePin.planned(owner,'planter',this.state.placements);
  const spot=planned??this.firstEmptyWorkshopSlot();
  this.showInventory(true);
  if(!spot||!this.canPreviewFirstPlanter()||this.state.placements[spot.id])return;
  this.openPlanterPlan(spot.id);
 }
 private openPlanterPlan(id:SlotId){
  this.preview=id;
  this.renderPlacement();
  const plan=this.host.body.querySelector<HTMLDetailsElement>('#placement .workshop-plan');
  if(plan){
   plan.open=true;
   this.bag?.arrange('.workshop-plan summary');
  }
 }
 private hearingTrip(stage:number){
  const target=hearingDestination(this.state,stage,this.host.inside());
  switch(target){
   case 'make':{
    const stop=orientationMaterials(this.state)?.target;
    const walk=this.host.walkToStarter;
    if(walk&&stop&&stop!=='bench')return {label:'Walk to '+names[stop]+' depot',open:()=>walk(stop)};
    if(walk&&!this.host.benchAccess?.at())return {label:'Walk to the work bench',open:()=>walk('bench')};
    return {label:'Check the planter recipe',open:()=>this.showBench('planter')};
   }
   case 'arrange':return {label:'Arrange the planter',open:()=>{
    this.selected='planter';this.preview=null;this.showInventory(true);
   }};
   case 'workshop':return this.host.walkToWorkshop&&{label:'Walk to the workshop',open:this.host.walkToWorkshop};
   case 'beds':case 'restock':return this.host.walkToAllotment&&{
    label:target==='restock'?'Grow another radish · Walk to beds':'Walk to the garden beds',open:this.host.walkToAllotment};
   case 'cafe':return this.host.walkToCafe&&{label:'Walk to the café counter',open:this.host.walkToCafe};
  }
 }
 showJournal(print?:WorkshopPrint){const render=()=>{
  const b=this.host.body;b.replaceChildren();b.closest('dialog')?.classList.add('notebook-dialog');b.append(this.toolSwitch());
  const chat=this.host.nearbyChat?.(),favors=this.host.supplyFavors?.();
  if(favors?.waiting){
   const waiting=document.createElement('section');waiting.className='journal-ready-return';waiting.dataset.journalFavor='';
   const title=document.createElement('h3');title.textContent='A supply favor is waiting';
   waiting.append(title,this.button('Check supply favors',favors.open,'destination'));b.append(waiting);
  }
  const guidance=document.createElement('section');guidance.dataset.journalGuidance='';const heading=document.createElement('h3');heading.textContent='Your next step';const quest=this.p('','quest-card');quest.dataset.quest='';guidance.append(heading,quest);b.append(guidance);
  const now=this.gardenClock();
  const confirmed=this.remote
   ?this.remote.hasSnapshot?.()===true&&!this.remoteError&&!this.remote.canRetry()
   :this.saved&&!this.localReadOnlyReason;
  if(this.canPreviewFirstPlanter()){
   const inside=this.host.inside();
   const preview=()=>this.previewFirstPlanter();
   const action=this.button(inside?'Preview your planter':'Walk to workshop and preview',()=>{
    if(!action.isConnected||!this.canPreviewFirstPlanter())return;
    if(this.host.inside())preview();
    else this.host.walkToPlanter?.(preview);
   },'destination');
   action.dataset.firstPlanter='';
   if(inside||this.host.walkToPlanter)guidance.append(action);
  }
  if(confirmed&&orientationMaterials(this.state)){
   const supplies=document.createElement('div');
   supplies.dataset.lessonMaterials='';
   guidance.append(supplies);
  }
  const owner=this.host.owner?.()??'local',pin=this.recipePin.read(owner),route=this.host.materialRoute;
  if(confirmed&&pin&&route){
   const section=document.createElement('section');
   section.className='journal-ready-return';section.dataset.trackedRecipe=pin;
   const title=document.createElement('h3');
   title.textContent='Pinned · '+RECIPES[pin].name;
   const note=this.p('');
   const active=()=>section.isConnected&&owner===(this.host.owner?.()??'local')&&this.recipePin.read(owner)===pin;
   const go=this.button('',()=>{
    if(!active())return;
    const {action}=nextIngredient(this.state,pin,!!route.furnishing);
    if(action.kind==='bench')route.bench();
    else if(action.kind==='errand')route.furnishing?.(action.id,pin);
    else this.openRecipeDepot(action.id,pin);
   },'destination');
   const unpin=this.button('Unpin recipe',()=>{
    if(!active())return;
    this.recipePin.set(owner);section.remove();
    heading.tabIndex=-1;heading.focus();
   });
   section.append(title,note,go,unpin);
   const furnishing=INDOOR_PROPS.find(id=>id===pin);
   if(furnishing){
    const room=document.createElement('details');
    room.className='recipe-room';
    const summary=document.createElement('summary');
    summary.textContent='Try it in your workshop';
    const label=document.createElement('label');
    const slots=document.createElement('select');
    label.append('Planned spot',slots);
    const preview=document.createElement('div');
    const update=(selected?:SlotId)=>{
     preview.replaceChildren();
     if(!selected||this.state.placements[selected]){
      preview.append(this.p('Choose an empty nook to preview this recipe. No materials spent.'));
      return;
     }
     const plan=roomPreview(this.state,selected,furnishing,this.host.rugs?.read()??'hearth',()=>'bag',this.host.prints?.selected());
     plan.root.open=true;
     preview.append(this.p('Mock-up only. After crafting, choose a spot from Bag to review this nook. The plan lasts this visit.'),plan.root);
    };
    slots.onchange=()=>{
     const spot=PLACEMENT_SLOTS.find(s=>s.id===slots.value);
     if(active()&&this.recipePin.plan(owner,pin,this.state.placements,spot?.id))update(spot?.id);
    };
    room.ontoggle=()=>{
     if(!room.open||!active())return;
     const free=PLACEMENT_SLOTS.filter(s=>!this.state.placements[s.id]);
     slots.replaceChildren(new Option(free.length?'No spot planned':'All nooks occupied',''),
      ...free.map(s=>new Option(s.label,s.id)));
     slots.disabled=!free.length;
     const spot=this.recipePin.planned(owner,pin,this.state.placements);
     slots.value=spot?.id??'';
     if(!free.length)preview.replaceChildren(this.p('Return a furnishing to Bag to make room for this one.'));
     else update(spot?.id);
    };
    room.append(summary,label,preview);
    section.append(room);
   }
   b.append(section);
  }
  const notes=confirmed?activityNotes(this.state,now):[];
  if(!this.remote&&readPocket()!=='plain'){
   const entry=document.createElement('section');
   entry.className='journal-ready-return';
   entry.dataset.pocketRoute='';
   const name=document.createElement('h3');
   entry.append(name,this.p(''),this.button('',()=>{},'destination'));
   b.insertBefore(entry,guidance);
   this.refreshPocket(this.gardenClock());
  }
  this.host.fieldJournal?.(b);
  if(this.host.inkmint){
   const entry=document.createElement('section');
   entry.className='journal-ready-return';
   entry.dataset.inkmintJournal='';
   entry.hidden=true;
   const title=document.createElement('h3');
   title.textContent='Inkmint tray';
   entry.append(title,this.p(''),this.button('',()=>{},'destination'));
   b.append(entry);
  }
  const access=this.host.benchAccess;
  const returnToWork=confirmed&&this.state.job&&access?.directReturn?.()&&!access.at()?access.walk:undefined;
  this.notebook?.destroy();this.notebook=new ActivityNotebook({
   bench:{label:'Open work bench · jobs & recipes',open:()=>this.showBench()},
   rack:{label:'Open pine rack · finishing jobs & collection',open:()=>this.host.finishing?.()},
   garden:{label:'Your allotment · crops, markers & quests',open:()=>this.host.garden?.()},
  },notes,returnToWork);b.append(this.notebook.root);
  if(this.host.river){
   const river=document.createElement('section');
   river.dataset.riverEntry='';
   river.hidden=true;
   const title=document.createElement('h3');title.dataset.riverEntryTitle='';title.textContent='Riverwalk line';
   const detail=this.p('');detail.dataset.riverEntryStatus='';
   river.append(title,detail,this.button('Walk to the Riverwalk',this.host.river.walk,'destination'));
   const riverState=this.host.river.read(),cast=riverState?.cast;
   if(cast&&cast.readyAt<=now){
    river.classList.add('journal-ready-return');
    b.insertBefore(river,guidance);
   }else if(this.firstRiverwalk(riverState)){
    river.classList.add('journal-first-outing');
    b.insertBefore(river,this.notebook.root);
   }else b.append(river);
   const folio=document.createElement('details');
   folio.className='river-journal';
   folio.dataset.riverJournal='';
   folio.hidden=true;
   const summary=document.createElement('summary');
   const finds=createRiverFindList('Riverwalk journal finds');
   folio.append(summary,finds);
   b.append(folio);
  }
  if(this.host.orchardWalk){
   const parcel=document.createElement('section');
   parcel.dataset.orchardParcel='';
   parcel.hidden=true;
   const title=document.createElement('h3');
   title.textContent='Orchard parcel';
   const ready=this.p('');
   ready.dataset.orchardParcelStatus='';
   parcel.append(title,ready,this.button('Walk to the packing table',()=>this.host.orchardWalk?.(),'destination'));
   const pantry=this.host.orchard?.();
   if(pantry?.parcel&&pantry.parcel.readyAt<=now&&pantry.snacks<SNACK_CAP){
    parcel.classList.add('journal-ready-return');
    b.insertBefore(parcel,guidance);
   }else b.append(parcel);
  }
  // Let the story bookmark see whether an orchard collection is ready.
  this.host.parcelJournal?.();
  // Keep confirmed collections first, then pick up the current walk
  // before suggesting unrelated orientation work.
  const shore=b.querySelector('[data-on-shore]');
  if(shore)b.insertBefore(shore,guidance);
  // Keep finished work ahead of optional errands even when storage is full.
  if(notes.some(note=>note.phase==='ready'||note.phase==='blocked'))b.insertBefore(this.notebook.root,shore??guidance);
  if(this.host.paperDoll){
   const owner=()=>this.host.owner?.()??'local';
   const office=()=>titleOffice(owner,()=>residentDeeds(owner(),this.state,this.host.paperDoll?.().deeds,!this.remote));
   let titles=office();
   b.append(titles,mouseHearing(owner,()=>this.state,()=>{
    this.host.changed();
    const next=office();
    next.open=titles.open;
    titles.replaceWith(next);
    titles=next;
   },stage=>this.hearingTrip(stage)));
  }
  const prints=this.host.prints;
  if(prints&&this.host.walkToWorkshop){
   const folio=document.createElement('details');
   folio.className='river-journal';
   folio.dataset.workshopPrints='';
   const heading=document.createElement('summary');
   heading.textContent='Workshop prints';
   this.prints=new WorkshopPrintControls({
    renderRoom:print=>roomSample(this.state,this.host.rugs?.read()??'hearth',print),
    choose:print=>{
     const saved=prints.choose(print);
     this.prints?.update(prints.earned(),prints.selected());
     return saved;
    },
    visit:prints.visit,inWorkshop:this.host.inside,
   });
   folio.append(heading,this.prints.root);
   b.append(folio);
   if(this.host.rugs)b.append(workshopRugs(this.host.rugs,this.host.walkToWorkshop,this.host.inside(),rug=>roomSample(this.state,rug,prints.selected())));
   if(!this.remote)b.append(roomPlans({
    recipe:id=>this.showBench(id),planter:()=>this.hearingTrip(0),
    garden:this.host.walkToAllotment,cafe:this.host.walkToCafe,home:this.host.walkToWorkshop,
    owner:()=>this.host.owner?.()??'local',inside:()=>this.host.inside(),read:()=>this.state,
    render:placements=>roomSample({...this.state,placements},this.host.rugs?.read()??'hearth',prints.selected()),
    submit:cmd=>this.remote?undefined:this.dispatch(cmd),
   }));
  }
  if(this.host.recentFieldNotes){
   const notes=document.createElement('details');notes.className='journal-recent-notes';
   const caption=document.createElement('summary');caption.textContent='Recent field notes';
   const list=document.createElement('ol');list.setAttribute('role','list');list.setAttribute('aria-label','Recent field notes');
   notes.append(caption,list);
   notes.addEventListener('toggle',()=>this.updateRecentNotes());
   this.recentNotes={panel:notes,list};
   b.append(notes);
  }
  const completed=document.createElement('details');completed.dataset.completedOrientation='';completed.className='journal-completed';completed.hidden=true;const completedTitle=document.createElement('summary');completedTitle.textContent='Orientation complete · notes';completed.append(completedTitle);b.append(completed);
  const other=document.createElement('section'),summary=document.createElement('h3');summary.textContent='Around town';other.className='journal-activities';other.append(summary);
  if(chat)other.append(this.button('Nearby chat',chat,'destination'));
  if(favors&&!favors.waiting)other.append(this.button('Check supply favors',favors.open,'destination'));
  if(this.host.pondWatch)other.append(this.button('Pond field walk',this.host.pondWatch,'destination'));
  if(this.host.cafeParcels)other.append(this.button('Check for café parcels',()=>this.host.cafeParcels?.(),'destination'));
  if(this.host.commission)other.append(this.button('Pip’s post · route & letterbox',()=>this.host.commission!(),'destination'));if(this.host.outings)other.append(this.button('Woodland work · borrowed tools & journal',()=>this.host.outings!(),'destination'));other.append(this.button('Town sketchbook · optional fieldwork',()=>this.showSketchbook(),'destination'));if(this.host.carpentry)other.append(this.button('Pine workshop · tools, easels & hampers',()=>this.host.carpentry!(),'destination'));if(this.host.discoveries)other.append(this.button('Trail field notebook',()=>this.host.discoveries?.(),'destination'));b.append(other);
  const round=journalRound(()=>this.host.owner?.()??'local',[
   {id:'bench',name:'Work bench',open:()=>this.showBench()},
   {id:'rack',name:'Pine rack',open:this.host.finishing},
   {id:'crops',name:'Allotment',open:this.host.garden},
   {id:'pond',name:'Pond Watch',open:this.host.pondWatch},
   {id:'cafe',name:'Café parcels',open:this.host.cafeParcels},
   {id:'post',name:'Pip’s post',open:this.host.commission},
   {id:'woods',name:'Woodland work',open:this.host.outings},
   {id:'sketch',name:'Town sketchbook',open:()=>this.showSketchbook()},
   {id:'pine',name:'Pine workshop',open:this.host.carpentry},
   {id:'trail',name:'Trail notebook',open:this.host.discoveries},
  ]);
  if(round.querySelector('li'))b.firstElementChild?.after(round);else other.before(round);
  const progress=document.createElement('details');progress.className='journal-progress';const title=document.createElement('summary');title.textContent='Skills & town progress';const skill=document.createElement('div');skill.dataset.skills='';const kits=this.p('');kits.dataset.kits='';progress.append(title,skill);
  progress.append(kits);if(this.host.orchard){const tasting=this.p('');tasting.dataset.orchardTasting='';progress.append(tasting);}if(this.host.returns)progress.append(this.button('Since your last visit',()=>this.host.returns?.(),'destination'));b.append(progress);this.notice();b.append(this.disclosure());this.updateClocks();
 };this.begin('Journal',render);
  if(print&&this.host.prints?.earned().includes(print)){
   const folio=this.host.body.querySelector<HTMLDetailsElement>('[data-workshop-prints]');
   if(folio){folio.open=true;this.prints?.focusPreview(print);}
  }
 }
 private firstEmptyWorkshopSlot(){
  return PLACEMENT_SLOTS.find(slot=>!this.state.placements[slot.id]);
 }
 private placementSources(){
  return workshopSources(this.state,this.selected as PropId,this.remote?.allocatedElsewhere?.(this.selected)??0);
 }
 private refreshPlacementControls(area:Element){
  const hint=area.querySelector<HTMLElement>('[data-placement-hint]')!;
  const place=area.querySelector<HTMLButtonElement>('[data-placement-confirm]')!;
  const remove=area.querySelector<HTMLButtonElement>('[data-placement-return]')!;
  const inside=this.host.inside();
  const occupied=this.preview!==null&&!!this.state.placements[this.preview];
  const visit=area.querySelector<HTMLButtonElement>('[data-visit-nook]');
  if(visit){
   const spot=PLACEMENT_SLOTS.find(slot=>slot.id===visit.dataset.visitNook);
   const prop=spot&&this.state.placements[spot.id];
   const visible=inside&&!!prop;
   if(visit.hidden===visible)visit.hidden=!visible;
   if(prop)paintText(visit,'Walk over to '+names[prop]);
  }
  const label=area.querySelector<HTMLElement>('.placement-origin');
  const stale=!!this.preview&&!occupied&&area.getAttribute('data-sources')!==JSON.stringify(this.placementSources());
  const plan=area.querySelector<HTMLDetailsElement>('.workshop-plan');
  if(plan){
   const hide=stale||!inside||plan.dataset.layout!==JSON.stringify(this.state.placements);
   if(plan.hidden!==hide)plan.hidden=hide;
  }
  if(label){
   const hidden=occupied||stale;
   if(label.hidden!==hidden)label.hidden=hidden;
   if(hidden)area.querySelector('[data-moving-from]')?.removeAttribute('data-moving-from');
   else if(label.dataset.origin)area.querySelector('[data-slot="'+label.dataset.origin+'"]:not([data-moving-from])')?.setAttribute('data-moving-from','');
  }
  let message='';
  if(inside&&stale)message='Furniture changed. Select the nook again to choose a copy.';
  else if(inside&&occupied)message='Return this furniture to Bag to free the nook.';
  else if(inside&&!this.firstEmptyWorkshopSlot())message='Workshop full. Pick a nook.';
  if(hint.textContent!==message)hint.textContent=message;
  if(hint.hidden===!!message)hint.hidden=!message;
  if(remove.hidden===occupied)remove.hidden=!occupied;
  for(const [button,disabled] of [[place,!inside||!this.preview||occupied||stale],[remove,!inside||!occupied]] as const){
   // A pending town read or write still owns the temporary disabled state.
   if(button.dataset.remoteDisabled!==undefined){
    if(button.dataset.remoteDisabled!==String(disabled))button.dataset.remoteDisabled=String(disabled);
   }else if(button.disabled!==disabled)button.disabled=disabled;
  }
 }
 private placementCountText(){
  const count=this.state.owned[this.selected as PropId];
  return `${names[this.selected]} · ${count} owned. Preview and moving are free.`;
 }
 private placementSlotText(slot:(typeof PLACEMENT_SLOTS)[number]){
  const prop=this.state.placements[slot.id];
  return `${slot.label}: ${prop?names[prop]:'empty'}${this.preview===slot.id?(prop?' · selected':' · preview '+names[this.selected]):''}`;
 }
 private paintFurnitureSlot(control:HTMLButtonElement,slot:(typeof PLACEMENT_SLOTS)[number]){
  const item=this.state.placements[slot.id];
  const proposal=!item&&this.preview===slot.id;
  const shown=item||(proposal?this.selected as PropId:null);
  const label=this.placementSlotText(slot);
  const key=JSON.stringify([shown,label,this.state.commission.motif]);
  if(control.dataset.slotAppearance===key)return;
  control.dataset.slotAppearance=key;
  control.setAttribute('aria-pressed',String(this.preview===slot.id));
  control.replaceChildren();
  if(shown){
   const art=document.createElement('img');
   art.alt='';
   art.width=art.height=32;
   art.src=furnishingIcon(shown,this.state.commission.motif);
   art.className=proposal?'proposal':'placed';
   control.append(art);
  }
  control.append(document.createTextNode(label));
 }
 private renderPlacement(focusSlot=false){
  const area=this.host.body.querySelector('#placement');if(!area)return;const restoreFocus=focusSlot||area.contains(document.activeElement);area.replaceChildren();
  const owned=this.p(this.placementCountText());owned.dataset.owned=this.selected;const picture=document.createElement('img');picture.src=furnishingIcon(this.selected as PropId,this.state.commission.motif);picture.alt=names[this.selected];picture.width=64;picture.height=64;picture.className='furniture-preview';area.append(picture,owned);
  const hint=this.p('','placement-hint');
  hint.dataset.placementHint='';
  hint.tabIndex=-1;
  hint.setAttribute('role','status');
  area.append(hint);
  const spot=PLACEMENT_SLOTS.find(slot=>slot.id===(this.preview??this.lastSlot));
  if(spot&&this.host.viewNook){
   const owner=this.host.owner?.();
   const see=this.button('',()=>{
    if(!see.isConnected||!this.host.inside()||!this.state.placements[spot.id]||
      owner!==this.host.owner?.())return;
    this.host.viewNook?.(spot);
   },'destination');
   see.dataset.visitNook=spot.id;
   area.append(see);
  }
  const grid=document.createElement('div');grid.className='placement-grid';grid.setAttribute('aria-label','Workshop furniture positions');
  for(const slot of PLACEMENT_SLOTS){const button=this.button(this.placementSlotText(slot),()=>{this.preview=slot.id;this.lastSlot=slot.id;this.renderPlacement();});button.disabled=!this.host.inside();button.dataset.slot=slot.id;this.paintFurnitureSlot(button,slot);if(this.preview===slot.id)button.classList.add('preview');grid.append(button);}area.append(grid);
  const sources=this.placementSources();
  area.setAttribute('data-sources',JSON.stringify(this.preview&&!this.state.placements[this.preview]?sources:null));
  const origin=document.createElement('select');
  const label=document.createElement('label');
  const markSource=()=>{
   label.dataset.origin=origin.value;
   for(const button of grid.querySelectorAll<HTMLButtonElement>('[data-slot]'))
    button.toggleAttribute('data-moving-from',button.dataset.slot===origin.value);
  };
  if(this.preview&&!this.state.placements[this.preview]&&sources.length){
   for(const source of sources)origin.append(new Option(source.label,source.key));
   label.className='placement-origin';
   if(sources.length>1)label.append('Take furniture from',origin);
   else label.textContent=sources[0]!.key==='bag'?'From your bag':'Moving from '+sources[0]!.label;
   origin.onchange=markSource;
   area.append(label);
   markSource();
  }
  if(this.preview&&this.host.inside()){
   const plan=roomPreview(this.state,this.preview,this.selected as PropId,this.host.rugs?.read()??'hearth',()=>origin.value,this.host.prints?.selected());
   plan.root.dataset.layout=JSON.stringify(this.state.placements);
   origin.addEventListener('change',plan.refresh);
   if(this.selected==='planter'&&this.canPreviewFirstPlanter()&&!this.state.placements[this.preview]){
    const picker=document.createElement('select');
    picker.setAttribute('aria-label','Preview planter location');
    for(const slot of PLACEMENT_SLOTS){
     if(!this.state.placements[slot.id])picker.add(new Option(slot.label,slot.id));
    }
    picker.value=this.preview;
    picker.onchange=()=>{
     const spot=PLACEMENT_SLOTS.find(slot=>slot.id===picker.value);
     if(!spot||this.state.placements[spot.id]||!picker.isConnected||!this.host.inside()||!this.canPreviewFirstPlanter())return;
     this.openPlanterPlan(spot.id);
     area.querySelector<HTMLSelectElement>('.workshop-plan select')?.focus({preventScroll:true});
    };
    if(picker.length>1)plan.root.querySelector('summary')!.after(picker);
   }
   area.append(plan.root);
  }
  const apply=this.button('Place here',()=>{
   if(!this.preview||!this.host.inside()||this.state.placements[this.preview])return;
   const available=(this.state.owned[this.selected as PropId]??0)-(this.remote?.allocatedElsewhere?.(this.selected)??0);
   if(this.remote&&available<=0){
    const message=(this.state.owned[this.selected as PropId]??0)===0?'Make or acquire this furniture before placing it.':'All copies are in your house plot. Return one to the bag there before placing it here.';
    this.host.feedback(message);
    this.remoteMessage=message;
    if(this.status)this.status.textContent=message;
    return;
   }
   if(area.getAttribute('data-sources')!==JSON.stringify(this.placementSources())){
    hint.hidden=false;
    hint.textContent='That copy moved. Select the nook again to refresh the preview.';
    return;
   }
   const fromSlot=origin.value&&origin.value!=='bag'?origin.value:undefined;
   this.dispatch({kind:'place',prop:this.selected,slot:this.preview,...(fromSlot?{fromSlot}:{})});
   if(!this.remote){this.preview=null;this.renderPlacement(true);}
  },'primary');
  apply.dataset.placementConfirm='';
  const remove=this.button('Return this furniture to bag',()=>{
   if(!this.preview||!this.host.inside()||!this.state.placements[this.preview])return;
   this.dispatch({kind:'remove',slot:this.preview});
   if(!this.remote){this.preview=null;this.renderPlacement(true);}
  });
  remove.dataset.placementReturn='';
  area.append(apply,this.button('Cancel preview',()=>{this.preview=null;this.renderPlacement();}),remove);
  this.refreshPlacementControls(area);
  if(restoreFocus){
   const saved=!this.preview&&area.querySelector<HTMLButtonElement>('[data-visit-nook]:not([hidden])');
   const next=saved||area.querySelector<HTMLButtonElement>(`[data-slot="${this.lastSlot??PLACEMENT_SLOTS[0].id}"]`);next?.focus({preventScroll:true});if(next){next.scrollIntoView({block:'nearest'});const dialog=next.closest('dialog'),head=dialog?.querySelector('header');if(dialog&&head){const hidden=head.getBoundingClientRect().bottom+8-next.getBoundingClientRect().top;if(hidden>0)dialog.scrollTop-=hidden;}}}
 }
 private updateRecentNotes(){
  if(!this.recentNotes||!this.host.recentFieldNotes)return;
  const view=this.recentNotes,entries=this.host.recentFieldNotes();
  if(view.panel.hidden===!!entries.length)view.panel.hidden=entries.length===0;
  if(!view.panel.open||view.entries===entries)return;
  view.entries=entries;
  const time=new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit'});
  const rows=entries.map(note=>{
   const row=document.createElement('li'),when=document.createElement('time'),message=document.createElement('span');
   when.dateTime=new Date(note.at).toISOString();when.textContent=time.format(note.at);
   message.textContent=note.text;
   row.append(when,message);
   return row;
  });
  view.list.replaceChildren(...rows);
 }
 private hasReadyActivity(now:number){
  const pigment=this.host.inkmint?.()?.state;
  if(this.remote?.hasSnapshot?.()&&!this.remoteError&&!this.remote.canRetry()&&pigment?.phase==='growing'&&pigment.readyAt<=now)return true;
  if(!this.ownsSave||!this.saved||this.localReadOnlyReason)return false;
  const cast=this.host.river?.read()?.cast;
  if(cast&&cast.readyAt<=now)return true;
  const orchard=this.host.orchard?.();
  if(orchard?.parcel&&orchard.parcel.readyAt<=now&&orchard.snacks<SNACK_CAP)return true;
  const {job,carpentry,garden}=this.state;
  return !!(job||carpentry.job||garden.beds.some(Boolean))
   &&activityNotes(this.state,now).some(note=>note.phase==='ready');
 }
 private updateInkmintJournal(now:number){
  const panel=this.host.body.querySelector<HTMLElement>('[data-inkmint-journal]');
  if(!panel)return;
  const entry=this.host.inkmint?.();
  const phase=entry?.state.phase;
  panel.hidden=!phase||phase==='empty'||phase==='applied';
  if(panel.hidden||!entry)return;
  const detail=panel.querySelector('p')!;
  const button=panel.querySelector('button')!;
  let description:string,label:string,walk:(()=>void)|undefined;
  const state=entry.state;
  if(state.phase==='growing'){
   description=state.readyAt<=now?'One pigment is ready to collect.':"Growing until "+new Date(state.readyAt).toLocaleString(undefined,{weekday:'short',hour:'numeric',minute:'2-digit'})+'.';
   label='Walk to the seed drawers';
   walk=entry.tray;
  }else if(state.phase==='collected'){
   description='One pigment is ready to turn into a finish.';
   label='Walk to the pottery ledge';
   walk=entry.pottery;
  }else{
   description='Inkmint stripe is ready to apply at your home windowsill.';
   label='Find your windowsill';
   walk=entry.home;
  }
  if(detail.textContent!==description)detail.textContent=description;
  if(button.textContent!==label)button.textContent=label;
  button.hidden=!walk;
  button.onclick=walk??null;
 }
 private refreshPocket(now:number){
  if(this.remote)return;
  const entry=this.host.body.querySelector<HTMLElement>('[data-pocket-route]');
  if(!entry)return;
  const kind=readPocket();
  entry.hidden=kind==='plain';
  if(kind==='plain')return;
  const text=entry.querySelector('p')!,name=entry.querySelector('h3')!,button=entry.querySelector('button')!;
  const note=this.saved&&this.ownsSave&&!this.localReadOnlyReason?pocketNote(this.state,kind,now):null;
  const label=note?note.text+(note.readyAt===null?'':' · '+Math.ceil((note.readyAt-now)/60000)+' min left'):'Waiting for confirmed workshop data.';
  if(text.textContent!==label)text.textContent=label;
  if(name.textContent!==pocketNames[kind])name.textContent=pocketNames[kind];
  const target=kind==='bench'
   ?(this.host.atStation?.('bench')?'Open work bench':'Walk to the work bench')
   :(this.host.atStation?.('garden-beds')?'Check your beds':'Walk to your allotment');
  if(button.textContent!==target)button.textContent=target;
  button.hidden=!note;
  button.onclick=()=>{
   if(!this.saved||!this.ownsSave||this.localReadOnlyReason||kind!==readPocket())return;
   if(kind==='bench')this.host.walkToStarter?.('bench');
   else this.host.walkToAllotment?.();
  };
 }
 private updateClocks(){
  if(this.notebook)this.refreshPocket(this.gardenClock());
  if(this.host.readyWork)this.host.readyWork(this.hasReadyActivity(this.gardenClock()));
  if(this.bag){
   const allocations=Object.fromEntries(PROP_IDS.map(id=>[id,this.remote?.allocatedElsewhere?.(id)??0]));
   const needsAttention=this.remote?!!(this.remoteBusy||this.remoteError||this.remote.canRetry()):!!this.localReadOnlyReason||!this.saved||!this.ownsSave;
   const confirmation=this.remote?(this.remoteBusy?'Checking town contents…':needsAttention?'Last confirmed contents · request unresolved.':'Confirmed town contents.')
    :this.localReadOnlyReason?'Kept save · read-only.':!this.saved?'Unsaved contents · keep this tab open.':!this.ownsSave?'Read-only contents · another tab may update them.':'Local contents · saved in this browser.';
   this.bag.update(this.state,allocations,confirmation,needsAttention);
  }
  this.notebook?.update(this.state,this.gardenClock());this.updateRecentNotes();if(!this.active)return;
  const placement=this.host.body.querySelector('#placement');
  if(placement)this.refreshPlacementControls(placement);
  if(this.remote){
   const pending=this.remoteBusy||!!this.remote.busy?.(),blocked=this.remoteBusy||!!this.remoteError||this.remote.canRetry();
   // Journal controls only open inspectors. Keep confirmed notes navigable while
   // a read refreshes; spending/placement panels still use the ordinary guards.
   const confirmedNotes=this.remote.hasSnapshot?.()===true&&!!this.notebook&&this.host.body.contains(this.notebook.root);
   const busyLabel=String(this.remoteBusy&&!confirmedNotes);
   if(this.host.body.getAttribute('aria-busy')!==busyLabel)this.host.body.setAttribute('aria-busy',busyLabel);
   this.host.body.querySelectorAll<HTMLButtonElement>('button:not(.remote-retry):not(.collection-control):not(.bag-equip-action):not(.bag-headwear-action):not(.bag-gear-tile):not(.bag-item-handle):not(.bag-yard-route)').forEach(button=>{if(blocked&&!confirmedNotes){if(button.dataset.remoteDisabled===undefined)button.dataset.remoteDisabled=String(button.disabled);button.disabled=true;}else if(button.dataset.remoteDisabled!==undefined){button.disabled=button.dataset.remoteDisabled==='true';delete button.dataset.remoteDisabled;}});
   if(confirmedNotes&&this.status&&!this.remoteError&&!this.remote.canRetry()){const message=pending?'Last confirmed work · update pending.':'Confirmed work notes.';if(this.status.textContent!==message)this.status.textContent=message;const retry=this.host.body.querySelector<HTMLButtonElement>('.remote-retry');if(retry){retry.hidden=true;retry.disabled=pending;}}else this.remoteNotice();
  }
  if(this.bag){
   const save=this.gardenSaveStatus();
   const blocked=save.busy||save.readOnly||save.canRetry||!!this.remote&&(!!this.remote.busy?.()||!!this.remoteError);
   this.bag.updateEquipment(this.state.carpentry.saw,blocked);
   this.bag.updateHeadwear(this.host.townHeadwear?.(),blocked);
  }
  const now=this.remote?.now()??Date.now(),b=this.host.body;
  const ticket=b.querySelector<HTMLElement>('.bench-maintenance');
  if(ticket){
   const stage=this.host.maintenance?.();
   const intro=b.querySelector<HTMLElement>('.bench-intro');
   if(intro){
    const phrase=stage!==undefined?'Maintenance leaves the bench free to work.':'One job at a time. The forms can wait.';
    if(intro.textContent!==phrase)intro.textContent=phrase;
   }
   const line=ticket.querySelector<HTMLElement>('.maintenance-note')!;
   const target=b.querySelector(stage==='offer'?'[data-bench-outing]':'.bench-materials');
   // Keep keyboard focus and scroll position stable across countdown ticks.
   if(stage!==undefined&&target&&ticket.nextElementSibling!==target&&!ticket.contains(document.activeElement))target.before(ticket);
   if(line.hidden!==(stage===undefined))line.hidden=stage===undefined;
   const seconds=typeof stage==='number'?Math.max(0,Math.ceil((stage-now)/1000)):0;
   const text=stage===undefined?'':stage==='offer'?'A town job · 1 minute · 1 of each material':
    stage==='collected'?'Take your credit to the bridge.':
    seconds?'Maintenance · '+seconds+'s left':'Ready · Collect your maintenance credit';
   if(line.textContent!==text)line.textContent=text;
   ticket.classList.toggle('ready',stage!==undefined&&typeof stage==='number'&&!seconds);
  }
  this.updateInkmintJournal(now);
  const river=b.querySelector<HTMLElement>('[data-river-entry]');
  const riverState=this.host.river?.read();
  if(river){
   const cast=riverState?.cast;
   const visible=!!cast||this.firstRiverwalk(riverState);
   if(river.hidden===visible)river.hidden=!visible;
   if(visible){
    const title=river.querySelector<HTMLElement>('[data-river-entry-title]')!;
    const label=cast?'Riverwalk line':'Optional outing · Riverwalk';
    if(title.textContent!==label)title.textContent=label;
    const status=river.querySelector<HTMLElement>('[data-river-entry-status]')!;
    const text=!cast?'Borrow a rod and try a '+CAST_MS/1000+'-second cast.'
     :cast.readyAt<=now?'Ready to reel in.':'Line out · '+Math.ceil((cast.readyAt-now)/1000)+' s left.';
    if(status.textContent!==text)status.textContent=text;
   }
  }
  const folio=b.querySelector<HTMLDetailsElement>('[data-river-journal]');
  if(folio){
   const recorded=riverState?.recorded??[];
   folio.hidden=!recorded.length;
   const summary=folio.querySelector('summary')!;
   const label='Riverwalk finds · '+recorded.length+' of '+RIVER_SPOT_IDS.length;
   if(summary.textContent!==label)summary.textContent=label;
   updateRiverFinds(folio.querySelector('ul')!,recorded);
  }
  const printFolio=b.querySelector<HTMLDetailsElement>('[data-workshop-prints]');
  if(printFolio){
   const earned=this.host.prints?.earned()??[];
   printFolio.hidden=!earned.length;
   this.prints?.update(earned,this.host.prints?.selected()??null);
  }
  const orchardParcel=b.querySelector<HTMLElement>('[data-orchard-parcel]');
  if(orchardParcel){
   const pantry=this.host.orchard?.(),job=pantry?.parcel;
   orchardParcel.hidden=!job;
   const message=orchardParcel.querySelector<HTMLElement>('[data-orchard-parcel-status]')!;
   if(job){
    const label=job.readyAt>now?'Packing · '+duration(job.readyAt-now)+' left'
     :pantry.snacks>=SNACK_CAP?'Packed snack ready · pouch full.':'Packed snack ready to collect.';
    if(message.textContent!==label)message.textContent=label;
   }
  }
  const tasting=b.querySelector<HTMLElement>('[data-orchard-tasting]');
  if(tasting){
   const count=this.host.orchard?.()?.tasted??0;
   tasting.hidden=count===0;
   if(count)tasting.textContent='Orchard tastings: '+count+' · Personal kitchen notes.';
  }
  const sketches=this.state.sketches??[];
  const sketchProgress=b.querySelector('[data-sketch-progress]');if(sketchProgress)sketchProgress.textContent=sketches.length+' / 3 tree studies recorded'+(sketches.length===3?' · keepsake earned':' · choose your own order');
  for(const el of b.querySelectorAll<HTMLElement>('[data-sketch-record]')){const id=el.dataset.sketchRecord as SurveyId;el.textContent=sketches.includes(id)?'Recorded · '+SURVEYS[id].note:'Not recorded · '+SURVEYS[id].name;}
  for(const el of b.querySelectorAll<HTMLElement>('[data-sketch-image]'))el.hidden=!sketches.includes(el.dataset.sketchImage as SurveyId);
  const keepsake=b.querySelector<HTMLElement>('[data-sketch-keepsake]');if(keepsake)keepsake.hidden=sketches.length!==3;
  for(const button of b.querySelectorAll<HTMLButtonElement>('[data-survey-choice]'))button.disabled=sketches.includes(button.dataset.surveyChoice as SurveyId)||!!this.remote&&(this.remoteBusy||!!this.remoteError||this.remote.canRetry());
  if(this.remote||this.notebook){
   const owned=b.querySelector<HTMLElement>('[data-owned]');
   if(owned){
    const label=this.placementCountText();
    if(owned.textContent!==label)owned.textContent=label;
   }
   for(const control of b.querySelectorAll<HTMLButtonElement>('[data-slot]')){
    const slot=PLACEMENT_SLOTS.find(slot=>slot.id===control.dataset.slot);
    if(!slot)continue;
    this.paintFurnitureSlot(control,slot);
   }
  }
  for(const el of b.querySelectorAll<HTMLElement>('[data-node]')){const node=this.state.nodes[el.dataset.node as typeof RESOURCE_IDS[number]];el.textContent=`${node.stock} available · ${node.stock>=6?'depot full':`next unit in ${duration(node.lastAt+4*3600_000-now)}`}`;}
  for(const button of b.querySelectorAll<HTMLButtonElement>('[data-collect]:not(.collection-control)'))button.disabled=!!this.remote&&(this.remoteBusy||!!this.remoteError||this.remote.canRetry())||this.state.nodes[button.dataset.collect as typeof RESOURCE_IDS[number]].stock===0||Object.values(this.state.inventory).reduce((a,v)=>a+v,0)>=60;
  if(this.collectionView){
   const view=this.collectionView;
   const busy=!!this.remote&&(this.remoteBusy||!!this.remote.busy?.());
   const recoverable=!!this.remote&&(!!this.remoteError||this.remote.canRetry());
   const stock=this.state.nodes[view.resource].stock;
   const full=Object.values(this.state.inventory).reduce((amount,count)=>amount+count,0)>=60;
   view.blocked(busy||recoverable||!view.usable||stock===0||full,busy||!recoverable,
    recoverable||busy&&!view.retry.hidden);
  }
  const workCard=b.querySelector<HTMLElement>('[data-bench-work]'),work=benchWork(this.state,now),pending=!!this.remote&&(this.remoteBusy||!!this.remote.busy?.()||!!this.remoteError||this.remote.canRetry());
  const claim=b.querySelector<HTMLButtonElement>('[data-claim]'),claimFocused=document.activeElement===claim;
  if(workCard){
   const job=this.state.job;
   if(job){
    const banner=workCard.querySelector<HTMLElement>('.bench-promotion');
    if(banner&&!banner.hidden){banner.hidden=true;banner.textContent='';}
    const jobDetails={
     seen:'1',recipe:job.recipe,output:RECIPES[job.recipe].name,
     beforeCrafted:String(this.state.stats.crafted),collected:'0',
    };
    for(const [key,value] of Object.entries(jobDetails))if(workCard.dataset[key]!==value)workCard.dataset[key]=value;
   }else if(this.state.stats.crafted>Number(workCard.dataset.beforeCrafted??Infinity)&&workCard.dataset.collected!=='1'){
    workCard.dataset.collected='1';
   }
   const hidden=workCard.dataset.seen!=='1';
   if(workCard.hidden!==hidden)workCard.hidden=hidden;
   if(workCard.dataset.phase!==work.phase)workCard.dataset.phase=work.phase;
   const collected=work.phase==='idle'&&workCard.dataset.collected==='1';
   paintText(workCard.querySelector('[data-bench-title]'),collected?'1 '+workCard.dataset.output:work.title);
   const firstPlanter=workCard.dataset.recipe==='planter'&&
    this.state.stats.plantersCrafted===1&&!this.state.stats.planterPlacedAfterCraft;
   let detail=work.detail;
   if(!this.remote&&!this.saved)detail='Local save failed. Keep this tab open; reloading will lose this work.';
   else if(collected){
    if(firstPlanter)detail='Place it to unlock bridge kits.';
    else if(workCard.dataset.recipe==='bridge-kit')detail='Find the kit in the Materials pocket.';
    else if(isYardOnlyFurnishing(workCard.dataset.recipe))detail='Furniture pocket · '+YARD_ONLY_FURNISHING;
    else detail='Furniture pocket · Inspect it or place it indoors.';
   }
   paintText(workCard.querySelector('[data-bench-work-detail]'),detail);
   const practice=workCard.querySelector<HTMLElement>('.bench-practice')!;
   const visible=collected&&!!(this.remote||this.saved);
   if(practice.hidden===visible)practice.hidden=!visible;
   if(visible&&practice.dataset.xp!==String(this.state.skills.making)){
    const {level,title,bar,next}=tradeProgress('making',this.state.skills.making);
    practice.dataset.xp=String(this.state.skills.making);
    paintText(practice.querySelector('strong'),'Making '+level+' · '+title);
    const meter=practice.querySelector('progress')!;
    meter.hidden=!bar;
    if(bar){meter.max=bar.max;meter.value=bar.value;}
    paintText(practice.querySelector('span'),bar?bar.value+' / '+bar.max+' XP toward '+next:'Mastery · Wear your title in the Journal.');
   }
   const bag=workCard.querySelector<HTMLButtonElement>('[data-bench-bag]')!;
   const idle=work.phase==='idle';
   if(bag.hidden===idle)bag.hidden=!idle;
   if(claim&&claim.hidden!==idle)claim.hidden=idle;
  }
  const outing=b.querySelector<HTMLElement>('[data-bench-outing]');
  const savedJob=this.confirmedBenchJob();
  const hasTime=work.phase==='running'&&(!outing?.hidden||work.readyAt-now>=5*60_000);
  const atBench=this.host.benchAccess?.at()!==false;
  // Keep a focused outing stable during the last seconds of a job.
  if(outing&&!pending&&!outing.contains(document.activeElement)){
   const trips: WorkshopTrip[] = [];
   const canLeave=!!savedJob&&!!(this.remote||this.saved)&&hasTime&&atBench;
   if(canLeave&&savedJob){
    const study=SURVEY_IDS.find(id=>!this.state.sketches.includes(id));
    const garden=this.state.garden;
    const walkToStudy=this.host.walkToStudy,walkToAllotment=this.host.walkToAllotment;
    const market=this.host.marketTrip?.(savedJob.recipe);
    if(market)trips.push(market);
    if(study&&walkToStudy){
     trips.push({text:'Sketch a tree while your piece takes shape.',label:'Walk to the '+SURVEYS[study].name.toLowerCase(),walk:()=>walkToStudy(study)});
    }
    if(walkToAllotment&&garden.observedAt<=now&&garden.beds.some((bed,index)=>bed&&gardenBedView(garden,index,bed.crop,now).phase==='ready')){
     trips.push({text:'A crop is ready in your allotment.',label:'Walk to your allotment',walk:walkToAllotment});
    }
    const pond=this.host.pondTrip?.();
    if(pond)trips.push(pond);
    if(this.host.river&&riverState&&riverState.recorded.length<RIVER_SPOT_IDS.length){
     trips.push({text:'Try the float survey or check your line. Your bench keeps its deadline.',label:'Walk to the Riverwalk',walk:this.host.river.walk});
    }
    if(this.host.river){
     const orchard=this.host.orchard?.(),walkToBranch=this.host.walkToOrchardBranch;
     const ripe=orchard&&orchard.apples<APPLE_CAP?ORCHARD_BRANCHES.find(branch=>orchard.ripeAt[branch.id]<=now):undefined;
     if(ripe&&walkToBranch){
      trips.push({text:'An apple is ready to pick in the orchard.',label:'Walk to the '+ripe.name.toLowerCase(),walk:()=>walkToBranch(ripe.id)});
     }
    }
    if(trips.length<2){
     const woodland=this.host.woodlandTrip?.();
     if(woodland)trips.push(woodland);
    }
   }
   const coast=canLeave?this.host.quayTrip?.():undefined;
   const [trip,alternate]=trips;
   const lunch=canLeave?this.host.lunch:undefined;
   const signature=JSON.stringify([!!lunch,coast?.text,...trips.slice(0,2).map(({label,text})=>[label,text])]);
   if(outing.dataset.suggestions!==signature){
    outing.dataset.suggestions=signature;
    const expanded=outing.querySelector('details')?.open===true;
    outing.replaceChildren();
    outing.hidden=!trip&&!lunch&&!coast;
    if(trip||coast){
     const heading=document.createElement('h3');
     heading.textContent='A short trip outside';
     outing.append(heading);
     if(trip)outing.append(this.p(trip.text),this.button(trip.label,trip.walk,'destination'));
     if(coast){
      const reason=this.p(coast.text);
      reason.className='bench-coast';
      outing.append(reason,this.button(coast.label,coast.walk,'destination'));
     }
     if(alternate){
      const other=document.createElement('details');
      other.open=expanded;
      const summary=document.createElement('summary');
      summary.textContent='Another outing';
      other.append(summary,this.p(alternate.text),this.button(alternate.label,alternate.walk,'destination'));
      outing.append(other);
     }
    }
    if(lunch){
     const game=this.button('Lunch break · Play the seal puzzle',lunch,'destination');
     game.dataset.lunchBreak='';
     outing.append(game);
    }
   }
  }
  const away=!!this.remote&&this.host.benchAccess?.at()===false;
  const claimDisabled=pending||away||!work.canClaim;
  if(claim&&claim.disabled!==claimDisabled)claim.disabled=claimDisabled;
  if(claimFocused&&workCard&&work.phase==='idle')workCard.querySelector<HTMLButtonElement>('[data-bench-bag]')!.focus({preventScroll:true});
  if(this.planner?.root.isConnected&&this.planner.root.open)this.planner.render();
  let stockChanged=false;
  for(const button of b.querySelectorAll<HTMLButtonElement>('[data-craft]')){
   const id=button.dataset.craft as RecipeId,view=recipeView(this.state,id);
   const section=button.parentElement;
   const missing=view.missing.length?'yes':'no';
   if(section&&section.dataset.missing!==missing){section.dataset.missing=missing;stockChanged=true;}
   const disabled=pending||away||!!view.reason;
   if(button.disabled!==disabled)button.disabled=disabled;
   const reason=this.remoteError?'Connection needs attention. Retry below.':
    this.remote?.canRetry()?'Confirm the previous request below.':pending?'Waiting for server confirmation.':
    view.reason??(away?'Walk to the bench to make this.':'Ready to make.');
   const garden=this.state.garden;
   const flowerBed=view.furnishingRoute==='marigold'?garden.beds[nextCropBed(garden,'marigold')]:null;
   const flowerTime=flowerBed?flowerBed.readyAt-Math.max(now,garden.observedAt):null;
   const flowerDetail=flowerTime===null?'':flowerTime>0
    ?' Marigold ready in '+duration(flowerTime)+'.'
    :' Your marigold is ready to harvest.';
   paintText(section?.querySelector('[data-recipe-reason]'),reason+(reason===view.reason?flowerDetail:''));
   paintText(section?.querySelector('[data-recipe-time]'),craftDuration(view.durationMs)+
    (id==='planter'&&!this.state.stats.plantersCrafted?' · first planter':''));
   const depot=section?.querySelector<HTMLButtonElement>('[data-recipe-depot]');
   if(depot){
    const label=view.depot?'Find '+names[view.depot].toLowerCase()+' depot':
     view.furnishingRoute&&this.host.materialRoute?.furnishing?FURNISHING_ROUTES[view.furnishingRoute]:'';
    if(depot.hidden===!!label)depot.hidden=!label;
    if(depot.disabled!==pending)depot.disabled=pending;
    if(label&&depot.textContent!==label)depot.textContent=label;
   }
  }
  if(stockChanged)b.querySelector('.bench-stock')?.dispatchEvent(new Event('stockchange'));
  const job=b.querySelector('[data-job]');
  if(job){
   const active=this.state.job;
   const idle=workCard?.dataset.collected==='1'?
    (!this.remote&&!this.saved?'! Collected · unsaved':'✓ Collected'):'No job is queued.';
   const benchClock=pending?'Confirming saved work…':
    work.phase==='running'?duration(work.readyAt-now)+' remaining':
    work.phase==='ready'?'✓ Ready to collect':work.phase==='blocked'?'! Collection is waiting':idle;
   const summary=active?RECIPES[active.recipe].name+' · '+
    (active.readyAt<=now?'ready to collect':duration(active.readyAt-now)+' remaining'):'Bench is free. Choose a recipe.';
   paintText(job,workCard?benchClock:summary);
  }
  const quest=b.querySelector('[data-quest]');if(quest){const objective=this.host.objective?.()??questStep(this.state);const detail=b.querySelector('[data-first-planter]')&&this.canPreviewFirstPlanter()
    ?'Try a spot for your planter. Nothing moves until you choose Place here.':objective.detail;
   quest.textContent='Orientation: '+objective.title+' — '+detail;
   const guidance=b.querySelector<HTMLElement>('[data-journal-guidance]'),completed=b.querySelector<HTMLDetailsElement>('[data-completed-orientation]');
   if(guidance&&completed){const done=objective.complete===true,target=done?completed:guidance;if(quest.parentElement!==target)target.append(quest);guidance.hidden=done;completed.hidden=!done;}
  }
  const tracked=b.querySelector<HTMLElement>('[data-tracked-recipe]');
  if(tracked){
   const id=this.recipePin.read(this.host.owner?.()??'local');
   if(!id||id!==tracked.dataset.trackedRecipe)tracked.remove();
   else{
    const next=nextIngredient(this.state,id,!!this.host.materialRoute?.furnishing);
    const text=tracked.querySelector('p')!,go=tracked.querySelector('button')!;
    if(text.textContent!==next.line)text.textContent=next.line;
    if(go.textContent!==next.label)go.textContent=next.label;
   }
  }
  const skills=b.querySelector<HTMLElement>('[data-skills]');
  if(skills){
   const depot=practiceDepot(this.state),route=this.host.materialRoute;
   const owner=this.host.owner?.()??'local';
   const garden=this.host.walkToAllotment??this.host.garden;
   const bench={label:'Work bench',open:()=>this.showBench()};
   const cabinet=cookingPattern(this.state);
   const pattern=cabinet?.ready?{label:'View cabinet recipe',open:()=>{
    if((this.host.owner?.()??'local')===owner&&cookingPattern(this.state)?.ready)this.showBench(CABINET_ID);
   }}:cabinet?this.hearingTrip(0):undefined;
   paintSkills(skills,this.state,{
    pattern,
    gathering:depot&&route?{label:'Walk to '+names[depot],open:()=>route.depot(depot,()=>{
     if((this.host.owner?.()??'local')===owner)this.showResource(depot,{label:'Walk back to the work bench',walk:route.bench});
    })}:undefined,
    making:bench,
    gardening:garden&&{label:'Allotment',open:garden},
    carpentry:this.host.carpentry&&{label:'Pine workshop',open:this.host.carpentry},
    cooking:this.host.walkToCafe&&{label:'Café counter',open:this.host.walkToCafe},
   },this.host.paperDoll?id=>reviewTitle(b,id):undefined);
  }
  const supply=b.querySelector<HTMLElement>('[data-lesson-materials]');
  if(supply){
   const lesson=orientationMaterials(this.state);
   const key=JSON.stringify(lesson)??'done';
   if(supply.dataset.lessonMaterials!==key){
    supply.dataset.lessonMaterials=key;
    supply.replaceChildren();
    if(lesson){
     const goal=document.createElement('div'),reward=document.createElement('img');
     reward.src=homeItemIcon('planter');reward.alt='';reward.width=52;reward.height=52;
     const caption=document.createElement('div'),name=document.createElement('strong');
     name.textContent=RECIPES.planter.name;
     caption.append(name,'Place it to unlock bridge kits.');
     goal.className='lesson-reward';goal.append(reward,caption);supply.append(goal);
     for(const {id,required,held,missing} of lesson.needs){
      const item=document.createElement('div'),icon=document.createElement('img');
      icon.src=homeItemIcon(id);icon.alt='';icon.width=32;icon.height=32;
      const label=document.createElement('strong');
      label.textContent=names[id];
      item.className='lesson-stock';
      item.dataset.stocked=String(!missing);
      item.setAttribute('role','group');
      item.setAttribute('aria-label',names[id]+' · '+held+' held, '+required+' required. '+(missing?missing+' more needed.':'Ready.'));
      item.append(icon,label,held+'/'+required+(missing?'':' ✓'));
      supply.append(item);
     }
     const target=lesson.target;
     if(target&&this.host.walkToStarter){
      supply.append(this.button(target==='bench'?'Go to the planter bench':'Find '+names[target],()=>{
       if(orientationMaterials(this.state)?.target===target)this.host.walkToStarter?.(target);
      },'destination'));
     }else if(!target)supply.append('The bins are refilling. Even scrap needs a break.');
    }
   }
  }
  const kits=b.querySelector('[data-kits]');if(kits)kits.textContent=`Bridge supplies in storage: ${this.state.bridgeKits}. ${this.host.kitUse?.()??(this.remote?'Visit the bridge committee to contribute.':'Shared practice has separate resources and bridge donations; stock from this browser is not imported.')}`;
 }
}
