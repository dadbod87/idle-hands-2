import type {Point} from './world.ts';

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
