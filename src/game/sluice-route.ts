import {clearSegment,worlds,type Point} from './world.ts';
import {clearOfHopper,hopperLeash,hopperOpen,HOPPER_MOVEMENT,type HopperMotion} from './pumpworks-chase.ts';
import {FIELD_WEAPONS,fieldReach,type FieldWeapon} from './field-weapons.ts';
import {learnedReach} from './weapon-practice.ts';

const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
const space=(point:Point,pad:number)=>[-1,1].every(sign=>
 hopperLeash({...point,x:point.x+sign*pad})&&hopperLeash({...point,y:point.y+sign*pad}));
const offset=(origin:Point,a:number,r:number)=>({x:origin.x+Math.cos(a)*r,y:origin.y+Math.sin(a)*r});

// One deliberate escape, not a counter promise. Keep a whole tap target
// beyond the water and within the chamber even at the bridge corners.
export function splashExit(m:HopperMotion,player:Point,margin=.36){
 if(m.pattern!=='splash'||!m.aim||!m.origin||m.contact||m.returning||!hopperLeash(player)||
  m.phase!=='windup'&&m.phase!=='charge'||clearOfHopper(m,player))return;
 const angle=Math.atan2(player.y-m.aim.y,player.x-m.aim.x);
 for(let i=0;i<=90;i++){
  for(const sign of [1,-1]){
   const spot=offset(m.aim,angle+sign*i*Math.PI/90,HOPPER_MOVEMENT.splashRadius+.44);
   if(space(spot,margin)&&clearOfHopper(m,spot))return spot;
  }
 }
}

// The second marker appears only once the water has fallen. Prefer a
// point on the return walk. Never suggest the pike's inner blind spot.
export function splashReturn(m:HopperMotion,player:Point,kit:FieldWeapon,marks=0){
 if(!hopperOpen(m)||m.pattern!=='splash'||m.returning||!hopperLeash(player)||m.contact)return;
 const gap=distance(player,m.feet);
 if(fieldReach(kit,gap,marks)!=='out-of-range')return;
 const reach=FIELD_WEAPONS[kit].reach+learnedReach(marks);
 const angle=Math.atan2(player.y-m.feet.y,player.x-m.feet.x);
 for(let i=0;i<=18;i++){
  for(const sign of [1,-1]){
   const spot=offset(m.feet,angle+sign*i*Math.PI/36,reach-.32);
   if(space(spot,.24)&&distance(spot,player)<gap&&fieldReach(kit,distance(m.feet,spot),marks)==='ready')return spot;
  }
 }
}

// A sidestep can overshoot the opening. Show one reachable pair of soles
// after a clean landing. A crowded pike needs room in the opposite direction.
export function lungeReturn(m:HopperMotion,player:Point,kit:FieldWeapon,marks=0){
 if(!hopperOpen(m)||m.pattern!=='lunge'||m.returning||m.contact||!hopperLeash(player))return;
 const gap=distance(player,m.feet);
 const reach=fieldReach(kit,gap,marks);
 if(reach==='ready')return;
 const back=reach==='too-close';
 const radius=back?FIELD_WEAPONS.pike.minimumReach+.4:FIELD_WEAPONS[kit].reach+learnedReach(marks)-.32;
 const angle=Math.atan2(player.y-m.feet.y,player.x-m.feet.x);
 for(let i=0;i<=36;i++){
  for(const sign of [1,-1]){
   const spot=offset(m.feet,angle+sign*i*Math.PI/36,radius);
   if(!space(spot,.24)||!clearSegment('pumpworks',player,spot,worlds.pumpworks))continue;
   // Never send someone through the hopper to gain distance.
   const travel=distance(player,spot);
   if(back?travel*travel>radius*radius-gap*gap+1e-8:travel>=gap)continue;
   if(fieldReach(kit,distance(spot,m.feet),marks)==='ready')return spot;
  }
 }
}

// Keep the escape fixed until the attack ends. Object identity changes
// during remote updates, so use the locked center and phase instead.
export class SplashGuide{
 private lock?:{x:number;y:number;spot?:Point};
 exit(m:HopperMotion|undefined,player:Point){
  if(!m?.aim||m.pattern!=='splash'||m.contact||m.returning||
     (m.phase!=='windup'&&m.phase!=='charge')||!hopperLeash(player)){
   this.lock=undefined;
   return;
  }
  if(!this.lock||m.aim.x!==this.lock.x||m.aim.y!==this.lock.y){
   this.lock={...m.aim,spot:splashExit(m,player)};
  }
  if(clearOfHopper(m,player))return;
  return this.lock.spot??=splashExit(m,player);
 }
}
