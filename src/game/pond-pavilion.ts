import type {Point,Stop} from './world.ts';
import {insideStall} from './walk-in.ts';

export const pavilion={x:61,y:57,width:6,height:4,opening:2,kind:'pavilion'} as const;
export const picnicStop={
 id:'picnic-pavilion',name:'Picnic pavilion',point:{x:63.5,y:59.32},
 doorArea:[62,58,4,3],text:'A moorhen taps the floor with one very large toe.',
} as const satisfies Stop;
export const boards=[{x:62.28,y:58.4},{x:63.5,y:58.4},{x:64.72,y:58.4}] as const;
export const refrain=[2,1,0,1,2] as const;
export const boardNames=['left','middle','right'] as const;
export const chorusKey='ih2:solo:pavilion:v1';
type Store=Pick<Storage,'getItem'|'setItem'>;
export function knowsChorus(store:Store){
 try{return store.getItem(chorusKey)==='1';}catch{return false;}
}
export function rememberChorus(store:Store){
 try{
  if(store.getItem(chorusKey)===null)store.setItem(chorusKey,'1');
  return knowsChorus(store);
 }catch{return false;}
}

function boardAt(p:Point){
 return boards.findIndex(b=>Math.abs(p.x-b.x)<=.57&&Math.abs(p.y-b.y)<=.54);
}

// One bell per occupied board. Several visitors standing on it should sound
// like one sustained note, even when the server resends their positions.
export class PavilionHarmony{
 private readonly elapsed=[0,0,0];
 held=0;
 reset(){this.held=0;this.elapsed.fill(0);}
 tick(peers:readonly {id:string;room:string;position:Point}[],muted:((id:string)=>boolean)|undefined,dt:number){
  let occupied=0;
  for(const peer of peers){
   if(peer.room!=='square')continue;
   const pad=boardAt(peer.position);
   if(pad>=0&&!muted?.(peer.id))occupied|=1<<pad;
  }
  let next=0;
  const step=Number.isFinite(dt)?Math.min(70,Math.max(0,dt)):0;
  for(let i=0;i<boards.length;i++){
   this.elapsed[i]=(occupied&(1<<i))?Math.min(220,this.elapsed[i]!+step):0;
   if(this.elapsed[i]===220)next|=1<<i;
  }
  const strikes=next&~this.held;
  this.held=next;
  return strikes;
 }
}

// Walking over an intermediate tile shouldn't play an unwanted note. Give
// a player time to settle, and wait for a different board before repeating.
export class PavilionSong{
 active=false;
 played=0;
 private down=-1;
 private candidate=-1;
 private elapsed=0;
 custom='';
 get size(){return this.custom?4:refrain.length;}
 get next(){return this.custom?(this.played<4?Number(this.custom[this.played]):undefined):refrain[this.played];}
 call(notes:string){
  if(!this.active||!/^[012]{4}$/.test(notes))return false;
  this.leave();this.active=true;this.custom=notes;return true;
 }
 leave(){
  this.active=false;this.played=0;this.custom='';
  this.down=this.candidate=-1;this.elapsed=0;
 }
 tick(p:Point,dt:number){
  if(!insideStall(pavilion,p)){this.leave();return;}
  this.active=true;
  const pad=boardAt(p);
  if(pad!==this.candidate){
   this.candidate=pad;this.elapsed=0;
   if(pad<0)this.down=-1;
  }
  if(pad<0||pad===this.down||this.next===undefined||!Number.isFinite(dt))return;
  this.elapsed+=Math.min(70,Math.max(0,dt));
  if(this.elapsed<190)return;
  this.down=pad;
  const hit=pad===this.next;
  if(hit)this.played++;
  return {pad,hit,finished:this.played===this.size};
 }
}

// The roof hides the boards from outside. Clicks there approach the rug.
// Once inside, target the actual boards without opening the Inspect panel.
export function pavilionStep(from:Point,to:Point){
 const within=insideStall(pavilion,from);
 // The Water lookout sign extends over the bottom step on touch screens.
 // Let feet cross the sill before the sign can take a tap.
 if(within&&Math.abs(to.x-63.5)<=1&&to.y>=60.5&&to.y<=61.9)return {x:63.5,y:61.3};
 if(!insideStall(pavilion,to))return;
 if(!within)return picnicStop.point;
 if(Math.abs(to.y-58.4)<=.71){
  return boards.find(p=>Math.abs(p.x-to.x)<=.61)??to;
 }
 return to;
}
