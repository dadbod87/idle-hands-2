import type {BriarPracticeView} from '../game/briar-practice-protocol.ts';
import {SWEEP_HALF_ANGLE} from '../game/lower-pumpworks.ts';

// Travel through the marked sector during the last beat. This is a warning
// only. The entire fan is still evaluated at the single impact deadline.
export function sweepTrail(left:number,reduced:boolean){
 if(reduced||left>210||left<=0)return null;
 const t=1-left/210;
 const tip=(2*t-1)*SWEEP_HALF_ANGLE;
 return {tip,tail:Math.max(-SWEEP_HALF_ANGLE,tip-.73),alpha:Math.min(1,5*t)};
}

export function counterRecoil(elapsed:number,side:number,reduced:boolean){
 if(reduced||elapsed<0||elapsed>=185)return {turn:0,dip:0};
 const t=elapsed/185;
 const force=Math.sin(Math.PI*t)*(1-t);
 return {turn:Math.sign(side)*.135*force,dip:.13*force};
}

// Integer poses keep one cached drawing between beats, including after the
// last confirmed snapshot. A reduced-motion player sees the full tell.
export function bailiffBeat(phase:string,now:number,left:number,reduced:boolean){
 if(reduced||!Number.isFinite(now)||!Number.isFinite(left))return 0;
 if(phase==='warning'){
  if(left>870)return 1;
  if(left>420)return 2;
  if(left>210)return 3;
  return left>130?4:left>65?5:6;
 }
 if(phase==='cleared')return [0,1,2,1,3,4,3,0,0,0,0,0][Math.floor(Math.max(0,now)/155)%12]!;
 if(phase==='opening')return 1+Math.floor(Math.max(0,now)/220)%2;
 if(phase==='patrol'&&Math.floor(Math.max(0,now)/118)%31===0)return 1;
 return 0;
}

// The keeper braces early, opens the fronds, then whips their tips across
// the final 210 ms of the sweep. Pose zero is the full stationary signal.
export function mosswardBeat(phase:string,left:number,reduced:boolean){
 if(reduced||!Number.isFinite(left)||phase!=='warning'||left<=0)return 0;
 return left>1190?1:left>730?2:left>370?3:left>210?4:left>140?5:left>70?6:7;
}


type Actor=BriarPracticeView['field']['foe'];
type Footing=Pick<Actor,'phase'|'position'>;

// Travel is in world tiles. The server also uses 'chase' for the pause after
// a blow. Plant both feet there and never count a rush landing as a walk.
export function hollowGait(previous:Footing|null,next:Footing,cycle:number,reduced:boolean){
 const walking=next.phase==='patrol'||next.phase==='returning'||next.phase==='chase';
 if(!previous||!walking||previous.phase==='warning')return {cycle:0,stride:0,look:0};
 const dx=next.position.x-previous.position.x,dy=next.position.y-previous.position.y;
 const distance=Math.hypot(dx,dy);
 if(!Number.isFinite(distance)||distance<1e-6||distance>1)return {cycle:0,stride:0,look:0};
 const progress=(cycle+distance/(next.phase==='returning'?1.4:1))%1;
 return {cycle:progress,stride:reduced?0:Math.round(2*Math.sin(2*Math.PI*progress)),
  look:Math.abs(dx)<distance*.22?0:Math.sign(dx)};
}

// Allow a moment for the Bailiff to sign, then follow the paper to the
// roller. Never move a restored award or wait to enable the press.
export function proofFlight(ms:number,reduced:boolean){
 if(reduced||!Number.isFinite(ms)||ms>=1170)return {travel:1,lift:0,turn:0,scale:1};
 const t=Math.max(0,(ms-410)/760),arc=Math.sin(t*Math.PI);
 return {travel:t*t*(3-2*t),lift:arc*77,turn:arc*(.45-t),scale:.48+.52*t+arc*.43};
}
