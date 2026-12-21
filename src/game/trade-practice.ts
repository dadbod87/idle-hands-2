import {z} from 'zod';

export const FINISHING_MS=15*60*1000;
const time=z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
export const finishingOrderSchema=z.object({
 startedAt:time,readyAt:time,collectedAt:time.nullable(),
}).strict().refine(order=>order.readyAt===order.startedAt+FINISHING_MS&&
 (order.collectedAt===null||order.collectedAt>=order.readyAt));
export type FinishingOrder=z.infer<typeof finishingOrderSchema>;

export function beginFinishing(now:number):FinishingOrder|null{
 const order=finishingOrderSchema.safeParse({startedAt:now,readyAt:now+FINISHING_MS,collectedAt:null});
 return order.success?order.data:null;
}
export function finishingReady(order:FinishingOrder|undefined,now:number){
 return !!order&&order.collectedAt===null&&Number.isSafeInteger(now)&&now>=order.readyAt;
}

// The first two recipes in a trade teach different techniques. Their settled
// ownership records are also the source of credit, so packing or dyeing an
// item never erases training and collecting the same order cannot repeat it.
export function tradeRank(first:boolean,second:boolean){
 return second?2:first?1:0;
}

export const TRADE_PRACTICE_LEVELS=[0,2,5,10,17,27] as const;
export const TRADE_PRACTICE_REPEAT_MS=6*60*60_000;
const PRACTICE_MAX=TRADE_PRACTICE_LEVELS[TRADE_PRACTICE_LEVELS.length-1]!;
const techniqueTrades={
 'collect-forge':'smithing','collect-stamp':'smithing','collect-lantern':'smithing',
 'collect-night-lantern':'smithing','collect-buckler':'smithing','collect-maul':'smithing','collect-pike':'smithing',
 'collect-repeater':'smithing','collect-stormglass':'smithing','collect-plate':'smithing',
 'repair-riveted':'smithing','replace-riveted':'smithing','refit-plate':'smithing',
 'collect-jerkin':'tailoring','mend-jerkin':'tailoring','collect-field-dressing':'tailoring',
} as const;
type Technique=keyof typeof techniqueTrades;
export type FieldTrade=typeof techniqueTrades[Technique];
const technique=z.enum(Object.keys(techniqueTrades) as Technique[]);
const markCount=z.number().int().min(0).max(PRACTICE_MAX);
export const fieldTradePracticeSchema=z.object({
 smithing:markCount,tailoring:markCount,last:z.partialRecord(technique,time),
}).strict();
export type FieldTradePractice=z.infer<typeof fieldTradePracticeSchema>;

export function practicedTrade(previous:FieldTradePractice|undefined,action:string,now:number){
 if(!Object.hasOwn(techniqueTrades,action)||!Number.isSafeInteger(now)||now<0)return undefined;
 const used=action as Technique,trade=techniqueTrades[used];
 const state=previous??{smithing:0,tailoring:0,last:{}};
 const last=state.last[used];
 if(state[trade]>=PRACTICE_MAX||last!==undefined&&now-last<TRADE_PRACTICE_REPEAT_MS)return undefined;
 return {...state,[trade]:state[trade]+1,last:{...state.last,[used]:now}};
}

export function tradePracticeLabel(trade:FieldTrade,practice:FieldTradePractice|undefined,garmentMarks=0){
 const marks=(practice?.[trade]??0)+(trade==='tailoring'?garmentMarks:0);
 const name=trade==='smithing'?'Smithing':'Tailoring';
 const next=TRADE_PRACTICE_LEVELS.findIndex(goal=>goal>marks);
 return next===-1?name+' practice · Mastered':
  name+' practice · Level '+(next-1)+' · '+marks+'/'+TRADE_PRACTICE_LEVELS[next]+' marks';
}

const repeatNames={
 'repair-riveted':'Repair riveted vest','replace-riveted':'Replace riveted vest',
 'refit-plate':'Refit plate','mend-jerkin':'Mend jerkin','collect-field-dressing':'Collect field dressing',
} satisfies Partial<Record<Technique,string>>;

// A practice lock only affects the mark. Repairs and supplies still work.
export function tradeLesson(trade:FieldTrade,state:FieldTradePractice|undefined,garments=0){
 const total=(state?.[trade]??0)+(trade==='tailoring'?garments:0);
 const next=TRADE_PRACTICE_LEVELS.find(goal=>goal>total);
 if(!next)return {remaining:0,repeats:[],hint:trade==='smithing'?
  'The anvil has asked for your autograph.':'Even your loose ends are neatly hemmed.'};
 const repeats=[];
 for(const [key,name] of Object.entries(repeatNames)){
  const technique=key as keyof typeof repeatNames;
  const last=state?.last[technique];
  if(techniqueTrades[technique]===trade&&last!==undefined)
   repeats.push({name,readyAt:last+TRADE_PRACTICE_REPEAT_MS});
 }
 return {remaining:next-total,repeats:repeats.sort((a,b)=>a.readyAt-b.readyAt),
  hint:trade==='smithing'?'Collect finished forge orders or service worn armor.':
   'Collect finished garments or field dressings, or mend a worn jerkin.'};
}
