import {POND_CHIME_ID,TRELLIS_ID} from '../game/bench-furnishings.ts';
import type {TownClimate} from '../game/town-climate.ts';

export function gardenLightStrength(sky:TownClimate){
 if(sky.weather!=='clear'||(sky.phase!=='dusk'&&sky.phase!=='night'))return 0;
 return Math.min(1,sky.lampStrength*2,sky.tint.alpha*10);
}

// One pair visits a home. A flowering front display attracts two more.
// The chime changes their hue without changing inventory or the town clock.
export function gardenVisitors(prop:string|null){
 return {count:prop==='planter'||prop===TRELLIS_ID?4:2,cool:prop===POND_CHIME_ID};
}

export function driftLight(out:{x:number;y:number;alpha:number},seconds:number,slot:number,i:number){
 const phase=slot*4.13+i*2.34,t=seconds*(.8+(slot%5)*.06)+phase;
 const side=(slot+i)%2?1:-1;
 out.x=side*(86+22*Math.sin(t*.67)+7*Math.sin(phase+t*1.12));
 out.y=23+11*Math.cos(.57*t+phase)+6*Math.sin(t*1.47);
 out.alpha=.39+.61*(.5+.5*Math.cos(1.62*t+phase))**2;
}
