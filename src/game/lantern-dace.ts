import {lightKey} from './moonpool.ts';
import type {Point} from './world.ts';

// The fish swims inside the basin. Its reflections fall on reachable paving.
// No deadline between steps, and no progress for passing through a glint.
export const glints=[
 {x:16,y:12.5,fishX:491,fishY:332},
 {x:13,y:13.5,fishX:435,fishY:372},
 {x:11,y:13.5,fishX:379,fishY:332},
] as const;
export const daceKey=lightKey+'dace';
type Store=Pick<Storage,'getItem'|'setItem'>;
export function foundDace(store:Store){
 try{return store.getItem(daceKey)==='1'&&store.getItem(lightKey+'mica')==='1';}
 catch{return false;}
}
export const stillMs=780;
export class DaceTrail{
 step=0;
 held=0;
 private anchor?:Point;
 private failed=false;
 pause(){
  this.anchor=undefined;
  this.held=0;
 }
 reset(){
  this.pause();this.step=0;this.failed=false;
 }
 follow(p:Point,ms:number,store:Store){
  const spot=glints[this.step];
  if(!spot||!Number.isFinite(ms)||ms<=0)return;
  if(Math.hypot(p.x-spot.x,p.y-spot.y)>.86){
   this.pause();this.failed=false;return;
  }
  if(this.failed)return;
  if(!this.anchor||Math.hypot(p.x-this.anchor.x,p.y-this.anchor.y)>.075){
   this.anchor={x:p.x,y:p.y};this.held=0;return;
  }
  this.held+=Math.min(110,ms);
  if(this.held<stillMs)return;
  this.pause();
  if(this.step+1<glints.length){
   this.step++;
   return 'follow';
  }
  try{
   if(store.getItem(lightKey+'mica')!=='1')throw Error();
   const prior=store.getItem(daceKey);
   if(prior===null)store.setItem(daceKey,'1');
   if(foundDace(store)){
    this.step=glints.length;
    return prior===null?'found':'known';
   }
  }catch{/* Preserve an unreadable or newer record. Retry after stepping away. */}
  this.failed=true;
  return 'retry';
 }
}
