// Compare consecutive confirmed views, never speculative button presses.
type Readout={encounter:string;sequence:number;hp:number;enemy:number;warning:boolean;opening:boolean;pairStep?:1|2;chasing?:boolean};
export function combatReadout(previous:Readout|undefined,now:Readout){
 if(!previous||previous.encounter!==now.encounter||now.sequence<=previous.sequence)return {};
 const health=now.hp-previous.hp,damage=previous.enemy-now.enemy;
 const first=previous.pairStep===1&&now.pairStep===2&&now.chasing;
 const dodge=damage===0&&previous.warning&&(now.opening||first)&&health===0&&now.hp>0;
 const verdict=first?'Dodge 1/2':previous.pairStep===2?'Dodge 2/2':'Dodge';
 const player=health>0?'+'+health+' HP':health<0?'−'+Math.abs(health)+' HP':dodge?verdict:undefined;
 const enemy=damage>0?(previous.opening?'Counter −':'−')+damage:undefined;
 return {player,enemy,hurt:health<0,dodge:!!dodge};
}

// Place simultaneous results on opposite sides, above the taller sprite.
// A counter must not cover the traveler's face when the foe is directly below.
export function contactLabels(player:{x:number;y:number},enemy:{x:number;y:number}){
 const side=enemy.x>=player.x?1:-1;
 const near=Math.hypot(enemy.x-player.x,enemy.y-player.y)<100;
 const top=Math.min(player.y,enemy.y);
 return {
  player:{x:player.x-(near?36:0)*side,y:(near?top:player.y)-71},
  enemy:{x:enemy.x+(near?60:0)*side,y:(near?top:enemy.y)-77},
 };
}

// A lunge can cross the player between two confirmations. Pin the two
// captions to stable lanes so their sides cannot flip mid-counter.
export function hopperLabels(player:{x:number;y:number},enemy:{x:number;y:number},tile:number){
 if(Math.hypot(enemy.x-player.x,enemy.y-player.y)>=100)
  return {player:{x:player.x,y:player.y-71},enemy:{x:enemy.x,y:enemy.y-108}};
 const ceiling=Math.min(enemy.y-108,player.y-108-1.28*tile);
 return {player:{x:player.x-67,y:ceiling},enemy:{x:player.x+67,y:ceiling-6}};
}

// Anticipation and the final leap share the server's deadline. The actor
// stops short while waiting for confirmation, never predicting a hit.
export function bailiffRush(remainingMs:number){
 const t=Math.max(0,Math.min(1,1-remainingMs/210));
 return .84*t*t*(3-2*t);
}

// The sweep trail is attached to the accepted swing. Its start and bearing
// stay put if the traveler starts the next sidestep before the trail fades.
export function swingPose(remaining:number,reduced:boolean,backhand=false){
 if(!Number.isFinite(remaining)||remaining<=0||remaining>270)return;
 if(reduced)return {turn:0,scale:1,alpha:1};
 const t=1-remaining/270,ease=1-(1-t)**3;
 return {turn:(backhand?-1:1)*(-.78+1.33*ease),scale:(backhand?.81:.73)+.38*ease,alpha:Math.min(1,remaining/115)};
}
export function confirmedSwing(previous:Readout|undefined,next:Readout,reach:boolean,guarded:boolean){
 if(!previous||previous.encounter!==next.encounter||next.sequence<=previous.sequence)return;
 if(next.enemy<previous.enemy)return previous.opening?'counter':'hit';
 if(!reach)return 'miss';
 return guarded?'guard':undefined;
}

// When a dodge finishes behind the hopper, keep the health bar off the
// traveler's face. Lift it over both heads if it fits, otherwise tuck it
// beside the head on the hopper's side. Positions are world pixels.
export function hopperBar(x:number,y:number,px:number,py:number,top:number){
 const base=y-80;
 if(Math.abs(px-x)>=46||base>=py+3||base+9<=py-62)return {x,y:base};
 const high=py-72;
 if(high>=top+4)return {x,y:high};
 return {x:px+(x<px?-46:46),y:base};
}

// Reserve the traveler's full silhouette, including a hat and the three-pixel
// outline of each bracket. Opposite corners span more than the reserved width.
export function clearOpeningCorner(edge:number,top:number,side:number,row:number,px:number,py:number){
 const innerX=edge-side*11,innerY=top-row*10;
 return Math.max(edge,innerX)<px-24||Math.min(edge,innerX)>px+24||
  Math.max(top,innerY)<py-65||Math.min(top,innerY)>py+5;
}

// Collision resolves at the locked mark. Paint uses the two *rendered*
// positions because a rushing bear can still be between server snapshots.
export function hollowDepth(foeX:number,foeY:number,feetX:number,feetY:number,seated:boolean){
 const dx=Math.abs(foeX-feetX),dy=Math.abs(foeY-feetY);
 if(seated&&dx<36&&dy<48){
  // Keep the report legible beside the traveler, yielding at actual overlap.
  const edge=Math.max(0,(dx-19)/17,(dy-32)/16);
  return {depth:Math.min(foeY,feetY),alpha:.42+.58*edge};
 }
 if(dx>=35||dy>=60)return {depth:foeY,alpha:1};
 return {depth:Math.min(foeY,feetY-2),alpha:1};
}

import {facingFor,type Facing} from './kit.ts';
import type {BriarPracticeView} from '../game/briar-practice-protocol.ts';

// The sidestep can end facing away. Turn the local rig and all its clothing
// together, without redirecting a walk or changing the player's input vector.
export function hollowFacing(previous:Facing,moving:boolean,field:BriarPracticeView['field'],now:number){
 if(moving||!field.health)return previous;
 const {foe,player}=field;
 if(foe.phase!=='opening'&&!swingPose(field.effectUntil-now,true))return previous;
 return facingFor(foe.position.x-player.x,foe.position.y-player.y,previous);
}
