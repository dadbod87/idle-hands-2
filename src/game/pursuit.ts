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
