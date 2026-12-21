import {COMMONS_PONDS} from './town-expansion.ts';
import type {Point} from './world.ts';

export const SHORES=['pond-lily','pond-reed'] as const;
export const watersComplete=(marks:readonly string[])=>SHORES.every(mark=>marks.includes(mark));
export function pondMarks({x,y}:Point){
 return SHORES.filter((_,i)=>{
  const [left,top,w,h]=COMMONS_PONDS[i];
  const dx=Math.max(left-x,0,x-left-w),dy=Math.max(top-y,0,y-top-h);
  return Math.hypot(dx,dy)<=1.6;
 });
}
export function shoreStory(seen:Set<string>){
 const east=seen.has(SHORES[0]),west=seen.has(SHORES[1]);
 if(east&&west)return 'Two waters · Mara holds the two scales to the light. Their edges fit. “That little fish got here before we built the road.” She fastens a copper fish to your travel pack. Kingfisher dye is ready in your Wardrobe.';
 if(east)return 'Two waters · A copper scale glints beneath the pink lilies. A reed is stamped on the back. Look along the marshy bank west of Founders’ pond.';
 if(west)return 'Two waters · A copper scale hangs from a reed. A lily is stamped on the back. Find its match beside the water southwest of the market.';
 return 'Two waters · Mara remembers an orange fish in two ponds on the same morning. Search the banks southwest of the market and west of Founders’ pond.';
}
