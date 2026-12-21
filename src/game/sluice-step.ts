import type {TrainingAllocation} from './adventurer-attributes.ts';
import {clearSegment,worlds,type Point} from './world.ts';
import {HOPPER_LEASH,HOPPER_MOVEMENT,clearOfHopper,hopperLeash,type HopperMotion} from './pumpworks-chase.ts';

// Inside the blade's counter reach, outside the lunge. A splash still needs a running start.
export const SLUICE_STEP={distance:1.26,ms:120,recoverMs:1650} as const;

export const stepRecovery=(training?:TrainingAllocation)=>SLUICE_STEP.recoverMs-100*(training?.intelligence??0);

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

export const STEP_EARLY_MS=140;
export class SluiceStep {
 private readonly readTraining?:()=>TrainingAllocation|undefined;
 constructor(readTraining?:()=>TrainingAllocation|undefined){this.readTraining=readTraining;}
 private pending?:{from:Point;aim:Point;steer:Point;pattern:HopperMotion['pattern']};
 get buffered(){return !!this.pending;}
 discard(){this.pending=undefined;}
 canBuffer(now:number,m:HopperMotion){
  return !this.pending&&!this.remaining&&m.phase==='windup'&&!!m.aim&&!m.guard&&!m.contact&&!m.returning&&
   this.readyAt>now&&this.readyAt-now<=STEP_EARLY_MS;
 }
 buffer(now:number,player:Point,m:HopperMotion,steer:Point){
  if(!this.canBuffer(now,m)||!hopperLeash(player)||!stepHeading(player,m,steer))return false;
  this.pending={from:{...player},aim:m.aim!,pattern:m.pattern,steer:{...steer}};
  return true;
 }
 // A single deliberate press belongs to this warning. Do not carry it
 // across focus loss, a second tell, a block, an impact or a stalled frame.
 release(now:number,player:Point,m:HopperMotion,steer:Point){
  const saved=this.pending;
  if(!saved)return false;
  if(m.phase!=='windup'||m.aim!==saved.aim||m.pattern!==saved.pattern||m.contact||m.returning||
     m.guard||!hopperLeash(player)||now>this.readyAt+80){
   this.discard();return false;
  }
  if(now<this.readyAt)return false;
  this.discard();
  if(steer.x||steer.y)return this.start(now,player,m,steer);
  if(!this.start(now,player,m,saved.steer))return false;
  // Walking during the buffer can turn a safe tap into a retreat. Trim
  // only the overshoot. Held directions and deliberate exits stay free.
  if(saved.steer.x||saved.steer.y){
   const {x,y}=this.heading;
   const landsInside=(p:Point)=>hopperLeash({x:p.x+x*this.reach,y:p.y+y*this.reach});
   if(landsInside(saved.from)&&!landsInside(player)){
    const {west,east,north,south}=HOPPER_LEASH;
    const dx=x?((x>0?east:west)-player.x)/x:Infinity;
    const dy=y?((y>0?south:north)-player.y)/y:Infinity;
    this.reach=Math.max(0,Math.min(dx,dy)-.001);
   }
  }
  return true;
 }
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
     (next.phase!=='recover'&&!(next.phase==='windup'&&(next.pattern==='splash'||next.secondRush))))return false;
  this.readyAt=now;
  this.flashUntil=now+850;
  return true;
 }
 private reach:number=SLUICE_STEP.distance;
 private remaining=0;
 private heading:Point={x:0,y:0};
 readyAt=0;
 cancel(){this.discard();this.remaining=0;this.skim=undefined;this.flashUntil=0;}
 start(now:number,player:Point,hopper:HopperMotion,steer:Point){
  if(this.pending||this.remaining||now<this.readyAt||hopper.guard>0||hopper.phase==='idle'||hopper.returning)return false;
  const heading=stepHeading(player,hopper,steer);
  if(!heading)return false;
  this.skim=canSkim(hopper,player)?{aim:hopper.aim!,pattern:hopper.pattern}:undefined;
  this.flashUntil=0;
  this.heading=heading;
  this.reach=SLUICE_STEP.distance;
  this.remaining=SLUICE_STEP.ms;
  this.readyAt=now+stepRecovery(this.readTraining?.());
  return true;
 }
 consume(ms:number){
  if(!this.remaining||ms<=0)return null;
  const used=Math.min(this.remaining,ms);
  this.remaining-=used;
  return {direction:this.heading,ms:used,distance:this.reach*used/SLUICE_STEP.ms};
 }
}
