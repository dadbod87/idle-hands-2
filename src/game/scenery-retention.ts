import type {Point} from './world.ts';

// Only disposable paintings unique to a destination belong in these groups.
// A loaded destination pins its layers. Elsewhere, leaving the wider return
// radius starts a grace period. Sample on live frames so a timer can never
// delete a texture during a load or while the player is coming back.
export class SceneryRetention{
 private awaySince?:number;
 private readonly anchor:Point;
 private readonly radiusSquared:number;
 private readonly grace:number;
 constructor(anchor:Point,radius:number,grace=6000){
  this.anchor=anchor;
  this.radiusSquared=radius*radius;
  this.grace=grace;
 }
 due(now:number,displayed:boolean,streetFeet:Point|undefined,present:boolean){
  if(!present||displayed||!Number.isFinite(now)){
   this.awaySince=undefined;
   return false;
  }
  if(streetFeet){
   const dx=streetFeet.x-this.anchor.x,dy=streetFeet.y-this.anchor.y;
   if(!(dx*dx+dy*dy>this.radiusSquared)){
    this.awaySince=undefined;
    return false;
   }
  }
  if(this.awaySince===undefined||now<this.awaySince)this.awaySince=now;
  if(now-this.awaySince<this.grace)return false;
  this.awaySince=undefined;
  return true;
 }
}
