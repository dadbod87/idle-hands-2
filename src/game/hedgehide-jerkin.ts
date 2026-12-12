import {z} from 'zod';

export const JERKIN_NAME='Hedgehide Jerkin';
export const JERKIN_ART='/art/pumpworks/jerkin-vest.svg';
export const JERKIN_ORDER_MS=45*60_000;
export const JERKIN_COST={scrap:1,supplies:2} as const;
export const JERKIN_MEND_COST={scrap:0,supplies:1} as const;
export const JERKIN_CEILINGS=[36,27,18,9] as const;
export const JERKIN_CONDITION=JERKIN_CEILINGS[0];

export const JERKIN_STATION_ACTIONS=['start-jerkin','collect-jerkin','mend-jerkin'] as const;
export const JERKIN_ACTIONS=[...JERKIN_STATION_ACTIONS,'equip-jerkin','pack-jerkin'] as const;
export type JerkinAction=typeof JERKIN_ACTIONS[number];
export const isJerkinStationAction=(value:unknown):value is typeof JERKIN_STATION_ACTIONS[number]=>
 JERKIN_STATION_ACTIONS.some(action=>action===value);
export const isJerkinAction=(value:unknown):value is JerkinAction=>JERKIN_ACTIONS.some(action=>action===value);

const time=z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
export const jerkinOrderSchema=z.object({
 startedAt:time,readyAt:time,phase:z.enum(['working','packed','equipped']),
}).strict().refine(order=>order.readyAt-order.startedAt===JERKIN_ORDER_MS);

export const jerkinConditionSchema=z.object({
 current:z.number().int().min(0).max(JERKIN_CONDITION),ceiling:z.literal(JERKIN_CEILINGS),
}).strict().refine(condition=>condition.current<=condition.ceiling);
export type JerkinCondition=z.infer<typeof jerkinConditionSchema>;
export const newJerkinCondition=():JerkinCondition=>({current:JERKIN_CONDITION,ceiling:JERKIN_CONDITION});

export function nextJerkinMend(condition:JerkinCondition){
 const ceiling=JERKIN_CEILINGS[JERKIN_CEILINGS.indexOf(condition.ceiling)+1];
 return ceiling!==undefined&&condition.current<ceiling?{current:ceiling,ceiling}:null;
}

export const jerkinCanReplace=(condition:JerkinCondition)=>
 condition.current===0&&condition.ceiling===JERKIN_CEILINGS[JERKIN_CEILINGS.length-1];

export const jerkinWear=(baseDamage:number)=>baseDamage===2?1:3;
