import {z} from 'zod';

export const TROUSERS_NAME='Work trousers';
export const TROUSERS_COST=1;
export const TROUSERS_MS=20*60_000;
export const TROUSERS_DYES=['slate','oat','brick'] as const;
export type TrousersDye=typeof TROUSERS_DYES[number];
export const TROUSERS_COLORS:Record<TrousersDye,string>={slate:'Slate',oat:'Oat',brick:'Brick'};

export const validTrousersDye=(value:unknown):value is TrousersDye=>TROUSERS_DYES.some(dye=>dye===value);
export const trousersLayerKey=(dye:TrousersDye)=>'work-trousers-'+dye;
export const trousersSheet=(dye:TrousersDye)=>'/art/tailoring/'+trousersLayerKey(dye)+'.svg';
export const trousersIcon=(dye:TrousersDye)=>'/art/tailoring/'+trousersLayerKey(dye)+'-icon.svg';

const time=z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
export const trousersSchema=z.object({
 startedAt:time,readyAt:time,collectedAt:time.nullable(),dye:z.enum(TROUSERS_DYES),wear:z.boolean(),
}).strict().refine(order=>order.readyAt-order.startedAt===TROUSERS_MS&&
 (order.collectedAt===null?!order.wear&&order.dye==='slate':order.collectedAt>=order.readyAt));
export type Trousers=z.infer<typeof trousersSchema>;

export function wornTrousers(order:Trousers|undefined){
 return order?.collectedAt!=null&&order.wear?order.dye:undefined;
}
