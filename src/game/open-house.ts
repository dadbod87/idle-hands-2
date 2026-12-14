import {roomDesigns,designProgress,arrangeRoom} from './room-plans.ts';
import type {WorkshopState} from './live-workshop.ts';
import type {Deed} from './title-office.ts';

export const visitors=[
 ['Pip','Finished a book in one sitting. Admittedly it was a menu.'],
 ['The tenant','My family loves the garden. Please knock before watering.'],
 ['Jun','Left two wet boots. Found three dry ones. I have questions.'],
 ['Marlow','Excellent company. The chair opposite me listened for two hours without interrupting.'],
 ['The night clerk','Arrived at nine. Left at nine. Your clock is either broken or extremely considerate.'],
 ['The Bailiff','Splinter removed. Bill paid in berries. I expect change.'],
] as const;
export const visitKey=(owner:string,i:number)=>'ih2:open-house:v1:'+encodeURIComponent(owner)+':'+i;
export function acceptsGuest(state:WorkshopState,i:number){
 const design=roomDesigns[i];
 return !!design&&designProgress(state,design)===6;
}
export function signedRooms(state:WorkshopState,signed:(i:number)=>boolean){
 // Never resurrect a stamp for furniture that an earlier save lacks.
 return roomDesigns.map(({layout},i)=>signed(i)&&Object.values(layout).every(p=>!p||state.owned[p]));
}
export function hostDeed(signed:boolean[]):Deed{
 const have=signed.filter(Boolean).length;
 return {id:'open-house',name:'Keeper of Spare Keys',earned:have===roomDesigns.length,
  story:'The town trusts you with every key except the one to the biscuit tin.',
  goals:[{label:'Host the six guests in Furniture plans',have,need:roomDesigns.length}]};
}

// Prefer a visit the player can host now, then the fewest new furnishings.
// Break ties by actual placement moves, leaving equal choices in story order.
export function nextGuest(state:WorkshopState,signed:readonly boolean[]){
 return roomDesigns.flatMap(({layout},index)=>{
  if(signed[index])return [];
  const {missing,moves}=arrangeRoom(state,layout);
  return [{index,craft:missing.length,moves:moves.length,matched:designProgress(state,roomDesigns[index])}];
 }).sort((a,b)=>a.craft-b.craft||a.moves-b.moves||b.matched-a.matched)[0];
}
