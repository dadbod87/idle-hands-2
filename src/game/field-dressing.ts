import {z} from 'zod';

export const FIELD_DRESSING_NAME='Field dressing';
export const FIELD_DRESSING_ART='/art/pumpworks/field-dressing.svg';
export const FIELD_DRESSING_TIME=15*60_000;
export const FIELD_DRESSING_COST={scrap:0,supplies:1} as const;
export const FIELD_DRESSING_HEAL=2;
export const FIELD_DRESSING_ACTIONS=['start-field-dressing','collect-field-dressing'] as const;
export type FieldDressingAction=typeof FIELD_DRESSING_ACTIONS[number];
export const isFieldDressingAction=(value:unknown):value is FieldDressingAction=>
 FIELD_DRESSING_ACTIONS.some(action=>action===value);

const stamp=z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
export const fieldDressingSchema=z.discriminatedUnion('phase',[
 z.object({phase:z.literal('working'),startedAt:stamp,readyAt:stamp}).strict(),
 z.object({phase:z.literal('packed')}).strict(),
 z.object({phase:z.literal('dropped'),dropId:z.uuid()}).strict(),
]).refine(order=>order.phase!=='working'||order.readyAt-order.startedAt===FIELD_DRESSING_TIME);
