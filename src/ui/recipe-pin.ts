import {recipeView,FURNISHING_ROUTES,type FurnishingRoute} from '../game/crafting-view.ts';
import {PLACEMENT_SLOTS,INDOOR_PROPS,type SlotId,type RecipeId,type WorkshopState,RECIPES,RESOURCE_IDS} from '../game/live-workshop.ts';

type PinAction={kind:'bench'}|{kind:'depot';id:typeof RESOURCE_IDS[number]}|{kind:'errand';id:FurnishingRoute};
export function nextIngredient(state:WorkshopState,id:RecipeId,errands:boolean){
 const view=recipeView(state,id);
 let action:PinAction={kind:'bench'},label='Go to the bench';
 let line=view.reason??'Materials ready. No paperwork required. Probably.';
 if(state.job){
  const job=RECIPES[state.job.recipe];
  line=(state.job.recipe===id?'On the bench · ':'Bench occupied · ')+job.name+'. Collect at the bench.';
 }else if(view.depot){
  action={kind:'depot',id:view.depot};
  label='Walk to the '+view.depot+' depot';
 }else if(errands&&view.furnishingRoute){
  action={kind:'errand',id:view.furnishingRoute};
  label=FURNISHING_ROUTES[view.furnishingRoute];
 }
 return {line,label,action};
}

export class RecipePin{
 private pin?:{owner:string;id:RecipeId;slot?:SlotId};
 plan(owner:string,id:RecipeId,room:WorkshopState['placements'],slot?:SlotId){
  if(!this.pin||this.pin.owner!==owner||this.pin.id!==id||!INDOOR_PROPS.some(item=>item===id))return false;
  if(slot&&(!PLACEMENT_SLOTS.some(s=>s.id===slot)||room[slot]))return false;
  this.pin.slot=slot;
  return true;
 }
 planned(owner:string,id:string,room:WorkshopState['placements']){
  if(!this.pin||this.pin.owner!==owner||this.pin.id!==id||!this.pin.slot)return;
  const slot=this.pin.slot;
  if(!room[slot])return PLACEMENT_SLOTS.find(s=>s.id===slot);
 }
 read(owner:string){return this.pin?.owner===owner?this.pin.id:undefined;}
 set(owner:string,id?:RecipeId){this.pin=id?{owner,id}:undefined;}
 picker(owner:string,recipes:RecipeId[]){
  const details=document.createElement('details');
  details.className='bench-pin';
  const title=document.createElement('summary');
  const label=document.createElement('label'),select=document.createElement('select');
  label.append('Track in Journal for this visit',select);
  select.append(new Option('No recipe pinned',''));
  for(const id of recipes)select.append(new Option(RECIPES[id].name,id));
  const update=()=>{
   const id=this.read(owner);
   select.value=id??'';
   title.textContent=id?'Pinned · '+RECIPES[id].name:'Pin a recipe to Journal';
  };
  select.onchange=()=>{this.set(owner,recipes.find(id=>id===select.value));update();};
  update();
  details.append(title,label);
  return details;
 }
}
