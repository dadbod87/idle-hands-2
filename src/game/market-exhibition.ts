import {z} from 'zod';
import {earnedNaturalist} from './home-keepsake.ts';
import type {SurveyId} from './fieldwork.ts';

export const MARKET_EXHIBIT_IDS=['makers-ribbon','naturalist','filter-mite-key','archive-chart','collector-gauge','quay-print'] as const;
export const MARKET_EXHIBIT_LIMIT=5;
export const marketExhibitId=z.enum(MARKET_EXHIBIT_IDS);
export type MarketExhibitId=z.infer<typeof marketExhibitId>;
export const marketExhibitionSchema=z.object({
 own:marketExhibitId.nullable(),
 display:z.array(z.object({name:z.string().min(1).max(80),keepsake:marketExhibitId}).strict()).max(MARKET_EXHIBIT_LIMIT),
}).strict();
export type MarketExhibition=z.infer<typeof marketExhibitionSchema>;

export function availableMarketExhibits(proofs:{
 ribbon:boolean;
 sketches:readonly SurveyId[];
 key:boolean;
 chart:boolean;
 gauge:boolean;
 quay:boolean;
}):MarketExhibitId[]{
 return MARKET_EXHIBIT_IDS.filter(item=>{
  switch(item){
   case 'makers-ribbon':return proofs.ribbon;
   case 'naturalist':return earnedNaturalist(proofs.sketches);
   case 'filter-mite-key':return proofs.key;
   case 'archive-chart':return proofs.chart;
   case 'collector-gauge':return proofs.gauge;
   case 'quay-print':return proofs.quay;
  }
 });
}
