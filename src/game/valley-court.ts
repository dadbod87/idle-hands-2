import {z} from 'zod';

export const CANOPY_KITS=6;
export const CANOPY_BUILD_MS=45*60_000;
export const CANOPY_KIT_COST={timber:1,supplies:1} as const;
const time=z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
export const valleyCourtStateSchema=z.object({
 credits:z.number().int().min(0).max(CANOPY_KITS),
 startedAt:time.nullable(),
 readyAt:time.nullable(),
}).strict().refine(state=>state.credits<CANOPY_KITS?
 state.startedAt===null&&state.readyAt===null:
 state.startedAt!==null&&state.readyAt===state.startedAt+CANOPY_BUILD_MS);
export type ValleyCourtState=z.infer<typeof valleyCourtStateSchema>;

export function valleyCourtPhase(state:ValleyCourtState,now:number){
 return state.readyAt===null?'collecting':now<state.readyAt?'installing':'open';
}
export function addCourtKit(state:ValleyCourtState,now:number){
 if(state.credits>=CANOPY_KITS)return null;
 const credits=state.credits+1;
 return valleyCourtStateSchema.parse(credits<CANOPY_KITS?{...state,credits}:
  {credits,startedAt:now,readyAt:now+CANOPY_BUILD_MS});
}
