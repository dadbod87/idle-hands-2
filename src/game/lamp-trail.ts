import type {Cut} from './moon-mica.ts';
import {ECHO_CLEFT} from './unclaimed-parcel.ts';
import {INKWOOD_BRIAR_PATH} from './briar-hollow-room.ts';
import {INKWOOD_GLASSHOUSE,routeTo,worlds,type Point} from './world.ts';

// The same flake can be refitted. Following the moths never moves the player,
// consumes the lamp, grants a stamp or bypasses a locked entrance.
export const mothStop={
 lagoon:ECHO_CLEFT,amber:INKWOOD_GLASSHOUSE,pearl:INKWOOD_BRIAR_PATH,
 rootglass:INKWOOD_GLASSHOUSE,sunscale:INKWOOD_BRIAR_PATH,opal:ECHO_CLEFT,
} satisfies Record<Cut,{name:string;point:Point}>;
export function mothHint(cut:Cut){
 return 'On Inkwood trail, follow the moths to '+mothStop[cut].name+'.';
}
export function mothPath(cut:Cut){
 const start=worlds.square.stops.find(s=>s.id==='trail-gate')!.arrival!;
 const path:Point[]=[];
 let from=start;
 // Walk around the painted stump and retired sign, which are scenery
 // rather than collision walls. Keep the line clear of both captions.
 const stop=mothStop[cut];
 const bends=stop===ECHO_CLEFT?[{x:8.8,y:15.9}]
  :stop===INKWOOD_GLASSHOUSE?[{x:9,y:15},{x:9.7,y:10.2}]:[];
 for(const target of [...bends,stop.point]){
  const leg=routeTo('trail',from,target);
  if(!leg.length)return [];
  for(const to of leg){
   const dx=to.x-from.x,dy=to.y-from.y;
   const n=Math.ceil(Math.hypot(dx,dy)/1.6);
   for(let i=1;i<=n;i++)path.push({x:from.x+dx*i/n,y:from.y+dy*i/n});
   from=to;
  }
 }
 return path;
}
