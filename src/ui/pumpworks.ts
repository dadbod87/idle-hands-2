import {drawFit,type Cuff} from '../game/waxed-cuff.ts';
import {canDrawOnReed,snapReed} from '../game/spring-reed.ts';
import {badgeURL} from '../art/field-imprint.ts';
import {imprint,patterns,plateDie,names as dieNames} from '../game/field-imprint.ts';
import {engravingBench} from './engraving-bench.ts';
import {waterPress} from './water-press.ts';
import {paintShiftBell} from '../art/shift-bell.ts';
import {exposedCheek,ventSplash,rushCue,skimHint,OVERTIME_TIMING,overtimeStep,shiftTitle} from '../game/overtime.ts';
import {SockReview} from '../game/sock-review.ts';
import {drySocksCard} from './dry-socks.ts';
import {canSkim,stepRecovery,SluiceStep} from '../game/sluice-step.ts';
import {tradePracticeGuide} from './trade-lesson.ts';
import {contactAmount} from '../game/field-contact.ts';
import {fieldComparison,labelChange} from './field-comparison.ts';
import {FieldEffect} from '../art/field-effect.ts';
import {BIND_MANA,isBreezePreparation} from '../game/breeze-spells.ts';
import {FIELD_DRESSING_ART,FIELD_DRESSING_COST,FIELD_DRESSING_HEAL,FIELD_DRESSING_NAME,FIELD_DRESSING_TIME,isFieldDressingAction} from '../game/field-dressing.ts';
import {defensiveCast,isStormglassAction,STORMGLASS_COST,STORMGLASS_ORDER_MS,STORMGLASS_PROFILE} from '../game/stormglass-caster.ts';
import {isRepeaterAction,REPEATER_CAPACITY,REPEATER_COST,REPEATER_ORDER_MS,REPEATER_PROFILE,REPEATER_RELOAD_MS} from '../game/hedgerow-repeater.ts';
import {fieldEquipCue} from '../audio/world-sounds.ts';
import {PLATE_ART,PLATE_ARMOR,PLATE_COST,PLATE_HOUR,PLATE_NAME,PLATE_REFIT_COST,isPlateAction,nextPlateRefit,plateCanReplace} from '../game/sluicekeepers-plate.ts';
import {JERKIN_ART,JERKIN_NAME,JERKIN_COST,JERKIN_MEND_COST,JERKIN_ORDER_MS,isJerkinAction,nextJerkinMend,jerkinCanReplace} from '../game/hedgehide-jerkin.ts';
import {PIKE_COST,PIKE_ORDER_MS,PIKE_PROFILE} from '../game/ditch-keeper-pike.ts';
import {MAUL_COST,MAUL_ORDER_MS,MAUL_PROFILE} from '../game/gatekeeper-maul.ts';
import {BUCKLER_ART,BUCKLER_COST,BUCKLER_NAME,BUCKLER_ORDER_MS} from '../game/wicket-buckler.ts';
import {showEquippedGear} from './bag-equipment-tray.ts';
import {LANTERN_NAME,LANTERN_ICON,LANTERN_MS,LANTERN_MATERIALS,lanternReady,NIGHT_LANTERN_NAME,NIGHT_LANTERN_ART,NIGHT_LANTERN_COST,NIGHT_LANTERN_MS,isNightLanternAction} from '../game/field-lantern.ts';
import {ARMOR_MATERIAL_COST,armorCondition,armorConditionLabel,isJerkinCondition,isPlateCondition,armorWearHint,fieldConditionReadout,fieldConditionWarning,armorRepairsRemaining,canReplaceArmor,nextRepair,LOAN_CONDITION,RIVETED_CONDITION,type ArmorCondition} from '../game/armor-condition.ts';
import {weaponRecovery,type TrainingAction,trainingHealth,trainingMana} from '../game/adventurer-attributes.ts';
import {FINISHING_MS,finishingReady,tradePracticeLabel} from '../game/trade-practice.ts';
import {sharedFieldInputSchema,type SharedFieldInput,type SharedFieldReply,type SharedFieldView} from '../game/shared-field.ts';
import {weaponRankNotes,practiceReport,practiceRewards,learnedReach,practiceStatus,nextPumpworksPracticeBonus,PUMPWORKS_TRAINING_RANK,WEAPON_RANK_MARKS,WEAPON_SKILL_NAMES,weaponRank} from '../game/weapon-practice.ts';
import {FORGE_ORDER_MS,forgeReady} from '../game/forge-order.ts';
import {kerchiefDyePicker,kerchiefIcon,kerchiefPreview,type OutfitLook} from './kerchief-preview.ts';
import {armorArtName,KERCHIEF_COLORS,KERCHIEF_TIE_NAMES,VEST_FINISH_NAMES,VEST_FINISHES,type FieldArmor,type VestFinish} from '../game/field-appearance.ts';
import type {FieldCue} from '../audio/combat-cues.ts';
import {fieldReach,fieldReachLimit,isFieldWeapon,isTwoHandFit,twoHandedWeapon,BOW_STILL_RADIUS,BOW_TRACE_MS,ROD_SWEEP_MS,STAFF_PULSE_MS,equippedFieldWeapon,FIELD_WEAPONS,type BowDraw,type BowTrace,type FieldWeapon,type RodSweep,type StaffPulse} from '../game/field-weapons.ts';
import {
 armorContactOutcome,armorProtection,fieldArmor,equippedArmor,pendingForgeWork,satchelExpired,smithingRank,HOPPER_HEALTH,OATCAKE_HEAL,PADDED_VEST_ARMOR,PUMPWORKS_KEY,readPumpworks,savePumpworks,
 type PumpworksState,type PumpworksAction,type PumpworksPlace, fieldArmorFinish } from '../game/pumpworks.ts';
import {
 canWindRod,ROD_WIND_BACK_MS,canQueueHopper,resolveHopperQueue,type HopperQueue,braceForHopper,freshHopper,hopperLeash,hopperNotices,retreatHopper,hopperOpen,inPracticeReach,practiceReachHint,pushHopper,
 hopperWindow,hopperFlank,stepHopper,swingFieldWeapon,patrolHopper,FIELD_IMPACT_MS,type FieldImpact,type HopperMotion,
} from '../game/pumpworks-chase.ts';
import {PRACTICE_BELL} from '../game/pumpworks-room.ts';
import type {Point} from '../game/world.ts';
import {paintJournalOrder} from './journal-order.ts';
import {allowSecondaryTouch} from './secondary-touch.ts';
import './pumpworks.css';

const EQUIPMENT={
 plate:{name:PLATE_NAME,art:PLATE_ART,description:PLATE_ARMOR+' Armor · Best against heavy hits.',equip:'equip-plate',pack:'pack-plate'},
 stormglass:{name:STORMGLASS_PROFILE.name,art:STORMGLASS_PROFILE.art,description:'Two hands · Ground softens a pressure burst in Lower Pumpworks.',equip:'equip-stormglass',pack:'pack-stormglass'},
 repeater:{name:REPEATER_PROFILE.name,art:REPEATER_PROFILE.art,description:'Two hands · Three quick shots. Reload while moving.',equip:'equip-repeater',pack:'pack-repeater'},
 pike:{name:PIKE_PROFILE.name,art:PIKE_PROFILE.art,
  description:'Two hands · A thrust that works best from a step back.',equip:'equip-pike',pack:'pack-pike'},
 jerkin:{name:JERKIN_NAME,art:JERKIN_ART,description:'1 Armor · Light wear on glancing hits.',equip:'equip-jerkin',pack:'pack-jerkin'},
 maul:{name:MAUL_PROFILE.name,art:MAUL_PROFILE.art,
  description:'Two hands · A strong counter with a long recovery.',equip:'equip-maul',pack:'pack-maul'},
 rod:{name:FIELD_WEAPONS.rod.name,art:FIELD_WEAPONS.rod.art,
  description:'Strong counter.',equip:'equip',pack:'pack'},
 bow:{name:FIELD_WEAPONS.bow.name,art:FIELD_WEAPONS.bow.art,
  description:'Stand still to draw.',equip:'equip-bow',pack:'pack-bow'},
 staff:{name:FIELD_WEAPONS.staff.name,art:FIELD_WEAPONS.staff.art,
  description:'Cast a pulse from midrange.',equip:'equip-staff',pack:'pack-staff'},
 blade:{name:FIELD_WEAPONS.blade.name,art:FIELD_WEAPONS.blade.art,
  description:'Quick, close strokes.',equip:'equip-blade',pack:'pack-blade'},
 vest:{name:'Padded vest',art:'/art/pumpworks/padded-vest.svg',
  description:PADDED_VEST_ARMOR+' Armor · Reduces unbraced hits.',equip:'equip-vest',pack:'pack-vest'},
 riveted:{name:'Riveted vest',art:'/art/pumpworks/riveted-vest.svg',
  description:'Armor '+PADDED_VEST_ARMOR+' · Riveted finish.',equip:'equip-riveted',pack:'pack-riveted'},
} as const;
const attackUnits=new Intl.NumberFormat('en',{maximumFractionDigits:2});

type Host={
 cuff:()=>Cuff|null;
 steering:()=>Point;
 stepStarted:()=>void;
 body:HTMLElement;
 hud:HTMLElement;
 controls:HTMLElement;
 combat:()=>{inRoom:boolean;able:boolean;position:Point};
 wakeFrame:()=>void;
 cue:(cue:FieldCue)=>void;
 open:(title:string)=>void;
 atStation:(place:PumpworksPlace)=>boolean;
 equipment:(item?:string)=>void;
 dressing?:{inDepths:()=>boolean|undefined;status:()=>string;use:()=>void};
 platePattern?:()=>boolean;
 repeaterPattern?:()=>boolean;
 stormglassPattern?:()=>boolean;
 garmentPractice?:()=>number;
 jerkinPattern?:()=>{learned:boolean;sewingBusy:boolean};
 armorService:(armor:FieldArmor)=>{label:string;open:()=>void};
 lowerArmorCondition?:()=>ArmorCondition|undefined;
 look:()=>OutfitLook;
 reward:()=>void;
 forgeReminder:(ready:boolean)=>void;
 moveToBed:()=>void;
 walkToBedExit:()=>void;
 findSatchel:()=>void;
 update:(state:ReturnType<typeof readPumpworks>)=>void;
 feedback:(message:string)=>void;
};

const titles:Partial<Record<PumpworksPlace,string>>={
 locker:'Survey locker',forge:'Dry-side forge',bench:'Dry bench',bed:'Boarding-house bed',
 cache:'Lost property shelf',desk:'Inspection desk','sewing-table':JERKIN_NAME,
};
function paragraph(text:string){
 const p=document.createElement('p');p.textContent=text;return p;
}
function shortCountdown(milliseconds:number){
 const seconds=Math.ceil(milliseconds/1000);
 return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
}
function meter(label:string,value:number,max:number){
 const line=document.createElement('label');
 const title=document.createElement('span');title.textContent=label+' '+value+' / '+max;
 const progress=document.createElement('progress');
 progress.value=value;progress.max=max;
 line.append(title,progress);
 return line;
}

type RemoteField={
 view:()=>SharedFieldView|null; now:()=>number;
 ready:()=>boolean; beforeInput:()=>Promise<void>;
 materials:()=>{scrap:number;supplies:number;pine:number}; downstairs:()=>boolean;
 send:(input:SharedFieldInput)=>Promise<SharedFieldReply>;
};
export function createPumpworks(host:Host,storage:Pick<Storage,'getItem'|'setItem'>,remote?:RemoteField){
 let record=readPumpworks(remote?{getItem:()=>null}:storage);
 const wallNow=remote?.now??Date.now;
 function watchSatchelDeadline(element:HTMLElement,deadline:number|undefined,update:()=>void,live=false){
  if(deadline===undefined||deadline<=wallNow())return;
  const delay=(left:number)=>Math.min(live?1000:30*60_000,Math.max(1,Math.ceil(left)));
  const check=()=>{
   if(!element.isConnected||current()?.satchelRecoverBy!==deadline)return;
   const left=deadline-wallNow();
   if(live||left<=0)update();
   if(left>0)window.setTimeout(check,delay(left));
  };
  window.setTimeout(check,delay(deadline-wallNow()));
 }
 let busy=false;
 let hopper=freshHopper();
 const stride=new SluiceStep(()=>current()?.training);
 const laundry=new SockReview();
 let queued:HopperQueue|null=null;
 let impact:FieldImpact|null=null;
 let draw:BowDraw|null=null;
 let shot:BowTrace|null=null;
 let sweep:RodSweep|null=null;
 let pulse:StaffPulse|null=null;
 let priorAt=0;
 let browserPaused=false;
 let windowUnfocused=false;
 let retryAt=0;
 let practiceReadyAt=0;
 let renderedControls='';
 const fieldStatus=document.createElement('span');
 fieldStatus.className='pump-control-status';
 const enemyMeter=document.createElement('meter');
 enemyMeter.className='pump-enemy-meter';
 enemyMeter.max=HOPPER_HEALTH;enemyMeter.hidden=true;
 enemyMeter.setAttribute('aria-label','Silt hopper health');
 const fieldReadout=document.createElement('div');fieldReadout.className='pump-readout';
 const armorAlert=document.createElement('span');
 armorAlert.className='pump-condition-alert';armorAlert.setAttribute('role','status');
 let priorArmorStage='none';
 fieldReadout.append(fieldStatus,enemyMeter,armorAlert);
 const worldHud=host.hud.parentElement!;
 const strikeButton=button('Strike',()=>strike());
 function startStep(){
  draw=null;
  queued=null;
  host.stepStarted();
  host.cue('quickstep');
  host.wakeFrame();
 }
 const stepButton=button('Step',()=>{
  const context=host.combat(),state=current();
  if(remote||browserPaused||windowUnfocused||!context.able||busy||!state?.fight||state.recovering||!hopperLeash(context.position))return;
  const now=performance.now(),steer=host.steering();
  if(stride.buffer(now,context.position,hopper,steer)){
   host.wakeFrame();return;
  }
  if(stride.start(now,context.position,hopper,steer))startStep();
 });
 stepButton.setAttribute('aria-keyshortcuts','Q');
 stepButton.title='Hold a direction to Step, or let go to sidestep a lunge. Keep running from splashes. During a warning you can tap up to 140 ms early.';
 stepButton.hidden=true;
 const braceButton=button('Brace',()=>brace());
 const oatcakeButton=button('Eat',()=>eat());
 const reloadButton=button('Reload',()=>reload());
 reloadButton.hidden=true;
 reloadButton.setAttribute('aria-keyshortcuts','R');
 reloadButton.title='Reload while moving. Taking a hit or bracing interrupts it.';
 const bolts=document.createElement('span');
 bolts.className='pump-mana';bolts.hidden=true;
 fieldReadout.append(bolts);
 strikeButton.setAttribute('aria-keyshortcuts','Space');
 braceButton.setAttribute('aria-keyshortcuts','Shift');
 oatcakeButton.setAttribute('aria-keyshortcuts','F');
 oatcakeButton.setAttribute('aria-label','Eat oatcake · +'+OATCAKE_HEAL+' health');
 for(const [action,label,key] of [[stepButton,'Step','Q'],[strikeButton,'Strike','Space'],[braceButton,'Brace','Shift'],[oatcakeButton,'Eat oatcake · +'+OATCAKE_HEAL+' health','F'],[reloadButton,'Reload','R']] as const){
  action.setAttribute('aria-label',label);
  allowSecondaryTouch(action);
  const hint=document.createElement('kbd');hint.setAttribute('aria-hidden','true');hint.textContent=key;
  action.append(hint);
 }
 const actionRow=document.createElement('div');actionRow.className='pump-action-row';
 actionRow.append(strikeButton,braceButton,stepButton,reloadButton,oatcakeButton);
 const current=()=>remote?remote.view()?.state??null:record.ok?record.state:null;
 const token=()=>remote?String(remote.view()?.state.revision??''):record.ok?record.raw:null;
 let forgeReminderTimer=0;
 let forgeJournalStatus:HTMLParagraphElement|null=null;
 function updateForgeReminder(){
  window.clearTimeout(forgeReminderTimer);
  const forge=pendingForgeWork(current()),now=wallNow(),ready=!!forge&&now>=forge.readyAt;
  host.forgeReminder(ready);
  if(forgeJournalStatus?.isConnected){
   if(forge){
    paintJournalOrder(forgeJournalStatus,forge.readyAt,now,'Ready to collect.');
   }else{
    forgeJournalStatus.closest('[data-forge-journal]')?.remove();
    forgeJournalStatus=null;
   }
  }else forgeJournalStatus=null;
  if(forge&&!ready){
   forgeReminderTimer=window.setTimeout(updateForgeReminder,Math.min(2_147_483_647,Math.max(50,forge.readyAt-now)));
  }
 }
 const refresh=()=>{record=readPumpworks(storage);updateForgeReminder();host.update(record);};
 updateForgeReminder();
 if(!remote)window.addEventListener('storage',event=>{if(event.key===PUMPWORKS_KEY||event.key===null)refresh();});
 const resetFrameClock=()=>{queued=null;stride.cancel();priorAt=0;};
 const pauseBrowser=()=>{browserPaused=true;resetFrameClock();};
 const wakeClock=()=>{
  resetFrameClock();
  if(host.combat().inRoom)host.wakeFrame();
 };
 const resumeBrowser=()=>{browserPaused=false;updateForgeReminder();wakeClock();};
 document.addEventListener('freeze',pauseBrowser);
 document.addEventListener('resume',resumeBrowser);
 document.addEventListener('visibilitychange',()=>{
  resetFrameClock();
  if(!document.hidden)updateForgeReminder();
 });
 window.addEventListener('pagehide',pauseBrowser);
 window.addEventListener('pageshow',resumeBrowser);
 window.addEventListener('blur',()=>{windowUnfocused=true;resetFrameClock();});
 window.addEventListener('focus',()=>{windowUnfocused=false;wakeClock();});

 function button(label:string,click:()=>void){
  const item=document.createElement('button');
  item.type='button';item.className='destination';item.textContent=label;item.disabled=busy;
  item.onclick=click;
  return item;
 }

 async function change(action:PumpworksAction,place:PumpworksPlace,present:()=>boolean,expected:string|null,onField=false){
  if(!present()||busy)return '';
  if(remote){
   if(action==='press-vest'||imprint(action))return 'Water press is available in solo play.';
   const view=remote.view();
   if(!view||!remote.ready()||token()!==expected)return 'Check the confirmed field record and try again.';
   return await remoteInput({id:crypto.randomUUID(),kind:'station',revision:view.state.revision,action,
    ...(action==='wake'||isTwoHandFit(action)||isJerkinAction(action)||isFieldDressingAction(action)||isBreezePreparation(action)||isPlateAction(action)||isRepeaterAction(action)||isStormglassAction(action)||isNightLanternAction(action)?{expectedPlayerId:view.playerId}:{})},present);
  }
  record=readPumpworks(storage);
  if(!record.ok){host.feedback(record.message);return record.message;}
  if(!navigator.locks){
   const text='This browser cannot safely save an outing across tabs.';
   host.feedback(text);return text;
  }
  busy=true;
  try{
   const before=record.state;
   const result=await navigator.locks.request(PUMPWORKS_KEY,()=>{
    if(!present()||(!onField&&place!=='elsewhere'&&!host.atStation(place))){
     return {ok:false as const,message:onField?'':'Return to the marked spot first.'};
    }
    return savePumpworks(storage,expected,action,place);
   });
   const contact=result.ok&&onField&&(action==='strike'||action==='counter');
   const gains=contact?practiceRewards(before.weaponPractice,result.state.weaponPractice):[];
   if(contact&&weaponRankNotes(before.weaponPractice,result.state.weaponPractice).length)host.cue('field-rank');
   // Put the new benefit on the first line of the compact, scrollable
   // readout. The full encounter result stays in Recent field notes.
   const report=(message:string)=>host.feedback(practiceReport(message,gains));
   const missed=result.ok&&!before.overtime?laundry.observe(before,action,result.state):undefined;
   if(result.ok&&((imprint(action)&&before.stamp?.collectedAt===null)||action==='press-vest'||action==='collect-forge'||action==='collect-stamp'))host.reward();
   const equipped=result.ok?fieldEquipCue(action):undefined;
   if(equipped&&present())host.cue(equipped);
   if(result.ok&&onField){
    const kind=action==='strike'||action==='counter'?action:
     action==='guard'?'blocked':action==='hit'||action==='splash-hit'?'damage':action==='eat'?'heal':null;
    if(kind){
     const point=kind==='strike'||kind==='counter'?hopper.feet:host.combat().position;
     impact={kind,amount:contactAmount(kind,before,result.state),point:{...point},until:performance.now()+FIELD_IMPACT_MS};
     host.wakeFrame();
    }
    if(action==='hit'||action==='splash-hit'){
     draw=null;
     host.cue('thud');
    }
    if(action==='counter'&&result.state.staff==='equipped'&&!result.state.cleared){
     hopper=pushHopper(hopper,host.combat().position);
    }
    if(action==='strike'||action==='counter')host.cue(action==='strike'?'contact':'counter');
    if(action==='guard')host.cue('block');
    if(action==='eat')host.cue('heal');
   }
   refresh();
   if(result.ok&&before.overtime&&action==='begin')host.feedback(before.doubleTime?'Double Time · Two rushes, one splash, then counter.':'Overtime · Sidestep. Pop a gold cheek or run clear of the splash.');
   else if(result.ok&&before.overtime&&result.state.cleared&&action==='counter'){
    host.cue(before.doubleTime?'stamp':result.state.shiftAward==='silent'?'silent-bell':'night-bell');report(result.message);
   }
   else if(missed)report('No stamp · '+missed);
   else if(action==='begin'&&result.ok&&equippedFieldWeapon(result.state))report(result.state.fight?.dry?
    'Stay dry · Dodge every hit and counter only.':'Step past the lunge, then strike.');
   else if(result.message)report(result.message);
   if(result.ok&&result.returnToBed)host.moveToBed();
   return result.message;
  }catch{
   const text='The outing could not be confirmed in this browser.';
   host.feedback(text);return text;
  }finally{busy=false;}
 }

 async function remoteInput(intent:unknown,present:()=>boolean){
  if(!remote)return '';
  const parsed=sharedFieldInputSchema.safeParse(intent);
  if(!parsed.success)return 'That field action is unavailable in shared practice.';
  busy=true;host.wakeFrame();
  try{
   await remote.beforeInput();
   if(!present()||!remote.ready())return 'The field position changed. Try again.';
   const result=await remote.send(parsed.data);
   if(parsed.data.kind==='station'&&result.ok&&!result.replayed){
    const action=parsed.data.action;
    if(['collect-forge','collect-stamp','collect-lantern','collect-jerkin','collect-field-dressing','collect-pike','collect-plate','collect-repeater','collect-stormglass'].includes(String(action)))host.reward();
    const equipped=fieldEquipCue(action);
    if(equipped&&present())host.cue(equipped);
   }
   if(result.message)host.feedback(result.message);
   return result.message;
  }catch(error){
   const message=(error as Error).message||'The field action could not be confirmed.';
   host.feedback(message);return message;
  }finally{busy=false;host.wakeFrame();}
 }
 let remoteRevision='';
 let refreshFieldGear:(()=>void)|undefined;
 let refreshRecoveryPanel:(()=>void)|undefined;
 const impacts=new FieldEffect<FieldImpact>();
 const shots=new FieldEffect<BowTrace>();
 const sweeps=new FieldEffect<RodSweep>();
 const pulses=new FieldEffect<StaffPulse>();
 let remoteMessage='';
 function syncRemote(){
  if(!remote)return;
  const view=remote.view();
  if(!view)return;
  const key=view.playerId+':'+view.serverInstance+':'+view.state.revision;
  if(key!==remoteRevision){
   remoteRevision=key;
   updateForgeReminder();
   refreshFieldGear?.();
   refreshRecoveryPanel?.();
  }
  if(!view.inRoom)return;
  if(hopper.phase!=='windup'&&view.hopper.phase==='windup'&&host.combat().inRoom)host.cue(view.hopper.pattern);
  hopper=view.hopper;
  draw=view.draw;
  const owner=JSON.stringify([view.playerId,view.serverInstance,view.encounter]);
  const now=performance.now(),serverNow=Math.max(view.serverAt,wallNow());
  const hit=impacts.sample(owner,view.impact,serverNow,now,FIELD_IMPACT_MS);
  const arrow=shots.sample(owner,view.shot,serverNow,now,BOW_TRACE_MS);
  const arc=sweeps.sample(owner,view.sweep,serverNow,now,ROD_SWEEP_MS);
  const cast=pulses.sample(owner,view.pulse,serverNow,now,STAFF_PULSE_MS);
  impact=hit.effect;shot=arrow.effect;sweep=arc.effect;pulse=cast.effect;
  practiceReadyAt=now+Math.max(0,view.practiceReadyAt-serverNow);
  if(hit.fresh&&impact){
   const kind=impact.kind;
   if(kind==='bell')host.cue('bell');
   if(kind==='damage')host.cue('thud');
   if(kind==='blocked'||kind==='shell')host.cue('block');
   if(kind==='heal')host.cue('heal');
   if(kind==='strike'||kind==='counter')host.cue(kind==='strike'?'contact':'counter');
  }
  if(arrow.fresh||arc.fresh||cast.fresh)host.cue(arrow.fresh?'bow':cast.fresh?'staff':'swing');
  if(view.message!==remoteMessage){
   remoteMessage=view.message;
   if(remoteMessage&&host.combat().inRoom)host.feedback(remoteMessage);
  }
  host.wakeFrame();
 }
 const encounterActive=()=>hopper.phase!=='idle';
 function bowHandling(){
  const cuff=remote?null:host.cuff();
  if(cuff?.state!=='worn')return 'Stand still to draw.';
  const fit=drawFit(cuff);
  return cuff.face==='swift'?'Swift stitch · '+Math.round(fit.seconds*1000)+' ms draw. Stand still.':
   'Walking stitch · Move up to '+fit.radius+' tiles while drawing.';
 }
 function encounter(){
  const currentFight=current()?.fight;
  return {
   hopper,impact,draw,shot,sweep,pulse,wound:queued?.closing!==undefined,
   enemyHealth:currentFight?.health??null,
   recovering:current()?.recovering??false,
  };
 }
 async function combatAction(action:PumpworksAction,previous?:HopperMotion){
  if(busy||!record.ok)return;
  const expected=record.raw;
  const able=()=>!browserPaused&&!windowUnfocused&&host.combat().able;
  await change(action,'arena',able,expected,true);
  if(record.ok&&record.raw===expected){
   if(previous)hopper=previous;
   // Retrying a rejected contact must not leave it counted as resolved.
   // An intentional pause can resume immediately; failed storage is throttled.
   if(able())retryAt=performance.now()+1800;
  }
 }
 function attackWith(weapon:FieldWeapon,position:Point,practice:boolean,now:number,reedSeconds?:number){
  const profile=FIELD_WEAPONS[weapon];
  const target=practice?PRACTICE_BELL:hopper.feet;
  const marks=current()?.weaponPractice?.[weapon]??0;
  const range=Math.hypot(target.x-position.x,target.y-position.y);
  const reach=fieldReachLimit(weapon,marks);
  const scale=range>reach?reach/range:1;
  const to={x:position.x+(target.x-position.x)*scale,y:position.y+(target.y-position.y)*scale};
  if(weapon==='rod'||weapon==='blade'){
   sweep={from:{...position},to,until:now+ROD_SWEEP_MS};
  }else{
   if(weapon==='bow'){
    shot={from:{...position},to,until:now+BOW_TRACE_MS};
    host.cue('bow');
   }else{
    pulse={from:{...position},to,until:now+STAFF_PULSE_MS};
    host.cue('staff');
   }
  }
  if(practice){
   practiceReadyAt=now+weaponRecovery(profile.cooldown,current()?.training);
   impact={kind:'bell',point:PRACTICE_BELL,until:now+FIELD_IMPACT_MS};
   host.cue('bell');
   host.feedback(current()?.cleared?'The bell rings. The pipes decline an encore.':
    'Ding! Follow the brass studs down to the bridge. The Hopper waits across the water.');
   return;
  }
  if(reedSeconds&&weapon==='bow'&&!remote&&!current()?.overtime){
   const snapped=snapReed(hopper,position,marks,current()?.training,reedSeconds);
   if(snapped){
    const previous=hopper;
    hopper=snapped;
    void combatAction('counter',previous);
    return;
   }
  }
  const attack=swingFieldWeapon(hopper,position,weapon,marks,current()?.training);
  if(!attack)return;
  const previous=hopper;
  hopper=attack.motion;
  if(weapon==='rod'||weapon==='blade')host.cue('swing');
  if(attack.hit==='strike'&&current()?.overtime){
   host.feedback('The shell is shut. Wait for the splash to fall.');
   host.cue('block');
  }else if(attack.hit)void combatAction(attack.hit,previous);
  else if(attack.deflected){
   impact={kind:'shell',point:{...hopper.feet},until:now+FIELD_IMPACT_MS};
   host.cue('block');
   host.feedback('The shell deflected it.');
  }else{
   impact={kind:'miss',point:to,until:now+FIELD_IMPACT_MS};
   host.feedback(attack.tooClose?'Too close for the pike. Step back.':'Out of reach. Get closer after it lands.');
  }
 }
 function input(action:'strike'|'brace'|'eat'|'reload'){
  const context=host.combat(),state=current();
  if(browserPaused||windowUnfocused||!context.able||!state||busy||state.recovering)return;
  if(remote){
   const view=remote.view();
   if(!remote.ready()||!view?.encounter||!view.inRoom)return;
   const actionType=action==='strike'?'attack':action;
   void remoteInput({id:crypto.randomUUID(),kind:'combat',revision:state.revision,encounter:view.encounter,
    turn:view.nextTurn,action:actionType},()=>host.combat().able);
   return;
  }
  // A rejected keyboard shortcut must not consume a pending dodge.
  if(action==='strike'){
   const weapon=equippedFieldWeapon(state);
   if(!weapon||draw||queued)return;
   const now=performance.now();
   const practice=!state.fight&&inPracticeReach(context.position,weapon,state.weaponPractice?.[weapon])&&now>=practiceReadyAt;
   if(!practice&&(!state.fight||hopper.phase==='idle'||hopper.strikeCooldown>0||!hopperLeash(context.position)))return;
   if(state.overtime&&state.fight&&!hopperOpen(hopper)){
    const vent=ventSplash(hopper,context.position,weapon,state.weaponPractice?.[weapon],state.forge?.waterDriven);
    if(!vent)return;
    stride.discard();
    sweep={from:{...context.position},to:{...hopper.feet},until:now+ROD_SWEEP_MS};
    hopper=vent;
    host.feedback('Splash cancelled. The plumbing objects.');
    host.cue('vent-pop');
    return;
   }
   stride.discard();
   if(state.fight&&!state.overtime&&weapon==='rod'&&canWindRod(hopper,context.position,state.weaponPractice?.rod)){
    queued={weapon,revision:state.revision,expires:now+ROD_WIND_BACK_MS,
     closing:Math.hypot(context.position.x-hopper.feet.x,context.position.y-hopper.feet.y)};
   }else if(state.fight&&!hopperFlank(hopper,context.position,weapon,state.weaponPractice?.[weapon])&&canQueueHopper(hopper,context.position,weapon,state.weaponPractice?.[weapon])){
    queued={weapon,revision:state.revision,expires:now+300};
   }else if(weapon==='bow'){
    // Hold one fit for this draw, including across a Bag visit or tab change.
    const {seconds,radius}=drawFit(host.cuff());
    draw={from:{...context.position},remaining:seconds,practice,seconds,radius};
    if(!practice&&!state.overtime&&canDrawOnReed(hopper,context.position,state.weaponPractice?.bow,seconds))draw.reed=true;
   }
   else attackWith(weapon,context.position,practice,now);
  }else if(state.fight&&action==='brace'){
   const next=braceForHopper(hopper,context.position);
   if(!next)return;
   draw=null;
   queued=null;stride.cancel();
   hopper=next;
  }else if(state.fight&&action==='eat'&&state.oatcake==='packed'&&state.satchel==='carried'&&state.health<trainingHealth(state.training)&&hopperLeash(context.position)){
   draw=null;
   queued=null;stride.discard();
   void combatAction('eat');
  }
  host.wakeFrame();
 }
 function advanceDraw(position:Point,dt:number,now:number){
  if(!draw)return;
  const state=current();
  const {from,practice}=draw;
  const placeStillValid=practice?!state?.fight&&inPracticeReach(position,'bow',state?.weaponPractice?.bow):!!state?.fight&&hopperLeash(position);
  if(!state||state.recovering||equippedFieldWeapon(state)!=='bow'||!placeStillValid||
     Math.hypot(position.x-from.x,position.y-from.y)>(draw.radius??BOW_STILL_RADIUS)){
   draw=null;
   return;
  }
  draw={...draw,remaining:draw.remaining-Math.min(.065,dt)};
  if(draw.remaining<=0){
   const reed=draw.reed?draw.seconds:undefined;
   draw=null;
   attackWith('bow',position,practice,now,reed);
  }
 }
 function strike(){input('strike');}
 function brace(){input('brace');}
 function eat(){input('eat');}
 function reload(){if(!reloadButton.disabled&&!reloadButton.hidden)input('reload');}

 function tick(now:number){
  const context=host.combat(),state=current();
  if(!context.able||!state?.fight||state.recovering){stride.cancel();queued=null;}
  if(!context.inRoom){
   if(!host.controls.hidden){
    host.controls.hidden=true;
    fieldReadout.remove();actionRow.remove();
   }
   impact=null;draw=null;shot=null;sweep=null;pulse=null;practiceReadyAt=0;
   if(hopper.phase!=='idle'||hopper.elapsed>0)hopper=freshHopper();
   priorAt=0;
   return;
  }
  if(impact&&now>=impact.until)impact=null;
  if(shot&&now>=shot.until)shot=null;
  if(sweep&&now>=sweep.until)sweep=null;
  if(pulse&&now>=pulse.until)pulse=null;
  if(remote){paintControls(state,context.position,now);return;}
  const running=context.able&&!browserPaused&&!windowUnfocused;
  if(busy||!running||!state?.fight)stride.discard();
  else if(stride.buffered&&stride.release(now,context.position,hopper,host.steering()))startStep();
  const dt=running&&priorAt?(now-priorAt)/1000:0;
  priorAt=running?now:0;
  if(!state||state.cleared||state.recovering){
   if(hopper.phase!=='idle')hopper=freshHopper();
  }
  else if(running&&!busy){
   if(!state.fight){
    hopper=patrolHopper(hopper,dt);
    if(!hopper.returning&&hopperNotices(context.position,hopper.feet)&&now>=retryAt)void combatAction('begin');
   }else if(!hopperLeash(context.position)){
    hopper=retreatHopper(hopper);
    if(now>=retryAt)void combatAction('retreat');
   }else{
    const previous=hopper;
    const next=state.overtime?overtimeStep(previous,context.position,dt,state.doubleTime):stepHopper(previous,context.position,dt,state.fight.health);
    if(!next.impact||now>=retryAt){
     if(previous.phase!=='windup'&&next.motion.phase==='windup')host.cue(rushCue(next.motion));
     if(stride.resolve(previous,next.motion,!!next.impact,context.position,now)){
      host.cue('skim');
      host.feedback(skimHint(next.motion));
     }
     hopper=next.motion;
     if(next.impact)void combatAction(next.impact==='braced'?'guard':next.impact==='splash'?'splash-hit':'hit',previous);
    }
   }
  }
  if(queued){
   const weapon=state&&equippedFieldWeapon(state);
   const result=state?.fight&&running&&!busy&&weapon?resolveHopperQueue(queued,hopper,context.position,now,state.revision,weapon,state.weaponPractice?.[weapon]):'cancel';
   if(result!=='wait')queued=null;
   else if(queued.closing!==undefined)queued.closing=Math.min(queued.closing,
    Math.hypot(context.position.x-hopper.feet.x,context.position.y-hopper.feet.y));
   if(result==='counter'&&weapon)attackWith(weapon,context.position,false,now);
  }
  if(running&&!busy)advanceDraw(context.position,dt,now);
  paintControls(state,context.position,now);
 }

 function paintControls(state:ReturnType<typeof current>,position:Point,now:number){
  if(host.controls.hidden){
   host.controls.append(fieldReadout,actionRow);
   host.controls.hidden=false;
  }
  const unavailable=!!remote&&!remote.ready();
  const disabled=unavailable||!state?.fight||hopper.phase==='idle'||busy;
  const weapon=state?equippedFieldWeapon(state):null;
  const practice=!!state&&!state.fight&&!state.recovering&&!!weapon&&inPracticeReach(position,weapon,state.weaponPractice?.[weapon]);
  const magazine=weapon==='repeater'?remote?.view()?.magazine:undefined;
  const loading=magazine?.reloadAt!=null;
  const bonusBand=practice&&weapon&&!inPracticeReach(position,weapon)?learnedReach(state.weaponPractice?.[weapon]??0):0;
  const vent=!remote&&state?.overtime&&state.fight&&weapon&&
   exposedCheek(hopper,position,weapon,state.weaponPractice?.[weapon],state.forge?.waterDriven);
  const strikeDisabled=unavailable||!!state?.overtime&&!!state.fight&&!hopperOpen(hopper)&&!vent||!!queued||!!draw||loading||magazine?.rounds===0||(practice?busy||now<practiceReadyAt:disabled||!weapon||hopper.strikeCooldown>0);
  const offerStep=!remote&&!!state?.fight;
  if(offerStep){
   const left=Math.max(0,Math.ceil(100*(stride.readyAt-now)/stepRecovery(state?.training)))+'%';
   if(stepButton.style.getPropertyValue('--step-left')!==left)stepButton.style.setProperty('--step-left',left);
  }
  const stepDisabled=disabled||hopper.guard>0||!!hopper.returning||stride.buffered||now<stride.readyAt&&!stride.canBuffer(now,hopper)||!hopperLeash(position);
  const skim=offerStep&&!stepDisabled?(now<stride.flashUntil?'ready':canSkim(hopper,position)?'now':''):'';
  if(stepButton.dataset.skim!==skim)stepButton.dataset.skim=skim;
  const braceDisabled=disabled||hopper.braceCooldown>0;
  const eatDisabled=disabled||state?.oatcake!=='packed'||state?.satchel!=='carried'||state.health===trainingHealth(state.training);
  const windowCue=unavailable?null:hopperWindow(hopper,!!remote,position,state?.overtime?OVERTIME_TIMING:undefined);
  const mode=windowCue?.kind??'none';
  if(host.controls.dataset.window!==mode)host.controls.dataset.window=mode;
  const width=Math.round(100*(windowCue?.fraction??0))+'%';
  if(fieldReadout.style.getPropertyValue('--window-left')!==width)fieldReadout.style.setProperty('--window-left',width);
  const text=state?.cleared?(state.reported?'Cleared':'Seal at desk'):hopper.returning?'Heading home':
   hopper.phase==='charge'&&hopper.contact?'Impact':hopper.phase==='recover'?'Recovering':hopper.phase==='chase'?'Chasing':'Cross the bridge';
  const bellReach=weapon&&state&&!state.fight&&!state.recovering?practiceReachHint(position,weapon,state.weaponPractice?.[weapon]):null;
  const reach=weapon&&state?.fight&&hopperOpen(hopper)?
   fieldReach(weapon,Math.hypot(position.x-hopper.feet.x,position.y-hopper.feet.y),state.weaponPractice?.[weapon]):null;
  const wind=!remote&&weapon==='rod'&&!state?.overtime&&!strikeDisabled&&canWindRod(hopper,position,state?.weaponPractice?.rod);
  const counter=wind?'Strike and close':!weapon?'Equip gear':reach==='too-close'?'Step back':reach==='out-of-range'?'Move closer':
   loading||magazine?.rounds===0?'Reload':hopper.strikeCooldown>0?'Recovering':'Counter now';
  const reed=!remote&&weapon==='bow'&&!state?.overtime&&!strikeDisabled&&canDrawOnReed(hopper,position,state?.weaponPractice?.bow,drawFit(host.cuff()).seconds);
  const flank=!!weapon&&!state?.overtime&&!strikeDisabled&&hopperFlank(hopper,position,weapon,state?.weaponPractice?.[weapon]);
  const canQueue=!remote&&state?.fight&&weapon&&!strikeDisabled&&canQueueHopper(hopper,position,weapon,state.weaponPractice?.[weapon]);
  const firstRush=state?.doubleTime&&hopper.pattern==='lunge'&&!hopper.secondRush;
  const beat=state?.doubleTime?(hopper.pattern==='splash'?'3/3 · ':firstRush?'1/3 · ':'2/3 · '):
   hopper.pattern==='lunge'?'1/2 · ':'2/2 · ';
  const pair=state?.overtime&&state.fight&&windowCue&&windowCue.kind!=='counter'?
   beat+(windowCue.kind==='clear'?(firstRush?'Rush next':hopper.pattern==='lunge'?'Splash next':'Stay clear'):windowCue.kind==='guard'?'Braced':hopper.pattern==='lunge'?'Sidestep':'Run out'):null;
  const status=unavailable?'Confirming field':queued?.closing!==undefined?'Move in!':queued?'Hit queued':reed?'Snap the reed':draw?.reed?(draw.radius&&draw.radius>BOW_STILL_RADIUS?'Keep in line':'Hold still'):vent?'Pop the cheek':pair?pair:flank?'Strike the fin':canQueue?'Queue hit':windowCue&&windowCue.kind!=='counter'?windowCue.text:
   draw?(draw.radius&&draw.radius>BOW_STILL_RADIUS?'Mobile draw':'Drawing bow'):bonusBand?'Extra reach · +'+bonusBand:practice?(weapon==='bow'||weapon==='repeater'?'Try a shot':defensiveCast(weapon)?'Try a pulse':weapon==='pike'?'Practice band · thrust':'Try a swing'):
   bellReach==='too-close'?'Practice bell · step back':bellReach==='out-of-range'?'Practice bell · move closer':
   windowCue?.kind==='counter'?counter:hopper.guard>0?'Braced':text;
  const hint=reed||!!vent||flank||!!canQueue||!busy&&windowCue?.kind==='counter'&&counter==='Counter now'&&!draw;
  if(hint&&!host.controls.hasAttribute('data-counter-ready')&&host.combat().able&&!browserPaused&&!windowUnfocused)host.cue('opening');
  if(host.controls.hasAttribute('data-counter-ready')!==hint)host.controls.toggleAttribute('data-counter-ready',hint);
  const enemyHealth=hopper.phase!=='idle'?state?.fight?.health:null;
  const key=[status,weapon,offerStep,stride.buffered,stepDisabled,strikeDisabled,braceDisabled,eatDisabled,hopper.phase,enemyHealth,magazine?.rounds,loading,unavailable,busy].join(':');
  if(renderedControls===key)return;
  renderedControls=key;
  fieldStatus.textContent=status;
  enemyMeter.hidden=enemyHealth==null;
  if(enemyHealth!=null)enemyMeter.value=enemyHealth;
  host.controls.dataset.phase=hopper.phase;
  host.controls.dataset.pattern=hopper.pattern;
  host.controls.toggleAttribute('data-repeater-equipped',!!magazine);
  reloadButton.hidden=bolts.hidden=!magazine;
  reloadButton.disabled=!magazine||loading||magazine.rounds===REPEATER_CAPACITY||unavailable||busy;
  reloadButton.firstChild!.textContent=loading?'Load…':'Reload';
  reloadButton.setAttribute('aria-label',loading?'Reloading':'Reload');
  if(magazine)bolts.textContent=magazine.rounds+'/'+REPEATER_CAPACITY+' bolts';
  const attackLabel=weapon==='bow'||weapon==='repeater'?'Shoot':defensiveCast(weapon)?'Pulse':weapon==='pike'?'Thrust':'Strike';
  strikeButton.firstChild!.textContent=attackLabel;
  strikeButton.setAttribute('aria-label',attackLabel);
  strikeButton.disabled=strikeDisabled;
  stepButton.firstChild!.textContent=stride.buffered?'Queued':'Step';
  stepButton.setAttribute('aria-label',stride.buffered?'Step queued':'Step');
  stepButton.hidden=!offerStep;
  stepButton.disabled=stepDisabled;
  host.controls.toggleAttribute('data-step',offerStep);
  braceButton.disabled=braceDisabled;
  oatcakeButton.disabled=eatDisabled;
 }

 function shiftCard(state:PumpworksState){
  const card=document.createElement('details');
  card.className='pump-shift';
  card.open=!!state.overtime;
  const title=document.createElement('summary');
  title.textContent='Overtime · '+(state.overtime?'On shift':state.shiftAward?shiftTitle(state.shiftAward)+' earned':'Double trouble');
  card.append(title,paragraph(state.doubleTime?'Double Time · Dodge across both rushes, then leave the splash ring. Close in when it settles.':'A second shift at the dry bench. Sidestep the rush, then run past the splash ring. Close in when it settles. If you leave the fight, clock out at the bench.'),
   paragraph('Win for the Night bell. Avoid every hit and block for the Silent bell. No laundry stamps on this shift. The union is looking into it.'));
  card.append(paragraph('Skim · Step from danger as the gold edge appears. Clear the entire attack without bracing to get Step back immediately.'));
  card.append(paragraph('Rod or blade · After the last rush misses, stand beside the Hopper. Strike the gold cheek to stop the splash, then counter. Water-press smiths see it sooner.'));
  if(state.shiftAward){
   card.append(paragraph('Double Time · Two rushes, one splash. Win for a punched timecard. Avoid every hit and block for a spotless one.'));
   if(state.timeCard){
    const slip=document.createElement('section');
    slip.className='shift-slip';slip.dataset.grade=state.timeCard;
    const label=document.createElement('small');label.textContent='Pumpworks · Double Time';
    const holes=document.createElement('span');holes.setAttribute('aria-hidden','true');
    for(let i=0;i<3;i++)holes.append(document.createElement('i'));
    const grade=document.createElement('strong');
    grade.textContent=state.timeCard==='spotless'?'Spotless timecard':'Punched timecard';
    const remark=document.createElement('em');
    remark.textContent=state.timeCard==='spotless'?'Even the ink stayed dry. See Title office for your promotion.':'Two rushes. One splash. Paid in full with three holes.';
    slip.append(label,holes,grade,remark);
    card.append(slip);
   }
   const badge=document.createElement('canvas');
   badge.width=192;badge.height=224;
   badge.setAttribute('aria-hidden','true');
   const ctx=badge.getContext('2d');
   if(ctx){paintShiftBell(ctx,state.shiftAward);title.after(badge);}
   card.append(paragraph('Your bell hangs in the workshop above the floor.'),
    button('Ring '+shiftTitle(state.shiftAward),()=>{
     if(!card.isConnected)return;
     host.cue(state.shiftAward==='silent'?'silent-bell':'night-bell');
     const caption=card.querySelector('[role=status]')!;
     caption.textContent=state.shiftAward==='silent'?'Two soft notes. A mouse has lodged a noise complaint.':'Clang! Somewhere, a foreman wakes up on overtime.';
    }));
   const output=paragraph('');
   output.setAttribute('role','status');card.append(output);
  }
  if(state.shiftAward)card.append(paragraph(state.shiftAward==='silent'?'Silent bell · Perfect attendance. Even the water missed you.':'Night bell · Clocked in, wrung out, paid in noise.'));
  return card;
 }
 function show(place:PumpworksPlace,fieldDressing=false){
  const title=fieldDressing?FIELD_DRESSING_NAME:place==='bed'&&remote?'First-aid bed':titles[place];
  if(!title||!host.atStation(place))return;
  host.open(title);
  const panel=document.createElement('section');
  panel.className='pumpworks-panel';
  panel.dataset.pumpworks=place;
  host.body.append(panel);
  let note='';
  let shownRaw:string|null=null;
  let forgeTimer=0;
  const present=()=>panel.isConnected&&host.atStation(place);
  const render=()=>{
   window.clearTimeout(forgeTimer);
   if(!present())return;
   panel.replaceChildren();
   const state=current();
   shownRaw=token();
   if(!state){panel.append(paragraph('The outing record is unavailable. Your workshop is still available.'));return;}
   if(remote&&(place==='forge'||place==='sewing-table')){
    const trade=place==='forge'?'smithing':'tailoring';
    const practice=paragraph(tradePracticeLabel(trade,state.tradePractice,host.garmentPractice?.()));
    practice.dataset.fieldTrade=trade;
    panel.append(practice,tradePracticeGuide(trade,state.tradePractice,host.garmentPractice?.()));
   }
   const add=(label:string,action:PumpworksAction)=>{
    const control=button(label,()=>void submit(action));
    panel.append(control);
    return control;
   };
   const lostProperty=(atShelf:boolean,atBench=false)=>{
    const timing=paragraph('');
    timing.setAttribute('role','timer');
    panel.append(timing);
    const reminder=paragraph('Collect it before lost property clears the shelf.');
    reminder.hidden=state.satchelRecoverBy===undefined;
    panel.append(reminder);
    const route=!remote&&!state.recovering&&!atShelf?button('Walk to lost property',host.findSatchel):null;
    if(route)panel.append(route);
    const control=atShelf?add('Recover your field satchel','recover'):
      atBench&&!state.recovering?add('Take replacement satchel','replace-satchel'):null;
    const update=()=>{
     if(!present()||!timing.isConnected)return;
     const now=wallNow(),expired=satchelExpired(state,now);
     const left=state.satchelRecoverBy===undefined?null:state.satchelRecoverBy-now;
     const label=expired?(!atBench?'Lost property cleared the shelf. Replacements are at the dry bench.':
       'Lost property cleared the shelf. Pick up an empty replacement here.'):left===null?
       'Your field satchel is on the lost property shelf.':
       (state.oatcake==='packed'?'Satchel with oatcake':'Field satchel')+' at the shelf · '+
       shortCountdown(left)+' left';
     if(timing.textContent!==label)timing.textContent=label;
     reminder.hidden=expired||left===null;
     if(route){
      route.hidden=expired&&atBench;
      const label=expired?'Walk to the dry bench':'Walk to lost property';
      if(route.textContent!==label)route.textContent=label;
     }
     if(control){
      control.hidden=!atShelf&&!expired;
      control.disabled=busy||(atShelf?expired:!expired);
     }
     if(!expired&&left!==null)forgeTimer=window.setTimeout(update,Math.min(1000,Math.max(1,left)));
    };
    update();
   };
   if(place==='sewing-table'&&remote&&fieldDressing){
    const art=document.createElement('img');
    art.src=FIELD_DRESSING_ART;art.alt='';art.width=64;art.height=64;
    const profile=document.createElement('div');profile.className='forge-profile';
    profile.append(art,paragraph('Restore up to '+FIELD_DRESSING_HEAL+' Health in a quiet Lower Pumpworks passage.'));
    panel.append(profile);
    const order=state.fieldDressing;
    if(order?.phase==='working'){
     const clock=paragraph('');clock.role='timer';panel.append(clock);
     const collect=add('Collect field dressing','collect-field-dressing');
     const tick=()=>{
      if(!present()||!clock.isConnected)return;
      const left=order.readyAt-wallNow();
      clock.textContent=left>0?'Ready in '+shortCountdown(left):'Ready to collect.';
      collect.disabled=busy||left>0||!remote.ready();
      if(left>0)forgeTimer=window.setTimeout(tick,Math.min(1000,left));
     };
     tick();
    }else if(order?.phase==='packed'){
     panel.append(paragraph('One field dressing in your Bag.'));
     panel.append(button('Open Gear · Field dressing',()=>host.equipment('field-dressing')));
    }else if(order?.phase==='dropped'){
     panel.append(paragraph('Your dressing is in First Aid’s field pack. Check the recovery route in Journal.'));
    }else{
     panel.append(paragraph(FIELD_DRESSING_COST.supplies+' Supply · '+FIELD_DRESSING_TIME/60_000+' min · 1 carried'));
     const occupied=!!host.jerkinPattern?.().sewingBusy||state.jerkin?.phase==='working';
     const {supplies}=remote.materials();
     const fold=add('Fold field dressing','start-field-dressing');
     fold.disabled||=!state.reported||occupied||supplies<FIELD_DRESSING_COST.supplies||!remote.ready();
     if(!state.reported)panel.append(paragraph('Report your survey at Pumpworks first.'));
     else if(occupied)panel.append(paragraph('Collect your current sewing order first.'));
     else if(supplies<FIELD_DRESSING_COST.supplies)panel.append(paragraph('Bring one Supply.'));
    }
   }else if(place==='sewing-table'&&remote){
    const image=document.createElement('img');image.src=JERKIN_ART;image.alt='';image.width=64;image.height=64;
    const profile=document.createElement('div');profile.className='forge-profile';
    profile.append(image,paragraph('Light armor · 1 Armor. Glancing hits use less condition than a vest.'));
    panel.append(profile);
    const order=state.jerkin,condition=state.armorCondition?.jerkin;
    if(order?.phase==='working'){
     const status=paragraph('');status.setAttribute('role','timer');panel.append(status);
     const collect=add('Collect Hedgehide Jerkin','collect-jerkin');
     const tick=()=>{
      if(!present()||!status.isConnected)return;
      const remaining=order.readyAt-wallNow();
      status.textContent=remaining>0?'Ready in '+shortCountdown(remaining)+' · '+JERKIN_NAME:'Ready to collect.';
      collect.disabled=busy||remaining>0||!remote.ready();
      if(remaining>0)forgeTimer=window.setTimeout(tick,Math.min(1000,remaining));
     };
     tick();
    }else if(condition&&!jerkinCanReplace(condition)){
     const mend=nextJerkinMend(condition);
     panel.append(paragraph('Condition '+condition.current+'/'+condition.ceiling+'.'));
     if(mend){
      const control=add('Mend to '+mend.ceiling+' condition · '+JERKIN_MEND_COST.supplies+' Supply','mend-jerkin');
      control.disabled||=!remote.ready()||remote.materials().supplies<JERKIN_MEND_COST.supplies;
      panel.append(paragraph('Mending lowers the maximum condition.'));
     }else panel.append(paragraph('A mend cannot improve this jerkin yet.'));
     panel.append(button('Open Gear · Hedgehide Jerkin',()=>host.equipment('jerkin')));
    }else{
     const pattern=host.jerkinPattern?.();
     const cost=JERKIN_COST,{scrap,supplies}=remote.materials();
     panel.append(paragraph(cost.scrap+' Scrap · '+cost.supplies+' Supplies · '+JERKIN_ORDER_MS/60_000+' min'));
     if(!pattern?.learned)panel.append(paragraph('Complete both woodland repairs to learn the pattern.'));
     else if(pattern.sewingBusy||state.fieldDressing?.phase==='working')panel.append(paragraph('Collect your current sewing order first.'));
     else{
      const control=add(condition?'Replace Hedgehide Jerkin':'Sew Hedgehide Jerkin','start-jerkin');
      control.disabled||=!remote.ready()||scrap<cost.scrap||supplies<cost.supplies;
      if(scrap<cost.scrap||supplies<cost.supplies)panel.append(paragraph('Bring the listed materials to start.'));
     }
    }
   }else if(place==='locker'){
    if(state.rod==='unissued'){
     panel.append(paragraph('The kit comes with a field satchel and one oatcake.'));
     add('Equip rod and take kit','issue');
    }else{
     const weapon=equippedFieldWeapon(state);
     panel.append(paragraph(weapon==='bow'?remote?'Stand still to draw the bow. The practice bell makes a good target.':
       bowHandling()+' Back straight away as the Hopper crouches, then shoot the gold reed before it leaps.':
      weapon==='staff'?'Pulse at the practice bell. Catch the hopper open to push it back.':
      weapon==='stormglass'?'Try a pulse at the bell. Ground is available in Lower Pumpworks.':
      weapon==='repeater'?'Try three shots at the bell, then reload while walking.':
      weapon==='pike'?'Try the pike between the two floor marks at the practice bell.':
      weapon==='blade'?'Move close for quick strokes. The practice bell is just outside.':
      weapon==='rod'?'Try a swing at the practice bell, then cross the footbridge.':'Equip field gear in Bag before crossing the footbridge.'));
     panel.append(paragraph('Hits on the hopper train the weapon you use. Check Bag for progress.'));
     if(!state.fight){
      if(state.bow==='unissued')add('Try a field bow','borrow-bow');
      if(state.staff==='unissued')add('Try a breeze staff','borrow-staff');
      if(state.blade==='unissued'&&state.reported)add('Borrow clearing blade','borrow-blade');
      else if(state.blade==='unissued')panel.append(paragraph('File your first survey to unlock the clearing blade.'));
      if(state.vest==='unissued')add('Borrow padded vest','borrow-vest');
      else if(remote&&armorCondition(state.armorCondition,'padded').current===0)add('Exchange broken loan vest','exchange-padded');
     }
     panel.append(button('Open Bag',host.equipment));
     if(state.oatcake==='unissued'){
      if(state.satchel==='carried')add('Pack your oatcake','oatcake');
      else panel.append(paragraph('Bring your field satchel back to pack the oatcake.'));
     }
    }
   }else if(place==='forge'){
    const active=pendingForgeWork(state)?.item;
    const recipe=(card:HTMLElement,item:NonNullable<ReturnType<typeof pendingForgeWork>>['item'])=>{
     card.dataset.forgeRecipe=item;
     if(item===active){
      card.dataset.currentForgeOrder=item;
      panel.prepend(card);
     }else panel.append(card);
    };
    const order=state.forge;
    const preview=document.createElement('div');preview.className='forge-profile';
    const image=document.createElement('img');image.src='/art/pumpworks/riveted-vest.svg';image.alt='';
    image.width=64;image.height=64;
    const title=document.createElement('h3');title.textContent='Riveted survey vest';
    const condition=state.armorCondition?.riveted??{current:RIVETED_CONDITION,ceiling:RIVETED_CONDITION};
    preview.append(image,title,paragraph('Armor '+(condition.current>0?PADDED_VEST_ARMOR:0)));
    recipe(preview,'vest');
    panel.append(paragraph('Smithing · Rank '+smithingRank(state)));
    if(state.rod==='unissued'){
     panel.append(paragraph('Take a survey kit at the locker. The forge has one practice blank for each kit.'));
    }else if(!order){
     panel.append(paragraph('One supplied blank · '+FORGE_ORDER_MS/60000+' minutes'));
     const start=add('Start riveted vest','start-forge');
     start.disabled ||= !!pendingForgeWork(state);
     if(!remote&&state.reported&&state.cleared)panel.append(paragraph('The pump is running. Start the vest, then set three rivets to finish it now.'));
    }else if(order.phase==='working'){
     if(!remote&&state.reported&&state.cleared&&!forgeReady(order,wallNow())){
      panel.append(waterPress(()=>void submit('press-vest'),cue=>host.cue(cue)));
     }
     const status=paragraph('');preview.append(status);
     const tick=()=>{
      if(!present()||!status.isConnected)return;
      if(forgeReady(order,wallNow())){
       if(status.textContent===''){status.textContent='Your vest is ready.';preview.append(add('Collect and equip vest','collect-forge'));}
       else render();
       return;
      }
      const seconds=Math.max(1,Math.ceil((order.readyAt-Math.max(order.startedAt,wallNow()))/1000));
      status.textContent='Ready in '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
      forgeTimer=window.setTimeout(tick,500);
     };
     tick();
    }else{
     if(remote){
      panel.append(paragraph('Condition '+condition.current+'/'+condition.ceiling+' · '+armorConditionLabel(condition)));
      panel.append(paragraph(condition.current>0?armorWearHint(condition):'No protection until serviced.'));
      const repair=nextRepair(condition);
      const repairs=armorRepairsRemaining(condition);
      if(repairs>0)panel.append(paragraph(repairs+' '+(repairs===1?'repair':'repairs')+' left. Each repair lowers the maximum condition by 20.'));
      if(repair)add('Repair to '+repair.current+'/'+repair.ceiling+' · '+ARMOR_MATERIAL_COST.repair.scrap+' Scrap','repair-riveted');
      else if(canReplaceArmor(condition))add('Replace vest · '+ARMOR_MATERIAL_COST.replacement.scrap+' Scrap + '+ARMOR_MATERIAL_COST.replacement.supplies+' supply','replace-riveted');
      else if(condition.ceiling===40)panel.append(paragraph('Final service life. Replace it after it breaks.'));
     }
     if(!remote&&state.cleared&&state.reported){
      const pages=patterns(storage);
      if(state.stamp&&pages.length){
       const die=fieldArmorFinish(state,'riveted')==='brass'?plateDie(state.stamp):undefined;
       panel.append(engravingBench(pages,die,action=>void submit(action),()=>host.cue('bell')));
      }else if(!pages.length)panel.append(paragraph('To press brass by hand, bind the Bailiff’s print and sketch an Inkwood animal. The smith can also finish a plain plate.'));
      else panel.append(paragraph('Start the brass plate to stamp your sketch into it now.'));
     }
     if(!state.stamp&&!pendingForgeWork(state)){
      panel.append(paragraph('Brass plate finish · One supplied plate · '+FINISHING_MS/60000+' minutes'));
      add('Start brass plate','start-stamp');
     }else if(state.stamp?.collectedAt===null){
      const card=document.createElement('section');card.className='forge-profile';
      const image=document.createElement('img');image.src='/art/pumpworks/riveted-vest-brass.svg';image.alt='';image.width=64;image.height=64;
      const heading=document.createElement('h3');heading.textContent='Brass plate finish';
      const status=paragraph('');
      card.append(image,heading,status);recipe(card,'brass');
      const tick=()=>{
       if(!present()||!status.isConnected)return;
       if(finishingReady(state.stamp,wallNow())){
        if(status.textContent===''){
         status.textContent='The brass plate is ready.';
         card.append(add('Collect brass plate','collect-stamp'));
        }else render();
        return;
       }
       const seconds=Math.max(1,Math.ceil((state.stamp!.readyAt-Math.max(state.stamp!.startedAt,wallNow()))/1000));
       status.textContent='Brass plate ready in '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
       forgeTimer=window.setTimeout(tick,500);
      };
      tick();
     }else if(state.stamp){
      panel.append(paragraph('Brass plate is available as a finish on your riveted vest.'));
      if(remote){
       const card=document.createElement('div');card.className='forge-profile';
       const image=document.createElement('img');image.src=LANTERN_ICON;image.alt='';
       image.width=64;image.height=64;
       const heading=document.createElement('h3');heading.textContent=LANTERN_NAME;
       card.append(image,heading,paragraph('Lights the floor around you in the Pumpworks. Clips to the belt.'));
       recipe(card,'lantern');
       if(!state.lantern&&!pendingForgeWork(state)){
        const {scrap,supplies}=remote.materials(),cost=LANTERN_MATERIALS;
        const enough=scrap>=cost.scrap&&supplies>=cost.supplies;
        card.append(paragraph(cost.scrap+' Scrap + '+cost.supplies+' supply · '+LANTERN_MS/60_000+' min'));
        const start=add('Make inspection lantern','start-lantern');
        card.append(start);
        if(start)start.disabled ||= !enough;
        if(!enough)card.append(paragraph('In your bag · '+scrap+' Scrap, '+supplies+' Supplies.'));
       }else if(state.lantern?.phase==='working'){
        const order=state.lantern,timing=paragraph('');
        card.append(timing);
        const tick=()=>{
         if(!present()||!timing.isConnected)return;
         if(lanternReady(order,wallNow())){
          if(timing.textContent===''){
           timing.textContent='Your lantern is ready.';
           card.append(add('Collect and clip on lantern','collect-lantern'));
          }else render();
          return;
         }
         timing.textContent='Lantern ready in '+shortCountdown(order.readyAt-Math.max(wallNow(),order.startedAt));
         forgeTimer=window.setTimeout(tick,500);
        };
        tick();
       }else if(state.lantern)card.append(paragraph(state.lantern.phase==='equipped'?'Lantern clipped on.':'Lantern packed. Change it in Bag → Equipment.'));
      }
     }
     if(remote&&state.lantern&&state.lantern.phase!=='working'&&(host.platePattern?.()||state.lantern.nightRefit)){
      const lantern=state.lantern,refit=lantern.nightRefit;
      const card=document.createElement('section');card.className='forge-profile';
      const art=document.createElement('img');art.src=NIGHT_LANTERN_ART;art.alt='';art.width=64;art.height=64;
      const heading=document.createElement('h3');heading.textContent=NIGHT_LANTERN_NAME;
      card.append(art,heading,paragraph('A cool pool of light for late shifts. Same reach as your inspection lantern.'));
      recipe(card,'night-lantern');
      if(!refit){
       const {scrap,supplies}=remote.materials(),cost=NIGHT_LANTERN_COST;
       card.append(paragraph(cost.scrap+' Scrap + '+cost.supplies+' Supply · '+NIGHT_LANTERN_MS/60_000+' minutes'));
       const start=add('Start Night Shift refit','start-night-lantern');
       card.append(start);
       start.disabled ||= !!pendingForgeWork(state)||scrap<cost.scrap||supplies<cost.supplies;
       if(scrap<cost.scrap||supplies<cost.supplies)card.append(paragraph('In your bag · '+scrap+' Scrap, '+supplies+' Supplies.'));
      }else if(refit.finishedAt===null){
       const timing=paragraph('');
       const finish=add('Fit Night Shift lens','collect-night-lantern');
       card.append(timing,finish);
       const tick=()=>{
        if(!present()||!timing.isConnected)return;
        const left=refit.readyAt-wallNow();
        const label=left<=0?'Your lens is ready.':'Lens ready in '+shortCountdown(left)+'. Original lantern stays usable.';
        if(timing.textContent!==label)timing.textContent=label;
        if(left>0){finish.disabled=true;forgeTimer=window.setTimeout(tick,500);}
        else render();
       };
       if(wallNow()<refit.readyAt)tick();
       else timing.textContent='Your lens is ready.';
      }else{
       const night=lantern.finish==='night-shift';
       card.append(paragraph(night?'Night Shift lens fitted.':'Original inspection lens fitted.'));
       const switchLens=add(night?'Fit original inspection lens':'Fit Night Shift lens',night?'use-original-lantern':'use-night-lantern');
       card.append(switchLens);
      }
     }
     if(remote){
      const buckler=state.buckler;
      const card=document.createElement('div');card.className='forge-profile';
      const image=document.createElement('img');image.src=BUCKLER_ART;image.alt='';image.width=64;image.height=64;
      const heading=document.createElement('h3');heading.textContent=BUCKLER_NAME;
      card.append(image,heading,paragraph('Offhand · Hold Brace 0.25 seconds longer against charges in Lower Pumpworks.'));
      recipe(card,'buckler');
      if(!buckler){
       const cost=BUCKLER_COST,{scrap,supplies}=remote.materials();
       card.append(paragraph(cost.scrap+' Scrap + '+cost.supplies+' Supplies · '+BUCKLER_ORDER_MS/60000+' min'));
       if(pendingForgeWork(state))card.append(paragraph('Collect your current forge work first.'));
       else{
        const order=add('Make Wicket Buckler','start-buckler');
        card.append(order);
        if(order)order.disabled ||= scrap<cost.scrap||supplies<cost.supplies;
       }
      }else if(buckler.phase==='working'){
       const status=paragraph('');card.append(status);
       const tick=()=>{
        if(!present()||!status.isConnected)return;
        const left=buckler.readyAt-wallNow();
        if(left<=0){status.textContent='Wicket Buckler ready.';card.append(add('Collect Wicket Buckler','collect-buckler'));return;}
        status.textContent='Buckler ready in '+shortCountdown(left);
        forgeTimer=window.setTimeout(tick,500);
       };
       tick();
      }else card.append(paragraph(buckler.phase==='equipped'?'Equipped offhand.':'Packed in Bag → Gear.'));
     }
     if(remote&&state.reported){
      const order=state.maulOrder;
      const card=document.createElement('div');card.className='forge-profile';
      const image=document.createElement('img');image.src=MAUL_PROFILE.art;image.alt='';image.width=64;image.height=64;
      const heading=document.createElement('h3');heading.textContent=MAUL_PROFILE.name;
      card.append(image,heading,paragraph('Two hands · Strong opening counter. Slow to recover.'));
      recipe(card,'maul');
      if(!order){
       const {scrap,supplies}=remote.materials();
       card.append(paragraph(MAUL_COST.scrap+' Scrap + '+MAUL_COST.supplies+' Supplies · '+MAUL_ORDER_MS/60000+' min'));
       if(pendingForgeWork(state))card.append(paragraph('Collect your current forge work first.'));
       else{
        const start=add('Make Gatekeeper’s Maul','start-maul');
        card.append(start);
        if(start)start.disabled ||= scrap<MAUL_COST.scrap||supplies<MAUL_COST.supplies;
       }
      }else if(!state.maul){
       const status=paragraph('');card.append(status);
       const tick=()=>{
        if(!present()||!status.isConnected)return;
        const left=order.readyAt-wallNow();
        if(left<=0){status.textContent='Maul ready.';card.append(add('Collect Gatekeeper’s Maul','collect-maul'));return;}
        status.textContent='Maul ready in '+shortCountdown(left);
        forgeTimer=window.setTimeout(tick,500);
       };
       tick();
      }else card.append(paragraph(state.maul==='equipped'?'Equipped in both hands.':'Packed in Bag → Gear.'));
     }
     if(remote&&state.reported){
      const card=document.createElement('section');
      card.className='forge-profile';
      const image=document.createElement('img');image.src=PIKE_PROFILE.art;image.alt='';image.width=64;image.height=64;
      const heading=document.createElement('h3');heading.textContent=PIKE_PROFILE.name;
      card.append(image,heading,paragraph('Two hands · Thrust from a step back.'));
      recipe(card,'pike');
      if(!state.pikeOrder){
       const {scrap,supplies,pine}=remote.materials();
       card.append(paragraph('1 Scrap + 1 Supply + 1 Pine bundle · '+PIKE_ORDER_MS/60_000+' min'));
       if(pendingForgeWork(state))card.append(paragraph('Collect your current forge work first.'));
       else{
        const start=add('Make Ditch-Keeper’s Pike','start-pike');
        card.append(start);
        start.disabled=scrap<PIKE_COST.scrap||supplies<PIKE_COST.supplies||pine<PIKE_COST.pine;
        if(start.disabled)card.append(paragraph('In your bag · '+scrap+' Scrap, '+supplies+' Supplies, '+pine+' Pine.'));
       }
      }else if(!state.pike){
       const order=state.pikeOrder;
       const status=paragraph('');status.setAttribute('role','timer');card.append(status);
       const collect=add('Collect Ditch-Keeper’s Pike','collect-pike');card.append(collect);
       const tick=()=>{
        if(!present()||!status.isConnected)return;
        const left=order.readyAt-wallNow();
        status.textContent=left<=0?'Pike ready.':'Pike ready in '+shortCountdown(left);
        collect.disabled=busy||left>0||!remote.ready();
        if(left>0)forgeTimer=window.setTimeout(tick,Math.min(1000,left));
       };
       tick();
      }else card.append(button('Open Gear · Ditch-Keeper’s Pike',()=>host.equipment('pike')));
     }
     panel.append(button('Open Bag',host.equipment));
    }
    if(remote)for(const {id,profile,order,learned,cost,duration,description} of [
     {id:'repeater',profile:REPEATER_PROFILE,order:state.repeaterOrder,learned:host.repeaterPattern?.(),
      cost:REPEATER_COST,duration:REPEATER_ORDER_MS,description:'Three quick shots · Shorter reach than the field bow.'},
     {id:'stormglass',profile:STORMGLASS_PROFILE,order:state.stormglassOrder,learned:host.stormglassPattern?.(),
      cost:STORMGLASS_COST,duration:STORMGLASS_ORDER_MS,description:'Ground softens a pressure burst in the lower works.'},
    ] as const){
     if(!order&&!learned)continue;
     const card=document.createElement('section');card.className='forge-profile';
     const art=document.createElement('img');art.src=profile.art;art.alt='';art.width=64;art.height=64;
     const heading=document.createElement('h3');heading.textContent=profile.name;
     card.append(art,heading,paragraph(description));
     recipe(card,id);
     if(order&&!state[id]){
      const clock=paragraph('');clock.role='timer';
      const collect=add('Collect '+profile.name,`collect-${id}`);
      card.append(clock,collect);
      const shortName=id==='repeater'?'Repeater':'Caster';
      const tick=()=>{
       if(!present()||!clock.isConnected)return;
       const left=order.readyAt-wallNow();
       clock.textContent=left<=0?shortName+' ready.':shortName+' ready in '+shortCountdown(left);
       collect.disabled=busy||left>0||!remote.ready();
       if(left>0)forgeTimer=window.setTimeout(tick,Math.min(1000,left));
      };
      tick();
     }else if(!order){
      const {scrap,supplies}=remote.materials();
      card.append(paragraph(cost.scrap+' Scrap + '+cost.supplies+(cost.supplies===1?' Supply':' Supplies')+' · '+duration/60_000+' min'));
      const start=add('Make '+profile.name,`start-${id}`);
      start.disabled ||= !!pendingForgeWork(state)||scrap<cost.scrap||supplies<cost.supplies;
      if(pendingForgeWork(state))card.append(paragraph('Collect your current forge work first.'));
      card.append(start);
     }else card.append(button('Open Gear · '+profile.name,()=>host.equipment(id)));
    }
    if(remote&&(state.plate||host.platePattern?.())){
     const order=state.plate,condition=state.armorCondition?.plate;
     const card=document.createElement('section');card.className='forge-profile';
     const art=document.createElement('img');art.src=PLATE_ART;art.alt='';art.width=64;art.height=64;
     const heading=document.createElement('h3');heading.textContent=PLATE_NAME;
     card.append(art,heading,paragraph('2 Armor · Heavy hits take less health.'));
     recipe(card,'plate');
     if(order?.phase==='working'){
      const clock=paragraph('');clock.role='timer';
      const collect=add('Collect '+PLATE_NAME,'collect-plate');
      card.append(clock,collect);
      const tick=()=>{
       if(!present()||!clock.isConnected)return;
       const left=order.readyAt-wallNow();
       clock.textContent=left<=0?'Plate ready.':'Plate ready in '+shortCountdown(left);
       collect.disabled=busy||left>0||!remote.ready();
       if(left>0)forgeTimer=window.setTimeout(tick,Math.min(1000,left));
      };
      tick();
     }else if(!condition||plateCanReplace(condition)){
      const {scrap,supplies}=remote.materials();
      card.append(paragraph(PLATE_COST.scrap+' Scrap + '+PLATE_COST.supplies+' Supplies · '+PLATE_HOUR/60_000+' min'));
      const start=add((condition?'Replace ':'Make ')+PLATE_NAME,'start-plate');
      start.disabled ||= !!pendingForgeWork(state)||scrap<PLATE_COST.scrap||supplies<PLATE_COST.supplies;
      if(pendingForgeWork(state))card.append(paragraph('Collect your current forge work first.'));
      card.append(start);
     }else{
      card.append(paragraph('Condition '+condition.current+'/'+condition.ceiling+' · '+armorConditionLabel(condition)));
      const refit=nextPlateRefit(condition);
      if(refit){
       const {scrap,supplies}=remote.materials();
       const repair=add('Refit to '+refit.ceiling+' · 1 Scrap + 1 Supply','refit-plate');
       repair.disabled ||= scrap<PLATE_REFIT_COST.scrap||supplies<PLATE_REFIT_COST.supplies;
       card.append(repair);
      }
      card.append(button('Open Gear · '+PLATE_NAME,()=>host.equipment('plate')));
     }
    }
   }else if(place==='bench'||place==='bed'){
    panel.append(meter('Your health',state.health,trainingHealth(state.training)));
    if(state.recovering){
     panel.append(paragraph(remote?(place==='bed'?'You’re in the workshop’s spare room. Get up when you’re ready.':'First aid brought you to the dry bench. Recover here before walking back.'):'You’re back in Ledgerwick. Get up when you’re ready.'));
     add('Get up and recover','wake');
    }else if(place==='bench'&&state.reported&&state.cleared){
     panel.append(paragraph('Start at full health. Your inspection seal stays earned.'));
     add('Start a rematch','rematch');
     if(!remote){
      panel.append(drySocksCard(state,state.overtime?undefined:laundry.last),shiftCard(state));
      add('Take the overtime shift','overtime');
      if(state.shiftAward)add('Take Double Time','double-time');
     }
    }else if(place==='bench'&&state.overtime&&!remote&&!state.fight){
     panel.append(shiftCard(state));
     if(state.health<trainingHealth(state.training))add('Rest and restore health','rest');
     add('Clock out of overtime','clock-out');
    }else if(state.health<trainingHealth(state.training)||state.fight){
     panel.append(paragraph('Rest here to restore health and reset an unfinished encounter.'));
     add('Rest and restore health','rest');
    }else panel.append(paragraph('You’re rested.'));
    if(remote&&place==='bench'&&!state.recovering&&state.staff!=='unissued'){
     const bind=state.staffSpell==='bind', canBind=trainingMana(state.training)>=BIND_MANA;
     const spells=document.createElement('section');
     spells.setAttribute('aria-label','Breeze staff spells');
     spells.append(paragraph(bind?'Breeze staff · Bind prepared':'Breeze staff · Ward prepared'),
      paragraph(bind?'Bind interrupts a mite or crawler preparing to attack. Costs 2 Mana.':
       canBind?'Ward absorbs the next hit for 1 Mana. Bind interrupts a mite or crawler preparing to attack for 2 Mana.':
        'Ward absorbs the next hit for 1 Mana. Train Intelligence at the workshop to unlock Bind.'));
     if(bind||canBind)spells.append(button(bind?'Prepare Ward':'Prepare Bind',()=>void submit(bind?'prepare-ward':'prepare-bind')));
     panel.append(spells);
    }
    if(state.satchel==='at-pump')lostProperty(false,place==='bench');
    if(remote&&place==='bed'&&!state.recovering)panel.append(button('Walk to the workshop door',host.walkToBedExit));
   }else if(place==='cache'){
    if(state.satchel==='at-pump')lostProperty(true);
    else panel.append(paragraph('The shelf is empty.'));
   }else if(place==='desk'){
    panel.append(paragraph(state.reported?'The inspection seal is in your Journal. The desk has been officially vacated.':state.cleared?'The pump turns freely. The hopper has been reassigned to a position outside the machinery. Stamp the inspection record to finish the outing.':'The inspection can wait until the hopper leaves the machinery alone.'));
    if(state.cleared&&!state.reported)add('Take the field seal','report');
    if(!remote&&state.reported&&state.cleared&&(!state.forge||state.forge.phase==='working')){
     const service=host.armorService('riveted');
     panel.append(paragraph('Water is back on. Across the bridge, the smith can now press your vest in three strokes.'),button(service.label,service.open));
    }
   }
   const status=paragraph(note);
   status.className='glasshouse-status';status.role='status';status.tabIndex=-1;
   panel.append(status);
  };
  async function submit(action:PumpworksAction){
   if(busy)return;
   for(const control of panel.querySelectorAll('button'))control.disabled=true;
   note=await change(action,place,present,shownRaw);
   if(present()){
    if(action==='collect-field-dressing'&&current()?.fieldDressing?.phase==='packed'){
     host.equipment('field-dressing');
     return;
    }
    if(action==='collect-stormglass'&&current()?.stormglass==='packed'){
     host.equipment('stormglass');
     return;
    }
    if(action==='collect-repeater'&&current()?.repeater==='packed'){
     host.equipment('repeater');
     return;
    }
    if(action==='collect-pike'&&current()?.pike==='packed'){
     host.equipment('pike');
     return;
    }
    if(action==='collect-plate'&&current()?.plate?.phase==='packed'){
     host.equipment('plate');
     return;
    }
    render();
    if(note)panel.querySelector<HTMLElement>('[role=status]')?.focus({preventScroll:true});
   }
  }
  refresh();
  render();
  if(remote&&place==='bed')refreshRecoveryPanel=()=>{
   if(!present()){refreshRecoveryPanel=undefined;return;}
   if(!busy&&shownRaw!==token())render();
  };
 }

 function gear(){
  const state=current();
  if(!state||state.rod==='unissued'&&(!state.jerkin||state.jerkin.phase==='working'))return;
  let shownRaw=token();
  const repaints:((message?:string)=>void)[]=[];
  const receiptUpdates:(()=>void)[]=[];
  const dressingCard=remote&&host.dressing&&(host.dressing.inDepths()??state.fieldDressing?.phase==='packed')
   ?document.createElement('li'):null;
  if(dressingCard&&host.dressing){
   const dressing=host.dressing;
   dressingCard.className='bag-slot';
   dressingCard.dataset.pumpBag='field-dressing';
   const art=document.createElement('div');art.className='bag-slot-art';
   const icon=document.createElement('img');icon.src=FIELD_DRESSING_ART;icon.alt='';icon.width=64;icon.height=64;
   const count=document.createElement('span');count.className='bag-stack-count';count.textContent='1';count.setAttribute('aria-label','One field dressing');
   art.append(icon,count);
   const name=document.createElement('h4');name.textContent=FIELD_DRESSING_NAME;
   const detail=paragraph('Restore up to '+FIELD_DRESSING_HEAL+' Health between fights in Lower Pumpworks.');
   detail.className='bag-slot-detail';
   const apply=button('Apply field dressing',dressing.use);
   apply.classList.add('bag-equip-action');
   const status=paragraph('');status.className='bag-equip-notice';
   const paint=()=>{
    const owned=dressing.inDepths()??current()?.fieldDressing?.phase==='packed';
    if(dressingCard.dataset.bagInventoryOwned!==String(owned))dressingCard.dataset.bagInventoryOwned=String(owned);
    const reason=dressing.status();
    apply.disabled=!!reason||busy||!owned;
    if(status.textContent!==reason)status.textContent=reason;
   };
   dressingCard.append(art,name,detail,apply,status);
   repaints.push(paint);receiptUpdates.push(paint);
   paint();
  }
  const available=(['rod','bow','staff','blade','maul','pike','repeater','stormglass','vest','riveted','jerkin','plate'] as const)
   .filter(item=>item==='jerkin'||item==='plate'?!!state[item]&&state[item].phase!=='working':item==='riveted'?state.forge!==undefined&&state.forge.phase!=='working':item==='maul'||item==='pike'||item==='repeater'||item==='stormglass'?!!state[item]:state[item]!=='unissued');
  const cards=available.map(item=>{
   const profile=EQUIPMENT[item],name=profile.name.toLowerCase();
   const equipped=(live:typeof state)=>item==='jerkin'||item==='plate'?live[item]?.phase==='equipped':item==='riveted'?live.forge?.phase==='equipped':live[item]==='equipped';
   const card=document.createElement('li');card.className='bag-slot';card.dataset.pumpBag=item;
   card.dataset.bagEquipSlot=item==='vest'||item==='riveted'||item==='jerkin'||item==='plate'?'armor':'weapon';
   const artwork=document.createElement('div');artwork.className='bag-slot-art';
   const art=document.createElement('img');art.src=profile.art;art.alt='';art.width=64;art.height=64;
   const count=document.createElement('span');count.className='bag-stack-count';count.textContent='1';
   count.setAttribute('aria-label','One '+name);
   artwork.append(art,count);
   const title=document.createElement('h4');title.textContent=profile.name;
   const detail=paragraph('');detail.className='bag-slot-detail';
   const status=paragraph('');status.className='bag-equip-notice';status.role='status';
   const conditionDetail=paragraph('');conditionDetail.className='bag-slot-detail pump-armor-condition';conditionDetail.hidden=true;
   const conditionNumber=document.createElement('span');
   const conditionHelp=document.createElement('strong');
   conditionDetail.append(conditionNumber,conditionHelp);
   const skill=document.createElement('div');skill.className='pump-weapon-skill';
   const armor=item==='vest'?'padded':item==='riveted'?'riveted':item==='jerkin'||item==='plate'?item:null;
   const service=armor&&remote?host.armorService(armor):null;
   const serviceButton=service?button(service.label,service.open):null;
   if(serviceButton){
    serviceButton.className='destination pump-armor-service';
    serviceButton.hidden=true;
   }
   if(item==='riveted'){
    skill.append(paragraph('Smithing · Rank '+smithingRank(state)));
   }
   const control=button('',()=>{});
   control.className='bag-equip-action';
   control.dataset.bagEquipToggle='';
   card.append(artwork,title,detail,control,status,conditionDetail,...(item==='vest'?[]:[skill]));
   const twoHand=remote&&isFieldWeapon(item)&&twoHandedWeapon(item)?item:null;
   let reviewedFit:{revision:string;owner:string}|null=null;
   const review=twoHand?document.createElement('div'):null;
   const confirm=twoHand?button('Equip',()=>void applyFit()):null;
   const cancel=twoHand?button('Cancel',closeFit):null;
   if(review&&confirm&&cancel){
    review.className='bag-fit-review';review.hidden=true;
    const explanation=paragraph(profile.name+' uses both hands. The Wicket Buckler goes into Bag.');
    explanation.id='bag-two-hand-fit-'+item;
    confirm.classList.add('primary');
    confirm.setAttribute('aria-label','Equip and pack buckler');
    confirm.setAttribute('aria-describedby',explanation.id);
    cancel.setAttribute('aria-label','Cancel and keep current gear');
    const group=document.createElement('div');group.className='bag-fit-actions';group.append(confirm,cancel);
    review.append(explanation,group);control.after(review);
   }
   function closeFit(){
    if(review)review.hidden=true;
    reviewedFit=null;
    control.focus();
   }
   async function applyFit(){
    if(!twoHand||!confirm||confirm.disabled||!reviewedFit)return;
    const {revision,owner}=reviewedFit;
    const present=()=>card.isConnected&&!!review&&!review.hidden&&remote?.view()?.playerId===owner;
    if(!present()){closeFit();return;}
    confirm.disabled=true;
    if(cancel)cancel.disabled=true;
    const message=await change(`fit-${twoHand}`,'elsewhere',present,revision);
    if(!card.isConnected)return;
    shownRaw=token();
    for(const repaint of repaints)repaint(repaint===paint?message:'');
    if(reviewedFit&&token()!==revision)closeFit();
    else confirm.disabled=false;
    if(cancel)cancel.disabled=false;
   }
   if(serviceButton)conditionDetail.after(serviceButton);
   const hits=armor&&remote?document.createElement('details'):null;
   const hitRows=hits?[2,3].map(strength=>{
    const row=paragraph('');
    row.dataset.armorHit=String(strength);
    return{strength,row};
   }):[];
   if(hits){
    hits.className='pump-armor-example';
    const heading=document.createElement('summary');
    heading.textContent='What a hit costs';
    hits.append(heading,...hitRows.map(({row})=>row));
    card.append(hits);
   }
   let shownPractice='';
   const paintPractice=()=>{
    const live=current();
    if(live&&item!=='vest'&&item!=='riveted'&&item!=='jerkin'&&item!=='plate'){
     const marks=live.weaponPractice?.[item]??0;
     const binding=item==='staff'&&live.staffSpell==='bind';
     const worn=equippedFieldWeapon(live);
     const compare=worn&&worn!==item?worn:null;
     const previousMarks=compare?live.weaponPractice?.[compare]??0:0;
     const key=[marks,live.training?.dexterity??0,binding,compare,previousMarks].join(':');
     if(shownPractice===key)return;
     shownPractice=key;
     const rank=weaponRank(marks),name=WEAPON_SKILL_NAMES[item],weapon=FIELD_WEAPONS[item];
     const spell=defensiveCast(item);
     const defense=binding?[['Bind','2 Mana · interrupts a mite or crawler winding up within reach']]:spell?[[
      spell.name,spell.mana+' Mana · '+attackUnits.format(spell.duration/1000)+' s · blocks up to '+
       spell.prevention+' damage from the next '+(spell.target==='pressure'?'pressure burst':'hit'),
     ]]:[];
     const facts=document.createElement('dl');
     facts.className='weapon-facts';
     facts.setAttribute('aria-label',weapon.name+' combat stats');
     const rows=fieldComparison(item,marks,live.training,compare,previousMarks);
     if(item==='repeater')rows.push({label:'Magazine',value:REPEATER_CAPACITY+' bolts'},
      {label:'Reload',value:REPEATER_RELOAD_MS/1000+' s'});
     for(const [label,value] of defense)rows.push({label,value});
     for(const {label,value,prior:old,cue} of rows){
      const row=document.createElement('div');
      if(label==='Bind'||label===spell?.name)row.className='weapon-defense-facts';
      const term=document.createElement('dt'),number=document.createElement('dd');
      term.textContent=label;
      if(cue)labelChange(term,cue);
      if(old!==undefined&&old!==value){
       const prior=document.createElement('span');
       prior.className='weapon-prior';
       prior.textContent=old+' → ';
       number.append(prior);
      }
      const stat=document.createElement('strong');
      stat.textContent=value;
      number.append(stat);
      row.append(term,number);
      facts.append(row);
     }
     const heading=compare?paragraph(FIELD_WEAPONS[compare].name+' → '+weapon.name):null;
     if(heading)heading.className='weapon-compare';
     skill.replaceChildren(...(heading?[heading]:[]),facts,paragraph(name+' · Rank '+rank+' · Pumpworks limit '+PUMPWORKS_TRAINING_RANK));
     if(rank<PUMPWORKS_TRAINING_RANK){
      const progress=document.createElement('progress');
      progress.max=WEAPON_RANK_MARKS[rank+1]!-WEAPON_RANK_MARKS[rank]!;
      progress.value=marks-WEAPON_RANK_MARKS[rank]!;
      progress.setAttribute('aria-label',name+' practice toward rank '+(rank+1));
      const target=paragraph(practiceStatus(marks));
      progress.setAttribute('aria-valuetext',target.textContent!);
      skill.append(progress,target);
      const bonus=nextPumpworksPracticeBonus(marks);
      if(bonus){
       const rewards=[];
       if(bonus.counter)rewards.push('+'+bonus.counter+' counter damage');
       if(bonus.reach)rewards.push('+'+attackUnits.format(bonus.reach)+' tiles of reach');
       const hint=paragraph('Rank '+bonus.rank+' · '+rewards.join(' · '));
       hint.id='field-skill-bonus-'+item;
       progress.setAttribute('aria-describedby',hint.id);
       skill.append(hint);
      }
     }else skill.append(paragraph(practiceStatus(marks)));
    }
   };
   const paint=(message='')=>{
    const live=current();
    if(!live)return;
    const worn=equipped(live);
    showEquippedGear(card,worn);
    const condition=remote&&armor?(worn?host.lowerArmorCondition?.():undefined)??armorCondition(live.armorCondition,armor):null;
    detail.textContent=(worn?'Equipped':'Packed')+' · '+(condition?.current===0?'0 Armor':item==='bow'?bowHandling():profile.description);
    conditionDetail.hidden=!condition;
    if(hits)hits.hidden=!condition;
    if(condition){
     const wearing=equippedArmor(live);
     const compare=wearing&&wearing!==armor?wearing:null;
     const wornCondition=compare?(host.lowerArmorCondition?.()??armorCondition(live.armorCondition,compare)):null;
     for(const {strength,row} of hitRows){
      const outcome=armorContactOutcome(armor,condition.current,strength);
      const previous=wornCondition?armorContactOutcome(compare,wornCondition.current,strength):null;
      const value=(key:'damage'|'conditionLost')=>previous&&previous[key]!==outcome[key]
       ?previous[key]+' → '+outcome[key]:String(outcome[key]);
      const message=strength+'-point hit · '+value('damage')+' health · '+value('conditionLost')+' condition lost';
      if(row.textContent!==message)row.textContent=message;
     }
     if(hits){
      const scope=hits.querySelector('summary')!;
      const label=compare?'Unguarded hits · worn → this piece':'Unguarded hit examples';
      if(scope.textContent!==label)scope.textContent=label;
     }
     const stage=armorConditionLabel(condition);
     const protection=String(condition.current&&armor?armorProtection(armor):0);
     if(card.dataset.bagProtection!==protection)card.dataset.bagProtection=protection;
     conditionNumber.textContent='Condition '+condition.current+'/'+condition.ceiling+' · '+stage;
     let direction=condition.current>0?armorWearHint(condition):'Armor 0.';
     let needsService=false;
     if(armor==='padded'&&stage==='Broken'){
      direction='Free exchange at the survey locker.';
      needsService=true;
     }else if(armor==='jerkin'&&isJerkinCondition(condition)){
      const mend=nextJerkinMend(condition);
      if(mend){direction='Mending costs 1 Supply and restores '+mend.ceiling+' condition.';needsService=true;}
      else if(jerkinCanReplace(condition)){direction='Replace it at the sewing table for 1 Scrap and 2 Supplies.';needsService=true;}
      else {
       const next=nextJerkinMend({...condition,current:0});
       direction+=next?' Sewing table mend below '+next.ceiling+' Condition · 1 Supply.':' Replace at the sewing table when broken.';
      }
     }else if(armor==='plate'&&isPlateCondition(condition)){
      const refit=nextPlateRefit(condition);
      if(refit){direction+=' Forge refit gives '+refit.ceiling+' condition for 1 Scrap and 1 Supply.';needsService=true;}
      else if(plateCanReplace(condition)){direction='Replace at the forge for 2 Scrap and 2 Supplies.';needsService=true;}
      else {
       const next=nextPlateRefit({...condition,current:0});
       direction+=next?' Forge refit below '+next.ceiling+' Condition · 1 Scrap + 1 Supply.':' Replace at the forge when broken.';
      }
     }else if(armor==='riveted'&&!isJerkinCondition(condition)&&!isPlateCondition(condition)&&condition.ceiling!==LOAN_CONDITION&&stage!=='Serviceable'){
      const repair=nextRepair(condition);
      if(repair){
       direction+=' Forge repair gives '+repair.current+'/'+repair.ceiling+' for '+ARMOR_MATERIAL_COST.repair.scrap+' Scrap.';
       needsService=true;
      }else if(canReplaceArmor(condition)){
       const {scrap,supplies}=ARMOR_MATERIAL_COST.replacement;
       direction='Forge replacement costs '+scrap+' Scrap and '+supplies+' Supplies.';
       needsService=true;
      }else direction+=' Replace it at the forge after it breaks.';
     }
     conditionHelp.textContent=direction;
     if(serviceButton){
      serviceButton.hidden=!needsService;
      serviceButton.disabled=busy||!!live.fight||live.recovering;
     }
    }
    paintPractice();
    const needsFreeHands=!!twoHand&&!worn&&live.buckler?.phase==='equipped';
    const actionLabel=needsFreeHands?'Review two-hand fit':(worn?'Pack ':'Equip ')+name;
    control.textContent=item==='plate'?(worn?'Pack plate':'Equip plate'):actionLabel;
    if(item==='plate')control.setAttribute('aria-label',actionLabel);
    if(needsFreeHands)detail.textContent+=' Equipping it puts the buckler away.';
    control.disabled=busy||!!live.fight||live.recovering||!!remote?.downstairs();
    if(message||!reviewedFit)status.textContent=message;
    if(review&&!review.hidden&&(!needsFreeHands||reviewedFit?.revision!==token()||reviewedFit?.owner!==remote?.view()?.playerId)){
     const focused=review.contains(document.activeElement);
     review.hidden=true;reviewedFit=null;
     if(!message)status.textContent='Your held items changed. Review the fit again.';
     if(focused&&!control.disabled)control.focus();
    }
   };
   receiptUpdates.push(()=>paint(status.textContent??''));
   repaints.push(paint);
   paint();
   control.onclick=async()=>{
    const live=current();
    if(busy||!live)return;
    if(review&&confirm&&twoHand&&live.buckler?.phase==='equipped'&&!equipped(live)){
     const revision=token(),owner=remote?.view()?.playerId;
     if(!revision||!owner)return;
     reviewedFit={revision,owner};review.hidden=false;confirm.disabled=false;
     confirm.focus({preventScroll:true});
     review.scrollIntoView({block:'nearest'});
     return;
    }
    control.disabled=true;
    const action=equipped(live)?profile.pack:profile.equip;
    const message=await change(action,'elsewhere',()=>card.isConnected,shownRaw);
    shownRaw=token();
    if(card.isConnected)for(const repaint of repaints)repaint(repaint===paint?message:'');
   };
   if(armor==='padded'||armor==='riveted'){
    const finishRow=document.createElement('div');finishRow.className='pump-armor-finish';
    const label=document.createElement('label');label.textContent=profile.name+' finish';
    const select=document.createElement('select');
    const finishes=VEST_FINISHES.filter(finish=>finish!=='brass'||armor==='riveted'&&state.stamp?.collectedAt!=null);
    for(const finish of finishes)select.append(new Option(VEST_FINISH_NAMES[finish],finish));
    select.value=fieldArmorFinish(state,armor);
    const save=button('Save finish',()=>{});
    save.setAttribute('aria-label','Save '+name+' finish');
    const paintFinish=()=>{
     const live=current();
     if(!live)return;
     const saved=fieldArmorFinish(live,armor);
     select.disabled=busy||!!live.fight||live.recovering;
     const unchanged=select.disabled||select.value===saved;
     // Bag can temporarily disable a control while refreshing town contents.
     // Preserve the draft choice for the state restored when the read ends.
     if(save.dataset.remoteDisabled!==undefined)save.dataset.remoteDisabled=String(unchanged);
     else save.disabled=unchanged;
     const finish=VEST_FINISHES.find(option=>option===select.value)??saved;
     art.src='/art/pumpworks/'+armorArtName(armor,finish)+'.svg';
     const mark=armor==='riveted'&&finish==='brass'?plateDie(live.stamp):undefined;
     const old=artwork.querySelector<HTMLImageElement>('.die-mark');
     if(old?.dataset.die!==mark){
      old?.remove();
      if(mark){
       const stamp=document.createElement('img');
       stamp.className='die-mark';stamp.dataset.die=mark;stamp.alt=dieNames[mark];stamp.src=badgeURL(mark);
       artwork.append(stamp);
      }
     }
    };
    select.onchange=paintFinish;
    save.onclick=async()=>{
     if(save.disabled)return;
     const finish=VEST_FINISHES.find(option=>option===select.value);
     if(!finish)return;
     save.disabled=true;
     const message=await change({armor,finish},'elsewhere',()=>finishRow.isConnected,shownRaw);
     if(!finishRow.isConnected)return;
     shownRaw=token();
     for(const repaint of repaints)repaint(repaint===paint?message:'');
    };
    repaints.push(paintFinish);
    label.append(select);finishRow.append(label,save);
    control.after(finishRow);
    paintFinish();
   }
   return card;
  });
  if(state.oatcake==='packed'){
   const snack=document.createElement('li');snack.className='bag-slot';snack.dataset.pumpBag='oatcake';
   const artwork=document.createElement('div');artwork.className='bag-slot-art';
   const icon=document.createElement('img');icon.src='/art/pumpworks/oatcake.svg';icon.alt='';icon.width=64;icon.height=64;
   artwork.append(icon);
   const title=document.createElement('h4');title.textContent='Oatcake';
   const detail=paragraph('');detail.className='bag-slot-detail pump-oatcake';
   snack.append(artwork,title,detail);
   const paintSnack=()=>{
    const live=current();
    if(!live)return;
    const lost=live.satchel==='at-pump',expired=lost&&satchelExpired(live,wallNow());
    const carried=live.oatcake==='packed'&&!lost;
    if(snack.dataset.bagInventoryOwned!==String(carried))snack.dataset.bagInventoryOwned=String(carried);
    const label=live.oatcake==='used'?'Oatcake used':expired?'Oatcake expired with the lost satchel':
     lost?'Oatcake in the lost satchel':'Oatcake ×1 · restores up to '+OATCAKE_HEAL+' health. Use Eat during a fight. Baked to building code.';
    if(detail.textContent!==label)detail.textContent=label;
   };
   const updateSnack=()=>{
    paintSnack();
    const deadline=current()?.satchelRecoverBy;
    if(deadline===watchedDeadline)return;
    watchedDeadline=deadline;
    watchSatchelDeadline(snack,deadline,paintSnack);
   };
   let watchedDeadline:number|undefined;
   receiptUpdates.push(updateSnack);
   repaints.push(updateSnack);
   updateSnack();
   cards.push(snack);
  }
  if(remote)for(const portable of [
   {id:'lantern',slot:'lantern',name:LANTERN_NAME,art:LANTERN_ICON,equip:'equip-lantern',pack:'pack-lantern',
    equipLabel:'Clip on lantern',packLabel:'Pack lantern',ability:'Lights the Pumpworks and dark woodland trails.'},
   {id:'buckler',slot:'offhand',name:BUCKLER_NAME,art:BUCKLER_ART,equip:'equip-buckler',pack:'pack-buckler',
    equipLabel:'Equip Wicket Buckler',packLabel:'Pack Wicket Buckler',ability:'Brace lasts 0.25 s longer against charges in Lower Pumpworks.'},
  ] as const){
   const card=document.createElement('li');card.className='bag-slot';card.dataset.pumpBag=portable.id;card.dataset.bagEquipSlot=portable.slot;
   const art=document.createElement('div');art.className='bag-slot-art';
   const image=document.createElement('img');image.src=portable.art;image.alt='';
   image.width=64;image.height=64;art.append(image);
   const title=document.createElement('h4');title.textContent=portable.name;
   const detail=paragraph('');detail.className='bag-slot-detail';
   const status=paragraph('');status.className='bag-equip-notice';status.role='status';
   const control=button('',()=>{});control.className='bag-equip-action';control.dataset.bagEquipToggle='';
   const paint=(message?:string)=>{
    const live=current(),order=live?.[portable.id];
    if(!live)return;
    card.hidden=!order||order.phase==='working';
    if(card.hidden)return;
    const equipped=order?.phase==='equipped',downstairs=remote.downstairs();
    const night=portable.id==='lantern'&&live.lantern?.finish==='night-shift';
    if(card.hasAttribute('data-night-lantern')!==night)card.toggleAttribute('data-night-lantern',night);
    const name=night?NIGHT_LANTERN_NAME:portable.name;
    const artwork=night?NIGHT_LANTERN_ART:portable.art;
    if(title.textContent!==name)title.textContent=name;
    if(image.getAttribute('src')!==artwork)image.src=artwork;
    const conflict=portable.id==='buckler'&&!equipped&&twoHandedWeapon(equippedFieldWeapon(live));
    showEquippedGear(card,equipped);
    control.textContent=equipped?portable.packLabel:portable.equipLabel;
    control.disabled=downstairs||busy||!remote.ready()||!!live.fight||live.recovering||conflict;
    detail.textContent=(equipped?(portable.id==='lantern'?'Clipped on':'Equipped'):'Packed')+
     (downstairs?' · Change at the upper landing.':conflict?' · Pack your two-handed weapon first.':' · '+portable.ability);
    if(message!==undefined)status.textContent=message;
   };
   control.onclick=async()=>{
    const live=current();
    if(!live||control.disabled)return;
    control.disabled=true;
    const message=await change(live[portable.id]?.phase==='equipped'?portable.pack:portable.equip,'elsewhere',()=>card.isConnected,token());
    if(card.isConnected){shownRaw=token();for(const repaint of repaints)repaint(repaint===paint?message:undefined);}
   };
   card.append(art,title,detail,control,status);
   repaints.push(paint);receiptUpdates.push(paint);
   paint();
   cards.push(card);
  }
  if(remote){
   if(dressingCard)cards.push(dressingCard);
   refreshFieldGear=()=>{
    if(!cards.some(card=>card.isConnected)){refreshFieldGear=undefined;return;}
    for(const update of receiptUpdates)update();
   };
   return cards;
  }
  const dye=document.createElement('li');dye.className='bag-slot field-kerchief';dye.dataset.fieldKerchief='';
  dye.dataset.bagEquipSlot='kerchief';
  const title=document.createElement('h4');title.textContent='Trail kerchief';
  const detail=paragraph('');detail.className='bag-slot-detail';
  const appearance=document.createElement('div');appearance.className='bag-slot-art';
  const icon=kerchiefIcon();
  appearance.append(icon.element);
  const preview=kerchiefPreview(host.look());
  const picker=kerchiefDyePicker(state.kerchiefDye??state.kerchief,state.kerchief!=='none',state.kerchiefTie);
  const pack=button('',()=>{});
  pack.className='bag-equip-action';
  pack.dataset.bagEquipToggle='';
  const saveLook=button('Save kerchief',()=>{});
  saveLook.className='bag-equip-action';
  const status=paragraph('');status.className='bag-equip-notice';status.role='status';
  const paintLook=(message='')=>{
   const live=current();
   if(!live)return;
   const selected=picker.dye();
   const saved=live.kerchiefDye??live.kerchief;
   const worn=live.kerchief!=='none';
   const tie=live.kerchiefTie??'knot';
   const armor=equippedArmor(live);
   const finish:VestFinish=armor?fieldArmorFinish(live,armor):'original';
   icon.paint(saved,tie);
   showEquippedGear(dye,worn);
   dye.dataset.bagEquipOwned=String(saved!=='none');
   pack.hidden=saved==='none';
   pack.textContent=worn?'Pack trail kerchief':'Wear trail kerchief';
   preview.paint(selected??'none',armor,picker.tie(),finish,false,undefined,undefined,false,plateDie(live.stamp));
   const detailText=saved==='none'?'Undyed · Packed':worn?KERCHIEF_COLORS[saved].label+' kerchief worn':KERCHIEF_COLORS[saved].label+' · Packed';
   detail.textContent=saved==='none'?detailText:detailText+' · '+KERCHIEF_TIE_NAMES[tie];
   pack.disabled=picker.select.disabled=picker.wear.disabled=picker.style.disabled=busy||!!live.fight||live.recovering;
   saveLook.disabled=picker.select.disabled||!selected||selected===saved&&picker.wear.checked===worn&&picker.tie()===tie;
   status.textContent=message;
  };
  repaints.push(paintLook);
  picker.select.onchange=picker.wear.onchange=picker.style.onchange=()=>paintLook();
  const applyLook=async(action:PumpworksAction,updateWear=false)=>{
   pack.disabled=saveLook.disabled=true;
   const message=await change(action,'elsewhere',()=>dye.isConnected,shownRaw);
   shownRaw=token();
   if(!dye.isConnected)return;
   if(updateWear){const live=current();if(live)picker.wear.checked=live.kerchief!=='none';}
   for(const repaint of repaints)repaint(repaint===paintLook?message:'');
  };
  saveLook.onclick=()=>{
   const dyeChoice=picker.dye();
   if(saveLook.disabled||!dyeChoice)return;
   void applyLook({dye:dyeChoice,wear:picker.wear.checked,tie:picker.tie()});
  };
  pack.onclick=()=>{
   const live=current();
   if(!live||pack.disabled||pack.hidden)return;
   const saved=live.kerchiefDye??live.kerchief;
   if(saved!=='none')void applyLook({dye:saved,wear:live.kerchief==='none',tie:live.kerchiefTie??'knot'},true);
  };
  dye.append(appearance,title,detail,pack,preview.element,picker.row,picker.wearLabel,saveLook,status);
  paintLook();
  return [...cards,dye];
 }

 function journal(body:HTMLElement,walkToDoor:()=>void,previewPrint:(print:'pumpworks-seal'|'dry-socks')=>void,walkToForge:()=>void,inDepths:boolean){
  const state=current();
  if(!state||state.rod==='unissued')return;
  const entry=document.createElement('section');entry.className='journal-ready-return';entry.dataset.pumpJournal='';
  const title=document.createElement('h3');title.textContent='The Pumpworks';
  const note=state.reported?'Field seal':
   state.cleared?'The inspection desk is clear. Collect the field seal.':
   !equippedFieldWeapon(state)?'Equip a weapon in Bag before entering the chamber.':'Your survey gear is ready for the pump chamber.';
  const description=paragraph('');
  const descriptionText=document.createElement('span');
  const satchelClock=document.createElement('span');
  satchelClock.setAttribute('role','timer');
  satchelClock.hidden=true;
  const summary=document.createElement('span');
  summary.append(descriptionText,' ',satchelClock);
  description.append(summary);
  if(state.reported){
   description.className='field-keepsake-summary';
   const art=document.createElement('img');
   art.src='/art/pumpworks/field-seal.svg';art.alt='';
   art.width=58;art.height=46;
   description.prepend(art);
  }
  entry.append(title,description);
  if(state.reported&&!remote){
   if(state.cleared&&!state.forge)entry.append(button('Walk to the water press',walkToForge));
   entry.append(shiftCard(state));
   entry.append(button('Preview field seal',()=>previewPrint('pumpworks-seal')),drySocksCard(state,state.overtime?undefined:laundry.last));
   if(state.drySocks?.length)entry.append(button('Preview The last dry pair',()=>previewPrint('dry-socks')));
  }
  const returnButton=button('Walk to the Pumpworks',walkToDoor);
  entry.append(returnButton);
  const paintSatchel=()=>{
   const stateNow=current()??state;
   const now=wallNow(),expired=satchelExpired(stateNow,now);
   const label=expired?'An empty replacement satchel is available at the dry bench.':
    stateNow.satchel==='at-pump'?'Your field satchel is on the shelf across the footbridge.':note;
   if(descriptionText.textContent!==label)descriptionText.textContent=label;
   const left=(stateNow.satchelRecoverBy??now)-now;
   satchelClock.hidden=left<=0;
   if(!satchelClock.hidden){
    const time='Shelf clears in '+shortCountdown(left);
    if(satchelClock.textContent!==time)satchelClock.textContent=time;
   }
   const lostSatchel=stateNow.satchel==='at-pump';
   returnButton.hidden=stateNow.reported&&!lostSatchel;
   const action=stateNow.recovering?'Return to recovery':
    lostSatchel?(inDepths?'Find the route upstairs':expired?'Find a replacement satchel':remote?'Walk to the lost property shelf':'Find the lost satchel'):'Walk to the Pumpworks';
   if(returnButton.textContent!==action)returnButton.textContent=action;
  };
  paintSatchel();
  watchSatchelDeadline(entry,state.satchelRecoverBy,paintSatchel,true);
  body.append(entry);
  const pending=pendingForgeWork(state);
  if(pending){
   const order=document.createElement('section');order.className='journal-ready-return';order.dataset.forgeJournal='';order.dataset.tradeOrder='';
   const title=document.createElement('h3');title.textContent=pending.item==='vest'?'Riveted survey vest':pending.item==='brass'?'Brass plate':pending.item==='buckler'?BUCKLER_NAME:pending.item==='maul'?MAUL_PROFILE.name:pending.item==='pike'?PIKE_PROFILE.name:pending.item==='repeater'?REPEATER_PROFILE.name:pending.item==='stormglass'?STORMGLASS_PROFILE.name:pending.item==='plate'?PLATE_NAME:pending.item==='night-lantern'?NIGHT_LANTERN_NAME:LANTERN_NAME;
   forgeJournalStatus=paragraph('');
   const now=wallNow();
   paintJournalOrder(forgeJournalStatus,pending.readyAt,now,'Ready to collect.');
   forgeJournalStatus.setAttribute('role','status');
   order.append(title,forgeJournalStatus,button(inDepths?'Open Places':'Walk to the forge',walkToForge));
   body.insertBefore(order,now>=pending.readyAt?body.querySelector('[data-journal-guidance]'):null);
  }else if(remote){
   const patterns=[
    !state.repeaterOrder&&host.repeaterPattern?.()?REPEATER_PROFILE.name:null,
    !state.stormglassOrder&&host.stormglassPattern?.()?STORMGLASS_PROFILE.name:null,
    !state.plate&&host.platePattern?.()?PLATE_NAME:null,
    state.lantern&&state.lantern.phase!=='working'&&!state.lantern.nightRefit&&host.platePattern?.()?NIGHT_LANTERN_NAME:null,
   ].filter(Boolean);
   if(patterns.length){
    const learned=document.createElement('section');
    learned.className='journal-ready-return';learned.dataset.forgePatterns='';
    const title=document.createElement('h3');title.textContent='Forge patterns learned';
    learned.append(title,paragraph(patterns.join(' · ')),
     button(inDepths?'Find the route upstairs':'Walk to the forge',walkToForge));
    body.append(learned);
   }
  }
 }

 function paintHealth(visible:boolean,field=false){
  const home=field?fieldReadout:worldHud;
  if(host.hud.parentElement!==home)home.append(host.hud);
  const state=current();
  host.hud.hidden=!visible||!state;
  if(host.hud.hidden||!state||!field){priorArmorStage='none';armorAlert.textContent='';}
  if(host.hud.hidden||!state)return;
  const armor=field?fieldArmor(state):0;
  const worn=field&&remote?equippedArmor(state):null;
  const condition=fieldConditionReadout(worn?armorCondition(state.armorCondition,worn):undefined,armor);
  const warning=fieldConditionWarning(priorArmorStage,condition.stage,condition.item);
  if(warning||condition.stage==='none'||condition.stage==='Serviceable'){
   if(armorAlert.textContent!==warning)armorAlert.textContent=warning;
  }
  priorArmorStage=condition.stage;
  const key=[state.health,trainingHealth(state.training),armor,field&&!!remote?condition.text:''].join(':');
  if(host.hud.dataset.readout!==key){
   host.hud.dataset.readout=key;
   host.hud.dataset.health=String(state.health);
   host.hud.toggleAttribute('data-critical',state.health*3<=trainingHealth(state.training));
   host.hud.replaceChildren(meter('Health',state.health,trainingHealth(state.training)));
   if(armor||field&&remote){
    const info=document.createElement('div');info.className='pump-armor-line';
    const text=document.createElement('span');
    text.className='pump-armor';text.textContent='Armor '+armor;
    info.append(text);
    if(field&&remote){
     const vest=document.createElement('span');
     vest.className='pump-condition';vest.textContent=condition.text;vest.dataset.stage=condition.stage;
     vest.title=condition.label;
     info.append(vest);
    }
    host.hud.append(info);
   }
  }
 }

 async function train(action:TrainingAction,revision:number){
  if(remote||current()?.revision!==revision)return {message:'Review the current field record first.'};
  const message=await change(action,'training',()=>host.atStation('training'),token());
  return {message:message||'Return to the workshop bench when ready.'};
 }
 return {current,bowHandling,train,show,gear,journal,paintHealth,tick,encounter,encounterActive,strike,brace,eat,reload,syncRemote,
  step:()=>stepButton.click(),consumeStep:(ms:number)=>stride.consume(ms)};
}
