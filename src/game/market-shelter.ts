import {insideStall} from './walk-in.ts';
import type {Point} from './world.ts';

export const marketBuilding={x:85,y:23,width:9,height:4,opening:3,kind:'market'} as const;

// Only the resident under the roof can reach the work surfaces. The
// projecting artwork above the back wall otherwise belongs to the road.
export function marketTap(feet:Point,point:Point){
 if(!insideStall(marketBuilding,feet))return;
 const dx=point.x-RUG_COUNTER.point.x,dy=point.y-marketBuilding.y;
 if(dy < -1.5||dy > .52)return;
 if(dx>=-3.6&&dx<=-1.45)return 'loom';
 if(Math.abs(dx)<=.8)return 'nell';
}

import type {WorkshopState} from './live-workshop.ts';

export const RUG_COUNTER={
 id:'rug-counter',name:'Nell’s rug counter',point:{x:89,y:24.7},
 text:'Walk through the striped awning. Mind the samples.',
} as const;

export const MARKET_SHELTER={
 id:'commons-market',name:'Market Shelter',point:{x:89.1,y:28},
 doorArea:[87.6,26.5,3.6,2.1],
 text:'Show two kinds of work to the Ledgerwick makers’ board.',
} as const;

export const MAKERS_RIBBON_AWARD='market-makers-ribbon-v1';
export const MAKERS_RIBBON={
 id:'makers-ribbon',name:'Done Something ribbon',
 art:'/art/homes/makers-ribbon.svg',
 alt:'Green and gold makers’ ribbon with a stitched seed, sprout and wooden mallet',
 story:'Ledgerwick has formally recognized doing things. The ribbon took one meeting to approve.',
} as const;
export const MARKET_PROOFS_REQUIRED=2;
export const ownsMakersRibbon=(awards:unknown)=>Array.isArray(awards)&&awards.includes(MAKERS_RIBBON_AWARD);

export function marketProofs(state:Pick<WorkshopState,'stats'|'garden'|'sketches'>){
 return [
  {id:'make',title:'Make and place a planter',done:state.stats.planterPlacedAfterCraft},
  {id:'grow',title:'Harvest an allotment crop',done:state.garden.harvested.radish+state.garden.harvested.marigold>0},
  {id:'study',title:'Record two tree studies',done:state.sketches.length>=2},
 ] as const;
}
export type MarketProof=ReturnType<typeof marketProofs>[number]['id'];
