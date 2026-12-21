import type {Point} from './world.ts';

export type WalkIn={x:number;y:number;width:number;height:number;opening:number};
type Rect=[number,number,number,number];

// Keep the rear counter, side walls and two front wings solid. Only remove
// colliders within the old footprint, so saved exterior positions stay valid.
export function stallWalls(b:WalkIn):Rect[]{
 const {x,y,width:w,height:h,opening}=b,wing=(w-opening)/2;
 if(h<3||wing<1||opening<1)throw Error('No usable stall entrance');
 return [[x,y,w,1],[x,y+1,1,h-2],[x+w-1,y+1,1,h-2],
  [x,y+h-1,wing,1],[x+w-wing,y+h-1,wing,1]];
}
export function insideStall(b:WalkIn,p:Point){
 const x=p.x+.5-b.x,y=p.y+.5-b.y;
 return x>=1&&x<b.width-1&&y>=1&&y<b.height&&
  (y<b.height-1||Math.abs(x-b.width/2)<b.opening/2);
}
// Per-viewer cutaway. The threshold remains visible when viewed from behind.
export function coverOpacity(current:number,inside:boolean,behind:boolean,dt:number,reduced:boolean){
 const target=inside?0:behind?.55:1;
 const amount=reduced?1:Math.min(1,Math.max(0,dt)/145);
 return current<target?Math.min(target,current+amount):Math.max(target,current-amount);
}
