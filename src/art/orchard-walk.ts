import {TILE} from '../game/world.ts';

export const orchardOrigin={x:92*TILE,y:27*TILE};
export const picnicGreens=[[62,33],[99,49],[73,71],[97,84]] as const;
export const paving=[
  [116,85,.2],[118,104,0],[100,172,.3],[94,194,.1],[98,239,-.2],[113,267,-.6],
  [146,289,-1],[169,298,-1.1],[229,310,-1.4],[286,328,-1.1],[318,348,-.7],
  [342,388,0],[346,408,0],[344,453,.06],[356,508,-.4],[368,527,-.55]
 ] as const;

// Sample the same three cubic arcs for painting and both types of footfall.
// Coordinates are relative to the small orchard overlay, in pixels.
function lane(){
 const points=[{x:105,y:50}];
 for(const [bx,by,cx,cy,dx,dy] of [[157,125,64,192,108,263],[152,334,284,299,328,357],[372,415,306,480,390,554]]){
  const start=points[points.length-1];
  for(let n=1;n<=18;n++){
   const t=n/18,u=1-t;
   const blend=(a:number,b:number,c:number,d:number)=>u**3*a+3*u*u*t*b+3*u*t*t*c+t**3*d;
   points.push({x:blend(start.x,bx,cx,dx),y:blend(start.y,by,cy,dy)});
  }
 }
 return {points,width:44};
}
export const orchardLane=lane();
