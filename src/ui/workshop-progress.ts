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

export function paintSkills(host:HTMLElement,skills:WorkshopState['skills']){
 const key=skills.gathering+'-'+skills.making;
 if(host.dataset.values===key)return;
 host.dataset.values=key;
 host.replaceChildren();
 for(const id of ['gathering','making'] as const){
  const xp=skills[id],{level,left}=skillMilestone(xp);
  const name=id==='gathering'?'Gathering':'Making';
  const row=document.createElement('span');
  row.textContent=name+' L'+level+' ('+xp+' XP) · '+(left?left+' XP to level '+(level+1):'Mastered');
  if(left){
   const bar=document.createElement('progress');
   bar.max=xp+left;
   bar.value=xp;
   bar.setAttribute('aria-label',name+' XP toward level '+(level+1));
   row.append(bar);
  }
  host.append(row);
 }
 host.append('Gather materials for 1 XP each. Collect finished bench jobs for 1 Making XP each. Work times stay the same.');
}
