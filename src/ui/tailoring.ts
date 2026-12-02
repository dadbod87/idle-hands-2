import {showEquippedGear} from './bag-equipment-tray.ts';
import {NOTICE_HANGING} from '../game/home-keepsake.ts';
import {itemOrigin,originLabel} from './item-origin.ts';
import {WORKSHOP_COAT_COST,WORKSHOP_COAT_DYES,WORKSHOP_COAT_MS,WORKSHOP_COAT_PALETTES,wornWorkshopCoat,validWorkshopCoatDye,type WorkshopCoatDye} from '../game/workshop-coat.ts';
import {kerchiefDyePicker,kerchiefIcon,kerchiefPreview,workshopCoatIcon,type OutfitLook} from './kerchief-preview.ts';
import {NOTICE_HANGING_COST,NOTICE_HANGING_MS,SEWING_LABELS,ownsNoticeHanging,EDGING_COST,TAILOR_COST,TAILOR_MS,savedKerchiefDye,sewingJob,sewingReady,tailoringRank,type Tailoring,type TailoringAction} from '../game/tailoring.ts';
import {FINISHING_MS} from '../game/trade-practice.ts';
import {KERCHIEF_COLORS,KERCHIEF_TIE_NAMES,type KerchiefDye,type KerchiefTie,type WornArmor} from '../game/field-appearance.ts';
import type {TownClient} from './town-client.ts';
import './tailoring.css';

type Host={open:(title:string)=>void;body:HTMLElement;atTable:()=>boolean;cue:()=>void;look:()=>OutfitLook;armor:()=>WornArmor|null;walkToSupplies:()=>void};
export function showTailoring(host:Host,town:TownClient,fromBag=false){
 const player=town.snapshot?.playerId;
 if(!player||town.snapshot?.tailoring===undefined||!fromBag&&!host.atTable())return;
 if(fromBag&&town.snapshot?.tailoring?.collectedAt==null)return;
 host.open(fromBag?'Style kerchief':'Sewing table');
 const section=document.createElement('section');section.className='sewing-order';
 host.body.append(section);
 const image=kerchiefPreview(host.look());image.element.classList.add('sewing-preview');image.element.style.display='none';
 const detail=document.createElement('p');
 const rank=document.createElement('p');rank.className='sewing-rank';
 const clock=document.createElement('p');clock.className='sewing-clock';
 const controls=document.createElement('div');controls.className='sewing-controls';
 const work=document.createElement('div');work.className='sewing-controls';
 const status=document.createElement('p');status.role='status';status.className='sewing-note';
 section.append(rank,work,clock,status,image.element,detail,controls);
 let busy=false,shownRevision=-1,shownStage='',workKey='',timer=0;
 let draft:{dye:KerchiefDye;tie:KerchiefTie;wear:boolean;goldEdge:boolean}|undefined;
 const present=()=>section.isConnected&&town.snapshot?.tailoring!==undefined&&town.snapshot.playerId===player&&(fromBag||host.atTable());
 const button=(label:string,action:TailoringAction|null)=>{
  const control=document.createElement('button');control.type='button';control.className='destination';control.textContent=label;
  control.onclick=()=>void save(action);
  control.disabled=busy||town.isSaving;
  return control;
 };
 const suppliesLink=(cost:number)=>{
  const row=document.createElement('div');row.className='sewing-controls';
  const note=document.createElement('p');note.textContent='Bring '+cost+' Supplies to start.';
  const link=document.createElement('button');link.type='button';link.className='destination';link.textContent='Walk to Supply depot';
  link.onclick=host.walkToSupplies;row.append(note,link);return row;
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
  const job=sewingJob(state);
  const ready=sewingReady(state,town.serverNow());
  const stage=!state?'start':state.collectedAt===null?(ready?'collect':'wait'):'dye';
  if(job&&!ready&&!fromBag){
   const label=SEWING_LABELS[job.kind]+' ready in '+displayTime(job.readyAt-Math.max(job.startedAt,town.serverNow()));
   if(clock.textContent!==label)clock.textContent=label;
  }else if(clock.textContent)clock.textContent='';

  const newWorkKey=[fromBag,stage,ready,job?.kind,state?.edging?.collectedAt,state?.hanging?.collectedAt,state?.coat?.collectedAt,snapshot.workshop.revision,town.retryAvailable,town.isSaving,busy].join(':');
  if(newWorkKey!==workKey){
   workKey=newWorkKey;
   work.replaceChildren();
   if(!fromBag&&stage==='dye'&&!state?.edging){
    const practice=button('Start gold edging · '+EDGING_COST+' Supplies · '+FINISHING_MS/60000+' min',{kind:'start-edging'});
    practice.disabled ||= snapshot.workshop.inventory.supplies<EDGING_COST||town.retryAvailable;
    work.append(practice);
    if(snapshot.workshop.inventory.supplies<EDGING_COST)work.append(suppliesLink(EDGING_COST));
   }else if(!fromBag&&stage==='dye'&&ready){
    const collect=job?.kind==='workshop-coat'?button('Collect workshop coat',{kind:'collect-coat'}):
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
     start.disabled ||= snapshot.workshop.inventory.supplies<WORKSHOP_COAT_COST||town.retryAvailable;
     card.append(start);
     if(snapshot.workshop.inventory.supplies<WORKSHOP_COAT_COST)card.append(suppliesLink(WORKSHOP_COAT_COST));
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
     start.disabled ||= snapshot.workshop.inventory.supplies<NOTICE_HANGING_COST||town.retryAvailable;
     card.append(start);
     if(snapshot.workshop.inventory.supplies<NOTICE_HANGING_COST)card.append(suppliesLink(NOTICE_HANGING_COST));
    }else note.textContent='Sewing in progress.';
    work.append(card);
   }
   if(town.tailoringRetryAvailable)work.append(button('Retry sewing request',null));
  }
  if(stage===shownStage&&shownRevision===snapshot.workshop.revision)return;
  shownStage=stage;shownRevision=snapshot.workshop.revision;
  controls.replaceChildren();
  rank.textContent='Tailoring · Rank '+tailoringRank(state);
  if(stage==='start'){
   detail.textContent=TAILOR_COST+' unit of Supplies · '+TAILOR_MS/60000+' minutes';
   const begin=button('Make a trail kerchief',{kind:'start'});
   begin.disabled ||= snapshot.workshop.inventory.supplies<TAILOR_COST||town.retryAvailable;
   controls.append(begin);
   if(snapshot.workshop.inventory.supplies<TAILOR_COST)controls.append(suppliesLink(TAILOR_COST));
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
    image.paint(dye??'none',vest?.armor??null,picker.tie(),vest?.finish,edge.checked,wornWorkshopCoat(state?.coat));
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
  busy=true;
  for(const control of section.querySelectorAll<HTMLButtonElement|HTMLSelectElement|HTMLInputElement>('button,select,input'))control.disabled=true;
  try{
   const result=await town.saveTailoring(action,shownRevision,present);
   if(!present())return;
   status.textContent=result.message;
   if(result.ok&&action?.kind==='style')draft=undefined;
   if(result.ok&&(action?.kind==='collect'||action?.kind==='collect-edging'||action?.kind==='collect-hanging'||action?.kind==='collect-coat'))host.cue();
  }catch(error){if(present())status.textContent=error instanceof Error?error.message:'The last sewing request is unresolved.';}
  finally{busy=false;shownStage='';workKey='';render();}
 }
 const tick=()=>{
  if(!present())return;
  render();
  timer=window.setTimeout(tick,500);
 };
 tick();
}

function bindBagClothing(
 card:HTMLElement,town:TownClient,name:string,
 fit:(order:Tailoring|undefined|null)=>{worn:boolean;toggle:TailoringAction}|null,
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
  toggle.textContent=(current?.worn?'Pack ':'Wear ')+name;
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

export function tailoringBagCards(town:TownClient,open:()=>void,openCoat:()=>void){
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
 if(state.hanging?.collectedAt==null)return [card];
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
 return [card,coatCard];
}

function paintWorkshopCoatBag(card:HTMLElement,town:TownClient){
 const coat=town.snapshot?.tailoring?.coat;
 card.hidden=coat?.collectedAt==null||card.dataset.workshopCoatBag!==town.snapshot?.playerId;
 if(card.hidden||!coat)return;
 const swatch=WORKSHOP_COAT_PALETTES[coat.dye];
 const label=swatch.label+(coat.wear?' · Worn':' · Packed');
 if(card.querySelector('p')?.textContent===label)return;
 card.querySelector('.bag-slot-art')?.replaceChildren(workshopCoatIcon(coat.dye));
 card.querySelector('p')!.textContent=label;
}
export function refreshWorkshopCoat(body:HTMLElement,town:TownClient){
 const card=body.querySelector<HTMLElement>('[data-workshop-coat-bag]');
 if(card)paintWorkshopCoatBag(card,town);
 for(const clothing of body.querySelectorAll('[data-workshop-coat-bag],[data-tailoring-bag]'))clothing.dispatchEvent(new Event('confirmed-bag-clothing'));
 body.querySelector('.coat-fitting')?.dispatchEvent(new Event('confirmed-coat'));
}

export function refreshSewingJournal(body:HTMLElement,town:TownClient){
 const section=body.querySelector<HTMLElement>('[data-sewing-journal]');
 const snapshot=town.snapshot;
 if(!section||!snapshot||section.dataset.sewingJournal!==snapshot.playerId)return;
 const order=snapshot.tailoring;
 const job=sewingJob(order);
 section.hidden=!job;
 if(!job)return;
 const title=section.querySelector('h3')!,note=section.querySelector('p')!;
 const label=SEWING_LABELS[job.kind];
 const message=sewingReady(order,town.serverNow())?'Ready to collect at the sewing table.':'Sewing in progress.';
 if(title.textContent!==label)title.textContent=label;
 if(note.textContent!==message)note.textContent=message;
}

export function sewingJournal(body:HTMLElement,town:TownClient,walk:()=>void,walkLabel='Walk to sewing table'){
 const snapshot=town.snapshot;
 if(!snapshot||snapshot.tailoring===undefined)return;
 const section=document.createElement('section');section.className='journal-ready-return';section.dataset.sewingJournal=snapshot.playerId;
 const title=document.createElement('h3'),note=document.createElement('p');note.role='status';
 const button=document.createElement('button');button.type='button';button.className='destination';
 button.textContent=walkLabel;button.onclick=walk;
 section.append(title,note,button);body.append(section);
 refreshSewingJournal(body,town);
}

export function showWorkshopCoat(host:Host,town:TownClient){
 const snapshot=town.snapshot;
 const player=snapshot?.playerId;
 const initial=snapshot?.tailoring?.coat;
 if(!player||!snapshot||initial?.collectedAt==null)return;
 host.open('Workshop coat');

 const section=document.createElement('section');section.className='sewing-order coat-fitting';
 const image=kerchiefPreview(host.look());image.element.classList.add('sewing-preview');
 const status=document.createElement('p');status.className='sewing-note';status.role='status';
 const examples=document.createElement('div');examples.className='coat-examples';
 const swatch=document.createElement('span');swatch.className='coat-swatch';
 swatch.setAttribute('aria-hidden','true');
 examples.append(image.element,swatch);
 const note=document.createElement('p');note.className='coat-fit-note';
 const label=document.createElement('label');label.className='coat-color';label.textContent='Coat color';
 const colors=document.createElement('select');
 label.htmlFor=colors.id='workshop-coat-color';
 for(const dye of WORKSHOP_COAT_DYES)colors.append(new Option(WORKSHOP_COAT_PALETTES[dye].label,dye));
 colors.value=initial.dye;
 label.append(colors);
 const wearLabel=document.createElement('label');wearLabel.className='sewing-wear';
 const wear=document.createElement('input');wear.type='checkbox';wear.checked=initial.wear;
 wearLabel.htmlFor=wear.id='wear-workshop-coat';
 wearLabel.append(wear,' Wear workshop coat');
 const save=document.createElement('button');save.type='button';save.className='destination';
 const controls=document.createElement('div');controls.className='sewing-controls';controls.append(label,wearLabel,save);
 section.append(examples,note,controls,status);host.body.append(section);

 let busy=false;
 let confirmed=initial;
 let shownRevision=snapshot.workshop.revision;
 const present=()=>section.isConnected&&town.snapshot?.playerId===player;
 const color=():WorkshopCoatDye=>validWorkshopCoatDye(colors.value)?colors.value:'reed';
 function render(){
  const order=town.snapshot?.tailoring;
  const saved=order?.coat;
  if(!present()||!saved)return;
  const vest=host.armor();
  const dye=color();
  image.paint(order?.worn??'none',vest?.armor??null,order?.tie??'knot',vest?.finish,order?.goldEdge===true,dye);
  image.element.setAttribute('aria-label',WORKSHOP_COAT_PALETTES[dye].label+' workshop coat preview');
  if(swatch.dataset.coatDye!==dye){swatch.dataset.coatDye=dye;swatch.replaceChildren(workshopCoatIcon(dye));}
  note.textContent=(wear.checked?'Wearing preview':'Preview only · your coat will stay packed')+' · Fits under armor.';
  const retry=town.tailoringRetryAvailable;
  colors.disabled=wear.disabled=busy||town.isSaving||town.retryAvailable;
  save.textContent=retry?'Retry sewing request':'Save coat';
  save.disabled=busy||town.isSaving||(!retry&&(town.retryAvailable||dye===saved.dye&&wear.checked===saved.wear));
 }
 function sync(){
  const current=town.snapshot;
  const coat=current?.tailoring?.coat;
  if(!present()||!current||!coat)return;
  if(coat.dye!==confirmed.dye||coat.wear!==confirmed.wear){
   colors.value=coat.dye;
   wear.checked=coat.wear;
   if(!busy)status.textContent='The coat changed in another tab. Review the updated fit.';
  }
  confirmed=coat;
  shownRevision=current.workshop.revision;
  render();
 }
 async function apply(){
  if(!present()||save.disabled||!town.snapshot)return;
  const action=town.tailoringRetryAvailable?null:{kind:'style-coat' as const,dye:color(),wear:wear.checked};
  busy=true;status.textContent='Saving coat…';render();
  try{
   const result=await town.saveTailoring(action,shownRevision,present);
   if(present())status.textContent=result.message;
  }catch(error){
   if(present())status.textContent=error instanceof Error?error.message:'The coat could not be confirmed.';
  }finally{busy=false;render();}
 }
 section.addEventListener('confirmed-coat',sync);
 colors.onchange=wear.onchange=render;
 save.onclick=()=>void apply();
 render();
}
