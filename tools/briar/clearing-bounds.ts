import {HOLLOW_NORTH,HOLLOW_POSTS,HOLLOW_START} from '../../src/game/briar-hollow-room.ts';
import type {Point} from '../../src/game/world.ts';

// The fixed Solo camera includes room to disengage on all four sides.
// Leave enough of a margin to keep the player visible on narrow screens.
export function onCamera(p:Point){
 return {
  x:Math.max(HOLLOW_POSTS.left-.65,Math.min(HOLLOW_POSTS.right+.65,p.x)),
  y:Math.max(HOLLOW_NORTH-.5,Math.min(HOLLOW_START.y+.25,p.y)),
 };
}
