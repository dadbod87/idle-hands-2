import type {Point} from './world.ts';

// Both ends of a chase matter. A nearby monster cannot pull a traveler
// across a safe boundary. Once engaged it can follow beyond notice range.
export function pursuitIntent(feet:Point,player:Point,notice:number,inside:boolean,engaged:boolean,visible=true){
 if(!inside)return engaged?'return':'patrol';
 if(!visible)return engaged?'return':'patrol';
 return engaged||Math.hypot(player.x-feet.x,player.y-feet.y)<=notice?'follow':'patrol';
}

export function advanceTowards(from:Point,to:Point,budget:number):Point{
 if(!Number.isFinite(budget)||budget<=0)return from;
 const gap=Math.hypot(to.x-from.x,to.y-from.y);
 if(gap<=budget)return to;
 return {x:from.x+(to.x-from.x)*budget/gap,y:from.y+(to.y-from.y)*budget/gap};
}

// Keep the locked hit test separate from where the creature settles after impact.
// Prefer its approach side, then try the shoulders if a tree or a post is in the way.
export function rushLanding(from:Point,locked:Point,player:Point,allowed:(point:Point)=>boolean,spacing=1.35){
 if(Math.hypot(locked.x-player.x,locked.y-player.y)>=1.15)return locked;
 const angle=Math.atan2(from.y-player.y,from.x-player.x);
 for(const turn of [0,1,-1,2,-2,3,-3,4]){
  const a=angle+turn*Math.PI/4;
  const point={x:player.x+spacing*Math.cos(a),y:player.y+spacing*Math.sin(a)};
  if(allowed(point))return point;
 }
 return from;
}
