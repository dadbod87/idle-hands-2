import {advanceTowards,pursuitIntent,rushLanding} from './pursuit.ts';
import {canStand,clearSegment,routeTo,type Point} from './world.ts';
import {distance,warningHits,sweepHeading,SWEEP_RADIUS,type LowerWarning} from './lower-pumpworks.ts';
import {FIELD_WEAPONS,fieldReach} from './field-weapons.ts';

import {HOLLOW_NORTH,HOLLOW_WORLD,HOLLOW_START,HOLLOW_POSTS,HOLLOW_HEALTH,HOLLOW_FOE_HEALTH} from './briar-hollow-room.ts';
export {HOLLOW_WORLD,HOLLOW_START,HOLLOW_POSTS,HOLLOW_HEALTH,HOLLOW_FOE_HEALTH} from './briar-hollow-room.ts';

const patrol:readonly Point[]=[{x:12.5,y:8.1},{x:14.2,y:8.5},{x:13.4,y:9.2},{x:11.4,y:8.8}];
const notice=5.2,trigger=2.55,playerSpeed=4.25;
export const RUSH_RADIUS=.72;
export const briarWindupMs=(sweep:boolean)=>sweep?1620:1160;
export function warningPercent(remaining:number,sweep:boolean){
 const fraction=remaining/briarWindupMs(sweep);
 return Number.isFinite(fraction)?Math.min(100,Math.max(0,Math.ceil(fraction*20)*5)):0;
}
export const briarOpeningMs=(wide:boolean)=>wide?1850:1650;
const readyWeapon=FIELD_WEAPONS.rod;

export type BriarVariant='mossward';
type Phase='returning'|'patrol'|'chase'|'warning'|'opening'|'cleared';
type HollowFoe={position:Point;health:number;phase:Phase;until:number;target:number;
 yieldSpace?:true;variant?:BriarVariant;
 warning:Extract<LowerWarning,{kind:'lunge'|'sweep'}>|null};
export type BriarState={
 // Server-only pattern. The public warning geometry remains the source of truth.
 rematch?:'sweep'|'lunge';
 pairStep?:1|2;
 player:Point;facing:Point;health:number;snack:boolean;foe:HollowFoe;
 at:number;attackAt:number;effectUntil:number;wins:number;
 message:string;
};

const readyFoe=(variant?:BriarVariant):HollowFoe=>({position:patrol[0]!,health:HOLLOW_FOE_HEALTH,phase:'patrol',
 until:0,target:1,warning:null,...(variant?{variant}:{})});
export function startHollow(at=0,variant?:BriarVariant):BriarState{
 return {player:HOLLOW_START,facing:{x:0,y:-1},health:HOLLOW_HEALTH,snack:true,foe:readyFoe(variant),
  at,attackAt:0,effectUntil:0,wins:0,message:'Cross the posts to spar. Step on the chalk footprints to dodge, then counter.'};
}

export function inHollow({x,y}:Point){
 return x>=HOLLOW_POSTS.left&&x<=HOLLOW_POSTS.right&&y>=HOLLOW_NORTH&&y<HOLLOW_POSTS.y;
}

export function briarBoutFinished(field:{health:number;foe:{phase:Phase}}){
 return field.health===0||field.foe.phase==='cleared';
}

function moving(from:Point,to:Point,max:number):Point{
 const next=advanceTowards(from,to,max);
 return canStand('trail',next,HOLLOW_WORLD)?next:from;
}

export function briarThreat(player:Point,warning:HollowFoe['warning']){
 return !!warning&&warningHits(player,warning,RUSH_RADIUS)&&
  (warning.kind!=='sweep'||clearSegment('trail',warning.from,player,HOLLOW_WORLD));
}

// Base the cue on the locked aim so it stays consistent during the dodge.
// A step through the posts abandons the bout, even if it clears the sweep.
export function sweepHasRoom(from:Point,target:Point){
 const gap=distance(from,target);
 if(gap<.01)return false;
 const scale=(SWEEP_RADIUS+.35)/gap;
 const out={x:from.x+(target.x-from.x)*scale,y:from.y+(target.y-from.y)*scale};
 return inHollow(out)&&clearSegment('trail',target,out,HOLLOW_WORLD);
}

function sweepHint(from:Point,target:Point){
 return sweepHasRoom(from,target)?'Wide sweep. Back out or circle behind.':'Wide sweep. Circle behind and stay inside the posts.';
}

export function stepHollow(state:BriarState,at:number,direction:Point,limit?:(point:Point)=>Point):BriarState{
 if(!Number.isFinite(at)||at<state.at)return state;
 const elapsed=Math.min(.05,(at-state.at)/1000);
 const length=Math.hypot(direction.x,direction.y);
 const facing=length&&Number.isFinite(length)?{x:direction.x/length,y:direction.y/length}:state.facing;
 const movement=length&&Number.isFinite(length)&&state.health>0;
 const player=movement?moving(state.player,
  {x:state.player.x+facing.x,y:state.player.y+facing.y},playerSpeed*elapsed):state.player;
 return stepHollowAt(state,at,limit?limit(player):player,facing);
}

export function stepHollowAt(state:BriarState,at:number,player:Point,facing=state.facing):BriarState{
 if(!Number.isFinite(at)||at<state.at||!canStand('trail',player,HOLLOW_WORLD))return state;
 const elapsed=Math.min(.05,(at-state.at)/1000);
 const view={...state,at,facing,player};
 const foe=state.foe;
 if(foe.phase==='cleared'||!state.health)return view;
 const clear=clearSegment('trail',foe.position,player,HOLLOW_WORLD);
 const mossward=foe.variant==='mossward',wide=mossward||state.rematch==='sweep';
 const attackRange=wide?2.9:trigger;
 // Finish an already committed swing even when the player dodges behind cover.
 const intent=pursuitIntent(foe.position,player,notice,inHollow(player),foe.phase!=='patrol',
  clear||foe.phase==='warning'||foe.phase==='opening'&&at<foe.until);
 if(foe.phase==='returning'||intent==='return'){
  if(view.pairStep&&!inHollow(player))view.pairStep=1;
  const home=patrol[0]!;
  const next=routeTo('trail',foe.position,home,HOLLOW_WORLD)[0]??foe.position;
  const position=advanceTowards(foe.position,next,elapsed*4.5);
  if(foe.yieldSpace&&inHollow(player)){
   // A courtesy retreat is not an abandoned bout. Preserve damage and the next attack.
   // Turn back only when both dodge lanes have reopened. Give the player
   // a beat to see the turn, then check the new target before locking aim.
   const gap=distance(position,player);
   const margin=Math.min(player.x-HOLLOW_POSTS.left,HOLLOW_POSTS.right-player.x,
    player.y-HOLLOW_NORTH,HOLLOW_POSTS.y-player.y);
   if(margin>=.8&&gap>=1.35&&gap<=attackRange&&clearSegment('trail',position,player,HOLLOW_WORLD)&&
      counterSteps({kind:wide?'sweep':'lunge',from:position,target:player}).length===2){
    return {...view,foe:{...foe,phase:'chase',position,until:at+320,yieldSpace:undefined},
     message:wide?'Room to spar. Watch for the sweep.':'Room to spar. Watch for the rush.'};
   }
   if(distance(position,home)<.001)return {...view,foe:{...readyFoe(foe.variant),health:foe.health}};
   return {...view,foe:{...foe,position}};
  }
  if(distance(position,home)<.001)return {...view,foe:readyFoe(foe.variant),message:'The clearing is quiet again.'};
  return {...view,foe:{...foe,phase:'returning',position,until:0,warning:null,yieldSpace:undefined},message:'Lost pursuit. The creature is heading home.'};
 }
 if(foe.phase==='warning'){
  const hit=briarThreat(player,foe.warning);
  if(at<foe.until)return {...view,message:!hit?'Clear of the attack. Stay outside the mark.':
   foe.warning?.kind==='sweep'?sweepHint(foe.warning.from,foe.warning.target):'Rush incoming. Step sideways.'};
  const sweep=foe.warning?.kind==='sweep';
  const retry=sweep&&foe.variant==='mossward'?'Try again at the Mossward post. Circle behind when its leaves fan out.':sweep?'Try again at the practice post. Circle behind the raised paw.':'Try again at the practice post. Step sideways when the shoulders drop.';
  const health=hit?Math.max(0,state.health-2):state.health;
  const locked=foe.warning?.target??foe.position;
  const position=sweep?foe.position:hit?rushLanding(foe.position,locked,player,point=>
   inHollow(point)&&clearSegment('trail',foe.position,point,HOLLOW_WORLD)&&clearSegment('trail',player,point,HOLLOW_WORLD)):locked;
  if(hit&&foe.variant==='mossward'){
   // A landed sweep keeps the shell shut. Give feet time to reset before locking aim again.
   return {...view,health,foe:{...foe,phase:'chase',until:at+650,warning:null},
    message:health?'Shell shut. Circle past the leaves on the next sweep.':retry};
  }
  if(state.rematch){
   const rematch=sweep?'lunge':'sweep';
   if(state.pairStep){
    if(hit)return {...view,rematch,pairStep:1,health,foe:{...foe,position,phase:'chase',until:at+510,warning:null},
     message:health?'Caught. Dodge two in a row to open the guard.':retry};
    if(state.pairStep===1)return {...view,rematch,pairStep:2,foe:{...foe,position,phase:'chase',until:at+310,warning:null},
     message:sweep?'First dodge! Watch for the rush.':'First dodge! Watch for the sweep.'};
    return {...view,rematch,pairStep:1,foe:{...foe,position,phase:'opening',until:at+briarOpeningMs(sweep),warning:null},
     message:'Two clean dodges. Counter now!'};
   }
   if(hit)return {...view,rematch,health,foe:{...foe,position,phase:'chase',until:0,warning:null},
    message:health?'Caught! Dodge the next attack to open the guard.':retry};
   return {...view,rematch,foe:{...foe,position,phase:'opening',until:at+briarOpeningMs(sweep),warning:null},
    message:'Dodged! Land one counter before the Bailiff turns.'};
  }
  if(hit)return {...view,health,foe:{...foe,position,phase:'chase',until:at+1050,warning:null},
   message:health?'Caught. Step sideways onto the footprints next time.'+(state.snack?' Eat an oatcake to heal.':''):retry};
  return {...view,health,foe:{...foe,position,phase:'opening',until:at+briarOpeningMs(sweep),warning:null},
   message:'Clear! Swing during the opening.'};
 }
 if((foe.phase==='opening'||foe.phase==='chase')&&at<foe.until)return view;
 const gap=distance(foe.position,player);
 if(inHollow(player)&&clear&&gap<=attackRange+1e-9){
  const warning:NonNullable<HollowFoe['warning']>={kind:wide?'sweep':'lunge',from:foe.position,target:player};
  if(!counterSteps(warning).length){
   // Never issue a locked attack in a pinch point with no safe return.
   return {...view,foe:{...foe,phase:'returning',until:0,warning:null,yieldSpace:true},
    message:'Too tight to dodge here. Move toward the center of the clearing.'};
  }
  return {...view,foe:{...foe,phase:'warning',until:at+briarWindupMs(wide),warning},
   message:wide?sweepHint(foe.position,player):'Rush incoming. Step sideways.'};
 }
 if(intent==='follow'){
  return {...view,foe:{...foe,phase:'chase',warning:null,position:moving(foe.position,player,elapsed*2.2)},
   message:foe.phase==='opening'?'Opening closed. Watch for the next attack.':foe.phase==='patrol'?(mossward?'The Mossward spotted you.':'The Bailiff spotted you.'):view.message};
 }
 const target=patrol[foe.target]!;
 const position=moving(foe.position,target,elapsed*1.2);
 return {...view,foe:{...foe,phase:'patrol',position,until:0,warning:null,
  target:distance(position,target)<.1?(foe.target+1)%patrol.length:foe.target}};
}

export function briarStrikeInReach(player:Point,foe:Point){
 return inHollow(player)&&fieldReach('rod',distance(player,foe),0)==='ready'&&
  clearSegment('trail',player,foe,HOLLOW_WORLD);
}

// Meet the lowered shoulders before takeoff. Derive the step from the
// locked aim and confirmed feet, never from a client-reported direction.
// The appeal and Mossward drills still require their full sequences.
export function canDriveBailiff(player:Point,foe:Pick<HollowFoe,'phase'|'warning'|'until'|'position'|'variant'>,
 now:number,drill=false){
 const tell=foe.warning,left=foe.until-now;
 if(drill||foe.variant||foe.phase!=='warning'||tell?.kind!=='lunge'||!(left>=210&&left<=900))return false;
 const gap=distance(player,foe.position),aim=distance(tell.target,foe.position);
 const facing=(player.x-tell.from.x)*(tell.target.x-tell.from.x)+(player.y-tell.from.y)*(tell.target.y-tell.from.y);
 return gap>=.48&&gap<=1.65&&aim-gap>=.6&&facing>=.75*gap*aim&&
  briarThreat(player,tell)&&briarStrikeInReach(player,foe.position);
}

// The first appeal leaves the Bailiff's coat tails exposed during his
// sweep. Check real feet against the locked heading, including in town.
export const appealHint='Another round is ready. Get behind the bear or dodge.';
export const sweepInterrupted='Sweep interrupted! His coat tails object. Watch for the rush.';
export function canTurnSweep(player:Point,foe:Pick<HollowFoe,'phase'|'warning'|'until'|'position'|'variant'>,
 now:number,appeal:boolean){
 const tell=foe.warning,left=foe.until-now;
 if(!appeal||foe.variant||foe.phase!=='warning'||tell?.kind!=='sweep'||!(left>=200&&left<=910))return false;
 const gap=distance(player,foe.position),aim=distance(tell.from,tell.target);
 const dot=(player.x-tell.from.x)*(tell.target.x-tell.from.x)+(player.y-tell.from.y)*(tell.target.y-tell.from.y);
 return gap>=.58&&gap<=1.65&&aim>.3&&dot<-.48*gap*aim&&inHollow(player)&&
  !briarThreat(player,tell)&&briarStrikeInReach(player,foe.position);
}

function driveBack(player:Point,from:Point){
 const scale=2.35/distance(player,from);
 const end={x:player.x+(from.x-player.x)*scale,y:player.y+(from.y-player.y)*scale};
 return inHollow(end)&&clearSegment('trail',from,end,HOLLOW_WORLD)?end:from;
}

export function strikeHollow(state:BriarState):BriarState{
 const {foe,player,at,attackAt}=state;
 if(!state.health||foe.phase==='cleared'||foe.phase==='returning'||at<attackAt)return state;
 if(!inHollow(player)||foe.phase==='patrol')return {...state,message:'Walk into the clearing to spar.'};
 const contact=briarStrikeInReach(player,foe.position);
 const swing={...state,attackAt:at+readyWeapon.cooldown*1000,effectUntil:at+270};
 if(!contact)return {...swing,message:'Too far. Move closer to reach.'};
 const opening=foe.phase==='opening';
 if(foe.variant==='mossward'&&!opening)return {...swing,message:'The shell is closed. Wait out the sweep.'};
 const drive=canDriveBailiff(player,foe,at,!!state.rematch||!!state.pairStep);
 const turn=canTurnSweep(player,foe,at,state.rematch==='sweep'&&!state.pairStep);
 if(!opening&&!drive&&!turn)return {...swing,message:state.rematch?'Guarded. Dodge the sweep or rush to counter.':'Guarded. Sidestep the rush first.'};
 const health=Math.max(0,foe.health-readyWeapon.counter);
 if(health&&turn)return {...swing,rematch:'lunge',foe:{...foe,health,phase:'chase',warning:null,until:at+610},
  message:sweepInterrupted};
 if(health&&drive)return {...swing,foe:{...foe,health,position:driveBack(player,foe.position),
  phase:'opening',warning:null,until:at+briarOpeningMs(false)},
  message:'Guard broken! Close in for the last hit. The court is in recess.'};
 if(health&&state.pairStep)return {...swing,rematch:state.rematch==='lunge'?'sweep':'lunge',pairStep:1,
  foe:{...foe,health,phase:'chase',until:at+460,warning:null},message:'Counter landed. Same two moves in reverse. The bear has been rehearsing.'};
 if(health&&state.rematch)return {...swing,foe:{...foe,health,phase:'chase',until:0,warning:null},
  message:state.rematch==='lunge'?'Counter landed. Watch for the rush.':'Counter landed. Watch for the paw sweep.'};
 if(health)return {...swing,foe:{...foe,health},message:'Counter landed. Hit once more before the guard closes.'};
 const untouched=state.health===HOLLOW_HEALTH&&state.snack;
 const verdict=state.pairStep?'Final appeal denied. The Bailiff has run out of courts. And ink.':state.rematch
  ? untouched?'Perfect dodge. Appeal denied. The Bailiff is taking this to a higher tree.':'Appeal denied. The Bailiff demands a jury of his bears.'
  : untouched?'Bailiff bested without a scratch. Pull a print below the posts. He wants a recount.':'Bailiff bested. Pull a print below the posts. He insists you caught him on his lunch break.';
 return {...swing,foe:{...foe,health,phase:'cleared',warning:null},wins:state.wins+1,
  message:foe.variant==='mossward'?'Mossward drill passed. Check your Journal. The hedge has requested a transfer to Landscaping.':verdict};
}

export function snackHollow(state:BriarState):BriarState{
 if(!state.health||state.health>=HOLLOW_HEALTH||!state.snack)return state;
 const heal=Math.min(2,HOLLOW_HEALTH-state.health);
 return {...state,snack:false,health:state.health+heal,message:'Restored '+heal+' Health. You kept the crumbs for emergencies.'};
}

// Fixed chalk marks around the landing. Never steer the player or move the
// suggestions with their feet. Allow some error when aiming with a thumb.
export function counterSteps(warning:NonNullable<HollowFoe['warning']>){
 const {from,target,kind}=warning;
 const landing=kind==='sweep'?from:target;
 const heading=sweepHeading(from,target);
 const result:Point[]=[],wide:Point[]=[];
 for(const side of [-1,1]){
  // Give a thumb room to miss the center without leaving the ring.
  // Only offer narrower marks when neither side has a wider option.
  let fallback:Point|undefined;
  for(const degrees of [90,105,75,120,135,60,45,150,165,30,15]){
   const a=heading+side*degrees*Math.PI/180;
   const p={x:landing.x+1.32*Math.cos(a),y:landing.y+1.32*Math.sin(a)};
   if(Math.hypot(p.x-target.x,p.y-target.y)>(kind==='sweep'?3.85:1.5))continue;
   if(result.some(other=>Math.hypot(other.x-p.x,other.y-p.y)<1))continue;
   if(!clearSegment('trail',target,p,HOLLOW_WORLD))continue;
   if(![p,{x:p.x+.2,y:p.y},{x:p.x-.2,y:p.y},{x:p.x,y:p.y+.2},{x:p.x,y:p.y-.2}]
    .every(q=>!briarThreat(q,warning)&&briarStrikeInReach(q,landing)&&clearSegment('trail',target,q,HOLLOW_WORLD)))continue;
   fallback??=p;
   const margin=Math.min(p.x-HOLLOW_POSTS.left,HOLLOW_POSTS.right-p.x,p.y-HOLLOW_NORTH,HOLLOW_POSTS.y-p.y);
   if(margin<.62)continue;
   wide.push(p);fallback=p;break;
  }
  if(fallback)result.push(fallback);
 }
 return wide.length?wide:result;
}
