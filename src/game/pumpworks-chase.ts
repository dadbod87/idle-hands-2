import {advanceTowards,pursuitIntent,rushLanding} from './pursuit.ts';
import {weaponRecovery,type TrainingAllocation} from './adventurer-attributes.ts';
import {fieldReach,fieldReachLimit,FIELD_WEAPONS,STAFF_PUSH,type FieldWeapon} from './field-weapons.ts';
import {HOPPER_FEET,PRACTICE_BELL} from './pumpworks-room.ts';
import type {Point} from './world.ts';

export const HOPPER_MOVEMENT={
 awareness:4.8,windupRange:2.25,reach:FIELD_WEAPONS.rod.reach,impactRadius:.87,splashRadius:2.55,lowHealth:4,
 patrolSeconds:9.6,chaseSpeed:1.75,windupSeconds:1.18,chargeSeconds:.28,restSeconds:1.18,
 strikeCooldown:FIELD_WEAPONS.rod.cooldown,braceSeconds:1.45,braceCooldown:2.2,
} as const;
export const SHARED_HOPPER_TIMING={windupSeconds:1.3,restSeconds:1.3} as const;
const MAX_STEP=.065;
type Phase='idle'|'chase'|'windup'|'charge'|'recover';
export type FieldImpactKind='strike'|'counter'|'damage'|'blocked'|'bell'|'shell'|'heal'|'miss';
export type FieldImpact={kind:FieldImpactKind;amount?:number;point:Point;until:number};
export const FIELD_IMPACT_MS=450;
export type HopperMotion={
 // Local shift only. Never sent as an action or written to the field save.
 reedSplit?:-1|1;
 intake?:Point;vented?:-1|1;
 chained?:true;secondRush?:true;rebound?:Point;
 returning?:boolean;feet:Point;phase:Phase;pattern:'lunge'|'splash';elapsed:number;aim:Point|null;origin:Point|null;
 contact:boolean;counterUsed:boolean;guard:number;braceCooldown:number;strikeCooldown:number;
};
export type HopperStep={motion:HopperMotion;impact:'braced'|'hit'|'splash'|null};

export const freshHopper=():HopperMotion=>({
 feet:HOPPER_FEET,phase:'idle',pattern:'lunge',elapsed:0,aim:null,origin:null,
 contact:false,counterUsed:false,guard:0,braceCooldown:0,strikeCooldown:0,
});

const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(value:number,min:number,max:number)=>Math.min(max,Math.max(min,value));
export const HOPPER_LEASH={west:12.75,east:19.15,north:4.35,south:12.6} as const;
const inside=(p:Point)=>p.x>=HOPPER_LEASH.west&&p.x<=HOPPER_LEASH.east&&p.y>=HOPPER_LEASH.north&&p.y<=HOPPER_LEASH.south;
const bounded=(p:Point):Point=>({x:clamp(p.x,HOPPER_LEASH.west,HOPPER_LEASH.east),y:clamp(p.y,HOPPER_LEASH.north,HOPPER_LEASH.south)});
const mix=(a:Point,b:Point,t:number):Point=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});

export const hopperLeash=inside;
export const inPracticeReach=(player:Point,weapon:FieldWeapon='rod',marks=0)=>fieldReach(weapon,distance(player,PRACTICE_BELL),marks)==='ready';
export function practiceReachHint(player:Point,weapon:FieldWeapon,marks=0){
 const gap=distance(player,PRACTICE_BELL);
 return gap<fieldReachLimit(weapon,marks)+.9?fieldReach(weapon,gap,marks):null;
}
export const hopperNotices=(player:Point,hopperFeet:Point=HOPPER_FEET)=>
 pursuitIntent(hopperFeet,player,HOPPER_MOVEMENT.awareness,inside(player),false)==='follow';

export function retreatHopper(state:HopperMotion):HopperMotion{
 return {...freshHopper(),feet:state.feet,returning:true};
}

export function patrolHopper(state:HopperMotion,seconds:number):HopperMotion{
 if(state.returning){
  const dt=clamp(seconds,0,.15);
  const feet=advanceTowards(state.feet,HOPPER_FEET,dt*3.6);
  return distance(feet,HOPPER_FEET)<.001?freshHopper():{...state,feet,elapsed:state.elapsed+dt};
 }
 const idle=state.phase==='idle'?state:freshHopper();
 const elapsed=(idle.elapsed+clamp(seconds,0,.15))%HOPPER_MOVEMENT.patrolSeconds;
 const angle=elapsed/HOPPER_MOVEMENT.patrolSeconds*Math.PI*2;
 return {...idle,elapsed,feet:{
  x:HOPPER_FEET.x+.7*Math.sin(angle),
  y:HOPPER_FEET.y+.4*(1-Math.cos(angle)),
 }};
}

function segmentDistance(p:Point,a:Point,b:Point){
 const dx=b.x-a.x,dy=b.y-a.y,length=dx*dx+dy*dy;
 const along=length>0?clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/length,0,1):0;
 return distance(p,mix(a,b,along));
}
// Called only for a confirmed swept contact. Split that tick at the first
// point on the contact circle, so slower frames still have time to rebound.
function impactFraction(a:Point,b:Point,player:Point,radius:number){
 const dx=b.x-a.x,dy=b.y-a.y,length=dx*dx+dy*dy;
 const px=player.x-a.x,py=player.y-a.y,outside=px*px+py*py-radius*radius;
 if(!length||outside<=0)return 0;
 const dot=px*dx+py*dy;
 return clamp((dot-Math.sqrt(Math.max(0,dot*dot-length*outside)))/length,0,1);
}
// Assess only the path still ahead. A player can cut behind a passing
// lunge, but cannot erase contact that was confirmed on an earlier step.
export function clearOfHopper(m:HopperMotion,feet:Point){
 if(!m.aim||!m.origin||m.contact||m.returning||!inside(feet)||
    (m.phase!=='windup'&&m.phase!=='charge'))return false;
 return m.pattern==='splash'?distance(feet,m.aim)>HOPPER_MOVEMENT.splashRadius:
  segmentDistance(feet,m.feet,m.aim)>HOPPER_MOVEMENT.impactRadius;
}
function setPhase(state:HopperMotion,phase:Phase,more:Partial<HopperMotion>={}):HopperMotion{
 return {...state,phase,elapsed:0,...more};
}

export function stepHopper(state:HopperMotion,player:Point,seconds:number,enemyHealth=9,timing:{windupSeconds:number;restSeconds:number}=HOPPER_MOVEMENT):HopperStep{
 const dt=clamp(seconds,0,MAX_STEP),rules=HOPPER_MOVEMENT;
 const active={...state,
  elapsed:state.elapsed+dt,guard:Math.max(0,state.guard-dt),
  braceCooldown:Math.max(0,state.braceCooldown-dt),strikeCooldown:Math.max(0,state.strikeCooldown-dt),
 };
 const result=(motion:HopperMotion,impact:HopperStep['impact']=null)=>({motion,impact});
 if(!inside(player))return result(retreatHopper(state));
 if(state.returning)return result(patrolHopper(state,dt));
 switch(active.phase){
  case 'idle':return result(setPhase(active,'chase'));
  case 'chase':{
   const remaining=distance(active.feet,player);
   if(remaining<=rules.windupRange){
    const pattern=enemyHealth<=rules.lowHealth&&active.pattern!=='splash'?'splash':'lunge';
    const aim=pattern==='splash'?active.feet:bounded(player);
    return result(setPhase(active,'windup',{pattern,aim,origin:active.feet,contact:false}));
   }
   return result({...active,feet:advanceTowards(active.feet,player,dt*rules.chaseSpeed)});
  }
  case 'windup':
   return result(active.elapsed>=timing.windupSeconds?setPhase(active,'charge'):active);
  case 'charge':{
   const next=mix(active.origin!,active.aim!,Math.min(1,active.elapsed/rules.chargeSeconds));
   const splash=active.pattern==='splash';
   const meets=splash?distance(player,next)<=rules.splashRadius:segmentDistance(player,active.feet,next)<=rules.impactRadius;
   const landed=!active.contact&&meets;
   const contact=active.contact||landed;
   // Once the hit is spent, spring back during the remaining flight instead
   // of passing through the resident and snapping sideways on the last tick.
   // Choose the landing once on contact. A tiny sidestep across the lane
   // after impact must not send it across both shoulders on the last tick.
   let feet=next;
   if(contact&&!splash){
    const landing=active.rebound??rushLanding(active.origin!,active.aim!,player,inside,1.28);
    active.rebound=landing;
    if(active.elapsed>=rules.chargeSeconds)feet=landing;
    else{
     const fraction=landed?impactFraction(active.feet,next,player,rules.impactRadius):0;
     const from=landed?mix(active.feet,next,fraction):active.feet;
     const remaining=rules.chargeSeconds-state.elapsed-dt*fraction;
     feet=mix(from,landing,dt*(1-fraction)/remaining);
    }
   }
   const nextState={...active,feet,contact};
   return result(active.elapsed>=rules.chargeSeconds?setPhase(nextState,'recover',{
    aim:null,origin:null,rebound:undefined,counterUsed:false,
    // Completing a clean dodge cancels the tail of a missed swing.
    // Contact, including a block, keeps its ordinary recovery.
    strikeCooldown:contact?active.strikeCooldown:0,
   }):nextState,
    landed?(active.guard>0?'braced':splash?'splash':'hit'):null);
  }
  case 'recover':{
   if(active.elapsed>=timing.restSeconds){
    delete active.reedSplit;
    return result(setPhase(active,'chase'));
   }
   return result(active);
  }
 }
}

export const hopperOpen=(state:HopperMotion)=>state.phase==='recover'&&!state.counterUsed;

export function swingAtHopper(state:HopperMotion,player:Point,wielding:boolean){
 return wielding?swingFieldWeapon(state,player,'rod'):null;
}
// Once the fins flare the shell protects the nose, but its side vents
// are exposed. Use the original bearing even as the body passes the target.
// The caller supplies actual feet (server-confirmed in the practice town).
export function hopperFlank(m:HopperMotion,p:Point,weapon:FieldWeapon,marks=0){
 if(m.chained||!m.aim||!m.origin||m.pattern!=='lunge'||m.guard>0||m.strikeCooldown>0||
    (m.phase==='windup'?m.elapsed<.55:m.phase!=='charge')||
    !(weapon==='rod'||weapon==='blade'||weapon==='maul'||weapon==='pike')||
    !clearOfHopper(m,p))return false;
 const dx=m.aim.x-m.origin.x,dy=m.aim.y-m.origin.y,len=Math.hypot(dx,dy);
 const x=p.x-m.feet.x,y=p.y-m.feet.y,range=Math.hypot(x,y);
 return len>.1&&fieldReach(weapon,range,marks)==='ready'&&
  // Cut in toward the attacker. Moving parallel to the landing line
  // still banks a late swing for the usual post-leap counter.
  dx*(m.aim.x-p.x)+dy*(m.aim.y-p.y)>.32*len&&
  Math.abs(dx*y-dy*x)>len*HOPPER_MOVEMENT.impactRadius&&
  Math.abs(dx*x+dy*y)<=.65*range*len;
}

export function swingFieldWeapon(state:HopperMotion,player:Point,weapon:FieldWeapon,marks=0,training?:TrainingAllocation){
 if(state.phase==='idle'||state.strikeCooldown>0||!inside(player))return null;
 const profile=FIELD_WEAPONS[weapon];
 const reach=fieldReach(weapon,distance(player,state.feet),marks);
 const withinReach=reach==='ready';
 const intercept=withinReach&&hopperFlank(state,player,weapon,marks);
 const deflected=withinReach&&!intercept&&(state.phase==='windup'||state.phase==='charge');
 const counter=intercept||withinReach&&hopperOpen(state);
 // Interrupt in place. The intercept spends this opening, including on
 // repeated input, without advancing the enemy to its abandoned destination.
 const interrupted=intercept?setPhase(state,'recover',{origin:null,aim:null,rebound:undefined}):state;
 const motion={...interrupted,counterUsed:counter||state.counterUsed,strikeCooldown:weaponRecovery(profile.cooldown,training)/1000};
 const hit=withinReach&&!deflected?(counter?'counter' as const:'strike' as const):null;
 return {motion,hit,deflected,tooClose:reach==='too-close'};
}
export function braceForHopper(state:HopperMotion,player:Point,timing:{windupSeconds:number}=HOPPER_MOVEMENT):HopperMotion|null{
 if(state.phase==='idle'||state.braceCooldown>0||!inside(player))return null;
 // Each phase can round up by one simulation tick. Protect this telegraph
 // through contact without extending a guard started before the warning.
 const throughImpact=state.phase==='windup'?timing.windupSeconds-state.elapsed+HOPPER_MOVEMENT.chargeSeconds+2*MAX_STEP:0;
 return {...state,guard:Math.max(HOPPER_MOVEMENT.braceSeconds,throughImpact),braceCooldown:HOPPER_MOVEMENT.braceCooldown};
}

export function pushHopper(state:HopperMotion,player:Point):HopperMotion{
 const dx=state.feet.x-player.x,dy=state.feet.y-player.y,reach=Math.hypot(dx,dy);
 if(reach<.01)return state;
 return {...state,feet:bounded({x:state.feet.x+dx/reach*STAFF_PUSH,y:state.feet.y+dy/reach*STAFF_PUSH})};
}

// The rail follows confirmed movement time. It never predicts a hit while disconnected.
export function hopperWindow(m:HopperMotion,connected:boolean,feet?:Point,
 soloTiming:{windupSeconds:number;restSeconds:number}=HOPPER_MOVEMENT){
 const timing=connected?SHARED_HOPPER_TIMING:soloTiming;
 const left=(duration:number)=>clamp(1-m.elapsed/duration,0,1);
 if(m.returning||m.phase==='charge'&&m.contact)return null;
 if(m.phase==='windup'||m.phase==='charge'){
  const threat=m.pattern==='splash'?'Splash':'Lunge';
  const escape=m.pattern==='splash'?'move out':'sidestep';
  if(feet&&clearOfHopper(m,feet))return {kind:'clear',text:threat+' · clear',fraction:m.phase==='windup'?left(timing.windupSeconds):0};
  const safe=m.guard>0;
  return {kind:safe?'guard':'danger',text:threat+' · '+(safe?'braced':escape),
   fraction:m.phase==='windup'?left(timing.windupSeconds):0};
 }
 if(hopperOpen(m))return {kind:'counter',text:'Counter',fraction:left(timing.restSeconds)};
 return null;
}

// A lunge ends at the locked aim after a clean dodge. Use the full original
// lane here so the two suggested steps stay fixed even after the leap starts.
// The chamber inside the leash has no solid tiles. Test that property against
// the room data. Splash attacks require backing out instead of a sidestep.
export function hopperSteps(m:HopperMotion,weapon:FieldWeapon):Point[]{
 const {aim,origin}=m;
 if(!aim||!origin||m.pattern!=='lunge'||m.contact||m.returning||
    (m.phase!=='windup'&&m.phase!=='charge'))return [];
 const angle=Math.atan2(aim.y-origin.y,aim.x-origin.x);
 const radius=weapon==='pike'?1.75:weapon==='blade'?1.14:1.32;
 const steps:Point[]=[];
 for(const side of [-1,1]){
  for(const turn of [90,75,105,60,120,45,135,30,15,0]){
   const a=angle+side*turn*Math.PI/180;
   const point={x:aim.x+radius*Math.cos(a),y:aim.y+radius*Math.sin(a)};
   if(steps.some(p=>distance(p,point)<1))continue;
   if(![point,{...point,x:point.x-.18},{...point,x:point.x+.18},
    {...point,y:point.y-.18},{...point,y:point.y+.18}].every(p=>inside(p)&&
     segmentDistance(p,origin,aim)>HOPPER_MOVEMENT.impactRadius&&fieldReach(weapon,distance(p,aim))==='ready'))continue;
   steps.push(point);break;
  }
 }
 return steps;
}

// Hold one deliberate close-range input for the last 180 ms of a clean leap.
// No bow draw shortcuts, no aiming through a splash or a block.
export function canQueueHopper(m:HopperMotion,player:Point,weapon:FieldWeapon|null,marks=0){
 if(!m.aim||m.phase!=='charge'||m.pattern!=='lunge'||m.guard>0||m.strikeCooldown>0||
    m.elapsed+.18<HOPPER_MOVEMENT.chargeSeconds||m.elapsed>HOPPER_MOVEMENT.chargeSeconds||
    !clearOfHopper(m,player)||!weapon||!['rod','blade','staff'].includes(weapon))return false;
 return fieldReach(weapon,distance(player,m.aim),marks)==='ready';
}

// Catch a rod swing started just short of the shell. The resident supplies
// all travel. Store distance, never a route, and drop the swing on reversal.
export const ROD_WIND_BACK_MS=360;
export function canWindRod(m:HopperMotion,p:Point,marks=0){
 if(!hopperOpen(m)||m.pattern!=='lunge'||m.contact||m.guard>0||m.returning||
    m.strikeCooldown>0||!hopperLeash(p))return false;
 const gap=distance(m.feet,p)-fieldReachLimit('rod',marks);
 return gap>0&&gap<=.85;
}

export type HopperQueue={revision:number;weapon:FieldWeapon;expires:number;closing?:number};
export function resolveHopperQueue(queue:HopperQueue,m:HopperMotion,player:Point,now:number,revision:number,weapon:FieldWeapon|null,marks=0){
 if(!weapon||weapon!==queue.weapon||revision!==queue.revision||now>queue.expires||m.contact||
    m.returning||!hopperLeash(player)||m.guard>0||m.strikeCooldown>0)return 'cancel';
 if(queue.closing!==undefined){
  if(weapon!=='rod'||!hopperOpen(m)||m.pattern!=='lunge')return 'cancel';
  const range=distance(player,m.feet);
  if(range>queue.closing+.01)return 'cancel';
  if(fieldReach(weapon,range,marks)==='ready')return 'counter';
  return canWindRod(m,player,marks)?'wait':'cancel';
 }
 if(canQueueHopper(m,player,weapon,marks))return 'wait';
 return hopperOpen(m)&&fieldReach(weapon,distance(player,m.feet),marks)==='ready'?'counter':'cancel';
}
