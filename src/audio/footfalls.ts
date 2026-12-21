import {millSurface} from '../game/mill-floor.ts';
import {fordSurface} from '../game/inkwood-ford.ts';
import {COMMONS_SHELTERS} from '../game/town-expansion.ts';
import {insideStall} from '../game/walk-in.ts';
import {townGround} from '../phaser/TownGround.ts';
import {TILE,type Point,type Room} from '../game/world.ts';

export const underCover=(room:Room,p?:Point)=>room==='square'&&!!p&&
 COMMONS_SHELTERS.some(s=>insideStall(s,p));

// Every step follows traveled distance. Entering a room alone never sounds
// a footfall, leaving the threshold free for its own cue.
const surfaces={
 trail:'leaf',moonpool:'pool',garden:'soil',lodging:'board',
 workshop:'board',home:'board','home-expanded':'board',neighborhood:'stone',
 'briar-hollow':'grass',glasshouse:'stone',quay:'stone',mossbank:'needles','hidden-valley':'soil',
 pumpworks:'stone','pumpworks-depths':'stone','pumpworks-sluice':'pool',
} as const satisfies Record<Exclude<Room,'square'>,string>;
export const steps=['leaf-left','leaf-right','pool-left','pool-right','soil-left','soil-right','board-left','board-right','stone-left','stone-right','grass-left','grass-right','needles-left','needles-right'] as const;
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
  const indoor=surfaces[room as keyof typeof surfaces];
  if(!point||(room!=='square'&&!indoor)){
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
  const ground=room==='pumpworks'?millSurface((point.x+.5)*TILE,(point.y+.5)*TILE):
   room==='trail'?fordSurface((point.x+.5)*TILE,(point.y+.5)*TILE):
   room==='square'?townGround((point.x+.5)*TILE,(point.y+.5)*TILE):indoor;
  const floor=underCover(room,point)?'board':ground==='earth'?'soil':ground;
  this.last=now;this.right=!this.right;
  return `${floor}-${this.right?'right':'left'}`;
 }
}

export function renderStep(id:Step,rate:number){
 const right=id.endsWith('right'),wet=id.startsWith('pool'),wood=id.startsWith('board'),leaf=id.startsWith('leaf');
 const hard=id.startsWith('stone'),pine=id.startsWith('needles'),lawn=id.startsWith('grass');
 const out=new Float32Array(Math.round(rate*((hard?.116:pine?.178:lawn?.098:wet?.194:wood?.163:leaf?.147:.132)+(right?.008:0))));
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
  // A heel followed by a lighter toe on cobbles. Pine litter snaps
  // twice as weight rolls forward. Grass barely brushes the soles.
  const snap=(start:number)=>t<start?0:noise*.035*Math.exp(-163*(t-start));
  const contact=hard?body*.84+snap(.005)+snap(.046)*.6+
    Math.sin(6.283*(right?827:748)*t)*.02*Math.exp(-63*t):
   pine?body*.48+scuff*.67+snap(.014)+snap(right?.071:.061)+snap(.093)*.6:
   lawn?body*.42+scuff*.47:body+scuff+echo;
  out[i]=contact*Math.min(1,t/.004,(out.length-1-i)/(.022*rate));
 }
 return out;
}
