import {z} from 'zod';

export const MARKET_FAIR_MAKERS=3;
export const MARKET_FAIR_WAIT=60*60_000;
const at=z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);

export const marketFairSchema=z.object({
 makers:z.number().int().min(0).max(MARKET_FAIR_MAKERS),
 startedAt:at.nullable(),
 readyAt:at.nullable(),
}).strict().refine(state=>state.makers<MARKET_FAIR_MAKERS
 ?state.startedAt===null&&state.readyAt===null
 :state.startedAt!==null&&state.readyAt===state.startedAt+MARKET_FAIR_WAIT);
export type MarketFair=z.infer<typeof marketFairSchema>;

export function addMarketMaker(before:MarketFair,now:number):MarketFair|null{
 if(before.makers>=MARKET_FAIR_MAKERS||!Number.isSafeInteger(now)||now<0||now>Number.MAX_SAFE_INTEGER-MARKET_FAIR_WAIT)return null;
 const makers=before.makers+1;
 return makers<MARKET_FAIR_MAKERS
  ?{makers,startedAt:null,readyAt:null}
  :{makers,startedAt:now,readyAt:now+MARKET_FAIR_WAIT};
}
export function marketFairOpen(fair:MarketFair|undefined,now:number){
 return fair?.readyAt!=null&&now>=fair.readyAt;
}
