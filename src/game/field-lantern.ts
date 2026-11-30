import {z} from 'zod';

export const LANTERN_NAME='Inspection lantern';
export const LANTERN_ICON='/art/pumpworks/inspection-lantern.svg';
export const LANTERN_GLOW='/art/pumpworks/inspection-lantern-glow.svg';
export const LANTERN_MS=25*60_000;
export const LANTERN_MATERIALS={scrap:2,supplies:1} as const;
export const LANTERN_ACTIONS=['start-lantern','collect-lantern','equip-lantern','pack-lantern'] as const;
export type LanternAction=typeof LANTERN_ACTIONS[number];

const timestamp=z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
export const fieldLanternSchema=z.object({
 startedAt:timestamp,readyAt:timestamp,phase:z.enum(['working','packed','equipped']),
}).strict().refine(order=>order.readyAt-order.startedAt===LANTERN_MS);
export type FieldLantern=z.infer<typeof fieldLanternSchema>;

export function beginLantern(now:number){
 const result=fieldLanternSchema.safeParse({startedAt:now,readyAt:now+LANTERN_MS,phase:'working'});
 return result.success?result.data:null;
}
export function lanternReady(order:FieldLantern|undefined,now:number){
 return order?.phase==='working'&&Number.isSafeInteger(now)&&now>=order.readyAt;
}
