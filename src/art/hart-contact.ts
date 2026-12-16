import type {Point} from '../game/world.ts';
import type {Move} from '../game/stormhart.ts';

// Relative to the same camera-adjusted root as the animal. Keep the lower
// legs available for walking. Its collar and flank lie outside the hunt.
export const hartParts={
 spark:{x:16,y:-39,bit:1},
 shelter:{x:-34,y:-92,bit:2},
 echo:{x:-35,y:-43,bit:4}
} as const;
export function hartContact(mask:number,root:Point,tap:Point):Move|undefined{
 if(!mask)return;
 for(const move of ['spark','shelter','echo'] as const){
  const p=hartParts[move];
  if((mask&p.bit)&&Math.hypot(tap.x-root.x-p.x,tap.y-root.y-p.y)<=22)return move;
 }
}
