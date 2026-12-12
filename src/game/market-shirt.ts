import {z} from 'zod';

export const MARKET_SHIRT_NAME='Market shirt';
export const MARKET_SHIRT_COST=1;
export const MARKET_SHIRT_MS=15*60_000;
export const MARKET_SHIRT_ICON='/art/tailoring/market-shirt-icon.svg';
export const MARKET_SHIRT_SHEET='/art/tailoring/market-shirt.svg';

export const MARKET_SHIRT_DYES=['clay','moss','indigo'] as const;
export type MarketShirtDye=typeof MARKET_SHIRT_DYES[number];
export const MARKET_SHIRT_COLORS={
 clay:{name:'Clay'},
 moss:{name:'Moss'},
 indigo:{name:'Indigo'},
} as const;
export const validMarketShirtDye=(value:unknown):value is MarketShirtDye=>MARKET_SHIRT_DYES.some(dye=>dye===value);
export const shirtLayerKey=(dye:MarketShirtDye)=>dye==='clay'?'market-shirt':'market-shirt-'+dye;
export const shirtSheet=(dye:MarketShirtDye)=>dye==='clay'?MARKET_SHIRT_SHEET:'/art/tailoring/'+shirtLayerKey(dye)+'.svg';
export const shirtIcon=(dye:MarketShirtDye)=>dye==='clay'?MARKET_SHIRT_ICON:'/art/tailoring/'+shirtLayerKey(dye)+'-icon.svg';

const time=z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
export const marketShirtSchema=z.object({
 startedAt:time,readyAt:time,collectedAt:time.nullable(),wear:z.boolean(),dye:z.enum(MARKET_SHIRT_DYES).optional(),
}).strict().refine(order=>order.readyAt-order.startedAt===MARKET_SHIRT_MS&&
 (order.collectedAt===null?!order.wear&&order.dye===undefined:order.collectedAt>=order.readyAt));
export type MarketShirt=z.infer<typeof marketShirtSchema>;

export const savedShirtDye=(order:MarketShirt):MarketShirtDye=>order.dye??'clay';

export function wornMarketShirt(order:MarketShirt|undefined){
 return order?.collectedAt!=null&&order.wear?savedShirtDye(order):undefined;
}
