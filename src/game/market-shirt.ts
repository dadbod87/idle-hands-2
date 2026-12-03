import {z} from 'zod';

export const MARKET_SHIRT_NAME='Market shirt';
export const MARKET_SHIRT_COST=1;
export const MARKET_SHIRT_MS=15*60_000;
export const MARKET_SHIRT_ICON='/art/tailoring/market-shirt-icon.svg';
export const MARKET_SHIRT_SHEET='/art/tailoring/market-shirt.svg';

const time=z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
export const marketShirtSchema=z.object({
 startedAt:time,readyAt:time,collectedAt:time.nullable(),wear:z.boolean(),
}).strict().refine(order=>order.readyAt-order.startedAt===MARKET_SHIRT_MS&&
 (order.collectedAt===null?!order.wear:order.collectedAt>=order.readyAt));
export type MarketShirt=z.infer<typeof marketShirtSchema>;

export function wornMarketShirt(order:MarketShirt|undefined){
 return order?.collectedAt!=null&&order.wear;
}
