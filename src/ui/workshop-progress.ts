import type {TradeCue} from '../audio/trade-chime.ts';
import {CABINET_ID,furnishingRecipeLock} from '../game/bench-furnishings.ts';
import {workshopTradesAt,tradeProgress,type Trade,type WorkshopTrade} from '../game/workshop-trades.ts';
import {STORAGE_LIMIT,RESOURCE_IDS,RECIPES,type WorkshopState} from '../game/live-workshop.ts';

type LessonState=Pick<WorkshopState,'inventory'|'nodes'|'stats'|'job'>;

export function orientationMaterials(state:LessonState){
 if(state.job||state.stats.plantersCrafted)return;
 const needs=RESOURCE_IDS.map(id=>{
  const required=RECIPES.planter.cost[id],held=state.inventory[id];
  return {id,required,held,missing:Math.max(0,required-held)};
 });
 const missing=needs.filter(row=>row.missing);
 const full=needs.reduce((n,row)=>n+row.held,0)>=STORAGE_LIMIT;
 const target=missing.length?(full?undefined:missing.find(row=>state.nodes[row.id].stock>0)?.id):'bench' as const;
 return {needs,target,full};
}

export {skillMilestone,tradeProgress} from '../game/workshop-trades.ts';

// Only compare confirmed actions with the state they were based on. Loading
// a town or replaying an old receipt must never announce a new level.
export function promotionReceipt(before:WorkshopState,after:WorkshopState,kind:unknown):{message:string;cue:TradeCue}|undefined{
 if(after.revision!==before.revision+1)return;
 const trade=kind==='carpentry'?'carpentry':kind==='garden'?'gardening':kind==='cafe-serve'?'cooking':null;
 const id=kind==='claim'?'making':kind==='gather'?'gathering':null;
 if(!trade&&!id)return;
 const read=(state:WorkshopState)=>trade?workshopTradesAt(state).find(row=>row.id===trade)!:tradeProgress(id!,state.skills[id!]);
 const {name,level,title,bar}=read(after);
 if(level<=read(before).level){
  if(kind==='claim'&&before.job?.recipe==='planter'&&!after.job&&
    before.stats.plantersCrafted===0&&after.stats.plantersCrafted===1&&
    after.skills.making===before.skills.making+1){
   return {message:' Brass mark earned! Open Bag to place your planter.',cue:'trade-rank'};
  }
  return;
 }
 return {message:' '+name+' level '+level+' · '+title+'!'+(bar?'':' Wear your title in the Journal.'),
  cue:bar?'trade-rank':'trade-mastery'};
}

export function tradePromotion(before:WorkshopState,after:WorkshopState,kind:unknown){
 return promotionReceipt(before,after,kind)?.message??'';
}

// Prefer a useful first planter ingredient, then replenish the leanest
// stocked material. Do not send a full bag to an uncollectible bin.
export function practiceDepot(s:LessonState){
 if(RESOURCE_IDS.reduce((n,id)=>n+s.inventory[id],0)>=STORAGE_LIMIT)return;
 const lesson=orientationMaterials(s);
 if(lesson?.target&&lesson.target!=='bench')return lesson.target;
 return RESOURCE_IDS.filter(id=>s.nodes[id].stock>0).sort((a,b)=>s.inventory[a]-s.inventory[b])[0];
}

export type TradeRoute={label:string;open:VoidFunction};
type TradeRoutes=Partial<Record<Trade|WorkshopTrade|'pattern',TradeRoute>>;

// The teapot and first placement are permanent milestones. A running job,
// missing material or placing the teapot at home never revokes a pattern.
export function cookingPattern(state:WorkshopState){
 if(!state.owned.teapot)return;
 const name=RECIPES[CABINET_ID].name;
 const lock=furnishingRecipeLock(CABINET_ID,state);
 return lock?{ready:false,note:name+' · '+lock}:
  {ready:true,note:name+' pattern earned. The spoons have requested separate rooms.'};
}
export function paintSkills(host:HTMLElement,state:WorkshopState,routes:TradeRoutes={},honor?:(id:string)=>void){
 const {skills}=state;
 const pattern=cookingPattern(state);
 const key=[pattern?.note,routes.pattern?.label,skills.gathering,skills.making,state.garden.practice,state.carpentry.practice,state.cafe.totalServes,routes.gathering?.label].join('-');
 if(host.dataset.values===key)return;
 host.dataset.values=key;
 host.replaceChildren();
 const rows=[
  ...(['gathering','making'] as const).map(id=>({
   id,xp:skills[id],...tradeProgress(id,skills[id]),
   lesson:id==='making'?'Collect a finished bench job for 1 XP.':'Gather materials for 1 XP each.',
  })),
  ...workshopTradesAt(state),
 ];
 for(const {id,xp,name,level,left,title,next,bar,lesson} of rows){
  const row=document.createElement('section');
  row.dataset.discipline=id;
  const heading=document.createElement('strong');
  heading.textContent=name+' L'+level+' ('+xp+' XP)';
  const rank=document.createElement('small');
  rank.textContent=title+(next?' → '+next:' · Mastered');
  row.append(heading,rank);
  if(bar){
   const meter=document.createElement('progress');
   meter.max=bar.max;
   meter.value=bar.value;
   meter.setAttribute('aria-label',name+' XP toward level '+(level+1));
   const note=document.createElement('small');
   note.textContent=left+' XP to level '+(level+1)+'. '+lesson;
   row.append(meter,note);
  }
  if(id==='cooking'&&pattern){
   const note=document.createElement('small');
   note.dataset.cookingPattern=pattern.ready?'earned':'planter';
   const art=document.createElement('img');
   art.width=36;art.height=36;art.alt='';
   art.src='/art/homes/home-'+CABINET_ID+'-icon.svg';
   note.append(art,pattern.note);
   row.append(note);
  }
  for(const route of [routes[id],id==='cooking'&&pattern?routes.pattern:undefined]){
   if(!route)continue;
   const button=document.createElement('button');
   button.type='button';button.className='destination';button.textContent=route.label;
   button.onclick=route.open;
   row.append(button);
  }
  if(honor&&!bar){
   const review=document.createElement('button');
   review.type='button';review.textContent='Review '+name+' title';
   review.onclick=()=>honor('master-'+id);
   row.append(review);
  }
  host.append(row);
 }
}
