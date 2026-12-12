import {LOWER_ENEMIES, type LowerProgress} from './lower-pumpworks.ts';
import {LOWER_ROOMS, LOWER_WORLDS} from './lower-pumpworks-room.ts';
import {routeTo, type Point, type World} from './world.ts';

export function routeToLowerSluice(
 from: Point, stairs: Point, progress: Pick<LowerProgress, 'miteCleared' | 'crawlerCleared'> | undefined,
): Point[] {
 const room=LOWER_ROOMS[0], world=LOWER_WORLDS[room];
 const occupied=[
  ...(!progress?.miteCleared?[LOWER_ENEMIES.mite.territory]:[]),
  ...(!progress?.crawlerCleared?[LOWER_ENEMIES.crawler.territory]:[]),
 ];
 // Territory limits use foot coordinates. The collision router measures
 // rectangles from tile edges and keeps the resident’s feet clear of them.
 const blocked:World['blocked']=occupied.map(({left,right,top,bottom})=>[
  left+.5,top+.5,right-left,bottom-top,
 ]);
 return routeTo(room,from,stairs,{...world,blocked:[...world.blocked,...blocked]});
}
