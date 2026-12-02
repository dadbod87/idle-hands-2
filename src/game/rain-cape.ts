import {z} from 'zod';

export const RAIN_CAPE_COST=2;
export const RAIN_CAPE_MS=30*60_000;
export const CAPE_COLORS=['storm','moss','mulberry'] as const;
export type CapeColor=typeof CAPE_COLORS[number];

export const CAPE_PALETTES={
 storm:{name:'Storm blue',cloth:'#507688',shade:'#38536a',edge:'#b3c8bf'},
 moss:{name:'Moss green',cloth:'#658266',shade:'#405d4c',edge:'#c3c99a'},
 mulberry:{name:'Mulberry',cloth:'#8b576c',shade:'#593747',edge:'#d3adb3'},
} as const satisfies Record<CapeColor,{name:string;cloth:string;shade:string;edge:string}>;

const time=z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
export const rainCapeSchema=z.object({
 startedAt:time,readyAt:time,collectedAt:time.nullable(),
 dye:z.enum(CAPE_COLORS),wear:z.boolean(),
}).strict().refine(order=>order.readyAt-order.startedAt===RAIN_CAPE_MS&&
 (order.collectedAt===null?!order.wear:order.collectedAt>=order.readyAt));
export type RainCape=z.infer<typeof rainCapeSchema>;

export function wornRainCape(cape:RainCape|undefined){
 return cape?.collectedAt!=null&&cape.wear?cape.dye:undefined;
}

export function validCapeColor(value:unknown):value is CapeColor{
 return CAPE_COLORS.some(color=>color===value);
}
