import {z} from 'zod';
import type {FieldArmor} from './field-appearance.ts';

export const LOAN_CONDITION=24;
export const RIVETED_CONDITION=100;
const rivetedCeilings=[100,80,60,40] as const;
const points=z.number().int().min(0);

export const armorConditionSchema=z.object({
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
 if(armor==='padded')return conditions?.padded??{current:LOAN_CONDITION,ceiling:LOAN_CONDITION};
 return conditions?.riveted??{current:RIVETED_CONDITION,ceiling:RIVETED_CONDITION};
}
export function armorConditionLabel(condition:ArmorCondition){
 if(!condition.current)return 'Broken';
 return condition.current<=Math.floor(condition.ceiling/4)?'Worn':'Serviceable';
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
