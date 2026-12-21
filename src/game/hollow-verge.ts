import {BRIAR_HOLLOW,HOLLOW_NORTH,HOLLOW_POSTS,HOLLOW_WORLD} from './briar-hollow-room.ts';
import {canStand,routeTo,type Point,type World} from './world.ts';

// A route preference only. Free movement and every fight still use the
// real clearing. Include the traveler's footprint when rounding the posts.
const {left,right,y}=HOLLOW_POSTS;
export const hollowVerge:World={
 ...HOLLOW_WORLD,blocked:[...HOLLOW_WORLD.blocked,[left+.5,HOLLOW_NORTH+.5,right-left,y-HOLLOW_NORTH]],
};
export const scoutFlower={x:8.48,y:15.62};
export const hiveLookout={x:7.22,y:10.8};

export function scoutPath(from:Point){
 if(!canStand(BRIAR_HOLLOW,from,hollowVerge))return [];
 const path:Point[]=[];
 // Approach from the south of the press. Leave the last step into the
 // ring to the player, even if they tap twice or turn back mid-trip.
 const bend=from.x>9.7&&from.y>14.8?[{x:9.46,y:15.52}]:[];
 for(const target of [...bend,hiveLookout]){
  const leg=routeTo(BRIAR_HOLLOW,path.at(-1)??from,target,hollowVerge);
  if(!leg.length)return [];
  path.push(...leg);
 }
 return path;
}
