import {skillLevel,type WorkshopState} from './live-workshop.ts';
import type {Deed} from './title-office.ts';
import {CAFE_RULES} from './cafe-candidate.ts';

// Read each threshold once from the unchanged workshop skill curve.
const rankStarts=[0];
const lastLevel=skillLevel(1_000_000);
for(let xp=1;rankStarts.length<lastLevel;xp++){
 if(skillLevel(xp)>rankStarts.length)rankStarts.push(xp);
}

export function skillMilestone(xp:number){
 const level=skillLevel(xp);
 return {level,left:level===lastLevel?0:rankStarts[level]-xp};
}

const tradeTitles={
 gathering:['Pocket Lint Scout','Twig Inspector','Salvage Hound','Quartermaster','Finder of Lost Things'],
 making:['Apprentice','Thumb Survivor','Bench Regular','Master Joiner','Reason the Shed Stands'],
} as const;
export type Trade=keyof typeof tradeTitles;

export function tradeProgress(id:Trade,xp:number){
 const {level,left}=skillMilestone(xp);
 const name=id==='gathering'?'Gathering':'Making';
 const floor=rankStarts[level-1];
 return {level,left,name,title:tradeTitles[id][level-1],next:tradeTitles[id][level],
  bar:left?{value:xp-floor,max:rankStarts[level]-floor}:null};
}

// Keep both honors on the same XP curve as the saved trades.
const needXP=rankStarts.at(-1)!;
const stories={
 gathering:'You found the missing crate. Inside was a reward poster for the missing crate.',
 making:'The inspector removed a load-bearing pencil. You put it back.',
} as const;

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

// Preview one ready bed against the settled bank. Nothing is reserved here.
export function harvestPracticeHint(practice:number,rested:number){
 const gain=rested>0?2:1;
 const before=workshopRank('gardening',practice),after=workshopRank('gardening',practice+gain);
 const reward=gain===2?'+2 Gardening XP (rested)':'+1 Gardening XP';
 if(after.level>before.level)return reward+' → '+after.title;
 return after.next?reward+' · then '+after.left+' XP to '+after.next:reward+' · '+after.title;
}

export function workshopTradesAt(s:WorkshopState){
 return workshopTrades.map(id=>({id,...workshopRank(id,lines[id].read(s))}));
}

export function workshopHonors(s:WorkshopState):Deed[]{
 const honors:Deed[]=workshopTrades.map(id=>{
  const {name,read,ranks,thresholds,story}=lines[id];
  const need=thresholds.at(-1)!,have=Math.min(need,read(s));
  return {id:'master-'+id,name:ranks.at(-1)!,story,earned:have===need,
   goals:[{label:'Master '+name+' · XP',have,need}]};
 });
 for(const id of ['gathering','making'] as const){
  const have=Math.min(needXP,s.skills[id]);
  const {title,name}=tradeProgress(id,needXP);
  honors.push({id:'master-'+id,name:title,story:stories[id],earned:have===needXP,
   goals:[{label:'Master '+name+' · XP',have,need:needXP}]});
 }
 return honors;
}
