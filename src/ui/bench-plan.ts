import {RECIPE_IDS,PLACEMENT_SLOTS,ITEM_LIMIT,RECIPES,RESOURCE_IDS,STORAGE_LIMIT,type RecipeId,type WorkshopState} from '../game/live-workshop.ts';
import {TRELLIS_ID,TRELLIS_RECIPE} from '../game/bench-furnishings.ts';
import {tradeProgress} from '../game/workshop-trades.ts';
import {recipeView} from '../game/crafting-view.ts';

export type Project=Map<RecipeId,number>;

// A shopping list, never a queue. Count new work only. Any job on the
// bench has already been paid for and reserves one future output slot.
export function benchEstimate(state:WorkshopState,plan:Project){
 let jobs=0,ms=0;
 const totals={scrap:0,timber:0,supplies:0,pine:0,marigold:0};
 const blocked:string[]=[];
 for(const [id,count] of plan){
  if(!Number.isInteger(count)||count<1||count>9)continue;
  const recipe=RECIPES[id];
  const held=id==='bridge-kit'?state.bridgeKits:state.owned[id]??0;
  if(held+count+Number(state.job?.recipe===id)>ITEM_LIMIT)blocked.push(recipe.name);
  jobs+=count;
  for(const key of RESOURCE_IDS)totals[key]+=recipe.cost[key]*count;
  if(id===TRELLIS_ID){
   totals.pine+=TRELLIS_RECIPE.materials.pine*count;
   totals.marigold+=TRELLIS_RECIPE.materials.marigold*count;
  }
  ms+=recipe.durationMs*count;
  if(id==='planter'&&state.job?.recipe!=='planter')ms+=recipeView(state,id).durationMs-recipe.durationMs;
 }
 const held={...state.inventory,pine:state.carpentry.pine.carried,marigold:state.garden.produce.marigold};
 const needs=([...RESOURCE_IDS,'pine','marigold'] as const).filter(k=>totals[k]).map(key=>({
  key,held:held[key],total:totals[key],missing:Math.max(0,totals[key]-held[key]),
 }));
 const multipleLoads=RESOURCE_IDS.reduce((sum,key)=>sum+Math.max(totals[key],state.inventory[key]),0)>STORAGE_LIMIT;
 const before=state.skills.making+Number(!!state.job);
 const start=tradeProgress('making',before);
 const pending=state.job&&start.level>tradeProgress('making',state.skills.making).level?start.title:'';
 const end=tradeProgress('making',before+jobs);
 const next=!jobs?'':start.left&&start.left<=jobs?'Collect planned job '+start.left+' to reach '+start.next+'.':
  end.left?end.left+' more '+(end.left===1?'collection':'collections')+' after this plan to reach '+end.next+'.':'';
 return {jobs,ms,needs,blocked,multipleLoads,level:start.level,after:end.level,next,pending};
}

function duration(ms:number){
 const seconds=ms/1000;
 return [Math.floor(seconds/3600)+'h',Math.floor(seconds%3600/60)+'m',seconds%60+'s'].filter(t=>!t.startsWith('0')).join(' ');
}

export function benchPlan(read:()=>WorkshopState,ids:RecipeId[],plan:Project,review:(id:RecipeId,source:HTMLButtonElement)=>void){
 const root=document.createElement('details');
 root.className='bench-plan';
 const heading=document.createElement('summary');
 const note=document.createElement('p');
 note.textContent='Choose a planned item to review its recipe. Nothing is ordered or reserved. The list lasts this visit.';
 const pick=document.createElement('select');
 pick.setAttribute('aria-label','Recipe to plan');
 for(const id of ids)pick.add(new Option(RECIPES[id].name,id));
 const add=document.createElement('button');
 add.type='button';add.textContent='Add to plan';
 const list=document.createElement('div');
 const totals=document.createElement('div');
 totals.role='status';
 const clear=document.createElement('button');
 clear.type='button';clear.textContent='Clear plan';
 let previous='';
 const render=()=>{
  const active=new Map([...plan].filter(([id])=>ids.includes(id)));
  const estimate=benchEstimate(read(),active);
  const {jobs}=estimate;
  const key=JSON.stringify([estimate,[...active],!!read().job]);
  if(previous===key)return;
  previous=key;
  heading.textContent='Plan bench jobs'+(jobs?' · '+jobs:'');
  clear.hidden=!jobs;
  totals.replaceChildren();
  const line=(text:string)=>{
   const p=document.createElement('p');p.textContent=text;totals.append(p);
  };
  for(const text of benchLines(estimate,!!read().job))line(text);
 };
 const rows=new Map<RecipeId,{root:HTMLElement;count:HTMLElement;remove:HTMLButtonElement}>();
 const sync=()=>{
  for(const [id,row] of rows){
   const quantity=plan.get(id)??0;
   row.root.hidden=!quantity;
   row.count.textContent=quantity+' × '+RECIPES[id].name;
   row.count.setAttribute('aria-label','Review '+RECIPES[id].name+' recipe · '+quantity+' planned');
  }
  const full=(plan.get(pick.value as RecipeId)??0)>=9;
  add.disabled=full;add.textContent=full?'Limit of nine':'Add to plan';
  render();
 };
 for(const id of ids){
  const row=document.createElement('div'),count=document.createElement('button'),remove=document.createElement('button');
  count.type='button';count.className='planned-recipe';
  count.onclick=()=>{if(root.isConnected&&plan.has(id))review(id,count);};
  row.className='bench-plan-row';
  remove.type='button';remove.textContent='−1';
  remove.setAttribute('aria-label','Remove one '+RECIPES[id].name);
  remove.onclick=()=>{
   const n=plan.get(id)??0;
   if(n>1)plan.set(id,n-1);else plan.delete(id);
   sync();
   if(row.hidden)pick.focus();
  };
  rows.set(id,{root:row,count,remove});
  row.append(count,remove);list.append(row);
 }
 add.onclick=()=>{
  const id=pick.value as RecipeId;
  if(!ids.includes(id))return;
  plan.set(id,Math.min(9,(plan.get(id)??0)+1));sync();
  if(add.disabled)pick.focus();
 };
 pick.onchange=sync;
 clear.onclick=()=>{plan.clear();sync();pick.focus();};
 root.append(heading,note,pick,add,list,totals,clear);
 sync();
 return {root,render};
}


// Include only new jobs. Placed items count as owned and a paid job
// supplies one matching copy, even when the plan calls for several.
export function roomProject(state:WorkshopState,layout:WorkshopState['placements']){
 const project:Project=new Map();
 for(const id of RECIPE_IDS){
  const needed=PLACEMENT_SLOTS.filter(slot=>layout[slot.id]===id).length;
  if(!needed||id==='bridge-kit')continue;
  const missing=needed-(state.owned[id]??0)-Number(state.job?.recipe===id);
  if(missing>0)project.set(id,missing);
 }
 return project;
}

export function benchLines(estimate:ReturnType<typeof benchEstimate>,hasJob:boolean){
  const {jobs,ms,needs,multipleLoads,blocked,level,after}=estimate;
  const lines:string[]=[];
  const line=(text:string)=>lines.push(text);
  if(!jobs)return lines;
  line(duration(ms)+' at the bench · +'+jobs+' Making XP on collection'+(after>level?' · Level '+after:''));
  if(hasJob)line(estimate.pending?'Collect the current job first to reach '+estimate.pending+'. Its time and cost are excluded.':
   'After collecting the current job. Its time and cost are excluded.');
  if(estimate.next)line(estimate.next);
  for(const row of needs){
   const name=row.key==='pine'?'pine bundles':row.key==='marigold'?'cut marigolds':row.key;
   const text=row.total+' '+name+' · '+row.held+' held';
   line(text+(row.missing?' · Need '+row.missing:' · Ready'));
  }
  if(multipleLoads)line('Gather in stages. The material pocket holds '+STORAGE_LIMIT+'.');
  if(blocked.length)line('Make room before collecting all copies of '+blocked.join(', ')+'.');
  return lines;
}
