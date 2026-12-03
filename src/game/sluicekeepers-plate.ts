import {z} from 'zod';

export const PLATE_NAME='Sluicekeeper’s Plate';
export const PLATE_ART='/art/pumpworks/plate-vest.svg';
export const PLATE_HOUR=60*60_000;
export const PLATE_COST={scrap:2,supplies:2} as const;
export const PLATE_REFIT_COST={scrap:1,supplies:1} as const;
export const PLATE_CEILINGS=[72,54,36,18] as const;
export const PLATE_ARMOR=2;
export const PLATE_ACTIONS=['start-plate','collect-plate','refit-plate','equip-plate','pack-plate'] as const;
export type PlateAction=typeof PLATE_ACTIONS[number];
export const isPlateAction=(value:unknown):value is PlateAction=>PLATE_ACTIONS.some(action=>action===value);

const time=z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
export const plateOrderSchema=z.object({
 startedAt:time,readyAt:time,phase:z.enum(['working','packed','equipped']),
}).strict().refine(order=>order.readyAt-order.startedAt===PLATE_HOUR);
export function startPlate(now:number){
 const order=plateOrderSchema.safeParse({startedAt:now,readyAt:now+PLATE_HOUR,phase:'working'});
 return order.success?order.data:null;
}

export const plateConditionSchema=z.object({
 kind:z.literal('plate'),current:z.number().int().min(0).max(PLATE_CEILINGS[0]),ceiling:z.literal(PLATE_CEILINGS),
}).strict().refine(condition=>condition.current<=condition.ceiling);
export type PlateCondition=z.infer<typeof plateConditionSchema>;
export const newPlateCondition=():PlateCondition=>({kind:'plate',current:PLATE_CEILINGS[0],ceiling:PLATE_CEILINGS[0]});
export const plateWear=(damage:number)=>damage>=3?4:3;
export const plateCanReplace=(condition:PlateCondition)=>condition.current===0&&condition.ceiling===PLATE_CEILINGS.at(-1);

export function nextPlateRefit(condition:PlateCondition):PlateCondition|null{
 const ceiling=PLATE_CEILINGS[PLATE_CEILINGS.indexOf(condition.ceiling)+1];
 return ceiling!==undefined&&condition.current<ceiling?{kind:'plate',ceiling,current:ceiling}:null;
}
