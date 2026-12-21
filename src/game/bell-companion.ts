import {CompanionTrail} from './companion-trail.ts';
import {cupState} from './second-cup.ts';
import {springKey} from './willow-spring.ts';
import type {Point} from './world.ts';

type Store=Pick<Storage,'getItem'|'setItem'>;
export const shepherdKey=springKey+':shepherd';
export type Company='walk'|'pasture';
export function shepherd(s:Store){
 const cup=cupState(s);
 if(!cup?.call||!cup.bells)return null;
 try{
  const value=s.getItem(shepherdKey);
  if(value==='walk'||value==='pasture')return value;
  return value===null&&cup.tune?'ready':null;
 }catch{return null;}
}
// The door song is checked again under the repair lock at the last step.
// After trust is earned, packing or retuning the bells never takes it away.
export function befriend(s:Store,song:string,played:number){
 if(played!==4||shepherd(s)!=='ready'||cupState(s)?.tune!==song)return false;
 try{s.setItem(shepherdKey,'walk');return shepherd(s)==='walk';}catch{return false;}
}
export function chooseCompany(s:Store,from:Company){
 if((from!=='walk'&&from!=='pasture')||shepherd(s)!==from)return false;
 const next=from==='walk'?'pasture':'walk';
 try{s.setItem(shepherdKey,next);return shepherd(s)===next;}catch{return false;}
}

// Leave a second place in line when the player has a coastal companion.
// Distances here are tile units. Coast art uses the pixel defaults.
export class Hoofprints{
 private trail:CompanionTrail;
 constructor(behindFriend=false){this.trail=new CompanionTrail(behindFriend?2.5:1.58,1.35,.045);}
 clear(){this.trail.clear();}
 get length(){return this.trail.length;}
 trace(feet:Point){
  const p=this.trail.track(feet.x,feet.y);
  return p&&Math.hypot(feet.x-p.x,feet.y-p.y)>.97?p:null;
 }
}
