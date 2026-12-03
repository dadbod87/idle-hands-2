import {z} from 'zod';
import {WARD_PREVENTION, WARD_WINDOW_MS} from './adventurer-attributes.ts';

export const STORMGLASS_PROFILE={
 name:'Stormglass Caster',art:'/art/pumpworks/stormglass-caster.svg',
 damage:1,counter:2,reach:2.4,cooldown:.78,
} as const;
export const STORMGLASS_COST={scrap:2,supplies:1} as const;
export const STORMGLASS_ORDER_MS=30*60_000;
export const STORMGLASS_ACTIONS=['start-stormglass','collect-stormglass','equip-stormglass','pack-stormglass'] as const;
export type StormglassAction=typeof STORMGLASS_ACTIONS[number];
export const isStormglassAction=(action:unknown):action is StormglassAction=>STORMGLASS_ACTIONS.some(value=>value===action);

const epoch=z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
export const stormglassOrderSchema=z.object({startedAt:epoch,readyAt:epoch}).strict()
 .refine(order=>order.readyAt-order.startedAt===STORMGLASS_ORDER_MS);

export function beginStormglass(now:number){
 const result=stormglassOrderSchema.safeParse({startedAt:now,readyAt:now+STORMGLASS_ORDER_MS});
 return result.success?result.data:null;
}

export const DEFENSIVE_CASTS={
 staff:{name:'Ward',mana:1,duration:WARD_WINDOW_MS,prevention:WARD_PREVENTION,target:'any'},
 stormglass:{name:'Ground',mana:2,duration:1100,prevention:2,target:'pressure'},
} as const;
export type FieldPrevention=0|1|2;
export function defensiveCast(weapon:unknown){
 return weapon==='staff'||weapon==='stormglass'?DEFENSIVE_CASTS[weapon]:undefined;
}
export function defenseAgainst(weapon:unknown,activeUntil:number,impactAt:number,kind:'lunge'|'sweep'|'pressure'):FieldPrevention{
 const ability=defensiveCast(weapon);
 return ability&&activeUntil>impactAt&&(ability.target==='any'||ability.target===kind)?ability.prevention:0;
}
