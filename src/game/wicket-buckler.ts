import {z} from 'zod';

export const BUCKLER_NAME='Wicket Buckler';
export const BUCKLER_ART='/art/pumpworks/wicket-buckler.svg';
export const BUCKLER_COST={scrap:2,supplies:1} as const;
export const BUCKLER_ORDER_MS=35*60_000;
export const BUCKLER_ACTIONS=['start-buckler','collect-buckler','equip-buckler','pack-buckler'] as const;
export type BucklerAction=typeof BUCKLER_ACTIONS[number];

const epoch=z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
export const bucklerSchema=z.object({
 startedAt:epoch,
 readyAt:epoch,
 phase:z.enum(['working','packed','equipped']),
}).strict().refine(order=>order.readyAt-order.startedAt===BUCKLER_ORDER_MS);

export function startBuckler(now:number){
 const result=bucklerSchema.safeParse({startedAt:now,readyAt:now+BUCKLER_ORDER_MS,phase:'working'});
 return result.success?result.data:null;
}

export const braceWindowMs=(buckler:boolean)=>buckler?1750:1500;
export const BRACE_RECOVERY_MS=2200;

export function braceCoversCharge(startedAt:number,endsAt:number,impactAt:number,pressure:boolean){
 return !pressure&&startedAt<=impactAt&&impactAt<endsAt;
}
