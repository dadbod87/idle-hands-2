import {newPlateCondition,plateConditionSchema,type PlateCondition} from './sluicekeepers-plate.ts';
import {JERKIN_CEILINGS,jerkinConditionSchema,newJerkinCondition,type JerkinCondition} from './hedgehide-jerkin.ts';
import {z} from 'zod';
import type {FieldArmor} from './field-appearance.ts';

export const LOAN_CONDITION=24;
export const RIVETED_CONDITION=100;
export const ARMOR_WEAR_PER_HIT=2;
const rivetedCeilings=[100,80,60,40] as const;
const points=z.number().int().min(0);

export const armorConditionSchema=z.object({
 jerkin:jerkinConditionSchema.optional(),
 plate:plateConditionSchema.optional(),
 padded:z.object({current:points.max(LOAN_CONDITION),ceiling:z.literal(LOAN_CONDITION)}).strict().optional(),
 riveted:z.object({current:points.max(RIVETED_CONDITION),ceiling:z.literal(rivetedCeilings)}).strict()
  .refine(value=>value.current<=value.ceiling).optional(),
}).strict();
export type ArmorConditions=z.infer<typeof armorConditionSchema>;
export type ArmorCondition=NonNullable<ArmorConditions[FieldArmor]>;

export const ARMOR_MAINTENANCE_ACTIONS=['repair-riveted','replace-riveted','exchange-padded'] as const;
export type ArmorMaintenanceAction=typeof ARMOR_MAINTENANCE_ACTIONS[number];
export const ARMOR_MATERIAL_COST={repair:{scrap:1,supplies:0},replacement:{scrap:2,supplies:1}} as const;

export function armorCondition(conditions:ArmorConditions|undefined,armor:FieldArmor):ArmorCondition{
 if(armor==='plate')return conditions?.plate??newPlateCondition();
 if(armor==='jerkin')return conditions?.jerkin??newJerkinCondition();
 if(armor==='padded')return conditions?.padded??{current:LOAN_CONDITION,ceiling:LOAN_CONDITION};
 return conditions?.riveted??{current:RIVETED_CONDITION,ceiling:RIVETED_CONDITION};
}
export function armorConditionLabel(condition:ArmorCondition){
 if(!condition.current)return 'Broken';
 return condition.current<=Math.floor(condition.ceiling/4)?'Worn':'Serviceable';
}

export function remainingProtectedHits(condition:ArmorCondition){
 return Math.ceil(condition.current/ARMOR_WEAR_PER_HIT);
}

export const isPlateCondition=(condition:ArmorCondition):condition is PlateCondition=>
 'kind' in condition&&condition.kind==='plate';

export const isJerkinCondition=(condition:ArmorCondition):condition is JerkinCondition=>
 !isPlateCondition(condition)&&JERKIN_CEILINGS.some(ceiling=>ceiling===condition.ceiling);

export function armorWearHint(condition:ArmorCondition){
 if(isPlateCondition(condition))return 'Loses 3 condition on a glancing hit and 4 on a heavy hit.';
 if(isJerkinCondition(condition))return 'Loses 1 condition on a glancing hit and 3 on a heavy hit.';
 const hits=remainingProtectedHits(condition);
 return hits===1?'Cushions one more hit.':'Cushions '+hits+' more hits.';
}

/** Short enough for the combat strip. The full numbers stay in its label. */
export function fieldConditionReadout(condition:ArmorCondition|undefined,armor:number){
 if(!condition)return {text:'No vest',label:'No vest equipped.',item:'Vest',stage:'none'} as const;
 const stage=armorConditionLabel(condition);
 const label=isPlateCondition(condition)?'Plate':isJerkinCondition(condition)?'Jerkin':'Vest';
 if(stage==='Broken')return {text:label+' broken',label:label+' broken. Armor 0.',item:label,stage} as const;
 return {
  text:label+' '+condition.current+'/'+condition.ceiling+(stage==='Worn'?' · Worn':''),
  label:label+' condition '+condition.current+' of '+condition.ceiling+'. Armor '+armor+'.'+(stage==='Worn'?' Worn. '+armorWearHint(condition):''),
  item:label,stage,
 };
}

export function fieldConditionWarning(before:string,after:string,item='Vest'){
 if(before==='none'||before===after)return '';
 if(after==='Broken')return item+' broken. It no longer protects you.';
 if(after==='Worn')return item+' worn. Check its remaining condition before the next fight.';
 return '';
}

export function nextRepair(condition:NonNullable<ArmorConditions['riveted']>){
 const ceiling=rivetedCeilings[rivetedCeilings.indexOf(condition.ceiling)+1];
 return ceiling!==undefined&&condition.current<ceiling?{current:ceiling,ceiling}:null;
}
export function armorRepairsRemaining(condition:NonNullable<ArmorConditions['riveted']>){
 return rivetedCeilings.length-1-rivetedCeilings.indexOf(condition.ceiling);
}
export function armorMaterialCost(action:unknown){
 if(action==='repair-riveted')return ARMOR_MATERIAL_COST.repair;
 if(action==='replace-riveted')return ARMOR_MATERIAL_COST.replacement;
 return null;
}
export function canReplaceArmor(condition:NonNullable<ArmorConditions['riveted']>){
 return condition.current===0&&condition.ceiling===rivetedCeilings[rivetedCeilings.length-1];
}
