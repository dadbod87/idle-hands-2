import {onCamera} from './clearing-bounds.ts';
import {clearSegment,type Point} from '../../src/game/world.ts';
import {HOLLOW_WORLD} from '../../src/game/briar-hollow-room.ts';
import {briarThreat,inHollow,stepHollowAt,type BriarState} from '../../src/game/briar-hollow.ts';

const duration=180;
const distance=1.36;
const recovery=1250;

function burstDistance(elapsed:number){
 return distance*(1-(1-elapsed/duration)**2);
}

// A clear endpoint alone can mislead during the last fraction of a tell.
// Project a Step started now, without promising a confirmed dodge.
export function landingGuide({foe,player,at}:BriarState,heading:Point){
 const length=Math.hypot(heading.x,heading.y);
 if(!foe.warning||foe.phase!=='warning'||!inHollow(player)||!Number.isFinite(length)||length<.001)return;
 const point=onCamera({x:player.x+distance*heading.x/length,y:player.y+distance*heading.y/length});
 // The burst tests collision at frame boundaries. Omit ambiguous
 // corners by bracketing the 0.1-unit segment samples on both axes.
 for(const dx of [-.055,.055])for(const dy of [-.055,.055]){
  if(!clearSegment('trail',{x:player.x+dx,y:player.y+dy},{x:point.x+dx,y:point.y+dy},HOLLOW_WORLD))return;
 }
 const remaining=foe.until-at;
 const travel=burstDistance(Math.max(0,Math.min(duration,remaining)));
 const late=remaining<duration&&briarThreat(onCamera({
  x:player.x+travel*heading.x/length,y:player.y+travel*heading.y/length
 }),foe.warning);
 const state=!inHollow(point)?'exit':
  briarThreat(point,foe.warning)?'danger':late?'late':'clear';
 return {point,state} as const;
}

// Solo only. Pick a direction once. The ordinary simulation still decides
// collision, crossing the posts, damage and whether a counter is available.
export class Quickstep{
 private began=-Infinity;
 private reach=distance;
 private vector:Point={x:0,y:0};
 remaining(at:number){return Math.max(0,this.began+recovery-at);}
 active(at:number){return at<this.began+duration;}
 begin(at:number,aim:Point,toWaypoint=false){
  const length=Math.hypot(aim.x,aim.y);
  if(this.remaining(at)||!Number.isFinite(length)||length<.001)return false;
  this.reach=toWaypoint?Math.min(distance,length):distance;
  this.vector={x:aim.x/length,y:aim.y/length};
  this.began=at;
  return true;
 }
 advance(state:BriarState,dt:number){
  const {at,player}=state;
  const next=Math.min(at+dt,this.began+duration);
  const travel=(time:number)=>Math.min(this.reach,burstDistance(time-this.began));
  const delta=travel(next)-travel(at);
  const to=onCamera({x:player.x+delta*this.vector.x,y:player.y+delta*this.vector.y});
  const clear=clearSegment('trail',player,to,HOLLOW_WORLD);
  return stepHollowAt(state,next,clear?to:player,this.vector);
 }
}
