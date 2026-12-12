import {z} from 'zod';
import {RESOURCE_IDS,STORAGE_LIMIT,type ResourceId,type WorkshopState} from './live-workshop.ts';

export const SUPPLY_FAVOR_MS=4*60*60_000;
export const SUPPLY_FAVOR_LABELS={scrap:'Scrap',timber:'Timber',supplies:'Supply'} as const;
export const SUPPLY_FAVOR_LIMIT=6;
const resident=z.string().regex(/^[a-zA-Z0-9:_-]{1,80}$/);
const material=z.enum(RESOURCE_IDS);
const offerId=z.uuid();
const at=z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
const revision=z.number().int().min(0).max(1_000_000);
export const supplyFavorActionSchema=z.discriminatedUnion('kind',[
 z.object({kind:z.literal('offer'),recipientId:resident,resource:material}).strict(),
 z.object({kind:z.literal('accept'),offerId}).strict(),
 z.object({kind:z.literal('decline'),offerId}).strict(),
 z.object({kind:z.literal('withdraw'),offerId}).strict(),
]);
export type SupplyFavorAction=z.infer<typeof supplyFavorActionSchema>;
export const supplyFavorCommandSchema=z.object({
 id:resident,expectedPlayerId:resident,expectedRevision:revision,kind:z.literal('supply-favor'),
 action:supplyFavorActionSchema,
}).strict();

const cardSchema=z.object({id:offerId,name:z.string().min(1).max(40),resource:material,
 placedAt:at,expiresAt:at}).strict().refine(record=>record.expiresAt-record.placedAt===SUPPLY_FAVOR_MS);
export const supplyFavorsSchema=z.object({
 outgoing:cardSchema.nullable(),incoming:cardSchema.array().max(SUPPLY_FAVOR_LIMIT),
 neighbors:z.object({id:resident,name:z.string().min(1).max(40)}).strict().array().max(32),
 serverTime:at,revision,
}).strict().refine(view=>[...(view.outgoing?[view.outgoing]:[]),...view.incoming].every(offer=>offer.expiresAt>view.serverTime));
export type SupplyFavors=z.infer<typeof supplyFavorsSchema>;

export function transferOneSupply(sender:WorkshopState,recipient:WorkshopState,resource:ResourceId){
 if(!sender.inventory[resource])return {ok:false as const,message:'The sender used that material. The offer stays open until it expires.'};
 if(RESOURCE_IDS.reduce((total,id)=>total+recipient.inventory[id],0)>=STORAGE_LIMIT)
  return {ok:false as const,message:'Make room in your Bag first. The offer can wait.'};
 return {ok:true as const,
  sender:{...sender.inventory,[resource]:sender.inventory[resource]-1},
  recipient:{...recipient.inventory,[resource]:recipient.inventory[resource]+1},
 };
}
