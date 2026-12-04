import {z} from 'zod';

export const LANTERN_NAME='Inspection lantern';
export const LANTERN_ICON='/art/pumpworks/inspection-lantern.svg';
export const LANTERN_GLOW='/art/pumpworks/inspection-lantern-glow.svg';
export const LANTERN_MS=25*60_000;
export const LANTERN_MATERIALS={scrap:2,supplies:1} as const;
export const NIGHT_LANTERN_NAME='Night Shift Lantern';
export const NIGHT_LANTERN_ART='/art/pumpworks/night-shift-lantern.svg';
export const NIGHT_LANTERN_GLOW='/art/pumpworks/night-shift-lantern-glow.svg';
export const NIGHT_LANTERN_MS=45*60_000;
export const NIGHT_LANTERN_COST={scrap:2,supplies:1} as const;
const NIGHT_LANTERN_ACTIONS=['start-night-lantern','collect-night-lantern','use-night-lantern','use-original-lantern'] as const;
export const LANTERN_ACTIONS=['start-lantern','collect-lantern','equip-lantern','pack-lantern',...NIGHT_LANTERN_ACTIONS] as const;
export const isNightLanternAction=(action:unknown):action is typeof NIGHT_LANTERN_ACTIONS[number]=>
 NIGHT_LANTERN_ACTIONS.some(allowed=>allowed===action);
export type LanternAction=typeof LANTERN_ACTIONS[number];

const timestamp=z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
export const fieldLanternSchema=z.object({
 startedAt:timestamp,readyAt:timestamp,phase:z.enum(['working','packed','equipped']),
 nightRefit:z.object({startedAt:timestamp,readyAt:timestamp,finishedAt:timestamp.nullable()}).strict().optional(),
 finish:z.literal('night-shift').optional(),
}).strict().refine(lantern=>{
 const refit=lantern.nightRefit;
 return lantern.readyAt-lantern.startedAt===LANTERN_MS&&
  (!refit||lantern.phase!=='working'&&refit.startedAt>=lantern.readyAt&&
   refit.readyAt-refit.startedAt===NIGHT_LANTERN_MS&&(refit.finishedAt===null||refit.finishedAt>=refit.readyAt))&&
  (!lantern.finish||refit?.finishedAt!=null);
});
export type FieldLantern=z.infer<typeof fieldLanternSchema>;

export function beginLantern(now:number){
 const result=fieldLanternSchema.safeParse({startedAt:now,readyAt:now+LANTERN_MS,phase:'working'});
 return result.success?result.data:null;
}
export function lanternReady(order:FieldLantern|undefined,now:number){
 return order?.phase==='working'&&Number.isSafeInteger(now)&&now>=order.readyAt;
}
