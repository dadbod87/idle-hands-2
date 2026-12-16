import {worlds,type Point} from './world.ts';
import {LODGING_BEDSIDE,LODGING_FRONT} from './lodging.ts';

export const allotmentArt=[
 ['garden-ground','/art/garden/garden-ground.svg'],
 ['study-meadow-detail','/art/allotment/study-meadow-detail.svg'],
] as const;
export const boardingArt=[['lodging-rented-room','/art/lodging/rented-room.svg']] as const;
export const joineryArt=[
 ['ground-workshop','/art/interiors/joinery-room.svg'],
 ['bench','/art/interiors/joinery-bench.svg'],
 ['crates','/art/interiors/joinery-crates.svg'],
] as const;

const door=worlds.workshop.stops.find(s=>s.id==='door')!.point;
export function headingOutside(feet:Point,dy:number){
 const distance=door.y-feet.y;
 return dy>0&&distance>=-.25&&distance<=6&&Math.abs(feet.x-door.x)<=3;
}

const gate=worlds.square.stops.find(s=>s.id==='trail-gate')!;
const end=worlds.trail.stops.find(s=>s.id==='trail-exit')!;
export function nearBridge(at:Point){
 const {x,y}=gate.point;
 return Math.abs(at.x-x)<=3&&at.y>=y-.6&&at.y<=y+5;
}
export function bridgeCrossing(from:string,to:string){
 return from==='square'&&to==='trail'||from==='trail'&&to==='square';
}

export type Approach={warm:boolean;opening:number};
export function approach(at:Point,door:Point,previous:number,dt:number,reduced:boolean):Approach{
 const dx=Math.abs(at.x-door.x),dy=at.y-door.y;
 const warm=dy>=-.25&&dy<=4.5&&dx<=3;
 // The leaf opens only on the doorstep. A person behind the shop or
 // crossing the road further south should never appear to enter it.
 const target=warm&&dx<=1.35&&dy<=1.55?1:0;
 const step=Number.isFinite(dt)?Math.max(0,Math.min(dt,70))/(target?360:255):0;
 const opening=reduced?target:target?Math.min(1,previous+step):Math.max(0,previous-step);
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
 if(bridgeCrossing(from,to)){
  const dest=(inside?gate:end).arrival!;
  if(dest.x!==at.x||dest.y!==at.y)return;
  return {...dest,dy:inside?1.5:-1.15,duration:inside?360:305};
 }
 if(room==='garden'){
  const dest=worlds[inside?'square':'garden'].stops.find(stop=>stop.id===(inside?'allotment':'garden-exit'))!.arrival!;
  if(dest.x!==at.x||dest.y!==at.y)return;
  return {...dest,dy:inside?1.25:-.65,duration:inside?320:224};
 }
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

// Only deliberate travel down the middle of the boards can auto-cross.
// An assisted walk ends at the sign, where the usual interaction remains.
export function bridgeStride(room:string,feet:Point,direction:Point){
 if(Math.abs(direction.x)>.35||Math.abs(direction.y)<.8)return;
 if(room==='square'&&direction.y<0&&Math.abs(feet.x-gate.point.x)<.88&&feet.y<=gate.point.y-.18)return gate.id;
 if(room==='trail'&&direction.y>0&&Math.abs(feet.x-end.point.x)<.88&&feet.y>=end.point.y)return end.id;
}

// Predict a crossing of the entrance line from actual movement, including
// click-to-walk paths. This only directs background work. It cannot open a
// door or grant entry. Faster travel extends the lead without widening it.
export function northbound(at:Point,dx:number,dy:number,speed:number,entrance:Point){
 const south=at.y-entrance.y;
 if(dy>=-.00001||south<=0||south>speed*1.5||!Number.isFinite(speed))return false;
 const t=south/-dy;
 return Math.hypot(dx,dy)*t<=speed*1.5&&Math.abs(at.x+dx*t-entrance.x)<=1.5;
}
export function headingToBridge(at:Point,dx:number,dy:number,speed:number){
 return nearBridge(at)||northbound(at,dx,dy,speed,gate.point);
}
