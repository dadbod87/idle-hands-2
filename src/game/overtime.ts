import type {Point} from './world.ts';
import {stepHopper,type HopperMotion,type HopperStep} from './pumpworks-chase.ts';

// In the optional solo shift every lunge lands before a fresh, stationary
// splash warning begins. Give the player the entire warning to change course.
// No recovery frame exists between these two attacks.
export function overtimeStep(m:HopperMotion,player:Point,dt:number):HopperStep{
 const result=stepHopper(m,player,dt,9);
 const next=result.motion;
 if(m.phase!=='charge'||m.pattern!=='lunge'||next.phase!=='recover')return result;
 return {impact:result.impact,motion:{...next,phase:'windup',pattern:'splash',elapsed:0,
  aim:next.feet,origin:next.feet,counterUsed:false,contact:false}};
}

export const shiftTitle=(award?:'bell'|'silent')=>award==='silent'?'Silent bell':award==='bell'?'Night bell':'Overtime';
