import {z} from 'zod';
import {animals,readSketches,type Animal} from './inkwood-wildlife.ts';
import {binding} from './leaf-binding.ts';
import {FINISHING_MS,finishingOrderSchema} from './trade-practice.ts';

export type ImprintAction=`engrave-${Animal}`;
export function imprint(action:unknown){
 return animals.find(id=>action==='engrave-'+id);
}
export function patterns(storage:Pick<Storage,'getItem'|'setItem'>){
 return binding(storage)==='bound'?readSketches(storage)?.pages??[]:[];
}
export const names={fox:'Inkbrush paw',owl:'Lamplighter feather',snail:'Raincoat spiral'};
// Keep the scheduled time intact for old and idle orders. Only a finished,
// engraved brass plate can have an earlier collection. Other trades use the
// original finishing schema unchanged.
export const plateStampSchema=finishingOrderSchema.or(z.object({
 startedAt:z.number().int().nonnegative(),readyAt:z.number().int().nonnegative(),
 collectedAt:z.number().int().nonnegative(),die:z.enum(animals),
}).strict().refine(order=>Number.isSafeInteger(order.readyAt)&&Number.isSafeInteger(order.collectedAt)&&
 order.readyAt===order.startedAt+FINISHING_MS&&order.collectedAt>=order.startedAt));
export function plateDie(stamp?:z.infer<typeof plateStampSchema>){
 return stamp&&'die' in stamp?stamp.die:undefined;
}
