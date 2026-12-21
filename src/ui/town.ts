import {ownsQuayPrint} from '../game/quay.ts';
import {gardenWalk,fenceNames} from '../game/garden-fence.ts';
import {HOME_SITE_PREFIX} from '../game/neighborhood.ts';
import {homeFloor,furnitureSources,sourceKey} from './home-floor.ts';
import {PAPER_DUCK_ART,PAPER_DUCK_MINUTES} from '../game/paper-duck.ts';
import {ownsRiverCrewCard} from '../game/river-crew.ts';
import {ownsMakersRibbon} from '../game/market-shelter.ts';
import {ownsBriarPrint,wonMosswardDrill} from '../game/briar-print.ts';
import {HOME_NOTE_IDS,HOME_NOTE_LABELS,HOME_NOTE_LIMIT,HOME_NOTE_STAMPS,type HomeGuestbookAction} from '../game/home-guestbook.ts';
import {ownsNoticeHanging} from '../game/tailoring.ts';
import {ownsFirstPressing} from '../game/valley-print.ts';
import {mossbankFromAwards} from '../game/mossbank.ts';
import { HOME_KEEPSAKES, HOME_DISPLAY_FRAMES, HOME_DISPLAY_NAMES, HOME_DISPLAY_SLOTS, displayedHomeKeepsake, earnedNaturalist, type HomeDisplaySlot, type HomeKeepsake } from '../game/home-keepsake.ts';
import {completePondWatch} from '../game/pond-watch.ts';
import { earnedFieldCertificate } from '../game/outing.ts';
import {returnStops,returnSummary,type VisitBaseline} from '../game/return-summary.ts';
import{isYardOnlyFurnishing}from'../game/bench-furnishings.ts';
import{homeRecords}from'./home-records.ts';
import{housingPanel,type HousingViewState}from'./housing.ts';
import {furnishingCopies,homeDisplays,furnishingIcon,homeInterior,homeInteriorPath} from '../game/home-identity.ts';
import{housingPurchase}from'../game/housing-view.ts';
import{addressForPlot}from'../game/neighborhood.ts';
import {homeSlots,homeDisplay} from '../game/live-home-layout.ts';
import {PLOT_CLAIM_KITS,PLOT_UPGRADE_KITS} from '../game/town-rules.ts';
import {PROPS,type PropId,type WorkshopState } from '../game/live-workshop.ts';
import {TRAIL_LANDMARK_IDS,type Room,type Point } from '../game/world.ts';
import {duration} from './workshop.ts';
import {TownClient,type TownSnapshot,type TownPlot,type TownCommand} from './town-client.ts';
export {TownClient} from './town-client.ts';
export type {TownPosition,TownPlot,TownLesson,TownSnapshot,TownCommand,TownHooks} from './town-client.ts';
import {itemOrigin,originLabel} from './item-origin.ts';
import './town.css';
type TownHost={atGuestbook?:()=>boolean;walkGuestbook?:()=>void;open:(title:string)=>void;body:HTMLElement;feedback:(message:string)=>void;changed?:()=>void;enterHome?:(plotId:string)=>Promise<void>;enterNeighborhood?:(districtId:string)=>Promise<void>;enterTrail?:()=>void;homeFinished?:(plotId:string)=>void;showEquipment?:()=>void;room?:()=>Room;go?:(room:Room,stop:string,arrive?:()=>void)=>void};
type HomeChoices={prop:string;slot:string;details:boolean;keepsakeOpen:boolean;keepsakeSlot?:HomeDisplaySlot};

export class TownUI {
 private housingTick?:()=>void;
 private housingView:HousingViewState={target:'pocket-cottage-1',review:false,yard:false,browse:false};
 private status:HTMLElement|null=null;
 private busy=false;
 private panel:''|'bridge'|'plots'|'lesson'|'trail'|'guestbook'='';
 private landmark:string|undefined;
 private plotVersion='';
 private choiceOwner='';private registryOpen=false;
 private homeChoices=new Map<string,HomeChoices>();
 private homeKeyboard=false;
 private bookScope='';
 private bookVersion='';
 private bookStamp:typeof HOME_NOTE_IDS[number]|''='';
 private purchaseUpdates:Array<()=>void>=[];
 constructor(private host:TownHost,private client:TownClient){const dialog=this.host.body.closest('dialog');dialog?.addEventListener('keydown',event=>{if(event.key==='Tab')this.homeKeyboard=true;});dialog?.addEventListener('pointerdown',()=>this.homeKeyboard=false);window.setInterval(()=>{if(!document.hidden&&this.status?.isConnected)this.refresh();},1000);}
 private p(text:string){const p=document.createElement('p');p.textContent=text;return p;}
 private button(text:string,action:()=>void){const b=document.createElement('button');b.type='button';b.textContent=text;b.className='destination';b.onclick=action;return b;}
 private start(title:string,context=true){delete this.host.body.dataset.liveHousing;this.housingTick=undefined;this.purchaseUpdates=[];this.panel='';this.host.open(title);this.host.body.classList.remove('home-arrangement-panel');this.host.body.replaceChildren();if(context)this.host.body.append(this.p('Practice town · fictional residents and test supplies. Confirmed changes are saved here.'));this.status=this.p('');this.status.className='town-status';this.status.setAttribute('role','status');this.status.tabIndex=-1;}
 private notice(){this.host.body.append(this.status!);}
 /** Keys describe a control's purpose and owning plot, never its label or order. */
 private focusKey(target:Element|null){
  if(!(target instanceof HTMLElement)||!this.host.body.contains(target))return null;
  const plot=target.closest<HTMLElement>('[data-home-plot]')?.dataset.homePlot,scope=plot?'[data-home-plot="'+CSS.escape(plot)+'"] ':'';
  for(const attribute of['data-home-field','data-home-action','data-home-upgrade','data-home-enter','data-town-claim','data-town-focus','data-town-plot-refresh','data-town-donate','data-bridge-check','data-lesson-start','data-lesson-complete','data-lesson-redeem','data-enter-trail','data-trail-stamp']){
   const value=target.getAttribute(attribute);if(value!==null)return scope+'['+attribute+'="'+CSS.escape(value)+'"]';
  }
  return null;
 }
 private repaintResult(refresh:()=>void,anchor:Element|null,message:string){
  const dialog=this.host.body.closest('dialog'),current=document.activeElement,chosen=current!==anchor&&current!==document.body&&current!==dialog,inside=!!current&&this.host.body.contains(current),key=this.focusKey(chosen?current:anchor),scroll=dialog?.scrollTop??0,keyboard=this.homeKeyboard;
  refresh();if(this.status)this.status.textContent=message;
  if(!dialog?.open||document.hidden||chosen&&!inside)return;
  if(chosen)dialog.scrollTop=scroll;
  const match=key?this.host.body.querySelector<HTMLElement>(key):null,target=match&&!match.hidden&&!match.matches(':disabled')&&getComputedStyle(match).visibility!=='hidden'&&match.getClientRects().length?match:this.status;
  target?.focus({preventScroll:true});
  if(chosen)dialog.scrollTop=scroll;
  if(target&&(keyboard||target===this.status))this.revealHomeFocus(target);
 }
 private async action(command:TownCommand,refresh:()=>void){
  if(this.busy)return;
  const status=this.status,owner=this.client.snapshot?.playerId,anchor=document.activeElement,dialog=this.host.body.closest('dialog'),ownsPanel=()=>status===this.status&&!!status?.isConnected&&this.client.snapshot?.playerId===owner,present=()=>!!dialog?.open&&ownsPanel();
  const building=command.kind==='housing-finish'?this.client.snapshot?.housing?.build:null;
  const showResult=(initiator:Element|null)=>{
   const snapshot=this.client.snapshot;
   if(building&&snapshot&&snapshot.playerId===owner&&snapshot.housing?.build===null&&
      snapshot.plot?.id===building.plotId&&snapshot.plot.planId===building.target){
    this.host.homeFinished?.(building.plotId);
   }
   if(!present())return;
   const message=this.client.lastMessage||this.client.snapshot?.workshop.lastMessage||'Saved to the local town server.';
   this.host.feedback(message);this.host.changed?.();this.repaintResult(refresh,initiator,message);
  };
  const housingButtons=this.host.body.hasAttribute('data-live-housing')?[...this.host.body.querySelectorAll<HTMLButtonElement>('button')].map(b=>({b,disabled:b.disabled})):[];for(const{b}of housingButtons)b.disabled=true;
  this.busy=true;if(status)status.textContent='Waiting for the town server…';this.host.body.setAttribute('aria-busy','true');
  try{await this.client.command(command,present);showResult(anchor);}
  catch(error){
   if(!present())return;if(status)status.textContent=(error as Error).message;
   if(this.client.retryAvailable){
    const retry=this.button('Retry the same request',()=>{
     if(this.busy||!present())return;const retryAnchor=document.activeElement;this.busy=true;retry.disabled=true;this.host.body.setAttribute('aria-busy','true');
     void this.client.retry(present).then(()=>showResult(retryAnchor)).catch(e=>{if(present()){retry.disabled=false;if(status)status.textContent=e.message;}}).finally(()=>{this.busy=false;if(ownsPanel())this.host.body.removeAttribute('aria-busy');});
    });retry.dataset.townFocus='retry';this.host.body.querySelector('[data-town-focus="retry"]')?.remove();this.host.body.append(retry);
   }
  }finally{this.busy=false;for(const{b,disabled}of housingButtons)if(b.isConnected)b.disabled=disabled;if(ownsPanel())this.host.body.removeAttribute('aria-busy');}
 }

 async showLogin(onLogin?:(snapshot:TownSnapshot)=>void){this.start('Choose a practice resident');this.host.body.append(this.p('Choose a fictional resident. Each keeps their own saved workshop and plot.'));this.notice();let fixtures:Array<{id:string;name:string}>;try{fixtures=await this.client.fixtures();}catch{fixtures=[{id:'aster',name:'Aster'},{id:'bea',name:'Bea'},{id:'casey',name:'Casey'}];}if(!this.status?.isConnected)return;for(const fixture of fixtures)this.host.body.append(this.button(fixture.name,()=>{if(this.busy)return;this.busy=true;this.status!.textContent='Opening '+fixture.name+'’s practice town…';void this.client.login(fixture.id).then(snapshot=>{this.status!.textContent='Signed in as '+snapshot.name;onLogin?.(snapshot);}).catch(error=>this.status!.textContent=error.message).finally(()=>this.busy=false);}));}
 private paintJournal(s:TownSnapshot){const section=this.host.body.querySelector<HTMLElement>('[data-project-journal]');if(!section)return;const key=JSON.stringify(s.projectJournal??[]);if(section.dataset.version===key)return;section.dataset.version=key;section.replaceChildren();if(!s.projectJournal?.length)return;const heading=document.createElement('h3');heading.textContent='Committee minutes';section.append(heading);for(const event of s.projectJournal){const row=this.p(event.kind==='grandfathered'?'Already repaired. Earlier work and access are honored.':'Bridge opened · '+(event.effectiveAt===null?'recorded':new Date(event.effectiveAt).toLocaleString())+'. The path stays open.');row.dataset.projectEvent=event.id;section.append(row);}}
 private bridgeText(s:TownSnapshot){return `${s.bridge.contributed} / ${s.bridge.target} repair credits funded. `+(s.bridge.restored?'The bridge is open. Inkwood is ready.':s.bridge.phase==='building'?'Materials complete. Construction and inspection are in progress.':'Three credits. Several meetings. One bridge.');}
 showBridge(){
  this.start('Bridge committee');this.panel='bridge';const s=this.client.snapshot;if(!s){void this.showLogin();return;}
  const counter=this.p(this.bridgeText(s));counter.dataset.townBridge='';const clock=this.p('');clock.dataset.bridgeClock='';clock.setAttribute('role','timer');clock.setAttribute('aria-label','Bridge construction');const kits=this.p(`Your bridge kits: ${s.workshop.bridgeKits}. Keep ordinary stock for housing once repairs are funded.`);kits.dataset.townKits='';this.host.body.append(counter,clock,kits);
  const donate=this.button('Contribute one bridge kit',()=>void this.action({kind:'contribute'},()=>this.showBridge()));donate.dataset.townDonate='';this.host.body.append(donate);
  const lesson=s.lesson;if(lesson?.completed&&!lesson.redeemed&&!lesson.legacySatisfied){const route=s.lessonQuote?.route??(s.bridge.contributed>=s.bridge.target?'upkeep':'construction');const redeem=this.button(route==='upkeep'?'Record your maintenance inspection':'Contribute orientation maintenance',()=>void this.action({kind:'redeem-lesson',route,expectedBridgeContributed:s.lessonQuote?.expectedBridgeContributed??s.bridge.contributed},()=>this.showBridge()));redeem.dataset.lessonRedeem=route;this.host.body.append(this.p(route==='upkeep'?'The bridge is funded. Your paid credit records a separate inspection without changing construction time.':'Your paid orientation credit counts toward this repair. No kit or currency is created.'),redeem);}else if(lesson?.redeemed||lesson?.legacySatisfied)this.host.body.append(this.p('Your participation is already recorded. Your work stays saved.'));
  const enter=this.button('Walk into Inkwood trail',()=>this.host.enterTrail?.());enter.dataset.enterTrail='';this.host.body.append(enter);
  const refresh=this.button('Check bridge opening',()=>{if(this.busy)return;this.busy=true;refresh.disabled=true;void this.client.load().then(()=>this.showBridge()).catch(error=>{if(this.status)this.status.textContent=error.message;}).finally(()=>{this.busy=false;this.refresh();});});refresh.dataset.bridgeCheck='';this.host.body.append(refresh,this.p('A newly funded bridge takes six real hours. Its deadline is fixed; more contributions cannot restart or shorten it. Nobody needs to attend its opening.'));
  const journal=document.createElement('section');journal.dataset.projectJournal='';this.host.body.append(journal);this.paintJournal(s);
  this.notice();this.refresh();
 }
 showTrail(landmark?:string){
  this.start(landmark?worldLandmarkName(landmark):'Trail field notebook');this.panel='trail';this.landmark=landmark;const s=this.client.snapshot;if(!s){void this.showLogin();return;}
  this.host.body.append(this.p(s.headwear?'Three small discoveries. A pennant for the wall and a hood for the weather committee.':'Three small discoveries. One pennant for a wall that has otherwise been waiting politely.'));
  const progress=this.p('');progress.dataset.trailProgress='';this.host.body.append(progress);
  for(const id of TRAIL_LANDMARK_IDS){const row=this.p('');row.dataset.trailMark=id;this.host.body.append(row);}
  if(landmark){const note=landmark==='trailhead'?'The stump has passed its inspection. Nobody asked it to move.':landmark==='old-sign'?'The arrows disagree, but the field notebook can be precise.':'No birds have signed the attendance sheet. Nature remains unsupervised.';this.host.body.append(this.p(note));const stamp=this.button('Record this discovery',()=>void this.action({kind:'stamp-trail',landmarkId:landmark},()=>this.showTrail(landmark)));stamp.dataset.trailStamp=landmark;this.host.body.append(stamp);}
  else if(this.host.room?.()!=='trail'){const enter=this.button('Walk into Inkwood trail',()=>this.host.enterTrail?.());enter.disabled=!s.bridge.restored;this.host.body.append(enter);}
  const earned=document.createElement('img');earned.src='/art/trail/trail-pennant-icon.svg';earned.alt='Earned Inkwood discovery pennant';earned.width=64;earned.height=64;earned.dataset.trailPennant='';this.host.body.append(earned,this.p('Discoveries belong to you, even if someone else repaired the bridge. '+(s.headwear?'All three stamps earn the home pennant and Inkwood hood.':'All three stamps earn one permanent home pennant.')));
  if(this.host.go&&this.host.room?.()==='trail'){
   const next=this.button('',()=>{
    const missing=TRAIL_LANDMARK_IDS.find(id=>!this.client.snapshot?.trail?.stamps.includes(id));
    if(!this.busy&&missing)this.host.go?.('trail',missing);
   });
   next.dataset.trailNext='';
   this.host.body.append(next);
  }
  if(this.host.showEquipment&&s.headwear){
   const equipment=this.button('Open Bag · Inkwood hood',this.host.showEquipment);
   equipment.dataset.trailHeadwear='';
   this.host.body.append(equipment);
  }
  this.notice();this.refresh();
 }
 showNeighborhoods(){
  const s=this.client.snapshot;if(!s){void this.showLogin();return;}this.start('Homes & neighbors');
  this.host.body.append(this.p('Choose a neighborhood, then walk to a door. Visitors can look around. Only owners can rearrange a home.'));
  const homes=homeRecords(this.client,s.playerId,id=>void this.host.enterHome?.(id));
  if(homes)this.host.body.append(homes.shortcuts,homes.status);
  const districts=[...new Set(['1',...s.plots.map(p=>addressForPlot(p.id).block)])].sort((a,b)=>BigInt(a)<BigInt(b)?-1:1);
  for(const id of districts){const homes=s.plots.filter(p=>addressForPlot(p.id).block===id),own=homes.some(p=>p.ownerId===s.playerId),button=this.button((own?'Your street · ':'')+'Neighborhood '+id+' · '+homes.length+(homes.length===1?' home':' homes'),()=>void this.host.enterNeighborhood?.(id));button.dataset.neighborhoodEnter=id;this.host.body.append(button);}
  const district=s.position.districtId;
  if(district&&this.host.go&&s.position.room==='neighborhood'){
   const stops=gardenWalk(s.plots,district);
   if(stops.length){
    const walk=document.createElement('details'),title=document.createElement('summary');
    walk.className='housing-fences';
    title.textContent='Take a garden walk';
    walk.append(title,this.p('Stop outside a home on this block. On clear evenings, look for fireflies among the flowers. Please leave them where you found them.'));
    for(const stop of stops){
     const address=stop.number+' '+stop.street;
     const style=fenceNames[stop.finish];
     const clue=stop.chosen?'Owner’s choice':stop.prop?PROPS[stop.prop].name+' · front '+stop.side:'Street finish';
     const walkTo=this.button('Walk to '+address+' · '+style,()=>{
      if(this.client.snapshot?.position.districtId!==district)return;
      this.host.go?.('neighborhood',HOME_SITE_PREFIX+stop.slot,()=>{
       this.host.feedback(address+' · '+style+' · '+clue+'. Inspect to visit.');
      });
     });
     walkTo.dataset.gardenWalk=String(stop.slot);
     walk.append(walkTo);
    }
    this.host.body.append(walk);
   }
  }
  if(homes)this.host.body.append(homes.records);
  this.notice();
 }
 private purchaseFacts(kind:'claim'|'expand',button:HTMLButtonElement,plotId?:string){
  const owner=this.client.snapshot!.playerId,card=document.createElement('p'),stock=document.createElement('strong'),reason=document.createElement('span');
  card.className='housing-purchase';card.dataset.housingPurchase=kind;card.id='housing-cost-'+(plotId??'new')+'-'+this.purchaseUpdates.length;card.append(stock,reason);button.setAttribute('aria-describedby',card.id);
  const update=()=>{const s=this.client.snapshot;if(this.panel!=='plots'||!s||s.playerId!==owner)return;const plot=s.plots.find(p=>p.id===plotId),v=housingPurchase(s.workshop.bridgeKits,kind,plot?.level??0),changed=kind==='claim'?!!s.plot:!plot||plot.ownerId!==s.playerId;
   if(stock.textContent!==v.stock)stock.textContent=v.stock;const message=changed?'Ownership changed · refresh plot information.':v.reason;if(reason.textContent!==message)reason.textContent=message;button.disabled=this.busy||changed||!v.canAfford;
  };
  this.purchaseUpdates.push(update);update();return card;
 }
 showYard(prop:PropId){
  if(!this.client.snapshot?.housing)return;
  this.housingView.yard=true;
  this.housingView.browse=false;
  this.housingView.review=false;
  this.housingView.yardSelection=undefined;
  this.showHousing();
  const target=this.host.body.querySelector<HTMLElement>('[data-yard-prop="'+CSS.escape(prop)+'"],[data-housing-plan]');
  const fallback=this.host.body.querySelector<HTMLElement>('[data-yard-replace]')??this.host.body.querySelector<HTMLElement>('[data-yard-heading]');
  const focus=target??fallback;
  focus?.focus({preventScroll:true});
  if(focus)this.revealHomeFocus(focus);
 }
 showHousingFinish(){
  this.showHousing();
  const finish=this.host.body.querySelector<HTMLButtonElement>('[data-housing-finish]');
  if(!finish||finish.disabled)return;
  finish.focus({preventScroll:true});this.revealHomeFocus(finish);
 }
 showHousing(){
  this.start('Housing registry');this.panel='plots';const root=this.host.body;root.dataset.liveHousing='';
  this.housingTick=housingPanel(root,this.client,this.housingView,c=>void this.action(c,()=>this.showHousing()),()=>this.showHousing(),id=>void this.host.enterHome?.(id));this.notice();
 }
 private keepsakeImage(id:HomeKeepsake,alt=''){
  const art=document.createElement('img');
  art.src=HOME_KEEPSAKES[id].art;
  art.alt=alt;
  return art;
 }
 private keepsakeControl(snapshot:TownSnapshot,plot:TownPlot,saved:HomeChoices,refresh:()=>void,requested?:HomeKeepsake){
  const fold=document.createElement('details');
  fold.className='home-keepsake';
  fold.open=saved.keepsakeOpen||!!requested;
  fold.ontoggle=()=>{if(fold.isConnected)saved.keepsakeOpen=fold.open;};
  const label=document.createElement('summary');
  label.dataset.townFocus='wall-keepsake';
  label.textContent='Keepsake display';
  fold.append(label);
  fold.dataset.displayRecord=this.displayRecord(plot);
  const contents=document.createElement('div');
  const requestedSlot=requested&&HOME_DISPLAY_SLOTS.find(slot=>displayedHomeKeepsake(plot,slot)===requested);
  if(requestedSlot)saved.keepsakeSlot=requestedSlot;
  const repaint=(choice?:HomeKeepsake)=>contents.replaceChildren(this.keepsakeSlotControl(snapshot,plot,saved.keepsakeSlot??'entry',refresh,choice));
  if(plot.level===2){
   const label=document.createElement('label');label.className='keepsake-location';label.textContent='Display location';
   const slot=document.createElement('select');slot.id='keepsake-location-'+plot.id;label.htmlFor=slot.id;
   slot.dataset.townFocus='keepsake-location';
   for(const id of HOME_DISPLAY_SLOTS){
    const shown=displayedHomeKeepsake(plot,id);
    slot.add(new Option(HOME_DISPLAY_NAMES[id]+' · '+(shown?HOME_KEEPSAKES[shown].name:'Empty'),id));
   }
   slot.value=saved.keepsakeSlot??'entry';
   slot.onchange=()=>{saved.keepsakeSlot=slot.value==='workroom'?'workroom':'entry';repaint(requested);};
   fold.append(label,slot);
  }else saved.keepsakeSlot='entry';
  fold.append(contents);repaint(requested);
  return fold;
 }
 private displayRecord(plot:TownPlot){
  return JSON.stringify([plot.level,displayedHomeKeepsake(plot),displayedHomeKeepsake(plot,'workroom')]);
 }
 private keepsakeSlotControl(snapshot:TownSnapshot,plot:TownPlot,slot:HomeDisplaySlot,refresh:()=>void,requested?:HomeKeepsake){
  const contents=document.createElement('div');
  const current=displayedHomeKeepsake(plot,slot);
  const otherSlot=slot==='entry'?'workroom':'entry';
  const other=displayedHomeKeepsake(plot,otherSlot);
  const save=(keepsake:HomeKeepsake|null)=>void this.action({
   kind:'display-home-keepsake',plotId:plot.id,keepsake,slot,expectedRevision:snapshot.workshop.revision,
  },refresh);
  if(current){
   const take=this.button('Take down frame',()=>save(null));
   take.dataset.townFocus='take-down-keepsake';
   contents.append(this.p('On display · '+HOME_KEEPSAKES[current].name),take);
  }
  const choices:HomeKeepsake[]=[];
  if(earnedNaturalist(snapshot.workshop.sketches)&&current!=='naturalist')choices.push('naturalist');
  if(snapshot.homeKeepsakeChoices===true&&snapshot.outing&&earnedFieldCertificate(snapshot.outing.journal)&&current!=='woodland-certificate')choices.push('woodland-certificate');
  if(snapshot.homeKeepsakeChoices===true&&mossbankFromAwards(snapshot.quest.awarded)?.finished&&current!=='alder-swatch')choices.push('alder-swatch');
  if(snapshot.collectorGaugeOwned&&current!=='collector-gauge')choices.push('collector-gauge');
  if(snapshot.collectorDial?.status==='owned'&&current!=='collector-dial')choices.push('collector-dial');
  if(snapshot.archiveChartOwned&&current!=='archive-chart')choices.push('archive-chart');
  if(snapshot.filterMiteKeyOwned&&current!=='filter-mite-key')choices.push('filter-mite-key');
  if(ownsFirstPressing(snapshot.quest.awarded)&&current!=='cider-print')choices.push('cider-print');
  if(ownsNoticeHanging(snapshot.tailoring)&&current!=='notice-hanging')choices.push('notice-hanging');
  if(completePondWatch(snapshot.pondWatch)&&current!=='pond-print')choices.push('pond-print');
  if(snapshot.surveyAnnex?.permit&&current!=='drainage-permit')choices.push('drainage-permit');
  if(ownsMakersRibbon(snapshot.quest.awarded)&&current!=='makers-ribbon')choices.push('makers-ribbon');
  if(ownsBriarPrint(snapshot.quest.awarded)&&current!=='briar-print')choices.push('briar-print');
  if(wonMosswardDrill(snapshot.quest.awarded)&&current!=='mossward-plaque')choices.push('mossward-plaque');
  if(ownsQuayPrint(snapshot.quest.awarded)&&current!=='quay-print')choices.push('quay-print');
  if(ownsRiverCrewCard(snapshot.quest.awarded)&&current!=='river-crew-card')choices.push('river-crew-card');
  const hasKeepsake=choices.some(choice=>choice==='quay-print'||choice==='river-crew-card'||choice==='mossward-plaque'||choice==='drainage-permit'||choice==='makers-ribbon'||choice==='alder-swatch'||choice==='collector-gauge'||choice==='collector-dial'||choice==='archive-chart'||choice==='cider-print'||choice==='notice-hanging'||choice==='pond-print'||choice==='briar-print');
  if(!choices.length){
   if(!current)contents.append(this.p(snapshot.homeKeepsakeChoices===true?'Finish three tree studies or both woodland repairs to earn a certificate.':'Record three tree studies to earn the Neighborhood Naturalist certificate.'));
   return contents;
  }
  const requestedChoice=requested&&choices.includes(requested)?requested:undefined;
  let choice=requestedChoice??choices[0];
  const room=document.createElement('img'),interior=homeInterior(plot.level,plot.planId);
  room.alt='';
  room.src=homeInteriorPath(interior);
  const layout=document.createElement('div'),frame=document.createElement('div');
  const artwork=this.keepsakeImage(choice,HOME_KEEPSAKES[choice].name+' preview');
  frame.append(artwork);
  layout.className='keepsake-room-preview';
  const roomWidth=plot.level===2?768:576;
  layout.style.aspectRatio=roomWidth+' / 512';
  const position=(node:HTMLElement,display:HomeDisplaySlot)=>{
   const {x,y,width}=HOME_DISPLAY_FRAMES[display];
   node.style.left=(100*x/roomWidth)+'%';
   node.style.top=(100*y/512)+'%';
   node.style.width=(100*width/roomWidth)+'%';
   node.className='keepsake-frame-preview';
   node.dataset.displaySlot=display;
  };
  position(frame,slot);
  layout.append(room,frame);
  const existing=document.createElement('div');
  if(other){
   position(existing,otherSlot);
   existing.dataset.existingDisplay='';
   existing.append(this.keepsakeImage(other));
   layout.append(existing);
  }
  const options=document.createElement('div');
  options.className='keepsake-preview-options';
  options.hidden=!requestedChoice;
  let picker:HTMLSelectElement|null=null;
  const preview=this.button(hasKeepsake?'Preview a keepsake':'Preview your certificate',()=>{
   preview.hidden=true;
   options.hidden=false;
   (picker??hang).focus();
  });
  preview.dataset.townFocus='preview-keepsake';
  preview.hidden=!!requestedChoice;
  const hang=this.button('Display for visitors',()=>save(choice));
  const description=this.p('');
  const provenance=document.createElement('div');
  description.id='keepsake-change-'+plot.id;
  if(requestedChoice){
   description.tabIndex=-1;
   description.dataset.townFocus='preview-keepsake-details';
  }
  hang.setAttribute('aria-describedby',description.id);
  const explain=()=>{
   const source=choice==='collector-dial'&&snapshot.collectorDial?.status==='owned'&&snapshot.collectorDial.route==='recovery'
    ?'Collector recovery notes':undefined;
   const mapped=itemOrigin(choice);
   const origin=mapped&&source?{...mapped,source}:mapped;
   provenance.replaceChildren(...(origin?[originLabel(origin)]:[]));
   const moving=!!other&&choice===other;
   existing.hidden=moving;
   hang.textContent=moving?'Move to '+HOME_DISPLAY_NAMES[slot].toLowerCase():'Display for visitors';
   const name=HOME_KEEPSAKES[choice].name;
   description.textContent=moving?name+' moves from the '+HOME_DISPLAY_NAMES[otherSlot].toLowerCase()+'.':
    requestedChoice?name+' · private preview.':name+' stays private until you display it.';
   if(current)description.textContent+=' '+HOME_KEEPSAKES[current].name+' returns to your collection.';
  };
  hang.dataset.townFocus='hang-keepsake';
  const cancel=this.button('Cancel preview',()=>{
   options.hidden=true;
   preview.hidden=false;
   preview.focus();
  });
  let changeKeepsake:HTMLDetailsElement|undefined;
  if(choices.length>1){
   const label=document.createElement('label'),select=document.createElement('select');
   picker=select;
   label.textContent=hasKeepsake?'Choose a keepsake':'Choose a certificate';
   select.dataset.townFocus='choose-keepsake';
   select.replaceChildren(...choices.map(id=>new Option(HOME_KEEPSAKES[id].name+(id===other?' · on the other display':''),id)));
   select.value=choice;
   select.onchange=()=>{
    const selected=choices.find(id=>id===select.value);
    if(!selected)return;
    choice=selected;
    artwork.src=HOME_KEEPSAKES[choice].art;
    artwork.alt=HOME_KEEPSAKES[choice].name+' preview';
    explain();
   };
   label.append(select);
   if(requestedChoice){
    changeKeepsake=document.createElement('details');
    changeKeepsake.className='keepsake-alternative';
    const summary=document.createElement('summary');
    summary.textContent='Choose a different keepsake';
    changeKeepsake.append(summary,label);
   }else options.append(label);
  }
  explain();
  if(requestedChoice){
   options.append(description,provenance,layout,hang,cancel);
   if(changeKeepsake)options.append(changeKeepsake);
  }else if(plot.level===2){
   const confirm=document.createElement('div');
   confirm.className='keepsake-confirm';
   confirm.append(hang,description);
   options.append(layout,provenance,confirm,cancel);
  }else options.append(layout,provenance,description,hang,cancel);
  contents.append(preview,options);
  return contents;
 }
 private guestbookButton(snapshot:TownSnapshot,plot:TownPlot){
  const button=this.button('Open guestbook',()=>this.showGuestbook(plot.id));
  button.classList.add('home-guestbook-link');
  button.dataset.townFocus='guestbook';
  button.hidden=!this.guestbookAvailable(snapshot,plot);
  return button;
 }
 private guestbookAvailable(snapshot:TownSnapshot,plot:TownPlot){
  const book=snapshot.homeGuestbook;
  return !!book&&book.plotId===plot.id&&(plot.ownerId===snapshot.playerId||book.open||book.mine);
 }
 showGuestbook(plotId:string){
  const snapshot=this.client.snapshot;
  const book=snapshot?.homeGuestbook;
  const plot=snapshot?.plots.find(item=>item.id===plotId);
  this.start('Guestbook',false);
  this.panel='guestbook';
  this.bookVersion=this.guestbookVersion(snapshot);
  const page=document.createElement('section');
  page.className='home-guestbook';
  page.dataset.bookPlot=plotId;
  if(!snapshot||!plot||book?.plotId!==plotId){
   const inside=snapshot?.position.homePlotId===plotId&&['home','home-expanded'].includes(snapshot.position.room);
   page.append(this.p(inside?'Checking guestbook access…':'Enter this home to use its guestbook.'));
   this.host.body.append(page);
   this.notice();
   return;
  }
  const scope=snapshot.playerId+':'+plotId;
  if(this.bookScope!==scope){this.bookScope=scope;this.bookStamp='';}
  const owner=plot.ownerId===snapshot.playerId;
  const current=book.notes.find(note=>note.guestId===snapshot.playerId);
  const save=(action:HomeGuestbookAction)=>void this.action({
   kind:'home-guestbook',plotId,action,expectedPlayerId:snapshot.playerId,expectedRevision:snapshot.workshop.revision,
  },()=>this.showGuestbook(plotId));
  const header=document.createElement('div');
  header.className='guestbook-cover';
  const title=document.createElement('h3');
  title.textContent=owner?'Your guestbook':plot.ownerName+'’s guestbook';
  const subtitle=owner?
   (book.open?'Open · visitors can read and sign here.':'Closed · past notes stay private.'):
   (book.open?'Your name appears with your note.':'The guestbook is closed.');
  header.append(title,this.p(subtitle));
  page.append(header);
  if(owner){
   const toggle=this.button(book.open?'Close guestbook to visitors':'Open guestbook to visitors',()=>save({kind:'set-open',open:!book.open}));
   toggle.dataset.townFocus='toggle-guestbook';
   page.append(toggle);
  }else if(book.open){
   const field=document.createElement('label');
   field.textContent=current?'Change your note':'Choose a note';
   const selector=document.createElement('select');
   selector.dataset.townFocus='note-choice';
   selector.add(new Option('Choose a note',''));
   for(const id of HOME_NOTE_IDS)selector.add(new Option(HOME_NOTE_LABELS[id],id));
   selector.value=this.bookStamp||current?.stamp||'';
   const sign=this.button(current?'Save your new note':'Sign guestbook',()=>{
    const stamp=HOME_NOTE_IDS.find(id=>id===selector.value);
    if(stamp&&stamp!==current?.stamp)save({kind:'sign',stamp});
   });
   sign.dataset.townFocus='sign-guestbook';
   const draft=this.p('');
   draft.className='guestbook-draft';
   draft.id='guestbook-draft';
   sign.setAttribute('aria-describedby',draft.id);
   const changed=()=>{
    this.bookStamp=HOME_NOTE_IDS.find(id=>id===selector.value)??'';
    sign.disabled=!selector.value||selector.value===current?.stamp;
    draft.textContent=this.bookStamp?HOME_NOTE_STAMPS[this.bookStamp]:'';
    draft.hidden=sign.disabled;
   };
   selector.addEventListener('change',changed);
   changed();
   field.append(selector);
   page.append(field,draft,sign);
  }
  if(!owner&&book.mine&&!book.open){
   const remove=this.button('Remove my note',()=>save({kind:'remove',guestId:snapshot.playerId}));
   remove.dataset.townFocus='note-remove-self';
   page.append(remove);
  }
  if(owner||book.open){
   const notes=document.createElement('ul');
   notes.className='guestbook-notes';
   notes.setAttribute('aria-label','Recent guestbook notes');
   for(const note of book.notes){
    const row=document.createElement('li');
    row.dataset.bookNote=note.guestId;
    const name=document.createElement('strong');
    name.textContent=note.name;
    row.append(name,this.p(HOME_NOTE_STAMPS[note.stamp]));
    if(owner||note.guestId===snapshot.playerId){
     const remove=this.button(owner?'Remove note from '+note.name:'Remove my note',()=>save({kind:'remove',guestId:note.guestId}));
     remove.dataset.townFocus='note-remove-'+note.guestId;
     row.append(remove);
    }
    notes.append(row);
   }
   page.append(notes);
   if(!book.notes.length)page.append(this.p('No notes yet.'));
   if(book.notes.length===HOME_NOTE_LIMIT)page.append(this.p('Showing the latest '+HOME_NOTE_LIMIT+' notes.'));
  }
  if(book.open&&(owner||book.duck)){
   const ducks=document.createElement('section');
   ducks.className='home-paper-duck';
   const art=document.createElement('img');
   art.src=PAPER_DUCK_ART;art.alt='';art.width=60;art.height=45;
   const label=document.createElement('h4');
   label.textContent='Paper duck visits';
   const now=this.client.serverNow(),active=book.duck?.active;
   const currentDuck=active&&active.until>now?active:undefined;
   ducks.append(art,label,this.p(currentDuck?'On duty from '+currentDuck.name+'.':
    'A guest can leave a paper duck beside the book for '+PAPER_DUCK_MINUTES+' minutes.'));
   if(owner){
    const invitation=this.button(book.duck?'Turn off duck visits':'Allow paper ducks',()=>save({kind:'ducks-open',enabled:!book.duck}));
    invitation.dataset.townFocus='duck-visits';
    ducks.append(invitation);
    if(currentDuck){
     const remove=this.button('Clear the paper duck',()=>save({kind:'remove-duck'}));
     remove.dataset.townFocus='clear-duck';
     ducks.append(remove);
    }
   }else if(book.duck){
    if(book.duck.readyAt>now)ducks.append(this.p('The next duck shift is available later.'));
    else if(this.host.atGuestbook?.()){
     const leave=this.button('Leave a paper duck',()=>save({kind:'leave-duck'}));
     leave.dataset.townFocus='leave-duck';
     ducks.append(leave);
    }else if(this.host.walkGuestbook){
     ducks.append(this.button('Walk to the guestbook',this.host.walkGuestbook));
    }
   }
   page.append(ducks);
  }
  const back=this.button('Back to house',()=>this.showPlots(plotId));
  back.dataset.townFocus='guestbook-back';
  this.host.body.append(page,back);
  this.notice();
 }
 private guestbookVersion(snapshot:TownSnapshot|null){
  // A revoked book inside and a confirmed exit both have no notes.
  // Other tabs can change rooms without changing the workshop revision.
  const location=snapshot?.position;
  return JSON.stringify([snapshot?.playerId,location?.room,location?.homePlotId,
   snapshot?.homeGuestbook??null,snapshot?.workshop.revision]);
 }
 revokeGuestbook(message='Checking guestbook access…'){
  this.bookStamp='';
  const panel=this.host.body.querySelector<HTMLElement>('[data-book-plot]');
  if(this.panel==='guestbook'&&panel){
   if(panel.textContent!==message)panel.replaceChildren(this.p(message));
   this.bookVersion='';
  }
  const button=this.host.body.querySelector<HTMLButtonElement>('.home-guestbook-link');
  if(button)button.hidden=true;
 }
 private refreshGuestbook(snapshot:TownSnapshot){
  if(!this.host.body.closest('dialog')?.open)return;
  if(this.panel==='guestbook'&&this.client.retryAvailable){
   const plotId=this.host.body.querySelector<HTMLElement>('[data-book-plot]')?.dataset.bookPlot;
   const book=snapshot.homeGuestbook,owner=snapshot.plots.find(item=>item.id===plotId)?.ownerId===snapshot.playerId;
   if(plotId&&(!book||book.plotId!==plotId||!book.open&&!owner)){
    this.revokeGuestbook(book?.plotId===plotId?'The guestbook is closed.':'Enter this home to use its guestbook.');
   }
   return;
  }
  if(this.busy)return;
  if(this.panel==='plots'){
   const link=this.host.body.querySelector<HTMLButtonElement>('.home-guestbook-link');
   const plot=snapshot.plots.find(item=>item.id===snapshot.position.homePlotId);
   if(link)link.hidden=!plot||!this.guestbookAvailable(snapshot,plot);
   return;
  }
  const plotId=this.host.body.querySelector<HTMLElement>('[data-book-plot]')?.dataset.bookPlot;
  if(this.panel!=='guestbook'||!plotId||this.bookVersion===this.guestbookVersion(snapshot))return;
  const key=this.focusKey(document.activeElement);
  const scroll=this.host.body.closest('dialog')?.scrollTop??0;
  this.showGuestbook(plotId);
  if(key)this.host.body.querySelector<HTMLElement>(key)?.focus({preventScroll:true});
  const dialog=this.host.body.closest('dialog');
  if(dialog)dialog.scrollTop=scroll;
 }
 previewOwnKeepsake(item:'drainage-permit'|'makers-ribbon'|'collector-gauge'|'archive-chart'|'collector-dial'|'pond-print'|'briar-print'|'filter-mite-key'|'mossward-plaque'|'river-crew-card'|'quay-print'){
  const snapshot=this.client.snapshot,plot=snapshot?.plot;
  if(!snapshot||!plot||plot.ownerId!==snapshot.playerId||snapshot.homeKeepsakes!==true||
     !snapshot.position.room.startsWith('home')||snapshot.position.homePlotId!==plot.id)return;
  const earned=item==='quay-print'?ownsQuayPrint(snapshot.quest.awarded):
   item==='river-crew-card'?ownsRiverCrewCard(snapshot.quest.awarded):item==='drainage-permit'?snapshot.surveyAnnex?.permit:item==='makers-ribbon'?ownsMakersRibbon(snapshot.quest.awarded):item==='filter-mite-key'?snapshot.filterMiteKeyOwned:item==='collector-gauge'?snapshot.collectorGaugeOwned:
   item==='collector-dial'?snapshot.collectorDial?.status==='owned':item==='pond-print'?completePondWatch(snapshot.pondWatch):
   item==='briar-print'?ownsBriarPrint(snapshot.quest.awarded):item==='mossward-plaque'?wonMosswardDrill(snapshot.quest.awarded):snapshot.archiveChartOwned;
  if(earned)this.showPlots(plot.id,item);
 }
 showPlots(plotId?:string,requested?:HomeKeepsake){
  const s=this.client.snapshot;if(!s){void this.showLogin();return;}
  if(s.housing&&!plotId){this.showHousing();return;}
  const selected=s.plots.find(p=>p.id===plotId),inside=!!selected&&s.position.room.startsWith('home')&&s.position.homePlotId===selected.id;
  const arranging=inside&&selected?.ownerId===s.playerId;
  this.start(arranging?'Your home':inside?'Visiting':'Town house plots',!inside);this.panel='plots';
  if(this.choiceOwner!==s.playerId){this.homeChoices.clear();this.choiceOwner=s.playerId;this.registryOpen=false;}
  this.plotVersion=JSON.stringify([s.plots,s.workshop.owned,s.workshop.bridgeKits]);
  if(inside)this.host.body.classList.add('home-arrangement-panel');
  if(!inside)this.host.body.append(this.p('Plots receive a permanent street address when claimed. You are not buying this registry building or choosing an occupied site.'));
  if(!s.plot&&!plotId){const claim=this.button(`Claim your house plot · ${PLOT_CLAIM_KITS} bridge kits`,()=>void this.action({kind:'claim-plot'},()=>this.showPlots()));claim.dataset.townClaim='new';claim.disabled=s.workshop.bridgeKits<PLOT_CLAIM_KITS;this.host.body.append(this.purchaseFacts('claim',claim),claim);}
  let records:HTMLDetailsElement|undefined;if(!inside&&!plotId&&s.plots.length>6){records=document.createElement('details');records.className='registry-records';records.dataset.registryRecords='';records.open=this.registryOpen;const summary=document.createElement('summary');summary.dataset.townFocus='registry-records';summary.textContent='Other home records · '+s.plots.filter(p=>p.ownerId!==s.playerId).length;records.append(summary);records.ontoggle=()=>{if(records?.isConnected)this.registryOpen=records.open;};}
  const plots=[...s.plots].sort((a,b)=>Number(b.ownerId===s.playerId)-Number(a.ownerId===s.playerId));
  for(const plot of plots){
   if(plotId&&plot.id!==plotId)continue;
   const owner=plot.ownerId===s.playerId,inThisHome=inside&&selected?.id===plot.id;
   const section=document.createElement('section');section.className='town-plot';section.dataset.homePlot=plot.id;
   const saved=this.homeChoices.get(plot.id)??{prop:'',slot:'',details:false,keepsakeOpen:false};this.homeChoices.set(plot.id,saved);
   const rerender=()=>{const dialog=this.host.body.closest('dialog'),scroll=dialog?.scrollTop??0;this.showPlots(plotId);if(dialog)dialog.scrollTop=scroll;};
   const info=document.createElement('div');
   if(plot.ownerId){const enter=this.button(owner?'Enter your house':'Visit '+(plot.ownerName??'this house'),()=>{if(this.busy)return;this.busy=true;void this.host.enterHome?.(plot.id).catch(error=>this.host.feedback(error.message)).finally(()=>this.busy=false);});enter.dataset.homeEnter=plot.id;if(!inThisHome)info.append(enter);}
   info.append(this.p(`${addressForPlot(plot.id).label} · ${plot.ownerName??'Unclaimed'} · level ${plot.level??plot.tier??0}`));
   if(inThisHome&&owner)info.append(this.p('Practice town · fictional residents and test supplies. Confirmed changes are saved here.'));
   if(plot.pennantOwned&&(!inThisHome||owner))info.append(this.p('Inkwood discovery pennant · earned and displayed at home'));
   if(owner){
    const upgrade=this.button(`Upgrade plot · ${PLOT_UPGRADE_KITS} bridge kits`,()=>void this.action({kind:'upgrade-plot',plotId:plot.id},rerender));
    upgrade.dataset.homeUpgrade=plot.id;upgrade.disabled=s.workshop.bridgeKits<PLOT_UPGRADE_KITS||plot.level>=2;
    if(!s.housing)info.append(this.purchaseFacts('expand',upgrade,plot.id),upgrade);else info.append(this.button('Home plans & yard',()=>this.showHousing()));info.append(this.p(plot.level===2?'Expanded home · eight furnishing nooks, including two in your workroom.':'Starter home · six furnishing nooks. Expansion adds two workroom nooks.'));
    const controls=document.createElement('div');controls.className='home-arrange';controls.dataset.homeArrange='';
    const prop=document.createElement('select');prop.setAttribute('aria-label','Owned furniture for plot');prop.dataset.homeField='furniture';
    for(const[id,count]of Object.entries(s.workshop.owned))if(count>0&&!isYardOnlyFurnishing(id)){const option=document.createElement('option');option.value=id;option.textContent=PROPS[id as keyof typeof PROPS].name+' · '+count+' owned';prop.append(option);}
    if([...prop.options].some(o=>o.value===saved.prop))prop.value=saved.prop;saved.prop=prop.value;
    const slot=document.createElement('select');slot.setAttribute('aria-label','Plot furniture position');slot.dataset.homeField='position';
    for(const nook of homeSlots(plot.level)){const option=document.createElement('option'),placed=homeDisplay(plot)[nook.id];option.value=nook.id;option.textContent=(nook.id.startsWith('workroom-')?nook.label:nook.id)+' · '+(placed?PROPS[placed].name:'empty');slot.append(option);}
    if([...slot.options].some(o=>o.value===saved.slot))slot.value=saved.slot;saved.slot=slot.value;
    const preview=document.createElement('img');preview.alt='Selected owned furnishing';preview.width=56;preview.height=56;
    const copies=this.p('');copies.className='home-copy-note';copies.dataset.homeCopyNote='';
    const updatePreview=()=>{if(prop.value)preview.src=furnishingIcon(prop.value as keyof WorkshopState['owned'],s.workshop.commission.motif);copies.textContent=prop.value?furnishingCopies(s.workshop,plot,prop.value as keyof WorkshopState['owned']).text:'No owned furnishings yet.';};updatePreview();
    prop.onchange=()=>{saved.prop=prop.value;updatePreview();};slot.onchange=()=>saved.slot=slot.value;
    const furnitureLabel=document.createElement('label');furnitureLabel.append('Furniture',prop);
    const row=document.createElement('div');row.className='home-furniture-row';row.append(preview,furnitureLabel);
    const positionLabel=document.createElement('label');positionLabel.append('Position',slot);
    const floor=homeFloor(plot,s.workshop,!!s.housing,slot,prop);
    const place=this.button('Place owned furniture here',()=>this.placePlot(plot.id,prop.value,slot.value,floor.source(),rerender));place.dataset.homeAction='place';
    const remove=this.button('Return furniture to bag',()=>void this.action({kind:'edit-plot',plotId:plot.id,action:'remove',slot:slot.value},rerender));remove.dataset.homeAction='remove';
    controls.append(row,positionLabel,place,remove,copies,floor.root);
    section.addEventListener('keydown',event=>{if(event.key==='Tab')this.homeKeyboard=true;});
    section.addEventListener('pointerdown',()=>this.homeKeyboard=false);
    section.addEventListener('focusin',event=>{if(this.homeKeyboard&&event.target instanceof HTMLElement)requestAnimationFrame(()=>this.revealHomeFocus(event.target as HTMLElement));});
    if(inThisHome){
     section.append(this.guestbookButton(s,plot));
     const keepsakes=s.homeKeepsakes===true?this.keepsakeControl(s,plot,saved,rerender,requested):null;
     if(keepsakes&&plot.level===2)section.append(keepsakes);
     section.append(controls);
     if(keepsakes&&plot.level!==2)section.append(keepsakes);
     const details=document.createElement('details');details.className='home-secondary';details.dataset.homeSecondary='';details.open=saved.details;
     const summary=document.createElement('summary');summary.dataset.townFocus='home-expansion';summary.textContent='House & expansion';details.append(summary,info);details.ontoggle=()=>{if(details.isConnected)saved.details=details.open;};
     section.append(details);
     if(requested&&keepsakes){
      const target=keepsakes.querySelector<HTMLElement>('[data-town-focus="preview-keepsake-details"]')??keepsakes.querySelector('summary');
      if(target)requestAnimationFrame(()=>{
       if(!target.isConnected)return;
       target.focus({preventScroll:true});
       // Opening the preview should reveal the artwork and its action,
       // even on a starter plot where the frame follows the furniture list.
       const dialog=target.closest('dialog'),head=dialog?.querySelector('.dialog-head');
       if(dialog&&head)dialog.scrollTop+=target.getBoundingClientRect().top-head.getBoundingClientRect().bottom-8;
       else this.revealHomeFocus(target);
      });
     }
    }else section.append(info,controls);
   }else if(!plot.ownerId){
    section.append(info);const claim=this.button(`Claim plot · ${PLOT_CLAIM_KITS} bridge kits`,()=>void this.action({kind:'claim-plot'},()=>this.showPlots(plotId)));claim.dataset.townClaim='new';claim.disabled=!!s.plot||s.workshop.bridgeKits<PLOT_CLAIM_KITS;section.append(this.purchaseFacts('claim',claim),claim);
   }else{
    const visiting=this.p('Visiting · only the owner can change this plot.');
    if(inThisHome){
     const display=document.createElement('section');display.className='home-displays';display.dataset.homeDisplays='';
     const heading=document.createElement('h3');heading.textContent='On display';display.append(heading,visiting);
     for(const item of homeDisplays(plot)){
      const card=document.createElement('article');card.className='home-display';card.dataset.homeDisplay=item.prop;
      const art=document.createElement('img');art.width=48;art.height=48;art.alt='';art.src=furnishingIcon(item.prop,plot.letterboxMotif??'leaf');
      const description=document.createElement('div'),name=document.createElement('strong');name.textContent=item.name;description.append(name,this.p(item.story));card.append(art,description);display.append(card);
     }
     if(plot.pennantOwned)display.append(this.p('Inkwood discovery pennant · all three trail landmarks explored.'));
     if(s.homeKeepsakes===true)for(const slot of (plot.level===2?HOME_DISPLAY_SLOTS:['entry'] as const)){
      const card=document.createElement('article');
      card.className='home-display';
      const shown=displayedHomeKeepsake(plot,slot);
      card.dataset.keepsakeCard=slot;
      card.dataset.homeDisplay=shown??'naturalist';
      card.hidden=!shown;
      const art=this.keepsakeImage(shown??'naturalist');
      art.width=48;art.height=32;
      const description=document.createElement('div'),name=document.createElement('strong');
      const keepsake=HOME_KEEPSAKES[shown??'naturalist'];
      name.textContent=keepsake.name;
      if(plot.level===2){
       const location=document.createElement('small');
       location.className='keepsake-card-location';
       location.textContent=HOME_DISPLAY_NAMES[slot];
       description.append(location);
      }
      description.append(name,this.p(keepsake.story));
      card.append(art,description);
      display.append(card);
     }

     if(!homeDisplays(plot).length&&!plot.pennantOwned){
      const blank=this.p('A fresh start. The owner’s finds and furnishings will appear here when displayed.');
      blank.dataset.homeDisplayEmpty='';
      blank.hidden=!!(displayedHomeKeepsake(plot)||displayedHomeKeepsake(plot,'workroom'));
      display.append(blank);
     }
     const details=document.createElement('details');details.className='home-secondary';
     const summary=document.createElement('summary');summary.textContent='Address & house details';details.append(summary,info);
     section.append(display,this.guestbookButton(s,plot),details);
    }else section.append(visiting,info);
   }
   (records&&!owner?records:this.host.body).append(section);
  }
  if(records)this.host.body.append(records);
  const reload=this.button('Refresh plot information',()=>{if(this.busy)return;const dialog=this.host.body.closest('dialog'),scroll=dialog?.scrollTop??0;this.showPlots(plotId);if(dialog)dialog.scrollTop=scroll;});reload.dataset.townPlotRefresh='';
  if(inside){reload.style.visibility='hidden';reload.dataset.homeRefreshReserved='';}else reload.hidden=true;
  this.host.body.append(reload);this.notice();if(inside)this.status?.classList.add('home-status');
 }
 private refreshGuestKeepsake(snapshot:TownSnapshot){
  const cards=this.host.body.querySelectorAll<HTMLElement>('[data-keepsake-card]');
  for(const card of cards){
   const plotId=card.closest<HTMLElement>('[data-home-plot]')?.dataset.homePlot;
   const plot=plotId&&snapshot.position.homePlotId===plotId?snapshot.plots.find(plot=>plot.id===plotId):undefined;
   const slot=card.dataset.keepsakeCard==='workroom'?'workroom':'entry';
   const shown=displayedHomeKeepsake(plot,slot);
   if(shown&&card.dataset.homeDisplay!==shown){
    const keepsake=HOME_KEEPSAKES[shown];
    card.dataset.homeDisplay=shown;
    card.querySelector('img')!.src=keepsake.art;
    card.querySelector('strong')!.textContent=keepsake.name;
    card.querySelector('p')!.textContent=keepsake.story;
   }
   card.hidden=!shown;
  }
  const blank=this.host.body.querySelector<HTMLElement>('[data-home-display-empty]');
  if(blank)blank.hidden=[...cards].some(card=>!card.hidden);
 }
 private refreshOwnerKeepsake(snapshot:TownSnapshot){
  if(this.busy)return;
  const current=this.host.body.querySelector<HTMLDetailsElement>('.home-keepsake');
  const id=current?.closest<HTMLElement>('[data-home-plot]')?.dataset.homePlot;
  const plot=id&&snapshot.position.homePlotId===id?snapshot.plots.find(plot=>plot.id===id):undefined;
  const saved=id?this.homeChoices.get(id):undefined;
  if(!current||!plot||!saved||plot.ownerId!==snapshot.playerId||current.dataset.displayRecord===this.displayRecord(plot))return;
  saved.keepsakeOpen=current.open;
  const key=this.focusKey(document.activeElement);
  const focused=current.contains(document.activeElement);
  const paint=()=>this.showPlots(plot.id);
  const replacement=this.keepsakeControl(snapshot,plot,saved,paint);
  current.replaceWith(replacement);
  if(focused)(key?this.host.body.querySelector<HTMLElement>(key):null)?.focus({preventScroll:true});
 }
 private revealHomeFocus(target:HTMLElement){
  if(!target.isConnected||!this.host.body.contains(target))return;
  const dialog=this.host.body.closest('dialog');if(!dialog)return;const rect=(target.closest('.keepsake-confirm')??target).getBoundingClientRect(),head=dialog.querySelector('.dialog-head')?.getBoundingClientRect().bottom??dialog.getBoundingClientRect().top,bottom=dialog.getBoundingClientRect().bottom-8;
  if(rect.top<head+8)dialog.scrollTop-=head+8-rect.top;else if(rect.bottom>bottom)dialog.scrollTop+=rect.bottom-bottom;
 }
 showReturns(baseline:VisitBaseline|null){
  const snapshot=this.client.snapshot;
  if(!snapshot)return;
  this.start('Since your last visit',false);
  for(const target of this.host.go?returnStops(snapshot):[]){
   const button=this.button(target.label,()=>{
    const latest=this.client.snapshot;
    if(!latest||latest.playerId!==snapshot.playerId)return;
    if(!returnStops(latest).some(stop=>stop.stop===target.stop)){
     this.showReturns(baseline);
     if(this.status){this.status.textContent='This task is no longer ready. Here is your current status.';this.status.focus();}
     return;
    }
    this.host.go?.(target.room,target.stop);
   });
   this.host.body.append(button);
  }
  for(const line of returnSummary(snapshot,baseline))this.host.body.append(this.p(line));
  this.notice();
 }
 showLesson(){this.start('Orientation maintenance');this.panel='lesson';const s=this.client.snapshot;if(!s){void this.showLogin();return;}this.host.body.append(this.p('A useful first job. The committee insists it is not a shortcut to a house.'),this.p('Once only: 1 scrap + 1 timber + 1 supplies. 60 real seconds. Your ordinary bench job can run separately. This earns one nontradeable participation credit, never an inventory kit or currency.'));const quote=this.p('Current quote: '+((s.lessonQuote?.route??(s.bridge.contributed>=s.bridge.target?'upkeep':'construction'))==='construction'?'contribute to the collecting bridge repair.':'record a separate upkeep/inspection; the bridge is already funded or finished.')+' Cost: 1 scrap + 1 timber + 1 supplies, once. If this route changes before payment, nothing is spent and a refreshed quote is shown.');quote.className='quest-card';this.host.body.append(quote);const timer=this.p('');timer.dataset.lessonClock='';const start=this.button('Prepare orientation maintenance',()=>void this.action({kind:'start-lesson',route:s.lessonQuote?.route??(s.bridge.contributed>=s.bridge.target?'upkeep':'construction'),expectedBridgeContributed:s.lessonQuote?.expectedBridgeContributed??s.bridge.contributed},()=>this.showLesson()));start.dataset.lessonStart='';const complete=this.button('Collect maintenance credit',()=>void this.action({kind:'complete-lesson'},()=>this.showLesson()));complete.dataset.lessonComplete='';this.host.body.append(timer,start,complete,this.p('Bring the credit to the bridge committee. If repairs are already finished, record an upkeep inspection instead. Previously accepted bridge participation stays satisfied.'));this.notice();this.refresh();}
 private placePlot(plotId:string,prop:string,slot:string,origin:string,refresh:()=>void){
  const snapshot=this.client.snapshot;
  const plot=snapshot?.plots.find(plot=>plot.id===plotId);
  if(!snapshot||!plot)return;
  const source=prop?furnitureSources(snapshot.workshop,plot,prop as PropId,!!snapshot.housing)
   .find(choice=>sourceKey(choice)===origin):undefined;
  if(!source){
   const message=!prop?'Choose a furnishing first.':origin?'That copy moved. Refresh plot information and choose a source again.':
    'All copies are in your rental workshop. Return one to the bag there before placing it in your house plot.';
   if(this.status)this.status.textContent=message;
   this.host.feedback(message);
   return;
  }
  if(snapshot.housing){
   const from=source.area==='bag'?undefined:{area:source.area,slot:source.slot};
   void this.action({kind:'housing-arrange',arrangement:{version:1,catalogVersion:'housing-v1',
    expectedRevision:snapshot.workshop.revision,action:'place',to:{area:'indoor',slot},prop,...(from?{from}:{})}},refresh);
   return;
  }
  void this.action({kind:'edit-plot',plotId,action:'place',slot,prop,...(source.area==='indoor'?{fromSlot:source.slot}:{})},refresh);
 }
 private refreshTrail(s:TownSnapshot){
  const stamps=s.trail?.stamps??[];
  const progress=this.host.body.querySelector<HTMLElement>('[data-trail-progress]');
  const finish=s.headwear?.owned?'Home pennant and Inkwood hood earned.':'Your home pennant is earned.';
  if(progress)progress.textContent=stamps.length+' / 3 discoveries recorded. '+(s.trail?.pennantOwned?finish:'Find each landmark along the restored path.');
  for(const row of this.host.body.querySelectorAll<HTMLElement>('[data-trail-mark]')){
   row.textContent=(stamps.includes(row.dataset.trailMark!)?'✓ Recorded · ':'○ To find · ')+worldLandmarkName(row.dataset.trailMark!);
  }
  const stamp=this.host.body.querySelector<HTMLButtonElement>('[data-trail-stamp]');
  if(stamp)stamp.disabled=this.busy||!s.bridge.restored||stamps.includes(this.landmark??'');
  const earned=this.host.body.querySelector<HTMLImageElement>('[data-trail-pennant]');
  if(earned)earned.hidden=!s.trail?.pennantOwned;
  const hood=this.host.body.querySelector<HTMLButtonElement>('[data-trail-headwear]');
  if(hood){
   hood.hidden=!s.headwear?.owned;
   hood.disabled=this.busy;
  }
  const next=this.host.body.querySelector<HTMLButtonElement>('[data-trail-next]');
  if(next){
   const missing=TRAIL_LANDMARK_IDS.find(id=>!stamps.includes(id));
   next.hidden=!missing||!!this.landmark&&!stamps.includes(this.landmark);
   next.disabled=this.busy;
   if(missing){const label='Walk to '+worldLandmarkName(missing);if(next.textContent!==label)next.textContent=label;}
  }
 }
 refresh(){this.housingTick?.();if(!this.status?.isConnected||!this.client.snapshot)return;const s=this.client.snapshot;if(this.panel==='plots'){for(const update of this.purchaseUpdates)update();this.refreshGuestKeepsake(s);this.refreshOwnerKeepsake(s);}this.refreshGuestbook(s);if(this.panel==='lesson'){const lesson=s.lesson;const timer=this.host.body.querySelector<HTMLElement>('[data-lesson-clock]');const remaining=lesson?.readyAt?Math.max(0,Math.ceil((lesson.readyAt-this.client.serverNow())/1000)):0;if(timer)timer.textContent=lesson?.legacySatisfied?'Earlier bridge participation already satisfies this step.':lesson?.redeemed?'Participation recorded. Ordinary production and housing continue.':lesson?.completed?'Credit ready. Bring it to the bridge committee.':lesson?.startedAt!==null&&lesson?.startedAt!==undefined?(remaining?'Preparation ready in '+Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0')+'.':'Preparation finished. Collect your credit.'):'Make and place your first planter, then prepare this small task at your bench.';const start=this.host.body.querySelector<HTMLButtonElement>('[data-lesson-start]');if(start)start.disabled=this.busy||lesson?.startedAt!=null||!!lesson?.legacySatisfied||!!lesson?.redeemed||!s.workshop.stats.planterPlacedAfterCraft||Object.values(s.workshop.inventory).some(n=>n<1);const complete=this.host.body.querySelector<HTMLButtonElement>('[data-lesson-complete]');if(complete)complete.disabled=this.busy||lesson?.startedAt==null||remaining>0||!!lesson.completed||!!lesson.legacySatisfied;}else if(this.panel==='bridge'){const counter=this.host.body.querySelector<HTMLElement>('[data-town-bridge]');if(counter)counter.textContent=this.bridgeText(s);const clock=this.host.body.querySelector<HTMLElement>('[data-bridge-clock]');if(clock)clock.textContent=s.bridge.phase==='building'&&s.bridge.readyAt?(s.bridge.readyAt>this.client.serverNow()?'Inspection ready in '+duration(s.bridge.readyAt-this.client.serverNow())+'.':'Inspection deadline reached. Confirm opening with the committee.'):(s.bridge.restored?'Access saved. The trail stays open.':'The construction clock starts only when all materials are funded.');const kits=this.host.body.querySelector<HTMLElement>('[data-town-kits]');if(kits)kits.textContent=`Your bridge kits: ${s.workshop.bridgeKits}. Keep ordinary stock for housing once repairs are funded.`;const donate=this.host.body.querySelector<HTMLButtonElement>('[data-town-donate]');if(donate)donate.disabled=this.busy||s.bridge.contributed>=s.bridge.target||s.bridge.restored||s.workshop.bridgeKits<1;const enter=this.host.body.querySelector<HTMLButtonElement>('[data-enter-trail]');if(enter)enter.disabled=this.busy||!s.bridge.restored;const check=this.host.body.querySelector<HTMLButtonElement>('[data-bridge-check]');if(check)check.disabled=this.busy;this.paintJournal(s);}else if(this.panel==='trail')this.refreshTrail(s);else if(this.panel==='plots'&&this.plotVersion!==JSON.stringify([s.plots,s.workshop.owned,s.workshop.bridgeKits])){const reload=this.host.body.querySelector<HTMLButtonElement>('[data-town-plot-refresh]');if(reload){reload.hidden=false;reload.style.visibility='visible';}}}
}

function worldLandmarkName(id:string){return id==='trailhead'?'Inspection stump':id==='old-sign'?'Retired wayfinding post':'Municipal birdwatching sign';}
