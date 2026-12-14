import {clearSegment,worlds,type Point} from './world.ts';
import {HOPPER_MOVEMENT,clearOfHopper,hopperLeash,type HopperMotion} from './pumpworks-chase.ts';

// Inside the blade's counter reach, outside the lunge. A splash still needs a running start.
export const SLUICE_STEP={distance:1.26,ms:120,recoverMs:1650} as const;

export function stepHeading(player:Point,hopper:HopperMotion,steer:Point):Point|null{
 const from=hopper.origin??hopper.feet,to=hopper.aim??player;
 const dx=to.x-from.x,dy=to.y-from.y;
 const aimed=!!(steer.x||steer.y);
 const stride=aimed?steer:hopper.pattern==='splash'?{x:player.x-from.x,y:player.y-from.y}:{x:-dy,y:dx};
 const length=Math.hypot(stride.x,stride.y);
 const heading=length?{x:stride.x/length,y:stride.y/length}:{x:0,y:1};
 // Never reverse a held input. At the boundary, fan a neutral step toward
 // the chamber and avoid crossing back into a lane the player already left.
 const lunge=hopper.pattern==='lunge'&&!!hopper.aim&&!hopper.contact;
 let fallback:Point|null=null;
 let bestGap=Math.hypot(player.x-from.x,player.y-from.y);
 for(let turn=0;turn<=(aimed?0:90);turn+=5){
  for(const offset of turn?[turn,-turn]:[0]){
   const a=offset*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
   for(const sign of aimed?[1]:[1,-1]){
    const direction={x:(heading.x*c-heading.y*s)*sign,y:(heading.x*s+heading.y*c)*sign};
    const end={x:player.x+direction.x*SLUICE_STEP.distance,y:player.y+direction.y*SLUICE_STEP.distance};
    if(!aimed&&!hopperLeash(end)||!clearSegment('pumpworks',player,end,worlds.pumpworks))continue;
    if(aimed)return direction;
    if(lunge){
     if(clearOfHopper(hopper,end))return direction;
    }else{
     const gap=Math.hypot(end.x-from.x,end.y-from.y);
     if(gap>bestGap){bestGap=gap;fallback=direction;}
     if(!turn&&sign===1&&fallback)return fallback;
    }
   }
  }
 }
 return fallback;
}

// Last part of a live tell. An input alone cannot grant the reset.
export const SKIM_SECONDS=.42;
export function canSkim(m:HopperMotion,p:Point){
 return m.phase==='windup'&&!!m.aim&&!!m.origin&&!m.returning&&!m.contact&&m.guard===0&&
  m.elapsed>=HOPPER_MOVEMENT.windupSeconds-SKIM_SECONDS&&m.elapsed<HOPPER_MOVEMENT.windupSeconds&&
  hopperLeash(p)&&!clearOfHopper(m,p);
}

export class SluiceStep {
 private skim?:{aim:Point;pattern:HopperMotion['pattern']};
 flashUntil=0;
 resolve(previous:HopperMotion,next:HopperMotion,impact:boolean,player:Point,now:number){
  if(!this.skim)return false;
  if(impact||previous.aim!==this.skim.aim||previous.pattern!==this.skim.pattern||
     previous.contact||previous.guard>0||next.contact||next.guard>0||!hopperLeash(player)||next.returning){
   this.skim=undefined;return false;
  }
  if(previous.phase!=='charge'||next.phase==='charge')return false;
  this.skim=undefined;
  if(this.remaining||now>=this.readyAt||!clearOfHopper(previous,player)||
     (next.phase!=='recover'&&!(next.phase==='windup'&&next.pattern==='splash')))return false;
  this.readyAt=now;
  this.flashUntil=now+850;
  return true;
 }
 private remaining=0;
 private heading:Point={x:0,y:0};
 readyAt=0;
 cancel(){this.remaining=0;this.skim=undefined;this.flashUntil=0;}
 start(now:number,player:Point,hopper:HopperMotion,steer:Point){
  if(this.remaining||now<this.readyAt||hopper.guard>0||hopper.phase==='idle'||hopper.returning)return false;
  const heading=stepHeading(player,hopper,steer);
  if(!heading)return false;
  this.skim=canSkim(hopper,player)?{aim:hopper.aim!,pattern:hopper.pattern}:undefined;
  this.flashUntil=0;
  this.heading=heading;
  this.remaining=SLUICE_STEP.ms;
  this.readyAt=now+SLUICE_STEP.recoverMs;
  return true;
 }
 consume(ms:number){
  if(!this.remaining||ms<=0)return null;
  const used=Math.min(this.remaining,ms);
  this.remaining-=used;
  return {direction:this.heading,ms:used,distance:SLUICE_STEP.distance*used/SLUICE_STEP.ms};
 }
}
