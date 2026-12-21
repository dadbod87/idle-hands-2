import type {Point} from '../../src/game/world.ts';

type Finger=Pick<PointerEvent,'pointerId'|'clientX'|'clientY'|'timeStamp'>;
export class Steering {
 anchor?:Point;
 private id?:number;
 private started=0;
 dragging=false;
 direction?:Point;
 thumb={x:0,y:0};
 start(e:Finger){
  this.cancel();
  this.anchor={x:e.clientX,y:e.clientY};
  this.id=e.pointerId;
  this.started=e.timeStamp;
 }
 move(e:Finger){
  if(!this.anchor||e.pointerId!==this.id)return;
  const x=e.clientX-this.anchor.x,y=e.clientY-this.anchor.y,length=Math.hypot(x,y);
  if(length>12)this.dragging=true;
  if(!this.dragging)return;
  const scale=length>0?Math.min(22,length)/length:0;
  this.thumb={x:x*scale,y:y*scale};
  this.direction=length>12?{x:x/length,y:y/length}:undefined;
 }
 finish(e:Finger){
  if(!this.anchor||e.pointerId!==this.id)return false;
  this.move(e);
  const tap=!this.dragging&&e.timeStamp-this.started<=450;
  this.cancel();
  return tap;
 }
 cancel(id?:number){
  if(id!==undefined&&id!==this.id)return;
  this.id=undefined;this.anchor=undefined;this.dragging=false;this.direction=undefined;
 }
}

// A click keeps its path. After a deliberate drag the destination follows
// the cursor and releasing the button plants the player's feet.
export class CursorSteering{
 private origin?:Pick<Finger,'clientX'|'clientY'|'pointerId'>;
 private dragging=false;
 start(e:Finger){
  this.origin={clientX:e.clientX,clientY:e.clientY,pointerId:e.pointerId};
  this.dragging=false;
 }
 move(e:Finger){
  if(!this.origin||this.origin.pointerId!==e.pointerId)return false;
  if(Math.hypot(e.clientX-this.origin.clientX,e.clientY-this.origin.clientY)>6)this.dragging=true;
  return this.dragging;
 }
 finish(id?:number){
  if(!this.origin||id!==undefined&&id!==this.origin.pointerId)return false;
  const stop=this.dragging;
  this.origin=undefined;
  this.dragging=false;
  return stop;
 }
}
