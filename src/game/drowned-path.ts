import {COMMONS_STOPS} from './town-expansion.ts';
import type {WickGarden,WickPlace} from './wick-garden.ts';

// A submerged bell house. The chart shares the pond's interaction radius.
export const BED=[
 '1..#..V',
 '.....#.',
 '..##.#.',
 '#.2..#3',
 'S..#...'
] as const;
export const START=28;
export const DIRECTIONS={north:[0,-1],west:[-1,0],east:[1,0],south:[0,1]} as const;
export type Direction=keyof typeof DIRECTIONS;
export type Crossing={at:number;seen:number[];bells:number};
export function atPond(p:WickPlace){
 const point=COMMONS_STOPS.find(s=>s.id==='commons-pond')!.point;
 return p.room==='square'&&Math.hypot(p.position.x-point.x,p.position.y-point.y)<=2;
}
export function beside(at:number,d:Direction){
 const [dx,dy]=DIRECTIONS[d],x=at%7+dx,y=Math.floor(at/7)+dy;
 return x<0||x>=7||y<0||y>=5?-1:y*7+x;
}
export function stone(i:number){return BED[Math.floor(i/7)]?.[i%7];}
export const initialCrossing=():Crossing=>({at:START,seen:[START],bells:0});
export function advanceCrossing(g:WickGarden,p:WickPlace,d:Direction):WickGarden|null{
 if(!atPond(p)||!g.lantern||g.memories<3||g.tideSeed)return null;
 const prior=g.crossing??initialCrossing();
 const at=beside(prior.at,d),tile=stone(at);
 if(!tile||tile==='#'||(tile==='V'&&prior.bells!==7))return null;
 const bells=prior.bells|('123'.includes(tile)?1<<(Number(tile)-1):0);
 const crossing={at,bells,seen:[...new Set([...prior.seen,at])]};
 return {...g,crossing,tideSeed:tile==='V',revision:g.revision+1};
}

// Offer one step toward the closest silent bell without filling in the fog.
export function crossingHint(c:Crossing):Direction|undefined{
 const visited=new Set([c.at]);
 const queue:Array<{at:number;first?:Direction}>=[{at:c.at}];
 for(const {at,first} of queue){
  for(const d of Object.keys(DIRECTIONS) as Direction[]){
   const next=beside(at,d),tile=stone(next);
   if(!tile||tile==='#'||visited.has(next))continue;
   if(tile==='V'){
    if(c.bells===7)return first??d;
    continue;
   }
   if('123'.includes(tile)&&!(c.bells&(1<<(Number(tile)-1))))return first??d;
   visited.add(next);
   queue.push({at:next,first:first??d});
  }
 }
}
