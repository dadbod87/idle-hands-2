import type {WorkshopState as CurrentWorkshopState} from './live-workshop.ts';
type WorkshopState=LegacyWorkshopState|CurrentWorkshopState;
/** Read-only crafting presentation. Commands, ownership and clocks remain authoritative. */
import{RESOURCE_IDS,ITEM_LIMIT,STORAGE_LIMIT,recipeDuration,type ResourceId,type WorkshopState as LegacyWorkshopState}from'./workshop.ts';
import{RECIPES,type RecipeId}from'./live-workshop.ts';
import {CABINET_ID,isBenchFurnishing,TRELLIS_ID,TRELLIS_RECIPE,missingTrellisMaterials,furnishingRecipeLock} from './bench-furnishings.ts';

const outputCount=(state:WorkshopState,id:RecipeId)=>id==='bridge-kit'?state.bridgeKits:isBenchFurnishing(id)?(state.version===3?state.owned[id]??0:0):state.owned.planter;
const outputPocket=(id:RecipeId)=>id==='bridge-kit'?'Materials':'Furniture';
export const FURNISHING_ROUTES={cafe:'Walk to the café tasting counter',nella:'Visit Nella for a saw',saw:'Visit Nella to equip your saw',pine:'Find fallen pine',marigold:'Walk to the marigold beds'} as const;
export type FurnishingRoute=keyof typeof FURNISHING_ROUTES;
export type RecipeView={id:RecipeId;name:string;quantity:1;pocket:'Furniture'|'Materials';durationMs:number;cost:typeof RECIPES[RecipeId]['cost'];missing:string[];reason:string|null;depot?:ResourceId;furnishingRoute?:FurnishingRoute};
export function recipeView(state:WorkshopState,id:RecipeId):RecipeView{
 const r=RECIPES[id],missing=id===TRELLIS_ID?missingTrellisMaterials(state):RESOURCE_IDS.flatMap(key=>state.inventory[key]<r.cost[key]?[`${r.cost[key]-state.inventory[key]} ${key}`]:[]),full=outputCount(state,id)>=ITEM_LIMIT;
 const lock=id==='bridge-kit'&&!state.stats.planterPlacedAfterCraft
  ?'Place your first planter to unlock this recipe.':furnishingRecipeLock(id,state);
 let reason:string|null=null;
 if(state.job)reason='The bench is busy. Collect its work before starting another recipe.';
 else if(lock)reason=lock;
 else if(missing.length)reason='Need '+missing.join(' + ')+'.';
 else if(full)reason=id==='planter'?'You already own 99 planters. Choose another recipe.':
  id==='bridge-kit'?'Kit storage is full. Use or contribute kits before starting.':'Furniture storage is full.';
 else if(id==='bridge-kit'&&state.stats.bridgeJobsStarted>=1_000_000)reason='This work bench has reached its job limit.';
 const depot=id!==TRELLIS_ID&&!lock&&!full&&missing.length&&
  RESOURCE_IDS.reduce((total,key)=>total+state.inventory[key],0)<STORAGE_LIMIT
  ?RESOURCE_IDS.find(key=>state.inventory[key]<r.cost[key]&&state.nodes[key].stock>0):undefined;
 let furnishingRoute:FurnishingRoute|undefined;
 if(id===CABINET_ID&&state.stats.planterPlacedAfterCraft&&lock&&!full)furnishingRoute='cafe';
 if(id===TRELLIS_ID&&!full&&missing.length){
  if(state.carpentry.pine.carried>=TRELLIS_RECIPE.materials.pine)furnishingRoute='marigold';
  else if(!state.carpentry.saw.owned)furnishingRoute='nella';
  else furnishingRoute=state.carpentry.saw.equipped?'pine':'saw';
 }
 return{id,name:r.name,quantity:1,pocket:outputPocket(id),durationMs:isBenchFurnishing(id)?r.durationMs:recipeDuration(state,id),cost:r.cost,missing,reason,depot,furnishingRoute};
}
export function benchWork(state:WorkshopState,now:number){
 const job=state.job;if(!job)return{phase:'idle' as const,title:'Bench is free',detail:'Choose a recipe below.',readyAt:null,canClaim:false};
 const recipe=RECIPES[job.recipe],where=outputPocket(job.recipe),remaining=Math.max(0,job.readyAt-Math.max(now,state.observedAt));
 if(remaining>0)return{phase:'running' as const,title:'1 '+recipe.name,detail:`Collect into Bag · ${where} when finished.`,readyAt:job.readyAt,canClaim:false};
 const full=outputCount(state,job.recipe)>=ITEM_LIMIT||job.recipe==='planter'&&state.stats.plantersCrafted>=1_000_000,counter=state.stats.crafted>=1_000_000||state.skills.making>=1_000_000;
 return{phase:full||counter?'blocked' as const:'ready' as const,title:'1 '+recipe.name,detail:full?'Output storage is full. Your finished work waits safely.':counter?'The prototype skill counter is full. Your finished work waits safely.':`Ready to collect into Bag · ${where}.`,readyAt:job.readyAt,canClaim:!full&&!counter};
}

export function craftDuration(ms:number){
 if(!Number.isSafeInteger(ms)||ms<0)throw new Error('Invalid recipe duration.');
 if(ms<60_000)return Math.ceil(ms/1000)+' seconds';
 if(ms%3600_000===0){const hours=ms/3600_000;return hours+' real hour'+(hours===1?'':'s');}
 const minutes=Math.ceil(ms/60_000);return(minutes>=60?Math.floor(minutes/60)+'h ':'')+(minutes%60||0)+'m real time';
}
