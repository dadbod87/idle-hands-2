import type {Point} from './world.ts';
import {HOPPER_MOVEMENT,stepHopper,type HopperMotion,type HopperStep} from './pumpworks-chase.ts';

// Leave time to close the distance after retreating beyond the splash.
export const OVERTIME_TIMING={windupSeconds:HOPPER_MOVEMENT.windupSeconds,restSeconds:1.7} as const;

// In Double Time the first lunge hands off to one further lunge.
// Both shifts leave a full splash warning before the counter.
export function overtimeStep(m:HopperMotion,player:Point,dt:number,doubleTime=false):HopperStep{
 const result=stepHopper({...m,chained:true},player,dt,9,OVERTIME_TIMING);
 const next=result.motion;
 if(m.phase!=='charge'||m.pattern!=='lunge'||next.phase!=='recover')return result;
 // The next rush locks once, when the first one has finished. No
 // tracking, intermediate recovery, or inherited contact on the new tell.
 if(doubleTime&&!m.secondRush)return {impact:result.impact,motion:{...next,phase:'windup',
  pattern:'lunge',secondRush:true,elapsed:0,aim:{...player},origin:next.feet,counterUsed:false,contact:false}};
 return {impact:result.impact,motion:{...next,secondRush:undefined,phase:'windup',pattern:'splash',elapsed:0,
  aim:next.feet,origin:next.feet,counterUsed:false,contact:false}};
}

export const shiftTitle=(award?:'bell'|'silent')=>award==='silent'?'Silent bell':award==='bell'?'Night bell':'Overtime';


export const rushCue=(m:HopperMotion)=>m.secondRush?'double-croak':m.pattern;
export function skimHint(m:HopperMotion){
 const reset='Skim · Step ready again.';
 if(m.phase!=='windup')return reset;
 return reset+(m.secondRush?' Cross the new lane!':' Run clear of the splash!');
}
