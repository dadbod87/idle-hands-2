import {z} from 'zod';

export const PIKE_PROFILE={
 name:'Ditch-Keeper’s Pike',art:'/art/pumpworks/ditch-keeper-pike.svg',
 damage:2,counter:3,minimumReach:1.4,reach:2.95,cooldown:.7,
} as const;
export const PIKE_COST={scrap:1,supplies:1,pine:1} as const;
export const PIKE_ORDER_MS=35*60_000;
export const PIKE_ACTIONS=['start-pike','collect-pike','equip-pike','pack-pike'] as const;
export type PikeAction=typeof PIKE_ACTIONS[number];

const epoch=z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
export const pikeOrderSchema=z.object({startedAt:epoch,readyAt:epoch}).strict()
 .refine(order=>order.readyAt-order.startedAt===PIKE_ORDER_MS);

export function beginPike(now:number){
 const result=pikeOrderSchema.safeParse({startedAt:now,readyAt:now+PIKE_ORDER_MS});
 return result.success?result.data:null;
}
