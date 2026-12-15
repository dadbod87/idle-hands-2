import {COMMONS_SHELTERS} from '../game/town-expansion.ts';
import {insideStall} from '../game/walk-in.ts';
import type {Point,Room} from '../game/world.ts';

export const underCover=(room:Room,p?:Point)=>room==='square'&&!!p&&
 COMMONS_SHELTERS.some(s=>s.kind==='market'&&insideStall(s,p));

const surfaces={trail:'leaf',moonpool:'pool',garden:'soil',lodging:'board'} as const;
export const steps=['leaf-left','leaf-right','pool-left','pool-right','soil-left','soil-right','board-left','board-right'] as const;
export type Step=typeof steps[number];

// Distance is in world tiles. Never play a backlog after a pause, teleport
// or correction. A step has its own voice so it cannot cut off a reward.
export class Footfalls{
 private room?:Room;
 private previous?:Point;
 private distance=0;
 private last=-Infinity;
 private right=false;
 advance(room:Room,point:Point|undefined,now:number):Step|undefined{
  const floor=underCover(room,point)?'board':surfaces[room as keyof typeof surfaces];
  if(!point||!floor){
   this.previous=undefined;this.distance=0;return;
  }
  const prev=this.previous;
  if(!prev||room!==this.room){
   this.room=room;this.previous={...point};this.distance=0;return;
  }
  if(prev.x===point.x&&prev.y===point.y)return;
  const delta=Math.hypot(point.x-prev.x,point.y-prev.y);
  prev.x=point.x;prev.y=point.y;
  if(delta>1.6){this.distance=0;return;}
  this.distance+=delta;
  if(this.distance<1.18)return;
  this.distance%=1.18;
  if(now-this.last<205)return;
  this.last=now;this.right=!this.right;
  return `${floor}-${this.right?'right':'left'}`;
 }
}

export function renderStep(id:Step,rate:number){
 const right=id.endsWith('right'),wet=id.startsWith('pool'),wood=id.startsWith('board'),leaf=id.startsWith('leaf');
 const out=new Float32Array(Math.round(rate*((wet?.194:wood?.163:leaf?.147:.132)+(right?.008:0))));
 let seed=right?14267:471,soft=0;
 for(let i=0;i<out.length;i++){
  const t=i/rate;
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  const noise=seed/2147483648-1;
  soft+=.17*(noise-soft);
  const toe=Math.max(0,t-.039);
  const body=Math.sin(2*Math.PI*((wood?181:107)*(right?1.06:1)*t-97*t*t))*.039*Math.exp(-34*t);
  const scuff=(leaf?noise*.025:soft*.046)*(Math.exp(-45*t)+toe*35*Math.exp(-31*toe));
  const echo=wet?Math.sin(2*Math.PI*(523*toe+970*toe*toe))*.018*Math.exp(-27*toe):
   wood?Math.sin(2*Math.PI*362*t)*.013*Math.exp(-23*t):0;
  out[i]=(body+scuff+echo)*Math.min(1,t/.004,(out.length-1-i)/(.022*rate));
 }
 return out;
}
