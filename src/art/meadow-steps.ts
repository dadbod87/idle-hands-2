import {MEADOW,MEADOW_RADIUS,STORM_RADIUS,clearMark} from '../game/stormhart.ts';
import type {Point} from '../game/world.ts';

// A short cardinal step should leave extra room for a held key or a thumb drag.
// The player still chooses where to go. Only accepted feet can dodge a counter.
export function dodgeSteps(mark:Point){
 const step=STORM_RADIUS+.35;
 const margin=(p:Point)=>Math.hypot(p.x-MEADOW.point.x,p.y-MEADOW.point.y);
 return [{x:mark.x-step,y:mark.y},{x:mark.x+step,y:mark.y},
  {x:mark.x,y:mark.y-step},{x:mark.x,y:mark.y+step}]
  .filter(p=>margin(p)<=MEADOW_RADIUS-.4)
  .sort((a,b)=>margin(a)-margin(b)).slice(0,2);
}

// During a marked exchange a ground tap inside the hunt must not open the
// stop's inspection panel. Only visible chevrons attract a nearby tap.
export function meadowTap(mark:Point|undefined,feet:Point,tap:Point,revealed:boolean){
 if(!mark||Math.hypot(feet.x-MEADOW.point.x,feet.y-MEADOW.point.y)>MEADOW_RADIUS)return;
 if(revealed&&!clearMark(mark,feet)){
  const target=dodgeSteps(mark).find(p=>Math.hypot(tap.x-p.x,tap.y-p.y)<=.65);
  if(target)return target;
 }
 if(Math.hypot(tap.x-MEADOW.point.x,tap.y-MEADOW.point.y)<=MEADOW_RADIUS)return tap;
}
