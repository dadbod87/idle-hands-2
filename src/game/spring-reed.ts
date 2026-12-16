import {BOW_DRAW_SECONDS,FIELD_WEAPONS,fieldReach} from './field-weapons.ts';
import {weaponRecovery,type TrainingAllocation} from './adventurer-attributes.ts';
import {hopperLeash,HOPPER_MOVEMENT,type HopperMotion} from './pumpworks-chase.ts';
import type {Point} from './world.ts';

// The spring reed appears only when the player draws a straight leap
// short of their new position. Clearing the side still sets up a normal
// landing counter. The existing bow draw handles movement cancellation.
export function exposedReed(m:HopperMotion,p:Point,marks=0){
 if(m.phase!=='windup'||m.pattern!=='lunge'||m.chained||m.returning||m.contact||
    m.guard>0||m.strikeCooldown>0||!m.origin||!m.aim||!hopperLeash(p))return false;
 const dx=m.aim.x-m.origin.x,dy=m.aim.y-m.origin.y,len=Math.hypot(dx,dy);
 const x=p.x-m.aim.x,y=p.y-m.aim.y;
 return len>.4&&dx*x+dy*y>len*(HOPPER_MOVEMENT.impactRadius+.05)&&
  Math.abs(dx*y-dy*x)<len*.85&&fieldReach('bow',Math.hypot(p.x-m.feet.x,p.y-m.feet.y),marks)==='ready';
}
export function canDrawOnReed(m:HopperMotion,p:Point,marks=0,seconds:number=BOW_DRAW_SECONDS){
 return m.elapsed+seconds+.065<HOPPER_MOVEMENT.windupSeconds&&exposedReed(m,p,marks);
}

// A miss costs the shot. Keep the normal counter, practice and cooldown
// rules. No extra damage event or persistent flag. Solo first shift only.
export function snapReed(m:HopperMotion,p:Point,marks=0,training?:TrainingAllocation,seconds:number=BOW_DRAW_SECONDS):HopperMotion|undefined{
 if(!exposedReed(m,p,marks)||m.elapsed<seconds||m.elapsed>=HOPPER_MOVEMENT.windupSeconds)return;
 return {...m,phase:'recover',elapsed:0,aim:null,origin:null,reedSplit:p.x<m.feet.x?1:-1,counterUsed:true,
  strikeCooldown:weaponRecovery(FIELD_WEAPONS.bow.cooldown,training)/1000};
}
