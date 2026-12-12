import {z} from 'zod';
import {BENCH_FURNISHING_IDS} from './bench-furnishings.ts';

export const APRON_NAME='Nella’s Catalog Apron';
export const APRON_COST=2;
export const APRON_MS=30*60_000;
export const APRON_FURNISHING_GOAL=2;

export function catalogApronProgress(owned:Readonly<Record<string,number|undefined>>){
 return BENCH_FURNISHING_IDS.filter(id=>(owned[id]??0)>0).length;
}

const time=z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
export const catalogApronSchema=z.object({
 startedAt:time,readyAt:time,collectedAt:time.nullable(),wear:z.boolean(),
}).strict().refine(order=>order.readyAt-order.startedAt===APRON_MS&&
 (order.collectedAt===null?!order.wear:order.collectedAt>=order.readyAt));
