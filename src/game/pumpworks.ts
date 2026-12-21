import {BIND_MANA,isBreezePreparation,type BreezePreparation} from './breeze-spells.ts';
import {FIELD_DRESSING_COST,FIELD_DRESSING_NAME,FIELD_DRESSING_TIME,fieldDressingSchema,type FieldDressingAction} from './field-dressing.ts';
import {beginStormglass,STORMGLASS_COST,stormglassOrderSchema,type StormglassAction} from './stormglass-caster.ts';
import {beginRepeater,REPEATER_COST,repeaterOrderSchema,type RepeaterAction} from './hedgerow-repeater.ts';
import {PLATE_ARMOR,PLATE_COST,PLATE_NAME,PLATE_REFIT_COST,newPlateCondition,nextPlateRefit,plateCanReplace,plateOrderSchema,plateWear,startPlate,type PlateAction} from './sluicekeepers-plate.ts';
import {JERKIN_COST,JERKIN_MEND_COST,JERKIN_NAME,JERKIN_ORDER_MS,jerkinCanReplace,jerkinOrderSchema,jerkinWear,newJerkinCondition,nextJerkinMend,type JerkinAction} from './hedgehide-jerkin.ts';
import {beginPike,PIKE_COST,pikeOrderSchema,type PikeAction} from './ditch-keeper-pike.ts';
import {beginMaul,MAUL_COST,maulOrderSchema,type MaulAction} from './gatekeeper-maul.ts';
import {BUCKLER_COST,bucklerSchema,startBuckler,type BucklerAction} from './wicket-buckler.ts';
import {beginLantern,fieldLanternSchema,lanternReady,LANTERN_MATERIALS,NIGHT_LANTERN_MS,NIGHT_LANTERN_COST,type LanternAction} from './field-lantern.ts';
import {armorCondition,armorMaterialCost,armorConditionLabel,armorConditionSchema,canReplaceArmor,nextRepair,ARMOR_WEAR_PER_HIT,LOAN_CONDITION,RIVETED_CONDITION,type ArmorConditions,type ArmorMaintenanceAction} from './armor-condition.ts';
import {BASE_FIELD_HEALTH,MAX_FIELD_HEALTH,isTrainingAction,reviseTraining,trainingAllocationSchema,trainingHealth,trainingMana,untrained,type TrainingAction} from './adventurer-attributes.ts';
import {imprint,names as dieNames,patterns,plateDie,plateStampSchema,type ImprintAction} from './field-imprint.ts';
import {beginFinishing,fieldTradePracticeSchema,finishingReady,practicedTrade,tradeRank} from './trade-practice.ts';
import {FORGE_ORDER_MS,forgeOrderSchema,forgeReady} from './forge-order.ts';
import {z} from 'zod';
import {FIELD_KERCHIEFS,KERCHIEF_ACTIONS,type FieldKerchief,KERCHIEF_COLORS,KERCHIEF_PACK_ACTIONS,KERCHIEF_TIES,type FieldDyeAction,VEST_FINISHES,type FieldArmor,type VestFinish,type ArmorFinishAction} from './field-appearance.ts';
import {equippedFieldWeapon,FIELD_WEAPON_IDS,FIELD_WEAPONS,isTwoHandFit,TWO_HAND_FITS,twoHandedWeapon,wieldWeapon,type TwoHandFit} from './field-weapons.ts';

import {learnedCounter,MAX_WEAPON_RANK,practiceGain,WEAPON_RANK_MARKS,WEAPON_SKILL_NAMES,weaponRank} from './weapon-practice.ts';

const practiceMarks=z.number().int().min(0).max(WEAPON_RANK_MARKS[MAX_WEAPON_RANK]!);
export const FIELD_HEALTH=BASE_FIELD_HEALTH;
export const OATCAKE_HEAL=3;
export const SATCHEL_RECOVERY_MS=30*60_000;
export const PADDED_VEST_ARMOR=1;
export const HOPPER_HEALTH=9;
export const PUMPWORKS_KEY='ih2:pumpworks:v1';
export const MAX_FIELD_REVISION=100_000;
export const pumpworksRecordSchema=z.object({
 version:z.literal(1),
 revision:z.number().int().min(0).max(MAX_FIELD_REVISION),
 health:z.number().int().min(0).max(MAX_FIELD_HEALTH),
 training:trainingAllocationSchema.optional(),
 tradePractice:fieldTradePracticeSchema.optional(),
 rod:z.enum(['unissued','packed','equipped']),
 bow:z.enum(['unissued','packed','equipped']).default('unissued'),
 staff:z.enum(['unissued','packed','equipped']).default('unissued'),
 staffSpell:z.literal('bind').optional(),
 maul:z.enum(['packed','equipped']).optional(),
 maulOrder:maulOrderSchema.optional(),
 pike:z.enum(['packed','equipped']).optional(),
 pikeOrder:pikeOrderSchema.optional(),
 repeater:z.enum(['packed','equipped']).optional(),
 repeaterOrder:repeaterOrderSchema.optional(),
 stormglass:z.enum(['packed','equipped']).optional(),
 stormglassOrder:stormglassOrderSchema.optional(),
 blade:z.enum(['unissued','packed','equipped']).default('unissued'),
 vest:z.enum(['unissued','packed','equipped']).default('unissued'),
 kerchief:z.enum(FIELD_KERCHIEFS).default('none'),
 kerchiefDye:z.enum(FIELD_KERCHIEFS).optional(),
 kerchiefTie:z.enum(KERCHIEF_TIES).optional(),
 forge:forgeOrderSchema.optional(),
 jerkin:jerkinOrderSchema.optional(),
 fieldDressing:fieldDressingSchema.optional(),
 plate:plateOrderSchema.optional(),
 stamp:plateStampSchema.optional(),
 lantern:fieldLanternSchema.optional(),
 buckler:bucklerSchema.optional(),
 armorCondition:armorConditionSchema.optional(),
 armorFinishes:z.object({padded:z.enum(VEST_FINISHES).optional(),riveted:z.enum(VEST_FINISHES).optional()}).strict().optional(),
 weaponPractice:z.object({rod:practiceMarks.optional(),bow:practiceMarks.optional(),staff:practiceMarks.optional(),blade:practiceMarks.optional(),maul:practiceMarks.optional(),pike:practiceMarks.optional(),repeater:practiceMarks.optional(),stormglass:practiceMarks.optional()}).strict().optional(),
 oatcake:z.enum(['unissued','packed','used']).default('unissued'),
 satchel:z.enum(['none','carried','at-pump']),
 satchelRecoverBy:z.number().int().nonnegative().optional(),
 overtime:z.literal(true).optional(),
 doubleTime:z.literal(true).optional(),
 timeCard:z.enum(['double','spotless']).optional(),
 shiftAward:z.enum(['bell','silent']).optional(),
 drySocks:z.array(z.enum(['rod','bow','staff','blade'])).min(1).max(4).optional(),
 fight:z.object({
  dry:z.literal(true).optional(),
  health:z.number().int().min(1).max(HOPPER_HEALTH),
  tell:z.enum(['probe','rush','exposed']).optional(),
 }).strict().transform(({health,dry})=>dry?{health,dry}:{health}).nullable(),
 recovering:z.boolean(),
 cleared:z.boolean(),
 reported:z.boolean(),
 rematch:z.boolean().default(false),
}).strict().superRefine((state,ctx)=>{
 if(state.health>trainingHealth(state.training)||state.recovering!==(state.health===0)
    ||state.doubleTime&&(!state.overtime||!state.shiftAward)||state.timeCard&&!state.shiftAward
    ||state.overtime&&!state.rematch||state.shiftAward&&!state.reported
    ||state.fight?.dry&&!state.rematch
    ||state.drySocks&&(!state.reported||new Set(state.drySocks).size!==state.drySocks.length||state.drySocks.some(id=>state[id]==='unissued'))
    ||state.rematch!==(state.reported&&!state.cleared)
    ||state.fight&&(state.recovering||state.cleared)
    ||state.forge?.waterDriven&&!state.reported
    ||plateDie(state.stamp)&&!state.reported
    ||state.stamp!==undefined&&(!state.forge||state.forge.phase==='working'||state.stamp.startedAt<state.forge.readyAt)
    ||state.lantern!==undefined&&(state.stamp?.collectedAt==null||state.lantern.startedAt<state.stamp.collectedAt)
    ||state.buckler!==undefined&&(!state.forge||state.forge.phase==='working'||state.buckler.startedAt<state.forge.readyAt)
    ||state.buckler?.phase==='equipped'&&twoHandedWeapon(equippedFieldWeapon(state))
    ||state.maulOrder!==undefined&&(!state.reported||!state.forge||state.forge.phase==='working'||state.maulOrder.startedAt<state.forge.readyAt)
    ||state.maul!==undefined&&state.maulOrder===undefined
    ||state.pikeOrder!==undefined&&(!state.reported||!state.forge||state.forge.phase==='working'||state.pikeOrder.startedAt<state.forge.readyAt)
    ||state.pike!==undefined&&state.pikeOrder===undefined
    ||state.repeaterOrder!==undefined&&(!state.reported||state.rod==='unissued')
    ||state.repeater!==undefined&&state.repeaterOrder===undefined
    ||state.stormglassOrder!==undefined&&(!state.reported||state.rod==='unissued')
    ||state.stormglass!==undefined&&state.stormglassOrder===undefined
    ||state.stormglassOrder!==undefined&&!state.stormglass&&(state.forge?.phase==='working'||state.stamp?.collectedAt===null
      ||state.lantern?.phase==='working'||state.buckler?.phase==='working'||state.maulOrder&&!state.maul||state.pikeOrder&&!state.pike
      ||state.plate?.phase==='working'||state.repeaterOrder&&!state.repeater)
    ||state.repeaterOrder!==undefined&&!state.repeater&&(state.forge?.phase==='working'||state.stamp?.collectedAt===null
      ||state.lantern?.phase==='working'||state.buckler?.phase==='working'||state.maulOrder&&!state.maul||state.pikeOrder&&!state.pike||state.plate?.phase==='working')
    ||state.fieldDressing!==undefined&&(!state.reported||state.rod==='unissued')
    ||state.fieldDressing?.phase==='working'&&state.jerkin?.phase==='working'
    ||(state.armorCondition?.jerkin!==undefined)!==!!(state.jerkin&&state.jerkin.phase!=='working')
    ||(state.armorCondition?.plate!==undefined)!==!!(state.plate&&state.plate.phase!=='working')
    ||state.plate!==undefined&&(!state.reported||state.rod==='unissued')
    ||state.plate?.phase==='working'&&(state.forge?.phase==='working'||state.stamp?.collectedAt===null
      ||state.lantern?.phase==='working'||state.buckler?.phase==='working'||state.maulOrder&&!state.maul||state.pikeOrder&&!state.pike)
    ||state.plate?.phase==='equipped'&&(state.vest==='equipped'||state.forge?.phase==='equipped'||state.jerkin?.phase==='equipped')
    ||state.jerkin?.phase==='equipped'&&(state.vest==='equipped'||state.forge?.phase==='equipped')
    ||state.armorCondition?.padded!==undefined&&state.vest==='unissued'
    ||state.armorCondition?.riveted!==undefined&&(!state.forge||state.forge.phase==='working')
    ||state.armorFinishes?.padded==='brass'
    ||state.armorFinishes?.riveted==='brass'&&state.stamp?.collectedAt==null
    ||state.armorFinishes?.padded!==undefined&&state.vest==='unissued'
    ||state.armorFinishes?.riveted!==undefined&&(!state.forge||state.forge.phase==='working')
    ||FIELD_WEAPON_IDS.some(slot=>(state[slot]===undefined||state[slot]==='unissued')&&(state.weaponPractice?.[slot]??0)>0)
    ||FIELD_WEAPON_IDS.filter(slot=>state[slot]==='equipped').length>1
    ||state.kerchief!=='none'&&state.kerchiefDye!==undefined&&state.kerchief!==state.kerchiefDye
    ||state.kerchiefTie==='wrap'&&(state.kerchiefDye??state.kerchief)==='none'
    ||state.forge?.phase==='equipped'&&state.vest==='equipped'
    ||state.rod==='unissued'&&state.forge!==undefined
    ||state.rod==='unissued'&&state.kerchiefDye!==undefined&&state.kerchiefDye!=='none'
    ||state.rod==='unissued'&&(state.oatcake!=='unissued'||state.bow!=='unissued'||state.staff!=='unissued'||state.vest!=='unissued'||state.kerchief!=='none')
    ||state.staffSpell!==undefined&&(state.staff==='unissued'||trainingMana(state.training)<BIND_MANA)
    ||state.blade!=='unissued'&&(!state.reported||state.rod==='unissued')
    ||state.satchelRecoverBy!==undefined&&state.satchel!=='at-pump'
    ||(state.rod==='unissued')!==(state.satchel==='none')){
  ctx.addIssue({code:'custom',message:'The survey record is inconsistent.'});
 }
});
export type PumpworksState=z.infer<typeof pumpworksRecordSchema>;
export function fieldSewingOrder(state:PumpworksState|undefined){
 const jerkin=state?.jerkin,dressing=state?.fieldDressing;
 if(jerkin?.phase==='working')return {name:JERKIN_NAME,readyAt:jerkin.readyAt};
 if(dressing?.phase==='working')return {name:FIELD_DRESSING_NAME,readyAt:dressing.readyAt};
}
export type PumpworksAction=ImprintAction|JerkinAction|BreezePreparation|FieldDressingAction|PlateAction|TrainingAction|LanternAction|BucklerAction|MaulAction|PikeAction|RepeaterAction|StormglassAction|TwoHandFit|ArmorMaintenanceAction|ArmorFinishAction|FieldDyeAction|'issue'|'borrow-bow'|'borrow-staff'|'equip-staff'|'pack-staff'|'borrow-blade'|'equip-blade'|'pack-blade'|'borrow-vest'|'equip-vest'|'pack-vest'|'start-forge'|'press-vest'|'collect-forge'|'start-stamp'|'collect-stamp'|'equip-riveted'|'pack-riveted'|'oatcake'|'eat'|'equip'|'pack'|'equip-bow'|'pack-bow'|'begin'|'strike'|'counter'|'hit'|'splash-hit'|'guard'|'retreat'|'rest'|'overtime'|'double-time'|'clock-out'|'rematch'|'wake'|'recover'|'replace-satchel'|'report';
export type PumpworksPlace='locker'|'forge'|'arena'|'bench'|'bed'|'cache'|'desk'|'training'|'sewing-table'|'elsewhere';
type Result={ok:false;message:string}|{ok:true;state:PumpworksState;message:string;returnToBed?:true};

export const freshPumpworks=():PumpworksState=>({
 version:1,revision:0,health:FIELD_HEALTH,rod:'unissued',bow:'unissued',staff:'unissued',blade:'unissued',vest:'unissued',kerchief:'none',oatcake:'unissued',satchel:'none',fight:null,recovering:false,cleared:false,reported:false,rematch:false,
});

export type {FieldArmor} from './field-appearance.ts';
export function equippedArmor(state:PumpworksState):FieldArmor|null{
 if(state.plate?.phase==='equipped')return 'plate';
 if(state.jerkin?.phase==='equipped')return 'jerkin';
 return state.forge?.phase==='equipped'?'riveted':state.vest==='equipped'?'padded':null;
}
export const fieldArmorFinish=(state:PumpworksState|null|undefined,armor:FieldArmor):VestFinish=>
 armor==='jerkin'||armor==='plate'?'original':state?.armorFinishes?.[armor]??'original';
export function smithingRank(state:PumpworksState){
 if(state.lantern&&state.lantern.phase!=='working')return 3;
 return tradeRank(!!state.forge&&state.forge.phase!=='working',state.stamp?.collectedAt!=null);
}
export function pendingForgeWork(state:PumpworksState|null|undefined){
 if(state?.forge?.phase==='working')return {item:'vest' as const,readyAt:state.forge.readyAt};
 if(state?.stamp?.collectedAt===null)return {item:'brass' as const,readyAt:state.stamp.readyAt};
 if(state?.lantern?.phase==='working')return {item:'lantern' as const,readyAt:state.lantern.readyAt};
 if(state?.lantern?.nightRefit?.finishedAt===null)return {item:'night-lantern' as const,readyAt:state.lantern.nightRefit.readyAt};
 if(state?.buckler?.phase==='working')return {item:'buckler' as const,readyAt:state.buckler.readyAt};
 if(state?.maulOrder&&!state.maul)return {item:'maul' as const,readyAt:state.maulOrder.readyAt};
 if(state?.pikeOrder&&!state.pike)return {item:'pike' as const,readyAt:state.pikeOrder.readyAt};
 if(state?.repeaterOrder&&!state.repeater)return {item:'repeater' as const,readyAt:state.repeaterOrder.readyAt};
 if(state?.stormglassOrder&&!state.stormglass)return {item:'stormglass' as const,readyAt:state.stormglassOrder.readyAt};
 if(state?.plate?.phase==='working')return {item:'plate' as const,readyAt:state.plate.readyAt};
 return null;
}
export function fieldMaterialCost(action:unknown):{scrap:number;supplies:number;pine?:1}|null{
 if(action==='start-night-lantern')return NIGHT_LANTERN_COST;
 if(action==='start-plate')return PLATE_COST;
 if(action==='refit-plate')return PLATE_REFIT_COST;
 if(action==='start-pike')return PIKE_COST;
 if(action==='start-repeater')return REPEATER_COST;
 if(action==='start-stormglass')return STORMGLASS_COST;
 if(action==='start-jerkin')return JERKIN_COST;
 if(action==='start-field-dressing')return FIELD_DRESSING_COST;
 if(action==='mend-jerkin')return JERKIN_MEND_COST;
 return action==='start-lantern'?LANTERN_MATERIALS:action==='start-buckler'?BUCKLER_COST:action==='start-maul'?MAUL_COST:armorMaterialCost(action);
}
export function armorProtection(armor:FieldArmor){return armor==='plate'?PLATE_ARMOR:PADDED_VEST_ARMOR;}
export function fieldArmor(state:PumpworksState){
 const armor=equippedArmor(state);
 return armor&&armorCondition(state.armorCondition,armor).current>0?armorProtection(armor):0;
}
export function armorContactOutcome(armor:FieldArmor|null,current:number,baseDamage:number){
 const damage=Math.max(1,baseDamage-(armor&&current>0?armorProtection(armor):0));
 if(!armor||damage>=baseDamage)return{damage,conditionLost:0};
 const wear=armor==='plate'?plateWear(baseDamage):armor==='jerkin'?jerkinWear(baseDamage):ARMOR_WEAR_PER_HIT;
 return{damage,conditionLost:Math.min(current,wear)};
}
export function resolveArmorContact(state:PumpworksState,baseDamage:number){
 const armor=equippedArmor(state);
 const before=armor?armorCondition(state.armorCondition,armor):null;
 const {damage,conditionLost}=armorContactOutcome(armor,before?.current??0,baseDamage);
 if(!armor||!before||conditionLost===0)return {damage,conditions:state.armorCondition,note:''};
 const changed={...before,current:before.current-conditionLost};
 const conditions:ArmorConditions={...state.armorCondition,[armor]:changed};
 const kind=armorConditionLabel(changed);
 const label=armor==='plate'?'plate':armor==='jerkin'?'jerkin':'vest';
 const note=kind!==armorConditionLabel(before)?kind==='Broken'?' Your '+label+' broke.':' Your '+label+' is worn.':'';
 return {damage,conditions,note};
}
export function satchelExpired(state:PumpworksState,now:number){
 return state.satchel==='at-pump'&&state.satchelRecoverBy!==undefined&&now>=state.satchelRecoverBy;
}

export function applyPumpworks(state:PumpworksState,action:PumpworksAction,place:PumpworksPlace,now=Date.now(),options:{patterns?:ReturnType<typeof patterns>;earnedTraining?:number;wear?:true;connected?:true;knowsJerkin?:boolean;knowsPlate?:boolean;knowsRepeater?:boolean;knowsStormglass?:boolean;sewingBusy?:boolean}={}):Result{
 const refuse=(message:string):Result=>({ok:false,message});
 const accept=(changes:Partial<PumpworksState>,message:string,returnToBed?:true):Result=>{
  const tradePractice=options.connected&&typeof action==='string'?practicedTrade(state.tradePractice,action,now):undefined;
  return {ok:true,state:{...state,...changes,...(tradePractice?{tradePractice}:{}),revision:state.revision+1},
   message,...(returnToBed?{returnToBed}:{})};
 };
 if(options.connected&&(action==='overtime'||action==='double-time'||action==='clock-out'||state.overtime))return refuse('Overtime is a solo outing.');
 if(state.revision>=MAX_FIELD_REVISION)return refuse('The survey record cannot hold another entry.');
 if(state.recovering&&action!=='wake')return refuse('Recover at the boarding house first.');
 const packPlate=()=>state.plate?.phase==='equipped'?{plate:{...state.plate,phase:'packed' as const}}:{};
 const packJerkin=()=>state.jerkin?.phase==='equipped'?{jerkin:{...state.jerkin,phase:'packed' as const}}:{};
 const maxHealth=trainingHealth(state.training);
 if(isTrainingAction(action)){
  if(place!=='training'||state.fight)return refuse('Use the workshop bench to train while safe.');
  const allocation=reviseTraining(state.training??untrained,action,options.earnedTraining??0);
  if(!allocation)return refuse('Choose an available training point.');
  const restoreWard=state.staffSpell==='bind'&&trainingMana(allocation)<BIND_MANA;
  return accept({training:allocation,health:Math.min(state.health,trainingHealth(allocation)),
   ...(restoreWard?{staffSpell:undefined}:{})},restoreWard?'Training saved. Breeze staff returned to Ward.':'Training saved.');
 }
 if(isBreezePreparation(action)){
  if(!options.connected||place!=='bench'||state.fight||state.staff==='unissued')return refuse('Take your Breeze staff to the dry bench to prepare a spell.');
  const bind=action==='prepare-bind';
  if(bind&&trainingMana(state.training)<BIND_MANA)return refuse('Train Intelligence to hold 2 Mana for Bind.');
  if(bind===(state.staffSpell==='bind'))return refuse('That spell is already prepared.');
  return accept({staffSpell:bind?'bind':undefined},bind?'Bind prepared.':'Ward prepared.');
 }
 if(isTwoHandFit(action)){
  if(!options.connected||place!=='elsewhere'||state.fight)return refuse('Review your fit after leaving the encounter.');
  const weapon=TWO_HAND_FITS[action],buckler=state.buckler;
  if(buckler?.phase!=='equipped'||state[weapon]!=='packed')return refuse('Your held items changed. Review the fit again.');
  return accept({...wieldWeapon(state,weapon),buckler:{...buckler,phase:'packed'}},
   FIELD_WEAPONS[weapon].name+' equipped. Wicket Buckler packed.');
 }
 const fitKerchief=(dye:FieldKerchief,kerchief:FieldKerchief,tie=state.kerchiefTie??'knot')=>{
  if(place!=='elsewhere'||state.rod==='unissued'||state.fight)return refuse('Change your look outside the encounter.');
  if(state.kerchief===kerchief&&(state.kerchiefDye??state.kerchief)===dye&&(state.kerchiefTie??'knot')===tie)return refuse('This look is already saved.');
  return accept({kerchief,kerchiefDye:dye,kerchiefTie:tie},
   kerchief==='none'?'Kerchief packed. Its dye stays with it.':KERCHIEF_COLORS[kerchief].label+' kerchief worn.');
 };
 if(typeof action==='object'){
  if(!('armor' in action))return fitKerchief(action.dye,action.wear?action.dye:'none',action.tie);
  const {armor,finish}=action;
  const owned=armor==='padded'?state.vest!=='unissued':state.forge&&state.forge.phase!=='working';
  if(place!=='elsewhere'||state.fight||!owned)return refuse('Finish changing your armor after the encounter and with the vest in Bag.');
  if(finish==='brass'&&(armor!=='riveted'||state.stamp?.collectedAt==null))return refuse('Finish the brass plate at the forge first.');
  if((state.armorFinishes?.[armor]??'original')===finish)return refuse('This armor finish is already saved.');
  return accept({armorFinishes:{...state.armorFinishes,[armor]:finish}},'Armor finish saved.');
 }
 switch(action){
  case 'start-field-dressing':{
   if(!options.connected||place!=='sewing-table'||!state.reported||state.rod==='unissued')
    return refuse('Report the Pumpworks survey before folding a dressing at the sewing table.');
   if(state.fieldDressing)return refuse(state.fieldDressing.phase==='dropped'?
    'Recover your dropped dressing before folding another.':'Collect or use your current field dressing first.');
   if(options.sewingBusy||state.jerkin?.phase==='working')return refuse('Collect your current sewing order first.');
   if(!Number.isSafeInteger(now)||now<0||now>Number.MAX_SAFE_INTEGER-FIELD_DRESSING_TIME)
    return refuse('The sewing clock needs to settle.');
   return accept({fieldDressing:{phase:'working',startedAt:now,readyAt:now+FIELD_DRESSING_TIME}},
    'Field dressing started. Collect it in 15 minutes.');
  }
  case 'collect-field-dressing':{
   if(!options.connected||place!=='sewing-table'||state.fieldDressing?.phase!=='working'||now<state.fieldDressing.readyAt)
    return refuse('Collect the finished dressing at the sewing table.');
   return accept({fieldDressing:{phase:'packed'}},'Field dressing packed in Bag.');
  }
  case 'start-jerkin':{
   if(!options.connected||place!=='sewing-table'||!options.knowsJerkin)return refuse('Complete both woodland repairs to learn this pattern, then visit the sewing table.');
   if((options.sewingBusy||state.fieldDressing?.phase==='working'))return refuse('Collect the current sewing order before starting another.');
   if(state.jerkin&&(state.jerkin.phase==='working'||!state.armorCondition?.jerkin||!jerkinCanReplace(state.armorCondition.jerkin)))
    return refuse('Your current jerkin is still in service.');
   if(!Number.isSafeInteger(now)||now<0||now>Number.MAX_SAFE_INTEGER-JERKIN_ORDER_MS)return refuse('The sewing clock needs to settle.');
   const {jerkin:_worn,...conditions}=state.armorCondition??{};
   return accept({jerkin:{startedAt:now,readyAt:now+JERKIN_ORDER_MS,phase:'working'},armorCondition:conditions},
    'Hedgehide Jerkin started. Collect it at the sewing table after 45 minutes.');
  }
  case 'collect-jerkin':{
   const order=state.jerkin;
   if(!options.connected||place!=='sewing-table'||order?.phase!=='working'||now<order.readyAt)
    return refuse('Collect your finished jerkin at the sewing table.');
   return accept({jerkin:{...order,phase:'packed'},armorCondition:{...state.armorCondition,jerkin:newJerkinCondition()}},'Hedgehide Jerkin packed in Bag.');
  }
  case 'mend-jerkin':{
   if(!options.connected||place!=='sewing-table'||!state.armorCondition?.jerkin)return refuse('Bring your jerkin to the sewing table.');
   const condition=nextJerkinMend(state.armorCondition.jerkin);
   return condition?accept({armorCondition:{...state.armorCondition,jerkin:condition}},'Jerkin mended to '+condition.current+' condition. The new maximum is '+condition.ceiling+'.'):
    refuse('This jerkin needs more wear before a mend, or is ready to replace.');
  }
  case 'equip-jerkin':
  case 'pack-jerkin':{
   const order=state.jerkin;
   if(!options.connected||state.fight||!order||order.phase==='working')return refuse('Collect the jerkin and finish the encounter before changing armor.');
   if(action==='pack-jerkin'&&order.phase==='equipped')return accept({jerkin:{...order,phase:'packed'}},'Hedgehide Jerkin packed.');
   if(action==='equip-jerkin'&&order.phase==='packed'){
    const forge=state.forge?.phase==='equipped'?{...state.forge,phase:'packed' as const}:state.forge;
    return accept({...packPlate(),jerkin:{...order,phase:'equipped'},vest:state.vest==='equipped'?'packed':state.vest,forge},JERKIN_NAME+' equipped.');
   }
   return refuse('That armor fit is already saved.');
  }
  case 'issue':
   if(place!=='locker'||state.rod!=='unissued')return refuse('Your survey kit is already issued or the locker is out of reach.');
   return accept({rod:'equipped',oatcake:'packed',satchel:'carried'},'Sounding rod equipped. Field satchel and oatcake packed.');
  case 'kerchief-none':
  case 'kerchief-clay':
  case 'kerchief-fern':
  case 'kerchief-indigo':
  case 'kerchief-pack-clay':
  case 'kerchief-pack-fern':
  case 'kerchief-pack-indigo': {
   const previous=state.kerchiefDye??state.kerchief;
   const kerchief=action in KERCHIEF_ACTIONS?KERCHIEF_ACTIONS[action as keyof typeof KERCHIEF_ACTIONS]:'none';
   const dye=action in KERCHIEF_PACK_ACTIONS?KERCHIEF_PACK_ACTIONS[action as keyof typeof KERCHIEF_PACK_ACTIONS]
    :kerchief==='none'?previous:kerchief;
   return fitKerchief(dye,kerchief);
  }
  case 'borrow-bow':
   if(place!=='locker'||state.rod==='unissued'||state.bow!=='unissued'||state.fight)return refuse('The field bow is on loan from the survey locker.');
   return state.buckler?.phase==='equipped'?accept({bow:'packed'},'Field bow packed. Pack the buckler before equipping it.'):
    accept(wieldWeapon(state,'bow'),'Field bow equipped. Your other weapons are in Bag.');
  case 'borrow-staff':
   if(place!=='locker'||state.rod==='unissued'||state.staff!=='unissued'||state.fight)return refuse('The breeze staff is on loan from the survey locker.');
   return state.buckler?.phase==='equipped'?accept({staff:'packed'},'Breeze staff packed. Pack the buckler before equipping it.'):
    accept(wieldWeapon(state,'staff'),'Breeze staff equipped.');
  case 'borrow-blade':
   if(!state.reported)return refuse('File your first completed survey to unlock the clearing blade.');
   if(place!=='locker'||state.blade!=='unissued'||state.fight)return refuse('The clearing blade is on loan from the survey locker.');
   return accept(wieldWeapon(state,'blade'),'Clearing blade equipped. Get close to make each short stroke count.');
  case 'borrow-vest':
   if(place!=='locker'||state.rod==='unissued'||state.vest!=='unissued'||state.fight)return refuse('The padded vest is on loan from the survey locker.');
   const forge=state.forge?.phase==='equipped'?{...state.forge,phase:'packed' as const}:state.forge;
   return accept({...packJerkin(),...packPlate(),vest:'equipped',...(forge?{forge}:{})},'Padded vest equipped.');
  case 'equip-vest':
  case 'pack-vest':
   if(state.fight)return refuse('End the encounter before changing gear.');
   if(action==='equip-vest'&&state.vest==='packed'){
    const forge=state.forge?.phase==='equipped'?{...state.forge,phase:'packed' as const}:state.forge;
    return accept({...packJerkin(),...packPlate(),vest:'equipped',...(forge?{forge}:{})},'Padded vest equipped.');
   }
   if(action==='pack-vest'&&state.vest==='equipped')return accept({vest:'packed'},'Padded vest packed.');
   return refuse('Check your current outing gear.');
  case 'start-forge':
   if(place!=='forge'||state.rod==='unissued'||state.fight)return refuse('Bring the survey kit to the dry-side forge.');
   if(state.forge)return refuse('The forge has one training blank per kit.');
   if(pendingForgeWork(state))return refuse('Collect your current forge work first.');
   if(!Number.isSafeInteger(now)||now<0||now>Number.MAX_SAFE_INTEGER-FORGE_ORDER_MS)return refuse('The forge clock needs to settle.');
   return accept({forge:{startedAt:now,readyAt:now+FORGE_ORDER_MS,phase:'working'}},'The riveted vest is underway.');
  case 'press-vest':
  case 'collect-forge': {
   const order=state.forge;
   if(place!=='forge'||order?.phase!=='working'||state.fight||!Number.isSafeInteger(now)||now<order.startedAt)
    return refuse('Collect the finished vest at the dry-side forge.');
   if(action==='press-vest'&&(options.connected||!state.cleared||!state.reported))
    return refuse('The water press needs a running pump and a signed inspection.');
   const early=!forgeReady(order,now);
   if(early&&action!=='press-vest')return refuse('Collect the finished vest at the dry-side forge.');
   // If the timer elapsed during the last stroke, settle the original order.
   const completed=early?{...order,readyAt:now,waterDriven:true as const}:order;
   const vest=state.vest==='equipped'?'packed':state.vest;
   return accept({...packJerkin(),...packPlate(),vest,forge:{...completed,phase:'equipped'}},'Riveted vest collected and equipped. Smithing rank 1.');
  }
  case 'start-stamp': {
   if(pendingForgeWork(state))return refuse('Collect your current forge work first.');
   if(place!=='forge'||!state.forge||state.forge.phase==='working'||state.fight||now<state.forge.readyAt)
    return refuse('Bring your finished riveted vest to the forge.');
   if(state.stamp)return refuse('Your brass plate already has a forge order.');
   const stamp=beginFinishing(now);
   return stamp?accept({stamp},'Brass plate underway. The stamp is surprisingly official.'):refuse('The forge clock needs to settle.');
  }
  case 'engrave-fox':case 'engrave-owl':case 'engrave-snail':{
   const die=imprint(action),stamp=state.stamp;
   if(!die||options.connected||!options.patterns?.includes(die)||!state.reported||!state.cleared||
      place!=='forge'||state.fight||!stamp||!Number.isSafeInteger(now)||now<(stamp.collectedAt??stamp.startedAt))
    return refuse('Bring the bound sketch and your plate to the restored forge.');
   if(plateDie(stamp)===die&&state.armorFinishes?.riveted==='brass')return refuse('That design is already on the vest.');
   return accept({stamp:{...stamp,die,collectedAt:stamp.collectedAt??now},
    armorFinishes:{...state.armorFinishes,riveted:'brass'}},
    dieNames[die]+' stamped in brass. '+(stamp.collectedAt===null?'Smithing rank 2. ':'')+
    (state.forge?.phase==='equipped'?'Fitted to your vest.':'Equip your riveted vest in Bag.'));
  }
  case 'collect-stamp':
   if(place!=='forge'||state.fight||!state.stamp||!finishingReady(state.stamp,now))
    return refuse('Collect the finished brass plate at the dry-side forge.');
   return accept({stamp:{...state.stamp,collectedAt:now}},'Brass plate finish unlocked. Smithing rank 2.');
  case 'start-lantern': {
   if(pendingForgeWork(state))return refuse('Collect your current forge work first.');
   if(!options.connected||place!=='forge'||state.fight||state.stamp?.collectedAt==null||now<state.stamp.collectedAt)
    return refuse('Finish the brass plate before making a lantern at the field forge.');
   if(state.lantern)return refuse('You already have a lantern order.');
   const lantern=beginLantern(now);
   return lantern?accept({lantern},'Inspection lantern underway. No one has checked the bulb rating.'):refuse('The forge clock needs to settle.');
  }
  case 'collect-lantern':
   if(!options.connected||place!=='forge'||state.fight||!state.lantern||!lanternReady(state.lantern,now))
    return refuse('Collect the finished lantern at the dry-side forge.');
   return accept({lantern:{...state.lantern,phase:'equipped'}},'Inspection lantern clipped on. Smithing rank 3.');
  case 'start-night-lantern': {
   const lantern=state.lantern;
   if(!options.connected||place!=='forge'||state.fight||state.recovering||!options.knowsPlate||
      !lantern||lantern.phase==='working')return refuse('Bring an inspection lantern and earn the Collector’s Gauge first.');
   if(lantern.nightRefit||pendingForgeWork(state))return refuse('Check the current work at the forge.');
   const updated=fieldLanternSchema.safeParse({...lantern,nightRefit:{startedAt:now,readyAt:now+NIGHT_LANTERN_MS,finishedAt:null}});
   return updated.success?accept({lantern:updated.data},'Night Shift refit underway. Your lantern stays available.'):refuse('The forge clock needs to settle.');
  }
  case 'collect-night-lantern': {
   const lantern=state.lantern,refit=lantern?.nightRefit;
   if(!options.connected||place!=='forge'||state.fight||state.recovering||!lantern||
      !refit||refit.finishedAt!==null||now<refit.readyAt)return refuse('Collect the finished Night Shift refit at the dry-side forge.');
   return accept({lantern:{...lantern,nightRefit:{...refit,finishedAt:now},finish:'night-shift'}},'Night Shift lens fitted. The night clerk can see the floor.');
  }
  case 'use-night-lantern':
  case 'use-original-lantern': {
   const lantern=state.lantern;
   if(!options.connected||place!=='forge'||state.fight||state.recovering||!lantern||lantern.nightRefit?.finishedAt==null)
    return refuse('Collect the Night Shift refit before changing the lens.');
   const finish=action==='use-night-lantern'?'night-shift':undefined;
   if(lantern.finish===finish)return refuse('That lens is already fitted.');
   return accept({lantern:{...lantern,finish}},finish?'Night Shift lens fitted.':'Original inspection lens fitted.');
  }
  case 'equip-lantern':
  case 'pack-lantern': {
   if(!options.connected||state.fight||state.recovering||!state.lantern||state.lantern.phase==='working')
    return refuse('Collect the lantern and reach a safe place before changing it.');
   const phase=action==='equip-lantern'?'equipped':'packed';
   if(state.lantern.phase===phase)return refuse('The lantern is already '+phase+'.');
   return accept({lantern:{...state.lantern,phase}},phase==='equipped'?'Inspection lantern clipped on.':'Inspection lantern packed.');
  }
  case 'start-buckler': {
   if(!options.connected||place!=='forge'||state.fight||!state.forge||state.forge.phase==='working')
    return refuse('Finish a riveted vest at the dry-side forge first.');
   if(state.buckler)return refuse('Your Wicket Buckler order is already saved.');
   if(pendingForgeWork(state))return refuse('Collect your current forge work first.');
   const buckler=startBuckler(now);
   if(!buckler||now<state.forge.readyAt)return refuse('The forge clock needs to settle.');
   return accept({buckler},'Wicket Buckler underway. A very small wall in progress.');
  }
  case 'collect-buckler': {
   if(!options.connected||place!=='forge'||state.fight||state.buckler?.phase!=='working'||now<state.buckler.readyAt)
    return refuse('Collect the finished Wicket Buckler at the forge.');
   return accept({buckler:{...state.buckler,phase:'packed'}},'Wicket Buckler packed in Bag.');
  }
  case 'equip-buckler':
  case 'pack-buckler': {
   const buckler=state.buckler;
   if(!options.connected||state.fight||!buckler||buckler.phase==='working')return refuse('Finish the buckler and leave the encounter first.');
   if(action==='equip-buckler'){
    if(twoHandedWeapon(equippedFieldWeapon(state)))return refuse('Pack your two-handed weapon before equipping the buckler.');
    if(buckler.phase==='packed')return accept({buckler:{...buckler,phase:'equipped'}},'Wicket Buckler equipped offhand.');
   }else if(buckler.phase==='equipped')return accept({buckler:{...buckler,phase:'packed'}},'Wicket Buckler packed.');
   return refuse('The buckler is already in that position.');
  }
  case 'start-maul': {
   if(!options.connected||place!=='forge'||state.fight||!state.reported||!state.forge||state.forge.phase==='working')
    return refuse('File your survey and finish a riveted vest first.');
   if(state.maulOrder)return refuse('Your maul order is already saved.');
   if(pendingForgeWork(state))return refuse('Collect your current forge work first.');
   const maulOrder=beginMaul(now);
   if(!maulOrder||now<state.forge.readyAt)return refuse('The forge clock needs to settle.');
   return accept({maulOrder},'Gatekeeper’s Maul underway. Good for opening gates under protest.');
  }
  case 'collect-maul':
   if(!options.connected||place!=='forge'||state.fight||!state.maulOrder||state.maul||now<state.maulOrder.readyAt)
    return refuse('Collect the finished maul at the dry-side forge.');
   return accept({maul:'packed'},'Gatekeeper’s Maul packed in Bag.');
  case 'equip-maul':
  case 'pack-maul':
   if(!options.connected||state.fight||!state.maul)return refuse('Finish the maul and leave the encounter first.');
   if(action==='equip-maul'){
    if(state.buckler?.phase==='equipped')return refuse('Pack the buckler before equipping the two-handed maul.');
    if(state.maul==='packed')return accept(wieldWeapon(state,'maul'),'Gatekeeper’s Maul equipped.');
   }else if(state.maul==='equipped')return accept({maul:'packed'},'Gatekeeper’s Maul packed.');
   return refuse('The maul is already in that position.');
  case 'start-plate':{
   if(!options.connected||place!=='forge'||state.fight||!state.reported||state.rod==='unissued'||!options.knowsPlate)
    return refuse('Claim the Collector’s Overdue Gauge to learn this pattern.');
   if(pendingForgeWork(state))return refuse('Collect your current forge work first.');
   if(state.plate&&(!state.armorCondition?.plate||!plateCanReplace(state.armorCondition.plate)))
    return refuse('Your current plate can still be repaired or worn.');
   const plate=startPlate(now);
   if(!plate)return refuse('The forge clock needs to settle.');
   const {plate:_used,...armorCondition}=state.armorCondition??{};
   return accept({plate,armorCondition},'Plate underway. The buckles are being negotiated.');
  }
  case 'collect-plate':{
   const plate=state.plate;
   if(!options.connected||place!=='forge'||state.fight||plate?.phase!=='working'||now<plate.readyAt)
    return refuse('Collect the finished plate at the dry-side forge.');
   return accept({plate:{...plate,phase:'packed'},armorCondition:{...state.armorCondition,plate:newPlateCondition()}},
    PLATE_NAME+' packed in Bag.');
  }
  case 'refit-plate':{
   if(!options.connected||place!=='forge'||state.fight||!state.armorCondition?.plate)
    return refuse('Bring your plate to the dry-side forge.');
   const condition=nextPlateRefit(state.armorCondition.plate);
   if(!condition)return refuse('This plate needs more wear before a refit, or is ready to replace.');
   return accept({armorCondition:{...state.armorCondition,plate:condition}},
    'Plate refitted to '+condition.current+' condition. The new maximum is '+condition.ceiling+'.');
  }
  case 'equip-plate':
  case 'pack-plate':{
   const plate=state.plate;
   if(!options.connected||state.fight||state.recovering||!plate||plate.phase==='working')
    return refuse('Collect the plate and reach a safe place before changing armor.');
   if(action==='pack-plate'&&plate.phase==='equipped')
    return accept({plate:{...plate,phase:'packed'}},PLATE_NAME+' packed.');
   if(action==='equip-plate'&&plate.phase==='packed'){
    const forge=state.forge?.phase==='equipped'?{...state.forge,phase:'packed' as const}:state.forge;
    return accept({...packJerkin(),plate:{...plate,phase:'equipped'},vest:state.vest==='equipped'?'packed':state.vest,forge},
     PLATE_NAME+' equipped.');
   }
   return refuse('The plate is already in that position.');
  }
  case 'start-pike': {
   if(!options.connected||place!=='forge'||state.fight||!state.reported||!state.forge||state.forge.phase==='working')
    return refuse('File your survey and finish a riveted vest first.');
   if(state.pikeOrder)return refuse('Your pike order is already saved.');
   if(pendingForgeWork(state))return refuse('Collect your current forge work first.');
   const pikeOrder=beginPike(now);
   if(!pikeOrder||now<state.forge.readyAt)return refuse('The forge clock needs to settle.');
   return accept({pikeOrder},'Ditch-Keeper’s Pike underway. Mind the point when it comes back.');
  }
  case 'collect-pike':
   if(!options.connected||place!=='forge'||state.fight||!state.pikeOrder||state.pike||now<state.pikeOrder.readyAt)
    return refuse('Collect the finished pike at the dry-side forge.');
   return accept({pike:'packed'},'Ditch-Keeper’s Pike packed in Bag.');
  case 'equip-pike':
  case 'pack-pike':
   if(!options.connected||state.fight||!state.pike)return refuse('Finish the pike and leave the encounter first.');
   if(action==='equip-pike'){
    if(state.buckler?.phase==='equipped')return refuse('Pack the buckler before equipping the two-handed pike.');
    if(state.pike==='packed')return accept(wieldWeapon(state,'pike'),'Ditch-Keeper’s Pike equipped.');
   }else if(state.pike==='equipped')return accept({pike:'packed'},'Ditch-Keeper’s Pike packed.');
   return refuse('The pike is already in that position.');
  case 'start-repeater': {
   if(!options.connected||place!=='forge'||state.fight||!state.reported||state.rod==='unissued'||!options.knowsRepeater)
    return refuse('Recover the Flooded Archive chart to learn this pattern.');
   if(state.repeaterOrder)return refuse('Your repeater order is already saved.');
   if(pendingForgeWork(state))return refuse('Collect your current forge work first.');
   const repeaterOrder=beginRepeater(now);
   if(!repeaterOrder)return refuse('The forge clock needs to settle.');
   return accept({repeaterOrder},'Hedgerow Repeater underway. The spring has been briefed.');
  }
  case 'collect-repeater':
   if(!options.connected||place!=='forge'||state.fight||!state.repeaterOrder||state.repeater||now<state.repeaterOrder.readyAt)
    return refuse('Collect the finished repeater at the dry-side forge.');
   return accept({repeater:'packed'},'Hedgerow Repeater packed in Bag.');
  case 'equip-repeater':
  case 'pack-repeater':
   if(!options.connected||state.fight||!state.repeater)return refuse('Finish the repeater and leave the encounter first.');
   if(action==='equip-repeater'){
    if(state.buckler?.phase==='equipped')return refuse('Pack the buckler before equipping the two-handed repeater.');
    if(state.repeater==='packed')return accept(wieldWeapon(state,'repeater'),'Hedgerow Repeater equipped.');
   }else if(state.repeater==='equipped')return accept({repeater:'packed'},'Hedgerow Repeater packed.');
   return refuse('The repeater is already in that position.');
  case 'start-stormglass': {
   if(!options.connected||place!=='forge'||state.fight||!state.reported||state.rod==='unissued'||!options.knowsStormglass)
    return refuse('Finish Wren’s survey at the Mossbank sawmill to learn this pattern.');
   if(state.stormglassOrder)return refuse('Your Stormglass order is already saved.');
   if(pendingForgeWork(state))return refuse('Collect your current forge work first.');
   const stormglassOrder=beginStormglass(now);
   if(!stormglassOrder)return refuse('The forge clock needs to settle.');
   return accept({stormglassOrder},'Stormglass Caster underway. Keep it grounded at the bench.');
  }
  case 'collect-stormglass':
   if(!options.connected||place!=='forge'||state.fight||!state.stormglassOrder||state.stormglass||now<state.stormglassOrder.readyAt)
    return refuse('Collect the finished caster at the dry-side forge.');
   return accept({stormglass:'packed'},'Stormglass Caster packed in Bag.');
  case 'equip-stormglass':
  case 'pack-stormglass':
   if(!options.connected||state.fight||!state.stormglass)return refuse('Finish the caster and leave the encounter first.');
   if(action==='equip-stormglass'){
    if(state.buckler?.phase==='equipped')return refuse('Pack the buckler before equipping the two-handed caster.');
    if(state.stormglass==='packed')return accept(wieldWeapon(state,'stormglass'),'Stormglass Caster equipped.');
   }else if(state.stormglass==='equipped')return accept({stormglass:'packed'},'Stormglass Caster packed.');
   return refuse('The caster is already in that position.');
  case 'equip-riveted':
  case 'pack-riveted': {
   if(!state.forge||state.fight)return refuse('Check the forge and end the encounter before changing armor.');
   if(action==='pack-riveted'&&state.forge.phase==='equipped')return accept({forge:{...state.forge,phase:'packed'}},'Riveted vest packed.');
   if(action==='equip-riveted'&&state.forge.phase==='packed'){
    const vest=state.vest==='equipped'?'packed':state.vest;
    return accept({...packJerkin(),...packPlate(),vest,forge:{...state.forge,phase:'equipped'}},'Riveted vest equipped.');
   }
   return refuse('Check your current outing gear.');
  }
  case 'oatcake':
   if(place!=='locker'||state.rod==='unissued'||state.oatcake!=='unissued')return refuse('There is no new oatcake in the survey locker.');
   if(state.satchel!=='carried')return refuse('Bring your field satchel back to pack the oatcake.');
   return accept({oatcake:'packed'},'The survey locker still had your oatcake.');
  case 'eat': {
   if(place!=='arena'||!state.fight||state.oatcake!=='packed'||state.satchel!=='carried')return refuse('You need the oatcake in your field satchel during an encounter.');
   if(state.health===maxHealth)return refuse('Your health is already full. Save the oatcake.');
   const health=Math.min(maxHealth,state.health+OATCAKE_HEAL);
   return accept({oatcake:'used',health},'Oatcake eaten. You regain '+(health-state.health)+' health. The hopper is still preparing the same move.');
  }
  case 'equip':
  case 'pack':
   if(state.fight)return refuse('End the encounter before changing gear.');
   if(action==='equip'&&state.rod==='packed')return accept(wieldWeapon(state,'rod'),'Sounding rod equipped.');
   if(action==='pack'&&state.rod==='equipped')return accept({rod:'packed'},'Sounding rod packed.');
   return refuse('Check your current outing gear.');
  case 'equip-bow':
  case 'pack-bow':
   if(state.fight)return refuse('End the encounter before changing gear.');
   if(action==='equip-bow'&&state.bow==='packed'){
    if(state.buckler?.phase==='equipped')return refuse('Pack the buckler before equipping a two-handed weapon.');
    return accept(wieldWeapon(state,'bow'),'Field bow equipped.');
   }
   if(action==='pack-bow'&&state.bow==='equipped')return accept({bow:'packed'},'Field bow packed.');
   return refuse('Check your current outing gear.');
  case 'equip-staff':
  case 'pack-staff':
   if(state.fight)return refuse('End the encounter before changing gear.');
   if(action==='equip-staff'&&state.staff==='packed'){
    if(state.buckler?.phase==='equipped')return refuse('Pack the buckler before equipping a two-handed weapon.');
    return accept(wieldWeapon(state,'staff'),'Breeze staff equipped.');
   }
   if(action==='pack-staff'&&state.staff==='equipped')return accept({staff:'packed'},'Breeze staff packed.');
   return refuse('Check your current outing gear.');
  case 'equip-blade':
  case 'pack-blade':
   if(state.fight)return refuse('End the encounter before changing gear.');
   if(action==='equip-blade'&&state.blade==='packed')return accept(wieldWeapon(state,'blade'),'Clearing blade equipped.');
   if(action==='pack-blade'&&state.blade==='equipped')return accept({blade:'packed'},'Clearing blade packed.');
   return refuse('Check your current outing gear.');
  case 'begin':
   if(place!=='arena'||state.cleared||state.fight)return refuse('There is no new encounter here.');
   return accept({fight:{health:HOPPER_HEALTH,...(state.rematch&&!options.connected?{dry:true as const}:{})}},equippedFieldWeapon(state)?'The hopper spotted you.':'The hopper spotted you. The survey locker has a rod.');
  case 'strike':
  case 'counter': {
   const weapon=equippedFieldWeapon(state);
   if(place!=='arena'||!state.fight||!weapon)return refuse('Get within reach with a weapon equipped.');
   if(state.overtime&&action!=='counter')return refuse('Overtime · Dodge the rush and splash. Counter after the water falls.');
   const profile=FIELD_WEAPONS[weapon];
   const practiced=state.weaponPractice?.[weapon]??0;
   const marks=practiceGain(practiced,action);
   const previousRank=weaponRank(practiced),rank=weaponRank(marks);
   const advance=rank>previousRank?' '+WEAPON_SKILL_NAMES[weapon]+' reached rank '+rank+'.':'';
   const progress=marks!==practiced?{weaponPractice:{...state.weaponPractice,[weapon]:marks}}:{};
   const damage=action==='counter'?profile.counter+learnedCounter(practiced):profile.damage;
   const remaining=state.fight.health-damage;
   // Only a newly witnessed solo rematch can earn a stamp. Earlier saves have no contact history.
   const dry=state.fight.dry&&action==='counter'&&!options.connected;
   if(remaining<=0&&state.overtime){
    const shiftAward=dry||state.shiftAward==='silent'?'silent':'bell';
    if(state.doubleTime){
     const timeCard=dry||state.timeCard==='spotless'?'spotless':'double';
     return accept({...progress,fight:null,cleared:true,rematch:false,overtime:undefined,doubleTime:undefined,shiftAward,timeCard},
      (dry?'Spotless timecard! The water is filing a grievance.':'Double Time complete. Timecard punched twice.')+advance);
    }
    return accept({...progress,fight:null,cleared:true,rematch:false,overtime:undefined,shiftAward},
     (dry?'Silent bell earned. Even the puddle missed you.':'Overtime complete. Night bell earned. The water has filed for damages.')+advance);
   }
   if(remaining<=0&&dry&&(weapon==='rod'||weapon==='blade'||weapon==='staff'||weapon==='bow')&&!state.drySocks?.includes(weapon)){
    return accept({...progress,fight:null,cleared:true,rematch:false,drySocks:[...state.drySocks??[],weapon]},
     'Dry Socks Society · '+profile.name+' stamp earned. Check your Journal.'+advance);
   }
   if(remaining<=0)return accept({...progress,fight:null,cleared:true,rematch:false},(state.rematch
    ?'The hopper slipped away. Rematch complete.'
    :'The hopper slipped into the grate. The inspection desk is clear.')+advance);
   const contact=action==='counter'?
    (weapon==='staff'?'The pulse pushes the hopper back.':'Good timing. The hopper was open.'):
    weapon==='staff'?'The pulse clips the hopper.':weapon==='bow'?'The shot clips the hopper.':
    weapon==='blade'?'The blade clips the hopper.':weapon==='maul'?'The maul rattles the hopper’s shell.':
    weapon==='pike'?'The pike catches the hopper.':weapon==='repeater'?'The bolt clips the hopper.':
    weapon==='stormglass'?'The Stormglass pulse catches the hopper.':'The rod clips the hopper.';
   return accept({...progress,fight:{health:remaining,...(dry?{dry:true as const}:{})}},contact+advance);
  }
  case 'exchange-padded': {
   if(!options.wear)return refuse('Condition is available in connected practice.');
   if(place!=='locker'||state.fight||state.vest==='unissued')return refuse('Take the broken loan vest to the survey locker.');
   if(armorCondition(state.armorCondition,'padded').current>0)return refuse('Your loan vest is still serviceable.');
   return accept({armorCondition:{...state.armorCondition,padded:{current:LOAN_CONDITION,ceiling:LOAN_CONDITION}}},'Loan vest exchanged.');
  }
  case 'repair-riveted':
  case 'replace-riveted': {
   if(!options.wear)return refuse('Condition is available in connected practice.');
   if(place!=='forge'||state.fight||!state.forge||state.forge.phase==='working')return refuse('Bring your riveted vest to the forge.');
   const before=state.armorCondition?.riveted??{current:RIVETED_CONDITION,ceiling:RIVETED_CONDITION};
   const after=action==='repair-riveted'?nextRepair(before):
    canReplaceArmor(before)?{current:RIVETED_CONDITION,ceiling:RIVETED_CONDITION} as const:null;
   if(!after)return refuse(action==='repair-riveted'?'A repair cannot improve this vest’s condition.':'Use the current vest until it is beyond repair.');
   return accept({armorCondition:{...state.armorCondition,riveted:after}},
    action==='repair-riveted'?'Vest repaired to '+after.current+'/'+after.ceiling+'.':'New riveted vest made. Your finish stays.');
  }
  case 'hit':
  case 'splash-hit':
  case 'guard': {
   if(place!=='arena'||!state.fight)return refuse('There is no encounter here.');
   const baseDamage=action==='guard'?1:action==='splash-hit'?2:3;
   const {damage,conditions,note}=options.wear?resolveArmorContact(state,baseDamage):
    {damage:Math.max(1,baseDamage-fieldArmor(state)),conditions:state.armorCondition,note:''};
   const wear=conditions!==state.armorCondition?{armorCondition:conditions}:{};
   const health=Math.max(0,state.health-damage);
   if(health===0)return accept({
    ...wear,health:0,recovering:true,fight:null,satchel:state.satchel==='carried'?'at-pump':state.satchel,
    ...(state.satchel==='carried'?{satchelRecoverBy:Math.min(Number.MAX_SAFE_INTEGER,now+SATCHEL_RECOVERY_MS)}:{}),
   },state.satchel==='none'?'You wake at the boarding house.':
    'You wake at the boarding house. Your field satchel is on the Pumpworks shelf.'+note,true);
   const contact=action==='guard'?'Braced':action==='splash-hit'?'Caught by the splash':'Hit by the lunge';
   return accept({...wear,health,...(state.fight.dry?{fight:{health:state.fight.health}}:{})},contact+' · lost '+damage+' health.'+note);
  }
  case 'retreat':
   if(place!=='arena'||!state.fight)return refuse('There is no active encounter to leave.');
   return accept({fight:null},'You got away. Rest at the dry bench if you need it.');
  case 'rest':
   if(place!=='bench'&&place!=='bed')return refuse('Find the dry bench or your boarding-house bed.');
   if(state.health===maxHealth&&!state.fight)return refuse('Your health is already full.');
   return accept({health:maxHealth,fight:null},'Health restored.');
  case 'clock-out':
   if(place!=='bench'||!state.overtime||state.fight)return refuse('Leave the fight and return to the dry bench first.');
   return accept({cleared:true,rematch:false,overtime:undefined,doubleTime:undefined},'Clocked out. The hopper is on its own time now.');
  case 'double-time':
   if(place!=='bench'||!state.reported||!state.cleared||!state.shiftAward)return refuse('Earn a bell on Overtime, then return to the dry bench.');
   return accept({cleared:false,rematch:true,overtime:true,doubleTime:true,health:maxHealth},'Double Time · Dodge two rushes, then the splash. Counter when the water falls.');
  case 'overtime':
   if(place!=='bench'||!state.reported||!state.cleared)return refuse('Finish the inspection and return to the dry bench first.');
   return accept({cleared:false,rematch:true,overtime:true,health:maxHealth},'Overtime · Sidestep, run out of the splash, then counter.');
  case 'rematch':
   if(place!=='bench'||!state.reported||!state.cleared)return refuse('Finish the inspection and return to the dry bench first.');
   return accept({cleared:false,rematch:true,health:maxHealth},'The hopper is patrolling again. Your inspection seal is still earned.');
  case 'wake':
   if(place!=='bed'||!state.recovering)return refuse('There is no recovery to confirm here.');
   return accept({health:maxHealth,recovering:false},satchelExpired(state,now)?
    'Health restored. A replacement satchel is available at the dry bench.':
    state.satchel==='at-pump'?'Health restored. Your field satchel can be picked up without another fight.':'Health restored.');
  case 'recover':
   if(place!=='cache'||state.satchel!=='at-pump'||state.recovering)return refuse('There is no field satchel you can collect here.');
   if(satchelExpired(state,now))return refuse('Lost property cleared the shelf. Get a replacement satchel at the dry bench.');
   return accept({satchel:'carried',satchelRecoverBy:undefined},'Field satchel recovered.');
  case 'replace-satchel':
   if(place!=='bench'||state.recovering||state.fight||!satchelExpired(state,now))
    return refuse('The dry bench issues replacements after lost property clears the shelf.');
   return accept({satchel:'carried',satchelRecoverBy:undefined,oatcake:state.oatcake==='packed'?'used':state.oatcake},
    'Replacement satchel collected. Retained tools stay in Bag.');
  case 'report':
   if(place!=='desk'||!state.cleared||state.reported)return refuse('A completed survey is required for a field seal.');
   return accept({reported:true},'Pumpworks field seal added to your Journal.');
 }
}

type StorageAccess=Pick<Storage,'getItem'|'setItem'>;
type Read={ok:true;raw:string|null;state:PumpworksState}|{ok:false;message:string};
export function readPumpworks(storage:Pick<StorageAccess,'getItem'>):Read{
 try{
  const raw=storage.getItem(PUMPWORKS_KEY);
  if(raw===null)return {ok:true,raw,state:freshPumpworks()};
  if(raw.length<=1000){
   const record=pumpworksRecordSchema.safeParse(JSON.parse(raw));
   if(record.success)return {ok:true,raw,state:record.data};
  }
 }catch{/* A corrupt or inaccessible save remains untouched. */}
 return {ok:false,message:'The Pumpworks save could not be read. It has been kept unchanged.'};
}
// Solo awards come only from the record being written, never a caller budget.
export const soloTrainingPoints=(s:PumpworksState)=>Number(s.reported)+Number(!!s.drySocks?.length)+Number(!!s.shiftAward);

export function savePumpworks(storage:StorageAccess,expected:string|null,action:PumpworksAction,place:PumpworksPlace,now=Date.now()):Result{
 const current=readPumpworks(storage);
 if(!current.ok)return current;
 if(current.raw!==expected)return {ok:false,message:'This outing changed in another tab. Review the refreshed record.'};
 const result=applyPumpworks(current.state,action,place,now,{earnedTraining:soloTrainingPoints(current.state),
  patterns:imprint(action)?patterns(storage):undefined});
 if(!result.ok)return result;
 const next=JSON.stringify(pumpworksRecordSchema.parse(result.state));
 try{
  storage.setItem(PUMPWORKS_KEY,next);
  return result;
 }catch{
  return {ok:false,message:'The Pumpworks change could not be saved.'};
 }
}
