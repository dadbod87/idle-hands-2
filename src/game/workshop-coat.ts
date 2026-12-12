import {z} from 'zod';

export const WORKSHOP_COAT_COST=2;
export const WORKSHOP_COAT_MS=40*60_000;
export const WORKSHOP_COAT_DYES=['reed','oxide','plum'] as const;
export type WorkshopCoatDye=typeof WORKSHOP_COAT_DYES[number];
export const WORKSHOP_COAT_PALETTES={
 reed:{label:'Reed',cloth:0x87996d,lapel:0xbdc49a,seam:0x53634c},
 oxide:{label:'Red clay',cloth:0xa85e4a,lapel:0xd48e6e,seam:0x693e37},
 plum:{label:'Ink plum',cloth:0x686180,lapel:0xa59abb,seam:0x45405d},
} as const;

const time=z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
export const workshopCoatSchema=z.object({
 startedAt:time,readyAt:time,collectedAt:time.nullable(),
 dye:z.enum(WORKSHOP_COAT_DYES),wear:z.boolean(),
}).strict().refine(order=>order.readyAt-order.startedAt===WORKSHOP_COAT_MS&&
 (order.collectedAt===null?!order.wear:order.collectedAt>=order.readyAt));
export type WorkshopCoat=z.infer<typeof workshopCoatSchema>;

export function wornWorkshopCoat(coat:WorkshopCoat|undefined){
 return coat?.collectedAt!=null&&coat.wear?coat.dye:undefined;
}
export function validWorkshopCoatDye(value:unknown):value is WorkshopCoatDye{
 return (WORKSHOP_COAT_DYES as readonly unknown[]).includes(value);
}

export type WorkshopOuterwear=WorkshopCoatDye|'catalog-apron';
export const CATALOG_APRON_PALETTE={label:'Honey canvas',cloth:0xd9aa63,lapel:0xc8794a,seam:0x69513b};

export function validWorkshopOuterwear(value:unknown):value is WorkshopOuterwear{
 return value==='catalog-apron'||validWorkshopCoatDye(value);
}
