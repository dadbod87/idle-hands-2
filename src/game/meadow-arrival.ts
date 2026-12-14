import {MEADOW} from './stormhart.ts';
import type {Point} from './world.ts';

type Neighbor={id:string;room:string;position:Point};
const {x,y}=MEADOW.point;
const places=[{x:x-1.14,y:y-.25},{x:x+.47,y:y+1.08},{x:x+.33,y:y-1.12}];
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);

// Select a real last step, never a sprite offset. Residents already standing
// in the hunt keep their ground. Simultaneous arrivals agree by resident ID.
export function meadowArrival(id:string,peers:readonly Neighbor[]):Point|undefined{
 const nearby=peers.filter(p=>p.id!==id&&p.room==='square'&&distance(p.position,MEADOW.point)<=6);
 if(!nearby.length)return;
 const standing=nearby.filter(p=>distance(p.position,MEADOW.point)<=2);
 const rank=nearby.filter(p=>p.id<id&&!standing.includes(p)).length;
 const options=places.map(point=>({point,space:standing.reduce((min,p)=>Math.min(min,distance(p.position,point)),Infinity)}))
  .filter(p=>p.space>=1.12).sort((a,b)=>b.space-a.space);
 // If all three spots are in use, retain the ordinary approach.
 const spot=options[rank];
 return spot&&{...spot.point};
}
