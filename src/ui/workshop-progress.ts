import {skillLevel,RESOURCE_IDS,RECIPES,type WorkshopState} from '../game/live-workshop.ts';

type LessonState=Pick<WorkshopState,'inventory'|'nodes'|'stats'|'job'>;

export function orientationMaterials(state:LessonState){
 if(state.job||state.stats.plantersCrafted)return;
 const needs=RESOURCE_IDS.map(id=>{
  const required=RECIPES.planter.cost[id],held=state.inventory[id];
  return {id,required,held,missing:Math.max(0,required-held)};
 });
 const missing=needs.filter(row=>row.missing);
 const target=missing.length?missing.find(row=>state.nodes[row.id].stock>0)?.id:'bench' as const;
 return {needs,target};
}

export function skillMilestone(xp:number){
 const level=skillLevel(xp);
 // Derive thresholds from the same curve as the workshop.
 if(level===skillLevel(1_000_000))return {level,left:0};
 let left=1;
 while(skillLevel(xp+left)===level)left++;
 return {level,left};
}

const tradeTitles={
 gathering:['Pocket Lint Scout','Twig Inspector','Salvage Hound','Quartermaster','Finder of Lost Things'],
 making:['Apprentice','Thumb Survivor','Bench Regular','Master Joiner','Reason the Shed Stands'],
} as const;
type Trade=keyof typeof tradeTitles;

export function tradeProgress(id:Trade,xp:number){
 const {level,left}=skillMilestone(xp);
 const name=id==='gathering'?'Gathering':'Making';
 let floor=xp;
 if(left)while(floor>0&&skillLevel(floor-1)===level)floor--;
 return {level,left,name,title:tradeTitles[id][level-1],next:tradeTitles[id][level],
  bar:left?{value:xp-floor,max:xp-floor+left}:null};
}

// Only compare confirmed actions with the state they were based on. Loading
// a town or replaying an old receipt must never announce a new level.
export function tradePromotion(before:WorkshopState,after:WorkshopState,kind:unknown){
 const id=kind==='claim'?'making':kind==='gather'?'gathering':null;
 if(!id||after.revision!==before.revision+1)return '';
 const xp=after.skills[id];
 if(skillLevel(xp)<=skillLevel(before.skills[id]))return '';
 const {name,level,title}=tradeProgress(id,xp);
 return ' '+name+' level '+level+' · '+title+'!';
}

export function paintSkills(host:HTMLElement,skills:WorkshopState['skills']){
 const key=skills.gathering+'-'+skills.making;
 if(host.dataset.values===key)return;
 host.dataset.values=key;
 host.replaceChildren();
 for(const id of ['gathering','making'] as const){
  const xp=skills[id],{level,left,name,title,next,bar:progress}=tradeProgress(id,xp);
  const row=document.createElement('span');
  row.textContent=name+' L'+level+' ('+xp+' XP) · '+(left?left+' XP to level '+(level+1):'Mastered');
  const rank=document.createElement('small');
  rank.textContent=title+(next?' → '+next:'');
  row.append(rank);
  if(progress){
   const bar=document.createElement('progress');
   bar.max=progress.max;
   bar.value=progress.value;
   bar.setAttribute('aria-label',name+' XP toward level '+(level+1));
   row.append(bar);
  }
  host.append(row);
 }
 host.append('Gather materials for 1 XP each. Collect finished bench jobs for 1 Making XP each. Work times stay the same.');
}
