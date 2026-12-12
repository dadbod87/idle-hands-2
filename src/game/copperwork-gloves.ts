import {z} from 'zod';
import {residentArt} from '../art/variety.ts';

export const GLOVES_NAME='Copperwork Gloves';
export const GLOVES_COST=2;
export const GLOVES_MS=35*60_000;
export const GLOVE_DYES=['saddle','ink','plum'] as const;
export type GloveDye=typeof GLOVE_DYES[number];
export const GLOVE_COLORS:Record<GloveDye,string>={saddle:'Saddle',ink:'Ink',plum:'Plum'};

export const validGloveDye=(value:unknown):value is GloveDye=>GLOVE_DYES.some(dye=>dye===value);
export const gloveLayerKey=(dye:GloveDye,rig:string)=>'copperwork-gloves-'+dye+'-'+residentArt(rig);
export const gloveSheet=(dye:GloveDye,rig:string)=>'/art/tailoring/'+gloveLayerKey(dye,rig)+'.svg';
export const gloveIcon=(dye:GloveDye)=>'/art/tailoring/copperwork-gloves-'+dye+'-icon.svg';

const time=z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
export const glovesSchema=z.object({
 startedAt:time,readyAt:time,collectedAt:time.nullable(),dye:z.enum(GLOVE_DYES),wear:z.boolean(),
}).strict().refine(order=>order.readyAt-order.startedAt===GLOVES_MS&&
 (order.collectedAt===null?!order.wear&&order.dye==='saddle':order.collectedAt>=order.readyAt));
export type CopperworkGloves=z.infer<typeof glovesSchema>;

export function wornGloves(order:CopperworkGloves|undefined){
 return order?.collectedAt!=null&&order.wear?order.dye:undefined;
}
