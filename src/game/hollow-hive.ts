import type {BriarState} from './briar-hollow.ts';
import type {Point} from './world.ts';

// The skep hangs above the existing western stone wall. Its apron is
// walkable. There is no new collision or floor target.
export const hive={x:8.28,y:8} as const;
export const wildComb='ih2:solo:briar:v1:comb';
export const bySkep=(p:Point)=>p.y>=hive.y&&p.y<=hive.y+1.14&&Math.abs(p.x-hive.x)<=.84;

export function aimedAtSkep(s:BriarState){
 const w=s.foe.warning;
 if(!s.health||s.foe.variant||s.rematch||s.pairStep||s.foe.phase!=='warning'||w?.kind!=='lunge'||!bySkep(w.target))return false;
 // A stationary paw or glancing shuffle has no momentum.
 const dx=w.from.x-w.target.x,dy=w.from.y-w.target.y;
 return Math.hypot(dx,dy)>=1.25&&(dx>.8||dy>.8);
}
export function shakesHive(before:BriarState,next:BriarState){
 return aimedAtSkep(before)&&next.at>=before.foe.until&&next.foe.phase==='opening'&&
  before.health===next.health&&before.foe.health===next.foe.health&&bySkep(next.foe.position);
}
