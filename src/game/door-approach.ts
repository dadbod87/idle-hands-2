import {worlds,type Point} from './world.ts';
import {LODGING_BEDSIDE,LODGING_FRONT} from './lodging.ts';

export const boardingArt=[['lodging-rented-room','/art/lodging/rented-room.svg']] as const;
export const joineryArt=[
 ['ground-workshop','/art/interiors/joinery-room.svg'],
 ['bench','/art/interiors/joinery-bench.svg'],
 ['crates','/art/interiors/joinery-crates.svg'],
] as const;

export type Approach={warm:boolean;opening:number};
export function approach(at:Point,door:Point,previous:number,dt:number,reduced:boolean):Approach{
 const dx=Math.abs(at.x-door.x),dy=at.y-door.y;
 const warm=dy>=-.25&&dy<=4.5&&dx<=3;
 // The leaf opens only on the doorstep. A person behind the shop or
 // crossing the road further south should never appear to enter it.
 const target=warm&&dx<=1.35&&dy<=1.55?1:0;
 const step=Number.isFinite(dt)?Math.max(0,Math.min(dt,70))/(target?360:255):0;
 const opening=reduced?target:previous<target?Math.min(1,previous+step):Math.max(0,previous-step);
 return {warm,opening};
}

// A short visual follow-through after the destination has already accepted
// the player. Coordinates are feet in world tiles. Never feed this into saves,
// command distance checks, server movement, or footsteps.
export type ArrivalStep={x:number;y:number;dy:number;duration:number};
export function arrivalStep(from:string,to:string,at:Point):ArrivalStep|undefined{
 const inside=from==='square';
 const room=inside?to:from;
 if(!inside&&to!=='square')return;
 if(room!=='workshop'&&room!=='lodging')return;
 const inn=room==='lodging';
 const destination=inn?(inside?LODGING_BEDSIDE:LODGING_FRONT):
  worlds[inside?'square':'workshop'].stops.find(stop=>stop.id===(inside?'workshop':'door'))?.arrival;
 if(!destination)return;
 const {x,y}=destination;
 // Ignore recovery beds, alternate entrances and authoritative corrections.
 if(x!==at.x||y!==at.y)return;
 const dy=inside?(inn?1:1.45):(inn?-1:-.7);
 return {x,y,dy,duration:Math.round(120+Math.abs(dy)*160)};
}

export function arrivalPose(step:ArrivalStep,at:Point,elapsed:number){
 if(at.x!==step.x||at.y!==step.y||!Number.isFinite(elapsed)||elapsed>=step.duration)return;
 const t=Math.max(0,elapsed)/step.duration;
 // Most of the stride is at walking speed. Ease the trailing foot to rest.
 const remaining=(1-t)*(1-t*t);
 return {offset:remaining*step.dy,distance:(1-remaining)*Math.abs(step.dy)};
}
