import {z} from 'zod';

export const MAUL_PROFILE={
 name:'Gatekeeper’s Maul',art:'/art/pumpworks/gatekeepers-maul.svg',
 damage:2,counter:5,reach:1.55,cooldown:.92,
} as const;
export const MAUL_COST={scrap:3,supplies:2} as const;
export const MAUL_ORDER_MS=45*60_000;
export const MAUL_ACTIONS=['start-maul','collect-maul','equip-maul','pack-maul'] as const;
export type MaulAction=typeof MAUL_ACTIONS[number];

const epoch=z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
export const maulOrderSchema=z.object({startedAt:epoch,readyAt:epoch}).strict()
 .refine(order=>order.readyAt-order.startedAt===MAUL_ORDER_MS);
export function beginMaul(now:number){
 const result=maulOrderSchema.safeParse({startedAt:now,readyAt:now+MAUL_ORDER_MS});
 return result.success?result.data:null;
}
