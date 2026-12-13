import {paintJournalOrder} from './journal-order.ts';
import {FIELD_DRESSING_ART,FIELD_DRESSING_NAME} from '../game/field-dressing.ts';
import {fieldSewingOrder} from '../game/pumpworks.ts';
import {APRON_COST,APRON_FURNISHING_GOAL,APRON_MS,APRON_NAME,catalogApronProgress} from '../game/catalog-apron.ts';
import {GLOVE_COLORS,GLOVE_DYES,GLOVES_COST,GLOVES_MS,GLOVES_NAME,gloveIcon,validGloveDye,type GloveDye} from '../game/copperwork-gloves.ts';
import {TROUSERS_COLORS,TROUSERS_COST,TROUSERS_DYES,TROUSERS_MS,TROUSERS_NAME,trousersIcon,validTrousersDye,type TrousersDye} from '../game/work-trousers.ts';
import {JERKIN_ART,JERKIN_NAME} from '../game/hedgehide-jerkin.ts';
import {earnedFieldCertificate} from '../game/outing.ts';
import {MARKET_SHIRT_COST,MARKET_SHIRT_ICON,MARKET_SHIRT_MS,MARKET_SHIRT_NAME,MARKET_SHIRT_DYES,MARKET_SHIRT_COLORS,savedShirtDye,shirtIcon,validMarketShirtDye,type MarketShirtDye} from '../game/market-shirt.ts';
import {showEquippedGear} from './bag-equipment-tray.ts';
import {NOTICE_HANGING} from '../game/home-keepsake.ts';
import {itemOrigin,originLabel} from './item-origin.ts';
import {WORKSHOP_COAT_COST,WORKSHOP_COAT_DYES,WORKSHOP_COAT_MS,WORKSHOP_COAT_PALETTES,validWorkshopCoatDye,type WorkshopCoatDye} from '../game/workshop-coat.ts';
import {CAPE_COLORS,CAPE_PALETTES,RAIN_CAPE_COST,RAIN_CAPE_MS,validCapeColor,wornRainCape,type CapeColor} from '../game/rain-cape.ts';
import {rainCapeIcon,kerchiefDyePicker,kerchiefIcon,kerchiefPreview,workshopCoatIcon,type OutfitLook} from './kerchief-preview.ts';
import {NOTICE_HANGING_COST,NOTICE_HANGING_MS,SEWING_LABELS,ownsNoticeHanging,EDGING_COST,TAILOR_COST,TAILOR_MS,savedKerchiefDye,sewingJob,sewingReady,tailoringRank,wornWorkshopOuterwear,type Tailoring,type TailoringAction} from '../game/tailoring.ts';
import {FINISHING_MS,tradePracticeLabel} from '../game/trade-practice.ts';
import {KERCHIEF_COLORS,KERCHIEF_TIE_NAMES,type KerchiefDye,type KerchiefTie,type WornArmor} from '../game/field-appearance.ts';
import type {TownClient} from './town-client.ts';
import './tailoring.css';

type Host={dyeTub?:()=>void;open:(title:string)=>void;body:HTMLElement;atTable:()=>boolean;cue:()=>void;look:()=>OutfitLook;armor:()=>WornArmor|null;walkToSupplies:(order:SewingOrderStart)=>void;openShirt:()=>void;openTrousers:()=>void;openGloves:()=>void;openApron:()=>void;openJerkin?:()=>void;openDressing?:()=>void};
export type DyeableGarment='shirt'|'trousers'|'gloves';
export type SewingOrderStart=Extract<TailoringAction,{kind:`start${string}`}>['kind'];
type DyeRoute={label:string;open:()=>void};
export function showTailoring(host:Host,town:TownClient,fromBag=false,focus?:{dye:DyeableGarment}|{order:SewingOrderStart}){
 const player=town.snapshot?.playerId;
 if(!player||town.snapshot?.tailoring===undefined||!fromBag&&!host.atTable())return;
 if(fromBag&&town.snapshot?.tailoring?.collectedAt==null)return;
 host.open(fromBag?'Style kerchief':'Sewing table');
 if(host.dyeTub&&!fromBag&&!focus){
  const tub=document.createElement('button');
  tub.type='button';tub.textContent='Use dye tub';tub.onclick=host.dyeTub;
  host.body.append(tub);
 }
 const section=document.createElement('section');section.className='sewing-order';
 host.body.append(section);
 const image=kerchiefPreview(host.look());image.element.classList.add('sewing-preview');image.element.style.display='none';
 const detail=document.createElement('p');
 const rank=document.createElement('p');rank.className='sewing-rank';
 const practice=document.createElement('p');
 practice.dataset.garmentPractice='';
 const clock=document.createElement('p');clock.className='sewing-clock';
 const controls=document.createElement('div');controls.className='sewing-controls';
 const work=document.createElement('div');work.className='sewing-controls';
 const status=document.createElement('p');status.role='status';status.className='sewing-note';
 section.append(rank);
 if(!fromBag)section.append(practice);
 section.append(work,clock,status,image.element,detail,controls);
 let busy=false,shownRevision=-1,shownStage='',shownFieldSewing='',workKey='',timer=0;
 let shirtDraft:MarketShirtDye|undefined;
 let trousersDraft:TrousersDye|undefined;
 let gloveDraft:GloveDye|undefined;
 let draft:{dye:KerchiefDye;tie:KerchiefTie;wear:boolean;goldEdge:boolean}|undefined;
 const present=()=>section.isConnected&&town.snapshot?.tailoring!==undefined&&town.snapshot.playerId===player&&(fromBag||host.atTable());
 const jerkinWorking=()=>town.fieldView?.state.jerkin?.phase==='working';
 const fieldWorking=()=>fieldSewingOrder(town.fieldView?.state)?.name??'';
 const openOutfitPreviews=new Set<DyeableGarment>();
 function previewGarment(item:DyeableGarment,name:string,read:()=>{color:string;look:Partial<OutfitLook>}){
  const details=document.createElement('details');
  details.className='sewing-outfit-preview';
  details.open=openOutfitPreviews.has(item);
  const label=document.createElement('summary');
  label.textContent='Preview with your outfit';
  const art=document.createElement('div');
  details.append(label,art);
  let shownColor='';
  const paint=()=>{
   if(!present()||!details.open)return;
   const choice=read();
   if(shownColor===choice.color)return;
   shownColor=choice.color;
   const outfit=kerchiefPreview({...host.look(),...choice.look});
   const snapshot=town.snapshot;
   const tailoring=snapshot?.tailoring;
   const vest=host.armor();
   outfit.paint(tailoring?.worn??'none',vest?.armor??null,tailoring?.tie??'knot',vest?.finish,
    tailoring?.goldEdge===true,wornWorkshopOuterwear(tailoring),wornRainCape(tailoring?.cape),snapshot?.mosswalkBoots?.worn===true);
   outfit.element.setAttribute('aria-label','Outfit preview with '+choice.color+' '+name);
   art.replaceChildren(outfit.element);
  };
  details.ontoggle=()=>{
   if(!details.isConnected||!present())return;
   if(details.open){openOutfitPreviews.add(item);paint();}
   else openOutfitPreviews.delete(item);
  };
  return {details,paint};
 }
 const button=(label:string,action:TailoringAction|null)=>{
  const control=document.createElement('button');control.type='button';control.className='destination';control.textContent=label;
  control.onclick=()=>void save(action);
  if(action?.kind.startsWith('start'))control.dataset.sewingStart=action.kind;
  control.disabled=busy||town.isSaving||!!action?.kind.startsWith('start')&&!!fieldWorking();
  return control;
 };
 const suppliesLink=(cost:number,order:SewingOrderStart)=>{
  const row=document.createElement('div');row.className='sewing-controls';
  const note=document.createElement('p');note.textContent='Bring '+(cost===1?'one Supply':cost+' Supplies')+' to start.';
  const link=document.createElement('button');link.type='button';link.className='destination';link.textContent='Walk to Supply depot';
  link.dataset.sewingSupplyFor=order;
  link.onclick=()=>host.walkToSupplies(order);row.append(note,link);return row;
 };
 const displayTime=(ms:number)=>{
  const remaining=Math.max(0,Math.ceil(ms/1000));
  return Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');
 };

 function render(){
  const snapshot=town.snapshot;
  if(!present()||!snapshot){window.clearTimeout(timer);return;}
  const state=snapshot.tailoring;
  if(state===undefined)return;
  if(!fromBag){
   const label=tradePracticeLabel('tailoring',town.fieldView?.state.tradePractice,state?.practiceMarks);
   if(practice.textContent!==label)practice.textContent=label;
  }
  const job=sewingJob(state);
  const ready=sewingReady(state,town.serverNow());
  const stage=!state?'start':state.collectedAt===null?(ready?'collect':'wait'):'dye';
  if(job&&!ready&&!fromBag){
   const label=SEWING_LABELS[job.kind]+' ready in '+displayTime(job.readyAt-Math.max(job.startedAt,town.serverNow()));
   if(clock.textContent!==label)clock.textContent=label;
  }else if(clock.textContent)clock.textContent='';

  const newWorkKey=[fromBag,stage,ready,job?.kind,state?.edging?.collectedAt,state?.hanging?.collectedAt,state?.coat?.collectedAt,state?.cape?.collectedAt,state?.shirt?.collectedAt,state?.trousers?.collectedAt,state?.gloves?.collectedAt,state?.apron?.collectedAt,town.fieldView?.state.jerkin?.phase,town.fieldView?.state.fieldDressing?.phase,town.fieldView?.state.reported,snapshot.workshop.revision,town.retryAvailable,town.isSaving,busy].join(':');
  if(newWorkKey!==workKey){
   workKey=newWorkKey;
   work.replaceChildren();
   if(!fromBag&&stage==='dye'&&!state?.edging&&!ready){
    const practice=button('Start gold edging · '+EDGING_COST+' Supplies · '+FINISHING_MS/60000+' min',{kind:'start-edging'});
    practice.disabled ||= !!job||snapshot.workshop.inventory.supplies<EDGING_COST||town.retryAvailable;
    work.append(practice);
    if(snapshot.workshop.inventory.supplies<EDGING_COST)work.append(suppliesLink(EDGING_COST,'start-edging'));
   }else if(!fromBag&&stage==='dye'&&ready){
    const collect=job?.kind==='catalog-apron'?button('Collect Catalog Apron',{kind:'collect-apron'}):
      job?.kind==='copperwork-gloves'?button('Collect Copperwork Gloves',{kind:'collect-gloves'}):
      job?.kind==='work-trousers'?button('Collect Work trousers',{kind:'collect-trousers'}):
      job?.kind==='market-shirt'?button('Collect Market shirt',{kind:'collect-shirt'}):
      job?.kind==='rain-cape'?button('Collect Rain Clerk’s Cape',{kind:'collect-cape'}):
      job?.kind==='workshop-coat'?button('Collect workshop coat',{kind:'collect-coat'}):
      job?.kind==='notice-hanging'?button('Collect wall hanging',{kind:'collect-hanging'}):button('Collect gold edging',{kind:'collect-edging'});
    collect.disabled ||= town.retryAvailable;
    work.append(collect);
   }else if(!fromBag&&state?.hanging?.collectedAt!=null){
    const card=document.createElement('div');card.className='sewing-hanging workshop-coat-order';
    const name=document.createElement('strong');name.textContent='Workshop coat';
    const note=document.createElement('p');
    const coat=state.coat;
    card.append(workshopCoatIcon(coat?.dye??'reed'),name,note);
    if(coat?.collectedAt!=null){
     note.textContent='An extra layer with room for your vest and scarf.';
     const style=button('Style workshop coat',null);
     style.disabled=busy||town.isSaving||town.retryAvailable;
     style.onclick=()=>showWorkshopCoat(host,town);
     card.append(style);
    }else if(!coat){
     note.textContent=WORKSHOP_COAT_COST+' Supplies · '+WORKSHOP_COAT_MS/60000+' min';
     const start=button('Sew workshop coat',{kind:'start-coat'});
     start.disabled ||= !!job||snapshot.workshop.inventory.supplies<WORKSHOP_COAT_COST||town.retryAvailable;
     card.append(start);
     if(snapshot.workshop.inventory.supplies<WORKSHOP_COAT_COST)card.append(suppliesLink(WORKSHOP_COAT_COST,'start-coat'));
    }else note.textContent='Sewing in progress.';
    work.append(card);
   }else if(!fromBag&&state?.edging?.collectedAt!=null){
    const card=document.createElement('div');card.className='sewing-hanging';
    const art=document.createElement('img');art.src=NOTICE_HANGING.art;art.alt='';
    const name=document.createElement('strong');name.textContent=NOTICE_HANGING.name;
    const note=document.createElement('p');
    card.append(art,name,note);
    const origin=itemOrigin(NOTICE_HANGING.id);
    if(origin)card.append(originLabel(origin));
    if(ownsNoticeHanging(state))note.textContent='Yours to hang at home. Look for Keepsake display.';
    else if(!state.hanging){
     note.textContent=NOTICE_HANGING_COST+' Supplies · '+NOTICE_HANGING_MS/60000+' min';
     const start=button('Sew the wall hanging',{kind:'start-hanging'});
     start.disabled ||= !!job||snapshot.workshop.inventory.supplies<NOTICE_HANGING_COST||town.retryAvailable;
     card.append(start);
     if(snapshot.workshop.inventory.supplies<NOTICE_HANGING_COST)card.append(suppliesLink(NOTICE_HANGING_COST,'start-hanging'));
    }else note.textContent='Sewing in progress.';
    work.append(card);
   }
   if(!fromBag&&state?.edging?.collectedAt!=null&&!(ready&&job?.kind==='rain-cape')){
    const card=document.createElement('div');card.className='sewing-hanging';
    const name=document.createElement('strong');name.textContent=SEWING_LABELS['rain-cape'];
    const note=document.createElement('p');
    card.append(rainCapeIcon(state.cape?.dye??'storm'),name,note);
    if(state.cape?.collectedAt!=null){
     note.textContent='A back layer that fits over your other clothes.';
     const style=button('Style cape',null);
     style.disabled ||= town.retryAvailable;
     style.onclick=()=>showCape(host,town);
     card.append(style);
    }else if(!state.cape){
     note.textContent=RAIN_CAPE_COST+' Supplies · '+RAIN_CAPE_MS/60000+' min';
     const sew=button('Sew rain cape',{kind:'start-cape'});
     sew.disabled ||= !!job||snapshot.workshop.inventory.supplies<RAIN_CAPE_COST||town.retryAvailable;
     card.append(sew);
     if(!job&&snapshot.workshop.inventory.supplies<RAIN_CAPE_COST)card.append(suppliesLink(RAIN_CAPE_COST,'start-cape'));
    }else note.textContent='Sewing in progress.';
    work.append(card);
   }
   if(!fromBag&&stage==='dye'&&!(ready&&job?.kind==='market-shirt')){
    const card=document.createElement('div');card.className='sewing-hanging market-shirt-order';
    card.dataset.dyeGarment='shirt';
    const icon=document.createElement('img');icon.src=MARKET_SHIRT_ICON;icon.alt='';
    const name=document.createElement('strong');name.textContent=MARKET_SHIRT_NAME;
    const note=document.createElement('p');
    card.append(icon,name,note);
    if(state?.shirt?.collectedAt!=null){
     const currentDye=savedShirtDye(state.shirt);
     const label=document.createElement('label');label.className='coat-color';label.textContent='Shirt color';
     const colors=document.createElement('select');
     for(const dye of MARKET_SHIRT_DYES)colors.append(new Option(MARKET_SHIRT_COLORS[dye].name,dye));
     colors.value=shirtDraft??currentDye;
     label.append(colors);
     const apply=button('Save color',null);
     apply.setAttribute('aria-label','Save shirt color');
     const fitting=previewGarment('shirt',MARKET_SHIRT_NAME,()=>{
      const dye=validMarketShirtDye(colors.value)?colors.value:currentDye;
      return {color:MARKET_SHIRT_COLORS[dye].name,look:{marketShirt:dye}};
     });
     const repaintColor=()=>{
      const selected=validMarketShirtDye(colors.value)?colors.value:currentDye;
      icon.src=shirtIcon(selected);
      note.textContent=selected===currentDye?MARKET_SHIRT_COLORS[currentDye].name+' · Saved color':
       MARKET_SHIRT_COLORS[selected].name+' · Preview';
      colors.disabled=busy||town.isSaving||town.retryAvailable;
      apply.disabled=colors.disabled||selected===currentDye;
      fitting.paint();
     };
     colors.onchange=()=>{
      shirtDraft=validMarketShirtDye(colors.value)?colors.value:undefined;
      repaintColor();
      if(!apply.disabled)apply.scrollIntoView({block:'nearest',inline:'nearest'});
     };
     apply.onclick=()=>{if(validMarketShirtDye(colors.value))void save({kind:'dye-shirt',dye:colors.value});};
     repaintColor();
     card.append(label,fitting.details,apply);
     const gear=button('Open in Gear',null);
     gear.setAttribute('aria-label','Market shirt · Open in Gear');
     gear.dataset.openMarketGear='';
     gear.disabled ||= town.retryAvailable;
     gear.onclick=host.openShirt;
     card.append(gear);
    }else if(state?.shirt){
     note.textContent='Sewing in progress.';
    }else{
     note.textContent='1 Supply · '+MARKET_SHIRT_MS/60_000+' min';
     const sew=button('Sew Market shirt',{kind:'start-shirt'});
     sew.disabled ||= !!job||town.retryAvailable||snapshot.workshop.inventory.supplies<MARKET_SHIRT_COST;
     card.append(sew);
     if(!job&&snapshot.workshop.inventory.supplies<MARKET_SHIRT_COST)card.append(suppliesLink(MARKET_SHIRT_COST,'start-shirt'));
    }
    if(job)work.append(card);else work.prepend(card);
   }
   if(!fromBag&&stage==='dye'&&!(ready&&job?.kind==='work-trousers')){
    const card=document.createElement('div');card.className='sewing-hanging work-trousers-order';
    card.dataset.dyeGarment='trousers';
    const icon=document.createElement('img');icon.src=trousersIcon('slate');icon.alt='';
    const name=document.createElement('strong');name.textContent=TROUSERS_NAME;
    const note=document.createElement('p');
    card.append(icon,name,note);
    const trousers=state?.trousers;
    if(trousers?.collectedAt!=null){
     const label=document.createElement('label');label.className='coat-color';label.textContent='Trouser color';
     const colors=document.createElement('select');
     for(const dye of TROUSERS_DYES)colors.append(new Option(TROUSERS_COLORS[dye],dye));
     colors.value=trousersDraft??trousers.dye;
     label.append(colors);
     const apply=button('Save color',null);
     apply.setAttribute('aria-label','Save trouser color');
     const fitting=previewGarment('trousers',TROUSERS_NAME,()=>{
      const dye=validTrousersDye(colors.value)?colors.value:trousers.dye;
      return {color:TROUSERS_COLORS[dye],look:{workTrousers:dye}};
     });
     const repaintColor=()=>{
      const selected=validTrousersDye(colors.value)?colors.value:trousers.dye;
      icon.src=trousersIcon(selected);
      note.textContent=TROUSERS_COLORS[selected]+(selected===trousers.dye?' · Saved color':' · Preview');
      colors.disabled=busy||town.isSaving||town.retryAvailable;
      apply.disabled=colors.disabled||selected===trousers.dye;
      fitting.paint();
     };
     colors.onchange=()=>{
      trousersDraft=validTrousersDye(colors.value)?colors.value:undefined;
      repaintColor();
      if(!apply.disabled)apply.scrollIntoView({block:'nearest',inline:'nearest'});
     };
     apply.onclick=()=>{if(validTrousersDye(colors.value))void save({kind:'dye-trousers',dye:colors.value});};
     repaintColor();
     const gear=button('Open in Gear',null);
     gear.setAttribute('aria-label','Work trousers · Open in Gear');
     gear.dataset.openTrousersGear='';
     gear.disabled ||= town.retryAvailable;
     gear.onclick=host.openTrousers;
     card.append(label,fitting.details,apply,gear);
    }else if(trousers)note.textContent='Sewing in progress.';
    else{
     note.textContent='1 Supply · '+TROUSERS_MS/60_000+' min';
     const sew=button('Sew Work trousers',{kind:'start-trousers'});
     sew.disabled ||= !!job||town.retryAvailable||snapshot.workshop.inventory.supplies<TROUSERS_COST;
     card.append(sew);
     if(!job&&snapshot.workshop.inventory.supplies<TROUSERS_COST)card.append(suppliesLink(TROUSERS_COST,'start-trousers'));
    }
    const shirt=work.querySelector('.market-shirt-order');
    if(job||!shirt)work.append(card);else shirt.after(card);
   }
   if(!fromBag&&state?.edging?.collectedAt!=null&&!(ready&&job?.kind==='copperwork-gloves')){
    const card=document.createElement('div');card.className='sewing-hanging gloves-order';
    card.dataset.dyeGarment='gloves';
    const icon=document.createElement('img');icon.src=gloveIcon('saddle');icon.alt='';
    const name=document.createElement('strong');name.textContent=GLOVES_NAME;
    const note=document.createElement('p');
    card.append(icon,name,note);
    const gloves=state.gloves;
    if(gloves?.collectedAt!=null){
     const label=document.createElement('label');label.className='coat-color';label.textContent='Glove color';
     const colors=document.createElement('select');
     for(const dye of GLOVE_DYES)colors.append(new Option(GLOVE_COLORS[dye],dye));
     colors.value=gloveDraft??gloves.dye;
     colors.disabled=busy||town.isSaving||town.retryAvailable;
     label.append(colors);
     const apply=button('Save color',null);
     apply.setAttribute('aria-label','Save glove color');
     const fitting=previewGarment('gloves',GLOVES_NAME,()=>{
      const dye=validGloveDye(colors.value)?colors.value:gloves.dye;
      return {color:GLOVE_COLORS[dye],look:{copperworkGloves:dye}};
     });
     const repaint=()=>{
      const selected=validGloveDye(colors.value)?colors.value:gloves.dye;
      icon.src=gloveIcon(selected);
      note.textContent=GLOVE_COLORS[selected]+(selected===gloves.dye?' · Saved color':' · Preview');
      apply.disabled=colors.disabled||selected===gloves.dye;
      fitting.paint();
     };
     colors.onchange=()=>{
      gloveDraft=validGloveDye(colors.value)?colors.value:undefined;
      repaint();
     };
     apply.onclick=()=>{if(validGloveDye(colors.value))void save({kind:'dye-gloves',dye:colors.value});};
     repaint();
     const gear=button('Open in Gear',null);
     gear.setAttribute('aria-label','Copperwork Gloves · Open in Gear');
     gear.dataset.openGlovesGear='';
     gear.disabled ||= town.retryAvailable;
     gear.onclick=host.openGloves;
     card.append(label,fitting.details,apply,gear);
    }else if(gloves)note.textContent='Sewing in progress.';
    else{
     note.textContent=GLOVES_COST+' Supplies · '+GLOVES_MS/60_000+' min';
     const sew=button('Sew Copperwork Gloves',{kind:'start-gloves'});
     sew.disabled ||= !!job||town.retryAvailable||snapshot.workshop.inventory.supplies<GLOVES_COST;
     card.append(sew);
     if(!job&&snapshot.workshop.inventory.supplies<GLOVES_COST)card.append(suppliesLink(GLOVES_COST,'start-gloves'));
    }
    const trousers=work.querySelector('.work-trousers-order');
    if(job||!trousers)work.append(card);else trousers.after(card);
   }
   if(!fromBag&&stage==='dye'&&state&&snapshot.workshop.stats.planterPlacedAfterCraft&&!(ready&&job?.kind==='catalog-apron')){
    const card=document.createElement('div');card.className='sewing-hanging catalog-apron-order';
    const name=document.createElement('strong');name.textContent=APRON_NAME;
    const note=document.createElement('p');
    card.append(workshopCoatIcon('catalog-apron'),name,note);
    if(state.apron?.collectedAt!=null){
     note.textContent='Honey canvas with indexed pockets. Shares the coat slot.';
     const gear=button('Open Catalog Apron in Gear',null);
     gear.dataset.openApronGear='';
     gear.onclick=host.openApron;
     card.append(gear);
    }else if(state.apron){
     note.textContent='Sewing in progress.';
    }else{
     const made=catalogApronProgress(snapshot.workshop.owned);
     const learned=made>=APRON_FURNISHING_GOAL;
     note.textContent=learned?APRON_COST+' Supplies · '+APRON_MS/60_000+' min':
      made+' / '+APRON_FURNISHING_GOAL+' different furnishings crafted. Make pieces such as a bench and boot rack.';
     const sew=button('Sew Catalog Apron',{kind:'start-apron'});
     sew.disabled ||= !learned||!!job||town.retryAvailable||snapshot.workshop.inventory.supplies<APRON_COST;
     card.append(sew);
     if(learned&&!job&&snapshot.workshop.inventory.supplies<APRON_COST)card.append(suppliesLink(APRON_COST,'start-apron'));
    }
    work.append(card);
   }
   if(!fromBag&&host.openJerkin&&(town.fieldView?.state.jerkin||earnedFieldCertificate(snapshot.outing?.journal??[]))){
    const card=document.createElement('div');card.className='sewing-hanging';
    const art=document.createElement('img');art.src=JERKIN_ART;art.alt='';
    const name=document.createElement('strong');name.textContent=JERKIN_NAME;
    const open=button(jerkinWorking()?'Check jerkin order':'Sew or mend a jerkin',null);
    open.onclick=host.openJerkin;
    const summary=document.createElement('p');
    summary.textContent=jerkinWorking()?'The jerkin occupies the sewing table until collected.':'Light armor from your woodland repair notes.';
    card.append(art,name,summary,open);
    work.append(card);
   }
   const field=town.fieldView?.state;
   if(!fromBag&&host.openDressing&&field?.reported){
    const card=document.createElement('div');card.className='sewing-hanging';
    const art=document.createElement('img');art.src=FIELD_DRESSING_ART;art.alt='';
    const name=document.createElement('strong');name.textContent=FIELD_DRESSING_NAME;
    const info=document.createElement('p');info.textContent=field.fieldDressing?.phase==='packed'?'One carried.':'Prepare for a quiet moment between fights.';
    const action=button(field.fieldDressing?.phase==='working'?'Check field dressing order':'Open field dressing',null);
    action.onclick=host.openDressing;
    card.append(art,name,info,action);
    work.append(card);
   }
   if(town.tailoringRetryAvailable)work.append(button('Retry sewing request',null));
  }
  if(stage===shownStage&&shownRevision===snapshot.workshop.revision&&shownFieldSewing===fieldWorking())return;
  shownStage=stage;shownRevision=snapshot.workshop.revision;shownFieldSewing=fieldWorking();
  controls.replaceChildren();
  rank.textContent='Tailoring · Rank '+tailoringRank(state);
  if(stage==='start'){
   detail.textContent=TAILOR_COST+' unit of Supplies · '+TAILOR_MS/60000+' minutes';
   const begin=button('Make a trail kerchief',{kind:'start'});
   begin.disabled ||= snapshot.workshop.inventory.supplies<TAILOR_COST||town.retryAvailable;
   controls.append(begin);
   if(snapshot.workshop.inventory.supplies<TAILOR_COST)controls.append(suppliesLink(TAILOR_COST,'start'));
  }else if(stage==='collect'){
   detail.textContent='Your trail kerchief is ready.';
   const collect=button('Collect trail kerchief',{kind:'collect'});
   collect.disabled ||= town.retryAvailable;
   controls.append(collect);
  }else if(stage==='dye'){
   const currentDye=state?savedKerchiefDye(state):'none';
   const worn=state?.worn!=='none',currentTie=state?.tie??'knot';
   detail.textContent=currentDye==='none'?'Choose a dye.':KERCHIEF_COLORS[currentDye].label+(worn?' · Worn':' · Packed')+' · '+KERCHIEF_TIE_NAMES[currentTie]+(worn?'':' · Preview');
   const picker=kerchiefDyePicker(draft?.dye??currentDye,draft?.wear??worn,draft?.tie??currentTie);
   const edgeLabel=document.createElement('label');edgeLabel.className='sewing-wear';
   const canAddEdge=state?.edging?.collectedAt!=null;
   const edge=document.createElement('input');edge.type='checkbox';
   edge.checked=canAddEdge&&(draft?.goldEdge??state?.goldEdge??false);
   edgeLabel.append(edge,' Gold edge');
   const apply=button('Save kerchief',null);
   const preview=()=>{
    const dye=picker.dye();
    image.element.style.display=dye?'':'none';
    const vest=host.armor();
    image.paint(dye??'none',vest?.armor??null,picker.tie(),vest?.finish,edge.checked,wornWorkshopOuterwear(state),wornRainCape(state?.cape));
    apply.disabled=busy||town.isSaving||town.retryAvailable||!dye||dye===currentDye&&picker.wear.checked===worn&&picker.tie()===currentTie&&edge.checked===!!state?.goldEdge;
   };
   apply.onclick=()=>{const dye=picker.dye();if(dye)void save({kind:'style',dye,wear:picker.wear.checked,tie:picker.tie(),goldEdge:edge.checked});};
   const revise=()=>{
    const dye=picker.dye();
    draft=dye?{dye,tie:picker.tie(),wear:picker.wear.checked,goldEdge:edge.checked}:undefined;
    preview();
   };
   for(const input of [picker.select,picker.wear,picker.style,edge])input.addEventListener('change',revise);
   preview();
   controls.append(picker.row,picker.wearLabel);
   if(canAddEdge)controls.append(edgeLabel);
   controls.append(apply);
  }
 }
 async function save(action:TailoringAction|null){
  if(busy||!present())return;
  let focusGear:'[data-open-market-gear]'|'[data-open-trousers-gear]'|'[data-open-gloves-gear]'|'[data-open-apron-gear]'|undefined;
  busy=true;
  for(const control of section.querySelectorAll<HTMLButtonElement|HTMLSelectElement|HTMLInputElement>('button,select,input'))control.disabled=true;
  try{
   const result=await town.saveTailoring(action,shownRevision,present);
   if(!present())return;
   status.textContent=result.message;
   if(result.ok&&action?.kind==='style')draft=undefined;
   if(result.ok&&action?.kind==='dye-shirt'){shirtDraft=undefined;focusGear='[data-open-market-gear]';}
   if(result.ok&&action?.kind==='dye-trousers'){trousersDraft=undefined;focusGear='[data-open-trousers-gear]';}
   if(result.ok&&action?.kind==='collect-trousers')focusGear='[data-open-trousers-gear]';
   if(result.ok&&(action?.kind==='collect-gloves'||action?.kind==='dye-gloves')){
    gloveDraft=undefined;focusGear='[data-open-gloves-gear]';
   }
   if(result.ok&&action?.kind==='collect-apron')focusGear='[data-open-apron-gear]';
   if(result.ok&&action?.kind.startsWith('collect'))host.cue();
  }catch(error){if(present())status.textContent=error instanceof Error?error.message:'The last sewing request is unresolved.';}
  finally{
   busy=false;shownStage='';workKey='';render();
   if(focusGear&&present())work.querySelector<HTMLButtonElement>(focusGear)?.focus();
  }
 }
 const tick=()=>{
  if(!present())return;
  render();
  timer=window.setTimeout(tick,500);
 };
 tick();
 if(focus){
  const target='dye' in focus
   ?work.querySelector<HTMLElement>(`[data-dye-garment="${focus.dye}"] select:enabled`)
   :section.querySelector<HTMLElement>(`[data-sewing-start="${focus.order}"]:enabled,[data-sewing-supply-for="${focus.order}"]:enabled`);
  if(target){target.focus({preventScroll:true});target.scrollIntoView({block:'center',inline:'nearest'});}
 }
}

function bindBagClothing(
 card:HTMLElement,town:TownClient,name:string,
 fit:(order:Tailoring|undefined|null)=>{worn:boolean;toggle:TailoringAction}|null,
 shortAction=false,
){
 const player=town.snapshot?.playerId;
 const toggle=document.createElement('button');
 const status=document.createElement('p');
 toggle.type='button';
 toggle.className='bag-equip-action';
 toggle.dataset.bagEquipToggle='';
 status.className='bag-equip-notice';
 status.role='status';
 card.append(toggle,status);
 const present=()=>card.isConnected&&town.snapshot?.playerId===player;
 let busy=false;
 const render=()=>{
  const current=town.snapshot?.playerId===player?fit(town.snapshot?.tailoring):null;
  showEquippedGear(card,current?.worn===true);
  if(card.dataset.bagEquipOwned!==String(!!current))card.dataset.bagEquipOwned=String(!!current);
  toggle.hidden=!current;
  toggle.disabled=busy||town.isSaving||town.retryAvailable||!current;
  const action=current?.worn?'Pack':'Wear';
  const label=action+' '+name;
  toggle.textContent=shortAction?action:label;
  if(shortAction)toggle.setAttribute('aria-label',label);
 };
 toggle.onclick=async()=>{
  const snapshot=town.snapshot;
  if(!present()||!snapshot||busy||town.isSaving||town.retryAvailable)return;
  const current=fit(snapshot.tailoring);
  if(!current)return;
  busy=true;
  status.textContent='Saving outfit…';
  render();
  try{
   const result=await town.saveTailoring(current.toggle,snapshot.workshop.revision,present);
   if(present())status.textContent=result.message;
  }catch(error){
   if(present())status.textContent=error instanceof Error?error.message:'The outfit could not be confirmed.';
  }finally{
   busy=false;
   if(present())render();
  }
 };
 card.addEventListener('confirmed-bag-clothing',render);
 render();
}

export function tailoringBagCards(town:TownClient,open:()=>void,openCoat:()=>void,openCape:()=>void,dyeRoute:(item:DyeableGarment)=>DyeRoute){
 const appendDyeRoute=(card:HTMLElement,item:DyeableGarment)=>{
  const route=dyeRoute(item),button=document.createElement('button');
  button.type='button';
  button.className='destination bag-dye-route';
  button.dataset.bagDyeRoute=item;
  button.textContent=route.label;
  button.onclick=route.open;
  card.append(button);
 };

 const state=town.snapshot?.tailoring;
 if(!state||state.collectedAt===null)return;
 const card=document.createElement('li');card.className='bag-slot tailoring-bag';card.dataset.tailoringBag='';card.dataset.bagEquipSlot='kerchief';
 const icon=document.createElement('div');icon.className='bag-slot-art';
 const artwork=kerchiefIcon();
 icon.append(artwork.element);
 const title=document.createElement('h4');title.textContent='Trail kerchief';
 const status=document.createElement('p');status.className='bag-slot-detail';
 const button=document.createElement('button');button.type='button';button.className='bag-equip-action';button.textContent='Style kerchief';button.onclick=open;
 card.append(icon,title,status,button);
 const owner=town.snapshot?.playerId;
 let displayed='';
 const paintKerchief=()=>{
  const live=town.snapshot?.tailoring;
  card.hidden=town.snapshot?.playerId!==owner||live?.collectedAt==null;
  if(card.hidden||!live)return;
  const dye=savedKerchiefDye(live);
  const key=[dye,live.worn,live.tie,live.goldEdge].join(':');
  if(key===displayed)return;
  displayed=key;
  artwork.paint(dye,live.tie,live.goldEdge===true);
  status.textContent=(dye==='none'?'Undyed · Packed':KERCHIEF_COLORS[dye].label+(live.worn==='none'?' · Packed':' · Worn'))+(live.goldEdge?' · Gold edge':'');
 };
 paintKerchief();
 card.addEventListener('confirmed-bag-clothing',paintKerchief);
 bindBagClothing(card,town,'trail kerchief',confirmed=>{
  if(confirmed?.collectedAt==null)return null;
  const dye=savedKerchiefDye(confirmed);
  if(dye==='none')return null;
  const worn=confirmed.worn!=='none';
  return {worn,toggle:{kind:'wear',color:worn?'none':dye}};
 });
 const capeCard=document.createElement('li');
 capeCard.className='bag-slot tailoring-bag';
 capeCard.dataset.bagEquipSlot='back';
 capeCard.dataset.rainCapeBag=town.snapshot?.playerId??'';
 const capeIcon=document.createElement('div');capeIcon.className='bag-slot-art';
 const capeTitle=document.createElement('h4');capeTitle.textContent=SEWING_LABELS['rain-cape'];
 const capeState=document.createElement('p');capeState.className='bag-slot-detail';
 const capeButton=document.createElement('button');
 capeButton.type='button';capeButton.className='bag-equip-action';
 capeButton.textContent='Style cape';capeButton.onclick=openCape;
 capeCard.append(capeIcon,capeTitle,capeState,capeButton);
 paintRainCapeBag(capeCard,town);
 bindBagClothing(capeCard,town,'rain cape',confirmed=>{
  const cape=confirmed?.cape;
  return cape?.collectedAt==null?null:{worn:cape.wear,toggle:{kind:'style-cape',dye:cape.dye,wear:!cape.wear}};
 });
 const shirtCard=document.createElement('li');
 shirtCard.className='bag-slot tailoring-bag';
 shirtCard.dataset.bagEquipSlot='shirt';
 shirtCard.dataset.marketShirtBag=town.snapshot?.playerId??'';
 const shirtArt=document.createElement('div');shirtArt.className='bag-slot-art';
 const shirtIcon=document.createElement('img');shirtIcon.src=MARKET_SHIRT_ICON;shirtIcon.alt='';
 shirtArt.append(shirtIcon);
 const shirtTitle=document.createElement('h4');shirtTitle.textContent=MARKET_SHIRT_NAME;
 const shirtColor=document.createElement('p');shirtColor.className='bag-slot-detail';shirtColor.dataset.shirtColor='';
 shirtCard.append(shirtArt,shirtTitle,shirtColor);
 paintMarketShirtBag(shirtCard,town);
 bindBagClothing(shirtCard,town,MARKET_SHIRT_NAME,confirmed=>{
  const shirt=confirmed?.shirt;
  return shirt?.collectedAt==null?null:{worn:shirt.wear,toggle:{kind:'wear-shirt',wear:!shirt.wear}};
 },true);
 appendDyeRoute(shirtCard,'shirt');
 const trousersCard=document.createElement('li');
 trousersCard.className='bag-slot tailoring-bag';
 trousersCard.dataset.bagEquipSlot='legs';
 trousersCard.dataset.workTrousersBag=town.snapshot?.playerId??'';
 const trousersArt=document.createElement('div');trousersArt.className='bag-slot-art';
 const trousersImage=document.createElement('img');trousersImage.src=trousersIcon('slate');trousersImage.alt='';
 trousersArt.append(trousersImage);
 const trousersTitle=document.createElement('h4');trousersTitle.textContent=TROUSERS_NAME;
 const trousersColor=document.createElement('p');trousersColor.className='bag-slot-detail';trousersColor.dataset.trousersColor='';
 trousersCard.append(trousersArt,trousersTitle,trousersColor);
 paintTrousersBag(trousersCard,town);
 bindBagClothing(trousersCard,town,TROUSERS_NAME,confirmed=>{
  const trousers=confirmed?.trousers;
  return trousers?.collectedAt==null?null:{worn:trousers.wear,toggle:{kind:'wear-trousers',wear:!trousers.wear}};
 },true);
 appendDyeRoute(trousersCard,'trousers');
 const glovesCard=document.createElement('li');
 glovesCard.className='bag-slot tailoring-bag';
 glovesCard.dataset.bagEquipSlot='hands';
 glovesCard.dataset.copperworkGlovesBag=town.snapshot?.playerId??'';
 const glovesArt=document.createElement('div');glovesArt.className='bag-slot-art';
 const glovesImage=document.createElement('img');glovesImage.src=gloveIcon('saddle');glovesImage.alt='';
 glovesArt.append(glovesImage);
 const glovesTitle=document.createElement('h4');glovesTitle.textContent=GLOVES_NAME;
 const glovesColor=document.createElement('p');glovesColor.className='bag-slot-detail';glovesColor.dataset.glovesColor='';
 glovesCard.append(glovesArt,glovesTitle,glovesColor);
 paintGlovesBag(glovesCard,town);
 bindBagClothing(glovesCard,town,GLOVES_NAME,confirmed=>{
  const gloves=confirmed?.gloves;
  return gloves?.collectedAt==null?null:{worn:gloves.wear,toggle:{kind:'wear-gloves',wear:!gloves.wear}};
 },true);
 appendDyeRoute(glovesCard,'gloves');
 const apronCard=document.createElement('li');
 apronCard.className='bag-slot tailoring-bag';
 apronCard.dataset.bagEquipSlot='coat';
 apronCard.dataset.catalogApronBag='';
 const apronArt=document.createElement('div');apronArt.className='bag-slot-art';
 apronArt.append(workshopCoatIcon('catalog-apron'));
 const apronTitle=document.createElement('h4');apronTitle.textContent=APRON_NAME;
 const apronDetail=document.createElement('p');apronDetail.className='bag-slot-detail';
 apronCard.append(apronArt,apronTitle,apronDetail);
 const paintApron=()=>{
  const snapshot=town.snapshot;
  const live=snapshot&&snapshot.playerId===owner?snapshot.tailoring:null;
  const hidden=live?.apron?.collectedAt==null;
  if(apronCard.hidden!==hidden)apronCard.hidden=hidden;
  const description=live?.coat?.wear?'Wearing this will pack the Workshop coat.':'Honey canvas · Cosmetic coat layer';
  if(apronDetail.textContent!==description)apronDetail.textContent=description;
 };
 paintApron();
 apronCard.addEventListener('confirmed-bag-clothing',paintApron);
 bindBagClothing(apronCard,town,APRON_NAME,confirmed=>{
  const apron=confirmed?.apron;
  return apron?.collectedAt==null?null:{worn:apron.wear,toggle:{kind:'wear-apron',wear:!apron.wear}};
 },true);
 // Keep hidden cards ready for clothing collected in another tab.
 if(state.hanging?.collectedAt==null)return [card,capeCard,shirtCard,trousersCard,glovesCard,apronCard];
 const coatCard=document.createElement('li');
 coatCard.className='bag-slot tailoring-bag';
 coatCard.dataset.bagEquipSlot='coat';
 coatCard.dataset.workshopCoatBag=town.snapshot?.playerId??'';
 const coatIcon=document.createElement('div');coatIcon.className='bag-slot-art';
 const coatTitle=document.createElement('h4');coatTitle.textContent='Workshop coat';
 const coatState=document.createElement('p');coatState.className='bag-slot-detail';
 const coatButton=document.createElement('button');
 coatButton.type='button';coatButton.className='bag-equip-action';coatButton.textContent='Style workshop coat';
 coatButton.onclick=openCoat;
 coatCard.append(coatIcon,coatTitle,coatState,coatButton);
 paintWorkshopCoatBag(coatCard,town);
 bindBagClothing(coatCard,town,'workshop coat',confirmed=>{
  const coat=confirmed?.coat;
  return coat?.collectedAt==null?null:{worn:coat.wear,toggle:{kind:'style-coat',dye:coat.dye,wear:!coat.wear}};
 });
 return [card,coatCard,capeCard,shirtCard,trousersCard,glovesCard,apronCard];
}

function paintWorkshopCoatBag(card:HTMLElement,town:TownClient){
 const coat=town.snapshot?.tailoring?.coat;
 card.hidden=coat?.collectedAt==null||card.dataset.workshopCoatBag!==town.snapshot?.playerId;
 if(card.hidden||!coat)return;
 const swatch=WORKSHOP_COAT_PALETTES[coat.dye];
 const replaced=town.snapshot?.tailoring?.apron?.wear?' · Wearing this packs the Catalog Apron.':'';
 const label=swatch.label+(coat.wear?' · Worn':' · Packed')+replaced;
 if(card.querySelector('p')?.textContent===label)return;
 card.querySelector('.bag-slot-art')?.replaceChildren(workshopCoatIcon(coat.dye));
 card.querySelector('p')!.textContent=label;
}
function paintRainCapeBag(card:HTMLElement,town:TownClient){
 const cape=town.snapshot?.tailoring?.cape;
 card.hidden=cape?.collectedAt==null||card.dataset.rainCapeBag!==town.snapshot?.playerId;
 if(card.hidden||!cape)return;
 const label=CAPE_PALETTES[cape.dye].name+(cape.wear?' · Worn':' · Packed');
 if(card.querySelector('p')?.textContent===label)return;
 card.querySelector('.bag-slot-art')?.replaceChildren(rainCapeIcon(cape.dye));
 card.querySelector('p')!.textContent=label;
}

function paintMarketShirtBag(card:HTMLElement,town:TownClient){
 const shirt=town.snapshot?.tailoring?.shirt;
 card.hidden=shirt?.collectedAt==null||card.dataset.marketShirtBag!==town.snapshot?.playerId;
 if(card.hidden||!shirt)return;
 const dye=savedShirtDye(shirt);
 const icon=card.querySelector('img');
 if(icon?.getAttribute('src')!==shirtIcon(dye))icon?.setAttribute('src',shirtIcon(dye));
 const label=card.querySelector('[data-shirt-color]');
 if(label&&label.textContent!==MARKET_SHIRT_COLORS[dye].name)label.textContent=MARKET_SHIRT_COLORS[dye].name;
}

function paintTrousersBag(card:HTMLElement,town:TownClient){
 const trousers=town.snapshot?.tailoring?.trousers;
 card.hidden=trousers?.collectedAt==null||card.dataset.workTrousersBag!==town.snapshot?.playerId;
 if(card.hidden||!trousers)return;
 const icon=card.querySelector('img');
 if(icon?.getAttribute('src')!==trousersIcon(trousers.dye))icon?.setAttribute('src',trousersIcon(trousers.dye));
 const label=card.querySelector('[data-trousers-color]');
 if(label&&label.textContent!==TROUSERS_COLORS[trousers.dye])label.textContent=TROUSERS_COLORS[trousers.dye];
}

function paintGlovesBag(card:HTMLElement,town:TownClient){
 const gloves=town.snapshot?.tailoring?.gloves;
 card.hidden=gloves?.collectedAt==null||card.dataset.copperworkGlovesBag!==town.snapshot?.playerId;
 if(card.hidden||!gloves)return;
 const icon=card.querySelector('img');
 if(icon?.getAttribute('src')!==gloveIcon(gloves.dye))icon?.setAttribute('src',gloveIcon(gloves.dye));
 const label=card.querySelector('[data-gloves-color]');
 if(label&&label.textContent!==GLOVE_COLORS[gloves.dye])label.textContent=GLOVE_COLORS[gloves.dye];
}

export function refreshSewnClothing(body:HTMLElement,town:TownClient){
 const card=body.querySelector<HTMLElement>('[data-workshop-coat-bag]');
 if(card)paintWorkshopCoatBag(card,town);
 const cape=body.querySelector<HTMLElement>('[data-rain-cape-bag]');
 if(cape)paintRainCapeBag(cape,town);
 const shirt=body.querySelector<HTMLElement>('[data-market-shirt-bag]');
 if(shirt)paintMarketShirtBag(shirt,town);
 const trousers=body.querySelector<HTMLElement>('[data-work-trousers-bag]');
 if(trousers)paintTrousersBag(trousers,town);
 const gloves=body.querySelector<HTMLElement>('[data-copperwork-gloves-bag]');
 if(gloves)paintGlovesBag(gloves,town);
 for(const clothing of body.querySelectorAll('[data-workshop-coat-bag],[data-tailoring-bag],[data-rain-cape-bag],[data-market-shirt-bag],[data-work-trousers-bag],[data-copperwork-gloves-bag],[data-catalog-apron-bag]'))clothing.dispatchEvent(new Event('confirmed-bag-clothing'));
 body.querySelector('.clothing-fitting')?.dispatchEvent(new Event('confirmed-fit'));
}

export function refreshSewingJournal(body:HTMLElement,town:TownClient){
 const section=body.querySelector<HTMLElement>('[data-sewing-journal]');
 const snapshot=town.snapshot;
 if(!section||!snapshot||section.dataset.sewingJournal!==snapshot.playerId)return;
 const order=snapshot.tailoring;
 const job=sewingJob(order);
 const field=town.fieldView?.playerId===snapshot.playerId?fieldSewingOrder(town.fieldView.state):null;
 const current=job??field;
 section.hidden=!current;
 if(!current)return;
 const title=section.querySelector('h3')!,note=section.querySelector('p')!;
 const label=job?SEWING_LABELS[job.kind]:field!.name;
 if(title.textContent!==label)title.textContent=label;
 paintJournalOrder(note,current.readyAt,town.serverNow(),'Ready to collect at the sewing table.');
}

export function sewingJournal(body:HTMLElement,town:TownClient,walk:()=>void,walkLabel='Walk to sewing table'){
 const snapshot=town.snapshot;
 if(!snapshot||snapshot.tailoring===undefined)return;
 const section=document.createElement('section');section.className='journal-ready-return';section.dataset.sewingJournal=snapshot.playerId;section.dataset.tradeOrder='';
 const title=document.createElement('h3'),note=document.createElement('p');note.role='status';
 const button=document.createElement('button');button.type='button';button.className='destination';
 button.textContent=walkLabel;button.onclick=walk;
 section.append(title,note,button);body.append(section);
 refreshSewingJournal(body,town);
 // Choose the initial position only. A deadline must not move a focused card.
 if(note.dataset.orderDeadline==='ready')body.insertBefore(section,body.querySelector('[data-journal-guidance]'));
}


export function showWorkshopCoat(host:Host,town:TownClient){
 showFitting(host,town,'coat');
}

export function showCape(host:Host,town:TownClient){
 showFitting(host,town,'cape');
}

function showFitting(host:Host,town:TownClient,item:'coat'|'cape'){
 const isCape=item==='cape';
 const name=isCape?SEWING_LABELS['rain-cape']:'Workshop coat';
 const snapshot=town.snapshot;
 const player=snapshot?.playerId;
 const initial=snapshot?.tailoring?.[item];
 if(!player||!snapshot||initial?.collectedAt==null)return;
 host.open(name);

 const section=document.createElement('section');section.className='sewing-order clothing-fitting '+(isCape?'cape-fitting':'coat-fitting');
 const image=kerchiefPreview(host.look());image.element.classList.add('sewing-preview');
 const status=document.createElement('p');status.className='sewing-note';status.role='status';
 const examples=document.createElement('div');examples.className='coat-examples';
 const swatch=document.createElement('span');swatch.className='coat-swatch';
 swatch.setAttribute('aria-hidden','true');
 examples.append(image.element,swatch);
 const note=document.createElement('p');note.className='coat-fit-note';
 const label=document.createElement('label');label.className='coat-color';label.textContent=isCape?'Cape color':'Coat color';
 const colors=document.createElement('select');
 label.htmlFor=colors.id=isCape?'cape-color':'workshop-coat-color';
 if(isCape){
  for(const dye of CAPE_COLORS)colors.append(new Option(CAPE_PALETTES[dye].name,dye));
 }else{
  for(const dye of WORKSHOP_COAT_DYES)colors.append(new Option(WORKSHOP_COAT_PALETTES[dye].label,dye));
 }
 colors.value=initial.dye;
 label.append(colors);
 const wearLabel=document.createElement('label');wearLabel.className='sewing-wear';
 const wear=document.createElement('input');wear.type='checkbox';wear.checked=initial.wear;
 wearLabel.htmlFor=wear.id=isCape?'wear-rain-cape':'wear-workshop-coat';
 wearLabel.append(wear,isCape?' Wear rain cape':' Wear workshop coat');
 const save=document.createElement('button');save.type='button';save.className='destination';
 const controls=document.createElement('div');controls.className='sewing-controls';controls.append(label,wearLabel,save);
 section.append(examples,note,controls,status);host.body.append(section);

 let busy=false;
 let confirmed=initial;
 let shownRevision=snapshot.workshop.revision;
 const present=()=>section.isConnected&&town.snapshot?.playerId===player;
 const coatColor=():WorkshopCoatDye=>validWorkshopCoatDye(colors.value)?colors.value:'reed';
 const capeColor=():CapeColor=>validCapeColor(colors.value)?colors.value:'storm';
 function render(){
  const order=town.snapshot?.tailoring;
  const saved=order?.[item];
  if(!present()||!saved)return;
  const vest=host.armor();
  const dye=isCape?capeColor():coatColor();
  const coat=isCape?wornWorkshopOuterwear(order):coatColor();
  const cape=isCape?capeColor():wornRainCape(order?.cape);
  image.paint(order?.worn??'none',vest?.armor??null,order?.tie??'knot',vest?.finish,order?.goldEdge===true,coat,cape);
  const colorName=isCape?CAPE_PALETTES[capeColor()].name:WORKSHOP_COAT_PALETTES[coatColor()].label;
  image.element.setAttribute('aria-label',colorName+' '+name+' preview');
  if(swatch.dataset.coatDye!==dye){
   swatch.dataset.coatDye=dye;
   swatch.replaceChildren(isCape?rainCapeIcon(capeColor()):workshopCoatIcon(coatColor()));
  }
  note.textContent=(wear.checked?'Wearing preview':'Preview only · your '+item+' will stay packed')+
   (isCape?' · Fits with a coat, armor and kerchief.':' · Fits under armor.')+
   (!isCape&&wear.checked&&order?.apron?.wear?' The apron will go back into Bag.':'');
  const retry=town.tailoringRetryAvailable;
  colors.disabled=wear.disabled=busy||town.isSaving||town.retryAvailable;
  save.textContent=retry?'Retry sewing request':'Save '+item;
  save.disabled=busy||town.isSaving||(!retry&&(town.retryAvailable||dye===saved.dye&&wear.checked===saved.wear));
 }
 function sync(){
  const current=town.snapshot;
  const coat=current?.tailoring?.[item];
  if(!present()||!current||!coat)return;
  if(coat.dye!==confirmed.dye||coat.wear!==confirmed.wear){
   colors.value=coat.dye;
   wear.checked=coat.wear;
   if(!busy)status.textContent='The '+item+' changed in another tab. Review the updated fit.';
  }
  confirmed=coat;
  shownRevision=current.workshop.revision;
  render();
 }
 async function apply(){
  if(!present()||save.disabled||!town.snapshot)return;
  const action:TailoringAction|null=town.tailoringRetryAvailable?null:isCape?
   {kind:'style-cape',dye:capeColor(),wear:wear.checked}:
   {kind:'style-coat',dye:coatColor(),wear:wear.checked};
  busy=true;status.textContent='Saving '+item+'…';render();
  try{
   const result=await town.saveTailoring(action,shownRevision,present);
   if(present())status.textContent=result.message;
  }catch(error){
   if(present())status.textContent=error instanceof Error?error.message:'The '+item+' could not be confirmed.';
  }finally{busy=false;render();}
 }
 section.addEventListener('confirmed-fit',sync);
 colors.onchange=wear.onchange=render;
 save.onclick=()=>void apply();
 render();
}
