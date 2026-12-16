import {adaPortrait} from '../art/ada.ts';
import {adaAdvice} from '../game/ada.ts';
import {harvestPracticeHint,workshopRank} from '../game/workshop-trades.ts';
import {CROP_IDS,CROP_DEFS,CLIPPING_MARKERS,MARKER_IDS,MARKER_DEFS,STAKE_IDS,STAKE_CHOICES,STAKE_STUDIES,settleGarden,gardenStage,type GardenState,type GardenAction,type CropId,type MarkerId,type StakeId} from '../game/live-garden.ts';
import{gardenBedView,gardenGrowthLabel,plantingConfirmation,gardenSideActivity,nextCropBed}from'../game/garden-view.ts';
import {WorkshopUI,duration,type WorkshopCommandResult} from './workshop.ts';
import './garden.css';
type PublicGarden={credits:number;target:6;markers:Array<{ownerId:string;ownerName:string;marker:MarkerId}>};
type GardenHost={canMakeTrellis:()=>boolean;visitTrellis:()=>void;wren:()=>boolean;replacePlantReceipt:(previous:string,next:string)=>void;open:(title:string)=>void;body:HTMLElement;feedback:(text:string)=>void;changed:()=>void;owner:()=>string;shared:boolean;publicState:()=>PublicGarden|undefined;canUse:(action:GardenAction)=>boolean;go:(room:'square'|'garden',stopId:string)=>void;accepted:(action:GardenAction)=>void;showFlowerPrint?:()=>void};
const choiceNames={'sound-end':'The firm, unbroken end','paint-mark':'The painted stripe','square-notch':'The square notch'};
function writeText(element:HTMLElement,text:string){if(element.textContent!==text)element.textContent=text;}
function setDisabled(element:HTMLButtonElement|HTMLInputElement|HTMLSelectElement,disabled:boolean){if(element.disabled!==disabled)element.disabled=disabled;}
export class GardenUI{
 private active:(()=>void)|null=null;private selected:number|null=null;private crop:CropId='radish';private owner='';
 private notes:HTMLDetailsElement|null=null;private layoutObserver:ResizeObserver|null=null;
 private readonly bedFeedback='Choose a bed or preview an action. Your plants wait safely.';
 private neutralFeedback=this.bedFeedback;
 private status:HTMLElement|null=null;private busy=false;private preview=false;private marker:MarkerId='sunburst';private saveError='';
 get isSaving(){return this.busy||this.workshop.gardenSaveStatus().canRetry;}
 constructor(private host:GardenHost,private workshop:WorkshopUI){const timer=window.setInterval(()=>this.refresh(),1000);const visible=()=>{if(!document.hidden)this.refresh();};document.addEventListener('visibilitychange',visible);this.host.body.addEventListener('focusin',event=>{const target=event.target;if(target instanceof HTMLElement&&target.matches(':focus-visible')&&target.matches('button,input,select,summary,[tabindex="0"]')&&!target.classList.contains('garden-status'))requestAnimationFrame(()=>{if(this.active&&this.host.body.contains(target)&&document.activeElement===target)this.ensureVisible(target);});});window.addEventListener('pagehide',e=>{if(!e.persisted){clearInterval(timer);document.removeEventListener('visibilitychange',visible);this.layoutObserver?.disconnect();}});}
 closed(){this.active=null;this.status=null;this.notes=null;this.preview=false;this.layoutObserver?.disconnect();this.layoutObserver=null;const dialog=this.host.body.closest('dialog');if(dialog){dialog.classList.remove('garden-dialog');dialog.style.scrollPaddingTop='';dialog.style.scrollPaddingBottom='';}}
 private planted?:{bed:number;crop:CropId;deadline:number;receipt:string};
 watchBed(bed:number,crop:CropId,deadline:number,receipt:string){
  this.planted={bed,crop,deadline,receipt};
 }
 private refreshPlantReceipt(){
  const last=this.planted;
  if(!last||this.workshop.gardenClock()<last.deadline)return;
  this.planted=undefined;
  const bed=this.workshop.state.garden?.beds[last.bed];
  if(bed?.readyAt!==last.deadline||bed.crop!==last.crop)return;
  const name=last.crop==='radish'?'Radish':'Marigold';
  this.host.replacePlantReceipt(last.receipt,'Bed '+(last.bed+1)+' · '+name+' ready. Inspect to harvest. It’ll wait for you.');
 }
 refresh(){if(document.hidden)return;
  if(this.planted)this.refreshPlantReceipt();
  if(!this.active)return;if(this.owner!==this.host.owner()){this.preview=false;this.host.body.querySelectorAll<HTMLButtonElement|HTMLInputElement|HTMLSelectElement>('button,input,select').forEach(e=>e.disabled=true);if(this.status)this.status.textContent='The resident changed. Reopen this panel to review the current resident’s garden.';return;}if(!this.workshop.state.garden){if(this.status)this.status.textContent='This local town service needs its garden update before these controls are available.';this.host.body.querySelectorAll<HTMLButtonElement|HTMLInputElement|HTMLSelectElement>('button,input,select').forEach(e=>e.disabled=true);return;}this.active();}
 private el<K extends keyof HTMLElementTagNameMap>(tag:K,text='',className=''){const e=document.createElement(tag);e.textContent=text;if(className)e.className=className;return e;}
 private image(key:string,size=48){const image=this.el('img');image.src='/art/garden/'+key+'.svg';image.alt='';image.width=size;image.height=size;return image;}
 private button(text:string,fn:()=>void,kind=''){const b=this.el('button',text,'destination');b.type='button';b.onclick=fn;if(kind)b.dataset.gardenAction=kind;return b;}
 private view(){
  const raw=this.workshop.state.garden,actual=this.workshop.gardenClock();
  const now=Math.max(actual,raw?.observedAt??actual);
  return{state:raw?settleGarden(raw,now):undefined,now};
 }
 private clockCaughtUp(){
  const garden=this.workshop.state.garden;
  return !garden||this.workshop.gardenClock()>=garden.observedAt;
 }
 private blocked(action:GardenAction){const save=this.workshop.gardenSaveStatus();return this.owner!==this.host.owner()||this.busy||save.busy||save.canRetry||save.readOnly||!this.clockCaughtUp()||!this.host.canUse(action);}
 private begin(title:string,neutral=this.bedFeedback){
  this.neutralFeedback=neutral;
  const owner=this.host.owner();if(owner!==this.owner){this.selected=null;this.preview=false;this.owner=owner;}
  this.host.open(title);this.host.body.classList.add('garden-panel');this.host.body.closest('dialog')?.classList.add('garden-dialog');
  this.status=this.el('p',this.neutralFeedback,'garden-status');this.status.setAttribute('role','status');this.status.setAttribute('aria-live','polite');this.status.tabIndex=0;
  this.notes=this.el('details','','garden-options');this.notes.append(this.el('summary','Garden notes & privacy'),this.el('p',this.host.shared?'Shared practice · your garden stock is private. Only a deliberately selected marker is public.':'Local practice · this browser only. Markers and welcome-bed progress here are not shared with other players.','disclosure'));
  this.host.body.append(this.el('p',this.host.shared?'Your private garden':'Private garden · saved in this browser','garden-scope'));
  const error=this.workshop.gardenSaveStatus().error;if(error)this.status.textContent=error;
 }
 private ensureVisible(element:HTMLElement,block:ScrollLogicalPosition='nearest'){
  const dialog=this.host.body.closest('dialog');if(!dialog)return;
  const rect=element.getBoundingClientRect(),head=dialog.querySelector('.dialog-head')?.getBoundingClientRect().bottom??dialog.getBoundingClientRect().top;
  const foot=this.status?.getBoundingClientRect().top??dialog.getBoundingClientRect().bottom;
  // Mouse focus must not scroll an already visible action. Only uncover a
  // control hidden by the sticky title/feedback, or explicitly align a quote.
  const shift=block==='start'?rect.top-head-8:rect.top<head?rect.top-head-8:rect.bottom>foot?rect.bottom-foot+8:0;
  if(Math.abs(shift)>.5)dialog.scrollTop+=shift;
 }
 private focusQuote(quote:HTMLElement){quote.focus({preventScroll:true});this.ensureVisible(quote,'start');}
 private navigation(room:'square'|'garden',id:string,label:string){const button=this.button(label,()=>this.host.go(room,id));button.dataset.gardenNav='true';return button;}
 private retryRow(afterRetry?:(result:WorkshopCommandResult)=>void){const b=this.button('Retry the same request',()=>void this.retry(afterRetry),'retry');b.classList.add('garden-retry');this.host.body.append(b);if(this.notes)this.host.body.append(this.notes);if(this.status)this.host.body.append(this.status);this.layoutObserver=new ResizeObserver(()=>{const target=document.activeElement;if(target instanceof HTMLElement&&target.hasAttribute('data-garden-quote')&&this.host.body.contains(target))this.ensureVisible(target,'start');});const header=this.host.body.closest('dialog')?.querySelector('.dialog-head');if(header)this.layoutObserver.observe(header);if(this.status)this.layoutObserver.observe(this.status);return b;}
 private async retry(afterRetry?:(result:WorkshopCommandResult)=>void){if(this.busy||this.owner!==this.host.owner())return;const status=this.status,owner=this.owner;this.busy=true;this.refresh();try{const r=await this.workshop.retryGarden();if(status===this.status&&owner===this.host.owner()&&this.active){afterRetry?.(r);if(r.ok)this.preview=false;if(status)status.textContent=r.message;}}finally{this.busy=false;this.host.changed();this.refresh();}}
 private async perform(action:GardenAction){
  if(this.blocked(action))return false;const status=this.status,owner=this.owner;this.busy=true;if(this.status)this.status.textContent='Saving this change…';this.refresh();this.host.changed();
  const firstFlower=action.action==='harvest'&&!this.host.shared&&!this.workshop.cafeLocalStatus()?.state?.garden.harvested.marigold;
  try{
   const result=await this.workshop.runGarden(action);
   if(!this.host.shared&&result.ok&&action.action==='plant'){
    const bed=this.workshop.state.garden?.beds[action.bed];
    if(bed)this.watchBed(action.bed,bed.crop,bed.readyAt,result.message);
   }
   const print=firstFlower&&result.ok&&!!this.workshop.cafeLocalStatus()?.state?.garden.harvested.marigold;
   const chirp=result.ok&&action.action==='observe'&&this.host.wren();
   const message=chirp?'The Inkwood wren signs your soil report with two tiny feet. “No worms missing,” she claims. Growth and yield unchanged.':result.message+(print?' A new flower print is in Journal → Workshop prints.':'');
   if(status===this.status&&owner===this.host.owner()&&this.active){if(status)status.textContent=message;if(result.ok)this.preview=false;}
   if(owner===this.host.owner()){this.host.feedback(message);if(result.ok)this.host.accepted(action);}
   return result.ok;
  }
  finally{this.busy=false;this.host.changed();this.refresh();}
 }
 private updateRetry(button:HTMLButtonElement){
  const s=this.workshop.gardenSaveStatus();
  if(button.hidden===s.canRetry)button.hidden=!s.canRetry;
  setDisabled(button,this.busy||s.busy);
  this.host.body.querySelectorAll<HTMLButtonElement>('[data-garden-nav]').forEach(b=>setDisabled(b,this.isSaving));
  if(this.status&&!this.clockCaughtUp())writeText(this.status,'The clock has not caught up with this saved garden. Your plants are kept; actions will be available when the time can be confirmed.');
  else if(s.error&&this.status&&!this.status.textContent)writeText(this.status,s.error);
  else if(!s.error&&this.status?.textContent===this.saveError)writeText(this.status,this.neutralFeedback);
  this.saveError=s.error;
 }
 showBeds(backToBench?:VoidFunction,preferredCrop?:CropId,preferPlanting=false){
  this.begin('Your rented allotment');
  const {state}=this.view();
  if(state&&preferredCrop){
   const growing=nextCropBed(state,preferredCrop);
   const empty=state.beds.findIndex(bed=>!bed);
   this.selected=preferPlanting&&empty>=0?empty:growing>=0?growing:empty>=0?empty:null;
   this.crop=preferredCrop;
   this.preview=false;
  }
  const body=this.host.body;
  const walk=this.navigation('garden','garden-beds','Walk to the beds');
  const atBeds=this.host.canUse({action:'plant',bed:0,crop:'radish'});
  if(!atBeds)body.append(walk);else body.querySelector('.garden-scope')?.remove();
  const next=this.el('section','','garden-next'),nextReason=this.el('p'),nextActions=this.el('div');next.append(nextReason,nextActions);body.append(next);
  if(backToBench){const back=this.button('Return to your trellis recipe',backToBench);back.dataset.gardenNav='true';body.append(back);}
  const flowerPrint=this.host.showFlowerPrint?this.button('Preview your marigold print',this.host.showFlowerPrint,'flower-print'):null;
  if(flowerPrint){flowerPrint.hidden=true;flowerPrint.dataset.gardenNav='true';}
  let layoutMode:'harvest'|'attendant'|'field'|'errand'|'display'|null|undefined,layoutRevision=-1,layoutSelection=-1,receiptBed:number|null=null;
  const row=this.el('div','','garden-bed-list');
  const rows:Array<{button:HTMLButtonElement;img:HTMLImageElement;name:HTMLElement;crop:HTMLElement;time:HTMLElement;short:HTMLElement}>=[];
  for(let i=0;i<3;i++){
   const button=this.button('',()=>{this.selected=i;this.preview=false;receiptBed=null;this.refresh();});button.dataset.gardenBed=String(i);
   const img=this.image('garden-bed-empty',24),name=this.el('strong','Bed '+(i+1)),crop=this.el('span','','garden-crop-name'),time=this.el('span','','garden-bed-time-full'),short=this.el('span','','garden-bed-time-short');short.setAttribute('aria-hidden','true');name.append(crop);
   const text=this.el('span');text.append(name,time,short);button.append(img,text);rows.push({button,img,name,crop,time,short});row.append(button);
  }
  body.append(row);
  const stock=this.el('p','','garden-stock'),bedNotice=this.el('p','','garden-bed-notice');bedNotice.tabIndex=0;bedNotice.setAttribute('aria-label','Selected bed status');
  // Held produce remains in growing notes; keep selected planting facts by its action.
  const seedset=this.el('fieldset','','garden-seeds');seedset.append(this.el('legend','Choose a bound seed'));
  const radios:HTMLInputElement[]=[],counts:HTMLElement[]=[];
  for(const crop of CROP_IDS){
   const label=this.el('label','','garden-seed'),radio=this.el('input');radio.type='radio';radio.name='garden-seed';radio.value=crop;radio.checked=crop===this.crop;radio.setAttribute('aria-label',CROP_DEFS[crop].name);label.title=CROP_DEFS[crop].name;
   radio.onchange=()=>{this.crop=crop;this.preview=false;receiptBed=null;this.refresh();};
   const count=this.el('span');count.id='garden-seed-stock-'+crop;radio.setAttribute('aria-describedby',count.id);counts.push(count);label.append(radio,this.image('garden-'+crop+'-seed',24),this.el('span',crop==='radish'?'Radish':'Marigold'),count);seedset.append(label);radios.push(radio);
  }
  body.append(seedset);
  const facts=this.el('section','','garden-plant-facts'),factsTitle=this.el('h3'),factsList=this.el('dl'),factValues:HTMLElement[]=[];facts.dataset.gardenFacts='';for(const label of['Seed','Grow','Harvest']){const term=this.el('dt',label),value=this.el('dd');factValues.push(value);const line=this.el('div');line.append(term,value);factsList.append(line);}facts.append(factsTitle,factsList);body.append(facts);
  const actions=this.el('div','','garden-primary-actions');
  const preview=this.button('Preview planting · free',()=>{receiptBed=null;this.preview=true;this.refresh();this.focusQuote(previewText);},'preview-plant');
  const harvest=this.button('Harvest · 1 produce + 1 seed',()=>{receiptBed=null;void this.perform({action:'harvest',bed:this.selected??0});},'harvest');actions.append(preview,harvest);body.append(actions,bedNotice);if(flowerPrint)body.append(flowerPrint);
  const tasting=this.el('section'),choice=this.el('p');
  const cafeWalk=this.navigation('square','cafe','Walk to the café · keep my radish');
  tasting.hidden=true;tasting.append(choice,cafeWalk);body.append(tasting);
  const previewBox=this.el('section','','garden-preview'),previewText=this.el('p');previewText.dataset.gardenQuote='true';previewText.tabIndex=-1;
  const confirm=this.button('Confirm planting · 1 bound seed',()=>{
   const selected=this.selected??0,owner=this.host.owner(),dialog=confirm.closest('dialog');
   // A pointer activation can keep the quote or dialog focused in WebKit.
   const stillOnQuote=()=>document.activeElement===confirm||document.activeElement===previewText||document.activeElement===dialog;
   const returnFocus=stillOnQuote();
   receiptBed=selected;
   void this.perform({action:'plant',bed:selected,crop:this.crop}).then(ok=>{
    if(!ok&&!this.workshop.gardenSaveStatus().canRetry)receiptBed=null;
    if(ok&&returnFocus&&!this.preview&&owner===this.host.owner()&&body.contains(confirm)&&dialog?.open&&(stillOnQuote()||document.activeElement===document.body)){
     // Return the selected action and its facts to view after confirming;
     // keep the receipt in place and respect a different chosen focus.
     harvest.scrollIntoView({block:'center',behavior:'instant'});this.ensureVisible(harvest);this.status?.focus({preventScroll:true});
    }
   });
  },'plant');
  const cancel=this.button('Cancel preview · free',()=>{
   if(!body.contains(cancel)||!cancel.closest('dialog')?.open||this.owner!==this.host.owner())return;
   this.preview=false;receiptBed=null;this.refresh();const target=preview.disabled?rows[this.selected??0].button:preview;
   target.focus({preventScroll:true});this.ensureVisible(target);
  },'cancel-preview');previewBox.append(previewText,confirm,cancel);body.append(previewBox);
  const visitor=this.el('p','A red thread from your nest liner! The Inkwood wren has come to inspect the beds.','garden-visitor');
  visitor.hidden=true;body.append(visitor);
  const inspect=this.button('Inspect soil & leaves · no production bonus',()=>void this.perform({action:'observe',bed:this.selected??0}),'observe');body.append(inspect);
  const practice=this.el('p','','garden-practice');
  const swap=this.el('select');swap.setAttribute('aria-label','Other bed to swap with');
  for(let i=0;i<3;i++){const option=this.el('option','Bed '+(i+1));option.value=String(i);swap.append(option);}swap.value='1';
  const swapButton=this.button('Swap the two beds · free',()=>void this.perform({action:'swap-beds',from:this.selected??0,to:Number(swap.value)}),'swap-beds');
  const arrange=this.el('details','','garden-options'),summary=this.el('summary','Practice, bed arrangement & growing notes');
  arrange.append(summary,stock,practice,this.el('p','Three beds. No house, kit or workshop slot needed. Ready plants wait safely; there is no withering. Seeds return at harvest.'),this.el('p','Rearranging never restarts growth. Choose another bed:'),swap,swapButton);body.append(arrange);
  const nav=this.el('div','','garden-navigation');if(atBeds)nav.append(walk);
  const attendantNav=this.navigation('garden','garden-desk','Visit the allotment attendant'),fieldNav=this.navigation('square','garden-field','Make a marker at the field'),registryNav=this.navigation('square','garden-registry','See chosen garden displays');
  const reviewHarvest=this.button('Review ready harvest',()=>{harvest.focus({preventScroll:true});this.ensureVisible(harvest);},'review-harvest');
  nav.append(attendantNav,fieldNav,registryNav);body.append(nav);
  const retry=this.retryRow(result=>{if(!result.ok&&!result.retry)receiptBed=null;});
  this.active=()=>{
   const {state:s,now}=this.view();if(!s)return;
   if(this.selected===null){const ready=s.beds.map((b,i)=>({b,i})).filter(v=>v.b&&v.b.readyAt<=now&&s.produce[v.b.crop]<12).sort((a,b)=>a.b!.readyAt-b.b!.readyAt);this.selected=ready[0]?.i??Math.max(0,s.beds.findIndex(b=>!b));}
   for(const[i,r]of rows.entries()){
    const bed=s.beds[i],stage=gardenStage(bed,now),name=bed?(bed.crop==='radish'?'Radish':'Marigold'):'Empty';
    const pressed=String(i===this.selected);
    const crop=' · '+name;
    const time=bed?(stage==='ready'?'Ready':duration(bed.readyAt-now)):'Ready to plant';
    const short=bed?time:'Empty';
    const label='Bed '+(i+1)+'. '+name+'. '+time+(bed&&stage!=='ready'?' remaining.':'.');
    const art='/art/garden/'+(bed?'garden-'+bed.crop+'-'+stage:'garden-bed-empty')+'.svg';
    if(r.button.getAttribute('aria-pressed')!==pressed)r.button.setAttribute('aria-pressed',pressed);
    if(r.crop.textContent!==crop)r.crop.textContent=crop;
    if(r.time.textContent!==time)r.time.textContent=time;
    if(r.short.textContent!==short)r.short.textContent=short;
    if(r.button.getAttribute('aria-label')!==label)r.button.setAttribute('aria-label',label);
    if(r.img.getAttribute('src')!==art)r.img.src=art;
    if(r.button.disabled!==this.busy)r.button.disabled=this.busy;
   }
   writeText(stock,`Radish ${s.produce.radish}/12 · Marigold ${s.produce.marigold}/12`);
   writeText(practice,`Gardening practice: ${s.practice}. Level ${workshopRank('gardening',s.practice).level} · ${workshopRank('gardening',s.practice).title}. Every harvest +1; rested bonus +1 when available (${s.rested.available}/6). An empty bonus bank never blocks base progress. Each new level adds flowers behind your beds.`);
   for(const[i,crop]of CROP_IDS.entries()){
    writeText(counts[i],s.seeds[crop]+' available');
    setDisabled(radios[i],this.busy);
   }
   const bed=s.beds[this.selected!],action:GardenAction={action:'plant',bed:this.selected!,crop:this.crop};
   // Reorder only for an explicit selection or confirmed command, never a
   // passive one-second countdown. The existing route keeps its identity.
   if(layoutRevision!==this.workshop.state.revision||layoutSelection!==this.selected){
    const mode=bed&&s.produce[bed.crop]>=12?'attendant':bed&&bed.readyAt<=now?'harvest':s.beds.every(Boolean)?gardenSideActivity(s):null;
    fieldNav.textContent=CLIPPING_MARKERS.every(id=>s.markers.includes(id))?'Review your field markers':'Make a marker at the field';
    registryNav.textContent=mode==='display'?'Change an owned garden display':'See chosen garden displays';
    if(mode!==layoutMode){
     nav.append(attendantNav,fieldNav,registryNav);nextActions.replaceChildren();
     if(mode==='attendant'||mode==='errand')nextActions.append(attendantNav);else if(mode==='field')nextActions.append(fieldNav);else if(mode==='harvest')nextActions.append(reviewHarvest);else if(mode==='display')nextActions.append(registryNav);
     next.hidden=mode===null;
     nextReason.textContent=mode==='attendant'?'Your harvest stays safe. Review uses for full produce.':mode==='harvest'?'A harvest is ready. Nothing is collected until you confirm.':mode==='field'?'Plants wait safely. A new field marker uses clippings, not produce.':mode==='errand'?'Plants wait safely. The free stake errand is still unfinished.':'Owned display only. No new marker.';
     layoutMode=mode;
    }
    layoutRevision=this.workshop.state.revision;layoutSelection=this.selected!;
   }
   setDisabled(reviewHarvest,this.isSaving);
   const previousNeutral=this.neutralFeedback;
   this.neutralFeedback=bed&&s.produce[bed.crop]>=12?'The plant and seed stay safe. Review produce uses or choose another bed.':bed&&bed.readyAt>now?'Plants wait safely. The trellis lantern lights at harvest time.':bed?'A harvest is ready. Review its bed before collecting.':this.bedFeedback;
   if(previousNeutral!==this.neutralFeedback&&this.status?.textContent===previousNeutral)this.status.textContent=this.neutralFeedback;
   const factsView=gardenBedView(s,this.selected!,this.crop,now),grow=factsView.durationMs;
   writeText(factsTitle,'Bed '+(this.selected!+1)+' · '+factsView.name);
   writeText(factValues[0],factsView.seedCost+' seed · '+factsView.seedsHeld+' held');
   writeText(factValues[1],gardenGrowthLabel(grow,factsView.firstRadish));
   writeText(factValues[2],factsView.produce+' '+factsView.crop+' + '+factsView.seedReturned+' seed back');
   writeText(confirm,plantingConfirmation(this.selected!,this.crop));
   if(preferPlanting)writeText(preview,'Preview '+this.crop+' planting · free');
   setDisabled(preview,this.busy||!!bed||s.seeds[this.crop]===0);
   const showingReceipt=!this.preview&&receiptBed!==null;
   const hideQuote=!this.preview&&!showingReceipt;
   if(previewBox.hidden!==hideQuote)previewBox.hidden=hideQuote;
   if(previewBox.hasAttribute('data-planting-receipt')!==showingReceipt)previewBox.toggleAttribute('data-planting-receipt',showingReceipt);
   if(confirm.hidden!==showingReceipt)confirm.hidden=showingReceipt;
   writeText(previewText,this.preview?`Bed ${this.selected!+1} · ${CROP_DEFS[this.crop].name}. Cost: 1 seed. ${duration(grow)} real time.${this.host.canUse(action)?'':' Confirm at your beds.'}`:receiptBed!==null?`Bed ${receiptBed+1} planted · 1 bound seed used.`:'Preview a seed and bed before planting. Nothing is spent until you confirm.');
   setDisabled(confirm,!this.preview||this.blocked(action)||!!bed||s.seeds[this.crop]===0);
   setDisabled(cancel,this.busy||hideQuote);
   writeText(cancel,showingReceipt?'Close planting receipt':'Cancel preview · free');
   writeText(bedNotice,!bed?(s.seeds[this.crop]>0?'Empty · choose a seed and preview planting.':'No selected seed in hand. Growing plants return theirs at harvest; the attendant replaces missing starter supply.'):
    s.produce[bed.crop]>=12?'This produce space is full. The plant and seed wait safely; use produce or tend another bed.':bed.readyAt>now?'Growing · '+duration(bed.readyAt-now)+' left. Ready plants wait safely.':'Ready · 1 produce + 1 seed. '+harvestPracticeHint(s.practice,s.rested.available)+'.');
   const offer=s.produce.radish>0&&!this.preview;
   if(tasting.hidden===offer)tasting.hidden=!offer;
   if(offer)writeText(choice,s.produce.radish===1&&this.workshop.state.commission.madeCount===0?
    'One radish, two job offers. Save it for Pip’s letterbox or serve it at the café.':
    'The café takes one radish per tasting. Walking there costs nothing.');
   if(flowerPrint){
    const earned=!!this.workshop.cafeLocalStatus()?.state?.garden.harvested.marigold;
    if(flowerPrint.hidden===earned)flowerPrint.hidden=!earned;
   }
   setDisabled(harvest,this.blocked({action:'harvest',bed:this.selected!})||!bed||bed.readyAt>now||s.produce[bed.crop]>=12);
   const harvestTitle=bed&&s.produce[bed.crop]>=12?'This produce space is full. The ready plant and seed will wait.':'Use a ready bed with output space.';
   if(harvest.title!==harvestTitle)harvest.title=harvestTitle;
   visitor.hidden=!this.host.wren()||!bed||bed.cared;
   setDisabled(inspect,this.blocked({action:'observe',bed:this.selected!})||!bed||bed.cared);
   setDisabled(swap,this.busy);
   setDisabled(swapButton,this.blocked({action:'swap-beds',from:this.selected!,to:Number(swap.value)})||Number(swap.value)===this.selected);
   this.updateRetry(retry);
  };
  swap.onchange=()=>this.refresh();this.refresh();
  if(preferPlanting&&preferredCrop&&state){
   const target=preview.disabled?radios[CROP_IDS.indexOf(preferredCrop)]!:preview;
   this.focusQuote(target);
  }
 }
 showDesk(){
  this.begin('Allotment attendant','Choose a quest or request. Costs are shown before confirmation.');const b=this.host.body;
  const lead=this.el('div','','garden-lead ada-lead'),speech=this.el('p'),words=this.el('div');
  words.append(this.el('strong','Ada · Acting Dirt Liaison'),speech);
  lead.append(adaPortrait(),words);
  const ripe=this.navigation('garden','garden-beds','Walk to the ripe crop');
  const tasting=this.navigation('square','cafe','Walk to the café · keep my radish');
  const print=this.button('Preview the marigold portrait',()=>this.host.showFlowerPrint?.());
  const bench=this.button('Walk to the trellis recipe',()=>{if(this.host.canMakeTrellis())this.host.visitTrellis();});
  const routes={beds:ripe,cafe:tasting,print,trellis:bench};
  for(const button of Object.values(routes)){button.dataset.gardenNav='true';button.hidden=true;}
  b.append(lead,...Object.values(routes));
  this.notes?.append(this.el('p','“The committee has approved having roots. It would now like the roots in triplicate.”'),this.el('p','Find three usable pieces, compare their marks, then assemble a distinctive marker by hand. No workshop materials, XP, money or countdown.'));
  const seeds=this.el('p'),recover=this.button('Replace missing starter seeds · free',()=>void this.perform({action:'recover-seeds'}),'recover-seeds');
  const help=this.el('details','','garden-options');help.append(this.el('summary','Starter seed help'),seeds,recover);
  const current=this.view().state,missing=!!current&&CROP_IDS.some(c=>current.seeds[c]+current.beds.filter(v=>v?.crop===c).length<CROP_DEFS[c].seedQuota);help.open=missing;if(missing)b.append(help);
  b.append(this.el('h3','An urgent matter of almost-straight stakes'));
  const accept=this.button('Accept the stake errand · free',()=>void this.perform({action:'accept-errand'}),'accept-errand');b.append(accept);
  const pieces=this.el('ul','','garden-pieces'),piecesText:HTMLElement[]=[];
  for(const station of STAKE_IDS){const li=this.el('li'),text=this.el('span');text.tabIndex=0;piecesText.push(text);li.append(text,this.navigation('square','stake-'+station,'Find '+STAKE_STUDIES[station].name.toLowerCase()));pieces.append(li);}b.append(pieces);
  const assemble=this.button('Assemble almost-straight marker · free',()=>void this.perform({action:'assemble-marker'}),'assemble-marker');b.append(assemble);if(!missing)b.append(help);
  this.requestSection(b);b.append(this.navigation('garden','garden-desk','Walk to the attendant'),this.navigation('garden','garden-beds','Return to your beds'),this.button('Preview owned markers',()=>this.showMarkers()));const retry=this.retryRow();
  const update=this.active;this.active=()=>{
   update?.();const {state:s,now}=this.view();if(!s)return;
   const flowers=this.host.shared?(this.host.canMakeTrellis()?'trellis':'locked'):'print';
   const advice=adaAdvice(s,now,flowers);
   writeText(speech,'“'+advice.line.charAt(0).toUpperCase()+advice.line.slice(1)+'”');
   for(const [id,button] of Object.entries(routes)){
    const hide=advice.route!==id;
    if(button.hidden!==hide)button.hidden=hide;
   }
   seeds.textContent=`Starter seeds in hand: radish ${s.seeds.radish}, marigold ${s.seeds.marigold}. Growing and ready plants count toward your two-radish/one-marigold supply.`;
   recover.disabled=this.blocked({action:'recover-seeds'})||CROP_IDS.every(c=>s.seeds[c]+s.beds.filter(v=>v?.crop===c).length===CROP_DEFS[c].seedQuota);
   accept.disabled=this.blocked({action:'accept-errand'})||s.errand.accepted;accept.textContent=s.errand.accepted?'Stake errand accepted':'Accept the stake errand · free';
   for(const[i,id]of STAKE_IDS.entries())piecesText[i].textContent=(s.errand.pieces.includes(id)?'✓ Recorded: ':'○ To find: ')+STAKE_STUDIES[id].name;
   assemble.disabled=this.blocked({action:'assemble-marker'})||s.errand.assembled||s.errand.pieces.length!==3;this.updateRetry(retry);
  };this.refresh();
 }
 private requestSection(b:HTMLElement){
  b.append(this.el('h3','The town welcome bed'));
  const price=this.el('p','Cost: 1 radish + 1 marigold. One request per rolling 24 real hours.','garden-request-price');
  const caution=this.el('p','','garden-timer garden-request-caution'),progress=this.el('p','','garden-request-progress');
  caution.tabIndex=0;progress.tabIndex=0;const button=this.button('Confirm produce request',()=>void this.perform({action:'submit-request'}),'submit-request');button.classList.add('garden-request-confirm');b.append(price,caution,button,progress);
  this.active=()=>{
   const{state:s,now}=this.view();if(!s)return;
   const credits=this.host.shared?this.host.publicState()?.credits:Math.min(6,s.requests),cooling=s.nextRequestAt!==null&&s.nextRequestAt>now;
   const spendsGoal=this.workshop.state.carpentry.keepEaselGoal&&s.produce.marigold===1;
   progress.textContent=credits===undefined?'Welcome bed status has not loaded. Your produce is kept.':`Welcome bed: ${credits}/6. Your requests: ${s.requests}. ${credits>=6?'Complete · another request records personal recognition only.':'Each request opens a flower in the square. One gardener can grow all six. Then the bee reports for work.'}`;
   caution.textContent=cooling?'Next request in '+duration(s.nextRequestAt!-now):spendsGoal?'Uses your last easel-goal flower. Confirm only if you want to spend it.':s.produce.radish<1||s.produce.marigold<1?'Keep one harvested radish and one marigold to make a request.':'Ready to confirm. Records recognition, with no points or production bonus.';
   button.textContent=spendsGoal?'Confirm · spend goal flower':'Confirm produce request';
   button.disabled=this.blocked({action:'submit-request'})||credits===undefined||s.produce.radish<1||s.produce.marigold<1||cooling;
  };
 }
 showStake(station:StakeId){
  this.begin(STAKE_STUDIES[station].name,'Compare the marks. Wrong choices spend nothing.');const b=this.host.body;b.append(this.image('garden-stake-'+station,112),this.el('p',STAKE_STUDIES[station].question));const buttons:HTMLButtonElement[]=[];
  for(const choice of STAKE_CHOICES){const a:GardenAction={action:'inspect-stake',station,choice};const button=this.button(choiceNames[choice],()=>void this.perform(a),'inspect-stake');button.dataset.stakeChoice=choice;buttons.push(button);b.append(button);}b.append(this.el('p',STAKE_STUDIES[station].hint,'disclosure'),this.navigation('garden','garden-desk','Return to the allotment attendant'));const state=this.el('p');b.append(state);const retry=this.retryRow();this.active=()=>{const s=this.view().state;if(!s)return;state.textContent=s.errand.pieces.includes(station)?'✓ This unique piece is recorded.':s.errand.accepted?'Compare the piece. Wrong choices spend nothing.':'Accept the errand at the attendant before recording a piece.';for(const [i,choice]of STAKE_CHOICES.entries())buttons[i].disabled=this.blocked({action:'inspect-stake',station,choice})||!s.errand.accepted||s.errand.pieces.includes(station);this.updateRetry(retry);};this.refresh();
 }
 showField(){
  this.begin('Field clippings · hand-made markers','Preview a marker. Making one costs two clippings.');const b=this.host.body;b.append(this.el('p','Make a hand-made marker · 2 field clippings.'));this.notes?.append(this.el('p','Gather two replenishing field clippings and make one new marker by hand. No workshop slot or ordinary materials. Each design is bought once; switching an owned marker is free.'));const bank=this.el('p','','garden-bank');bank.tabIndex=0;b.append(bank);const choices=this.el('div','','garden-marker-grid');b.append(choices);const buttons:Array<{button:HTMLButtonElement;marker:typeof CLIPPING_MARKERS[number]}>=[];
  for(const marker of CLIPPING_MARKERS){const button=this.button('',()=>{this.marker=marker;this.preview=true;this.refresh();this.focusQuote(description);});button.dataset.markerPreview=marker;button.append(this.image('garden-marker-'+marker,56),this.el('span',MARKER_DEFS[marker].name));buttons.push({button,marker});choices.append(button);}
  const box=this.el('section','','garden-preview'),description=this.el('p'),confirm=this.button('Make this design · 2 field clippings',()=>void this.perform({action:'make-marker',marker:this.marker as typeof CLIPPING_MARKERS[number]}),'make-marker'),cancel=this.button('Cancel preview · free',()=>{this.preview=false;this.refresh();});description.dataset.gardenQuote='true';description.tabIndex=-1;box.append(description,confirm,cancel);b.append(box,this.navigation('square','garden-field','Walk to the field'),this.button('See owned markers',()=>this.showMarkers()));const retry=this.retryRow();this.active=()=>{const {state:s,now}=this.view();if(!s)return;bank.textContent=`Field clippings: ${s.clippings.available}/6. One returns every 15 minutes; one personal pool, not one per stop.${s.clippings.available<6?' Next in '+duration(s.clippings.lastAt+15*60000-now):''}`;for(const {button,marker}of buttons){button.disabled=this.busy;button.setAttribute('aria-pressed',String(marker===this.marker));button.title=s.markers.includes(marker)?'Already owned; choose it for display.':MARKER_DEFS[marker].description;}box.hidden=false;description.textContent=this.preview?MARKER_DEFS[this.marker].name+' — '+MARKER_DEFS[this.marker].description+(s.markers.includes(this.marker)?' Already owned; choose it for display for free.':' Cost: 2 field clippings. Walk to the field before confirming.'):'Choose a design above to preview. Nothing is spent until you confirm.';confirm.disabled=!this.preview||!CLIPPING_MARKERS.includes(this.marker as typeof CLIPPING_MARKERS[number])||this.blocked({action:'make-marker',marker:this.marker as typeof CLIPPING_MARKERS[number]})||s.markers.includes(this.marker)||s.clippings.available<2;cancel.disabled=this.busy||!this.preview;this.updateRetry(retry);};this.refresh();
 }
 showMarkers(){
  this.begin('Garden displays · chosen, not automatic','Preview a design. Only Display marker shares your choice.');const b=this.host.body;b.append(this.el('p','Preview your designs for free. Only Display marker shares an owned choice.'),this.el('h3','Your marker library'));const list=this.el('div','','garden-public-list'),choices=this.el('div','','garden-marker-grid');b.append(choices);const cards:HTMLButtonElement[]=[];
  for(const marker of MARKER_IDS){const button=this.button('',()=>{this.marker=marker;this.preview=true;this.refresh();this.focusQuote(name);});button.dataset.markerPreview=marker;button.append(this.image('garden-marker-'+marker,64),this.el('span',MARKER_DEFS[marker].name));cards.push(button);choices.append(button);}
  const preview=this.el('section','','garden-preview'),name=this.el('p'),display=this.button('Display marker · free',()=>void this.perform({action:'display-marker',marker:this.marker}),'display-marker'),cancel=this.button('Cancel preview · free',()=>{this.preview=false;this.refresh();});name.dataset.gardenQuote='true';name.tabIndex=-1;preview.append(name,display,cancel);b.append(preview);const remove=this.button('Remove public marker · keep owned designs',()=>void this.perform({action:'display-marker',marker:null}),'remove-marker');b.append(remove,this.navigation('square','garden-registry','Walk to the display registry'),this.navigation('square','garden-field','Make a design at the field'),this.navigation('garden','garden-desk','Ask about the stake errand'));this.requestSection(b);b.append(this.el('h3','Chosen public markers'),list);const update=this.active,retry=this.retryRow();
  this.active=()=>{update?.();const s=this.view().state;if(!s)return;for(const [i,marker]of MARKER_IDS.entries()){cards[i].disabled=this.busy;cards[i].setAttribute('aria-pressed',String(this.marker===marker));cards[i].querySelector('span')!.textContent=MARKER_DEFS[marker].name+' · '+(s.markers.includes(marker)?s.selectedMarker===marker?'Displayed':'Owned':'Not yet owned');cards[i].title=s.markers.includes(marker)?(s.selectedMarker===marker?'Currently displayed':'Owned; preview or display for free'):'Not owned yet';}preview.hidden=false;name.textContent=!this.preview?'Choose a design to preview. Only Display marker publishes an owned choice.':MARKER_DEFS[this.marker].name+' — '+MARKER_DEFS[this.marker].description+(s.markers.includes(this.marker)?' Owned.':' Earn this design first.');display.disabled=!this.preview||this.blocked({action:'display-marker',marker:this.marker})||!s.markers.includes(this.marker)||s.selectedMarker===this.marker;remove.disabled=this.blocked({action:'display-marker',marker:null})||s.selectedMarker===null;cancel.disabled=this.busy||!this.preview;
   const markers=this.host.shared?this.host.publicState()?.markers??[]:s.selectedMarker?[{ownerId:'local',ownerName:'Your local marker',marker:s.selectedMarker}]:[];const signature=JSON.stringify([!this.host.shared||!!this.host.publicState(),markers]);if(list.dataset.signature!==signature){list.dataset.signature=signature;list.replaceChildren();if(!markers.length)list.append(this.el('p',this.host.shared&&!this.host.publicState()?'The display registry is loading.':'No public marker has been selected yet.'));for(const row of markers){const item=this.el('div','','garden-public-marker');item.dataset.markerOwner=row.ownerId;item.append(this.image('garden-marker-'+row.marker,64),this.el('strong',row.ownerName),this.el('span',MARKER_DEFS[row.marker].name));list.append(item);}}this.updateRetry(retry);};this.refresh();
 }
}
