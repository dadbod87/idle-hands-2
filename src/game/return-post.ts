import {lightKey} from './moonpool.ts';
import {travelLens,type Lens} from './lampwright.ts';

export const postmarkKey=lightKey+'postmark';
type Store=Pick<Storage,'getItem'|'setItem'>;
export function postmarked(store:Store){
 try{return store.getItem(postmarkKey)==='1';}catch{return false;}
}
export const mooring={x:21.35,y:12.55};
export const besideSkiff=(p:{x:number;y:number})=>Math.hypot(p.x-mooring.x,p.y-mooring.y)<=1.25;

// Let someone walking straight through keep going. A deliberate pause
// on the bank lets the boat read the lamp, even with motion disabled.
export class ReturnPost{
 private since=0;
 private cut?:Lens['cut'];
 private tried=false;
 reset(){this.since=0;this.cut=undefined;this.tried=false;}
 follow(now:number,lens:Lens,store:Store){
  if(this.tried)return;
  if(!this.since||this.cut!==lens.cut){
   this.since=now;this.cut=lens.cut;return;
  }
  if(now-this.since<850)return;
  this.tried=true;
  try{
   if(travelLens(store)?.cut!==lens.cut||postmarked(store))return;
   if(store.getItem(postmarkKey)!==null)return 'retry';
   store.setItem(postmarkKey,'1');
   return postmarked(store)?'found':'retry';
  }catch{return 'retry';}
 }
}
