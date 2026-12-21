import type {Point} from '../game/world.ts';

export type Stitch={point:Point;dx:number;dy:number;index:number;distance:number};
// Measure from the destination so the stitches stay planted as the player advances.
// The route is already collision checked. Sampling each segment avoids cutting across turns.
export function threadStitches(feet:Point,path:readonly Point[]):Stitch[]{
 const legs:{start:Point;end:Point;size:number;offset:number}[]=[];
 let total=0;
 for(const end of path){
  const start=legs.at(-1)?.end??feet;
  const size=Math.hypot(end.x-start.x,end.y-start.y);
  if(!Number.isFinite(size))return [];
  if(size<.00001)continue;
  legs.push({start,end,size,offset:total});total+=size;
 }
 const result:Stitch[]=[];
 const spacing=.82;
 let leg=0;
 for(let index=Math.floor((total-.85)/spacing);index>=1;index--){
  const distance=total-spacing*index;
  if(distance>10)break;
  while(leg+1<legs.length&&legs[leg]!.offset+legs[leg]!.size<distance)leg++;
  const {start,end,size,offset}=legs[leg]!;
  const dx=(end.x-start.x)/size,dy=(end.y-start.y)/size;
  result.push({point:{x:start.x+dx*(distance-offset),y:start.y+dy*(distance-offset)},dx,dy,index,distance});
 }
 return result;
}
