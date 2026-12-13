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
export const TIDES=[
 {name:'Founders’ vault',glass:'Moonstone',tint:0x9ecaff,bed:BED},
 {name:'Ember kiln',glass:'Ember',tint:0xff824b,bed:['.2....V','.#.###.','..#.1..','.#..#.#','S..#..3']},
 {name:'Salt mirrors',glass:'Sea glass',tint:0x71ffd0,bed:['3..#..V','.#...#.','...#2#.','##.#...','S...#.1']},
 {name:'Pearl archive',glass:'Orchid',tint:0xed99ff,bed:['..3.#.V','.##...#','..#.#.2','#...#..','S.#1...']}
] as const;
export const START=28;
export const DIRECTIONS={north:[0,-1],west:[-1,0],east:[1,0],south:[0,1]} as const;
export type Direction=keyof typeof DIRECTIONS;
export type Crossing={at:number;seen:number[];bells:number;steps?:number;chart?:number};
export function atPond(p:WickPlace){
 const point=COMMONS_STOPS.find(s=>s.id==='commons-pond')!.point;
 return p.room==='square'&&Math.hypot(p.position.x-point.x,p.position.y-point.y)<=2;
}
export function beside(at:number,d:Direction){
 const [dx,dy]=DIRECTIONS[d],x=at%7+dx,y=Math.floor(at/7)+dy;
 return x<0||x>=7||y<0||y>=5?-1:y*7+x;
}
export function stone(i:number,chart=0){return TIDES[chart].bed[Math.floor(i/7)]?.[i%7];}
export const initialCrossing=():Crossing=>({at:START,seen:[START],bells:0});
export const nextTide=(g:WickGarden)=>1+(g.dives??0)%3;
export function launchDive(g:WickGarden,p:WickPlace):WickGarden|null{
 if(!g.tideSeed||!g.lantern||!atPond(p)||g.flowers<1||g.diving)return null;
 return {...g,revision:g.revision+1,flowers:g.flowers-1,diving:true,crossing:{...initialCrossing(),chart:nextTide(g),steps:0}};
}
export function shadeLantern(g:WickGarden,glass:number):WickGarden|null{
 if(!g.tideSeed||!Number.isInteger(glass)||glass<0||glass>=TIDES.length||glass>(g.dives??0)||glass===(g.glass??0))return null;
 return {...g,glass,revision:g.revision+1};
}
export function advanceCrossing(g:WickGarden,p:WickPlace,d:Direction):WickGarden|null{
 if(!atPond(p)||!g.lantern||g.memories<3||(g.tideSeed&&!g.diving))return null;
 const prior=g.crossing??initialCrossing();
 const at=beside(prior.at,d),tile=stone(at,prior.chart);
 if(!tile||tile==='#'||(tile==='V'&&prior.bells!==7))return null;
 const bells=prior.bells|('123'.includes(tile)?1<<(Number(tile)-1):0);
 const crossing={...prior,at,bells,steps:(prior.steps??0)+1,seen:[...new Set([...prior.seen,at])]};
 const next={...g,crossing,revision:g.revision+1};
 if(tile!=='V')return next;
 const chart=prior.chart??0;
 const best={...g.best,[chart]:Math.min(g.best?.[chart]??Infinity,crossing.steps)};
 return {...next,best,tideSeed:true,diving:false,dives:(g.dives??0)+(chart===0?0:1),glass:chart};
}

// Offer one step toward the closest silent bell without filling in the fog.
export function crossingHint(c:Crossing):Direction|undefined{
 const visited=new Set([c.at]);
 const queue:Array<{at:number;first?:Direction}>=[{at:c.at}];
 for(const {at,first} of queue){
  for(const d of Object.keys(DIRECTIONS) as Direction[]){
   const next=beside(at,d),tile=stone(next,c.chart);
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
