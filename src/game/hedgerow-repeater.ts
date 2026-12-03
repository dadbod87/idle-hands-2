import {z} from 'zod';

export const REPEATER_PROFILE={
 name:'Hedgerow Repeater',art:'/art/pumpworks/hedgerow-repeater.svg',
 damage:1,counter:3,reach:2.95,cooldown:.32,
} as const;
export const REPEATER_COST={scrap:2,supplies:2} as const;
export const REPEATER_ORDER_MS=45*60_000;
export const REPEATER_ACTIONS=['start-repeater','collect-repeater','equip-repeater','pack-repeater'] as const;
export type RepeaterAction=typeof REPEATER_ACTIONS[number];
export const isRepeaterAction=(action:unknown):action is RepeaterAction=>REPEATER_ACTIONS.some(value=>value===action);

export const REPEATER_CAPACITY=3;
export const REPEATER_RELOAD_MS=1400;
const epoch=z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
export const repeaterOrderSchema=z.object({startedAt:epoch,readyAt:epoch}).strict()
 .refine(order=>order.readyAt-order.startedAt===REPEATER_ORDER_MS);

export function beginRepeater(now:number){
 const result=repeaterOrderSchema.safeParse({startedAt:now,readyAt:now+REPEATER_ORDER_MS});
 return result.success?result.data:null;
}

export const repeaterMagazineSchema=z.object({
 rounds:z.number().int().min(0).max(REPEATER_CAPACITY),
 reloadAt:epoch.nullable(),
}).strict().refine(magazine=>magazine.reloadAt===null||magazine.rounds<REPEATER_CAPACITY);
export type RepeaterMagazine=z.infer<typeof repeaterMagazineSchema>;
export const readyRepeater=():RepeaterMagazine=>({rounds:REPEATER_CAPACITY,reloadAt:null});

export function settleRepeater(magazine:RepeaterMagazine,now:number){
 return magazine.reloadAt!==null&&now>=magazine.reloadAt?readyRepeater():magazine;
}

export function reloadRepeater(magazine:RepeaterMagazine,now:number){
 const ready=settleRepeater(magazine,now);
 if(ready.reloadAt!==null||ready.rounds===REPEATER_CAPACITY)return ready;
 return {...ready,reloadAt:now+REPEATER_RELOAD_MS};
}

export function spendRepeaterRound(magazine:RepeaterMagazine,now:number){
 const ready=settleRepeater(magazine,now);
 if(ready.reloadAt!==null||ready.rounds===0)return null;
 return {...ready,rounds:ready.rounds-1};
}

export function interruptRepeater(magazine:RepeaterMagazine,now:number){
 const ready=settleRepeater(magazine,now);
 return ready.reloadAt===null?ready:{...ready,reloadAt:null};
}
