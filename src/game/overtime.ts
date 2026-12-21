import {fieldReach,type FieldWeapon} from './field-weapons.ts';
import type {Point} from './world.ts';
import {HOPPER_MOVEMENT,hopperLeash,stepHopper,type HopperMotion,type HopperStep} from './pumpworks-chase.ts';

// Leave time to close the distance after retreating beyond the splash.
export const OVERTIME_TIMING={windupSeconds:HOPPER_MOVEMENT.windupSeconds,restSeconds:1.7} as const;

// In Double Time the first lunge hands off to one further lunge.
// Both shifts leave a full splash warning before the counter.
export function overtimeStep(m:HopperMotion,player:Point,dt:number,doubleTime=false):HopperStep{
 const result=stepHopper({...m,chained:true},player,dt,9,OVERTIME_TIMING);
 const next=result.motion;
 if(next.phase!=='windup'||next.pattern!=='splash')delete next.intake;
 if(next.phase!=='recover')delete next.vented;
 if(m.phase!=='charge'||m.pattern!=='lunge'||next.phase!=='recover')return result;
 // The next rush locks once, when the first one has finished. No
 // tracking, intermediate recovery, or inherited contact on the new tell.
 if(doubleTime&&!m.secondRush)return {impact:result.impact,motion:{...next,phase:'windup',
  pattern:'lunge',secondRush:true,elapsed:0,aim:{...player},origin:next.feet,counterUsed:false,contact:false}};
 return {impact:result.impact,motion:{...next,secondRush:undefined,
  intake:!next.contact&&m.origin?{...m.origin}:undefined,phase:'windup',pattern:'splash',elapsed:0,
  aim:next.feet,origin:next.feet,counterUsed:false,contact:false}};
}

// A clean miss leaves one side accessible during the intake. The last
// rush fixes the bearing. Players cannot simply face-tank, block or stand
// behind the landing point. Water-press practice helps read the valve early.
export function exposedCheek(m:HopperMotion,p:Point,weapon:FieldWeapon|null,marks=0,smith=false){
 if(!m.chained||m.phase!=='windup'||m.pattern!=='splash'||!m.intake||!m.aim||
    m.contact||m.returning||m.guard>0||m.strikeCooldown>0||m.counterUsed||
    (weapon!=='rod'&&weapon!=='blade')||!hopperLeash(p)||
    m.elapsed<(smith?.16:.34)||m.elapsed>1.045)return 0;
 const dx=m.feet.x-m.intake.x,dy=m.feet.y-m.intake.y,len=Math.hypot(dx,dy);
 const x=p.x-m.feet.x,y=p.y-m.feet.y,gap=Math.hypot(x,y);
 if(!(gap>=.83&&len>.1&&Math.abs(dx*x+dy*y)<=.72*gap*len&&fieldReach(weapon,gap,marks)==='ready'))return 0;
 return x<0?-1:1;
}

export function ventSplash(m:HopperMotion,p:Point,weapon:FieldWeapon|null,marks=0,smith=false):HopperMotion|null{
 const side=exposedCheek(m,p,weapon,marks,smith);
 if(!side)return null;
 // Cancel this wave only. No contact, marks, damage or free second counter.
 return {...m,phase:'recover',elapsed:0,aim:null,origin:null,intake:undefined,vented:side,
  strikeCooldown:.26,counterUsed:false};
}

export const shiftTitle=(award?:'bell'|'silent')=>award==='silent'?'Silent bell':award==='bell'?'Night bell':'Overtime';


export const rushCue=(m:HopperMotion)=>m.secondRush?'double-croak':m.pattern;
export function skimHint(m:HopperMotion){
 const reset='Skim · Step ready again.';
 if(m.phase!=='windup')return reset;
 return reset+(m.secondRush?' Cross the new lane!':' Run clear of the splash!');
}
