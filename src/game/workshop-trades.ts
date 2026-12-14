import type {WorkshopState} from './live-workshop.ts';
import type {Deed} from './title-office.ts';
import {CAFE_RULES} from './cafe-candidate.ts';

// All three counters are already conserved by the workshop ledger. Spending
// produce, placing a finished easel and packing the teapot preserve the work.
const lines={
 gardening:{
  name:'Gardening',read:(s:WorkshopState)=>s.garden.practice,
  thresholds:[0,2,6,14,27],
  ranks:['Seed Minder','Sprout Scout','Bed Fellow','Root Whisperer','Root of All Evil'],
  lesson:'Harvest +1 XP. A rested harvest earns another point.',
  story:'The aphids have agreed to move. They have requested six weeks and a cart.',
 },
 carpentry:{
  name:'Carpentry',read:(s:WorkshopState)=>s.carpentry.practice,
  thresholds:[0,1,4,9,18],
  ranks:['Sawdust Collector','Hamper Hand','Easel Maker','Joiner','Grandmaster of Splinters'],
  lesson:'Deliver a hamper for 1 XP or collect a finished easel for 3.',
  story:'Your last chair has four legs of equal length. The guild suspects witchcraft.',
 },
 cooking:{
  name:'Cooking',read:(s:WorkshopState)=>s.cafe.totalServes,
  // Another resident can finish the public project. Every player can
  // still complete the personal teapot goal in a fully funded town.
  thresholds:[0,1,2,CAFE_RULES.personalGoal],
  ranks:['Pot Watcher','Radish Slicer','Sous Chef','Knight of the Round Ladle'],
  lesson:'Serve a café tasting for 1 XP. Three earn the Brave teapot. Place your first planter too for the Apothecary Cabinet recipe.',
  story:'The soup has been knighted. The spoon is next in line.',
 },
} as const;
export type WorkshopTrade=keyof typeof lines;
export const workshopTrades=Object.keys(lines) as WorkshopTrade[];

export function workshopRank(id:WorkshopTrade,xp:number){
 const {thresholds,ranks,name,lesson}=lines[id];
 const level=thresholds.filter(n=>n<=xp).length;
 const floor=thresholds[level-1]!,target=thresholds[level];
 return {name,level,xp,lesson,title:ranks[level-1]!,next:ranks[level],
  bar:target===undefined?null:{value:xp-floor,max:target-floor},left:target===undefined?0:target-xp};
}

export function workshopTradesAt(s:WorkshopState){
 return workshopTrades.map(id=>({id,...workshopRank(id,lines[id].read(s))}));
}

export function workshopHonors(s:WorkshopState):Deed[]{
 return workshopTrades.map(id=>{
  const {name,read,ranks,thresholds,story}=lines[id];
  const need=thresholds.at(-1)!,have=Math.min(need,read(s));
  return {id:'master-'+id,name:ranks.at(-1)!,story,earned:have===need,
   goals:[{label:'Master '+name+' · XP',have,need}]};
 });
}
