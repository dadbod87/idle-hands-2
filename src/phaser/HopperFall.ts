import type Phaser from 'phaser';
import type {FieldImpact} from '../game/pumpworks-chase.ts';
import {TILE,type Point} from '../game/world.ts';

export function hopperContact(impact:FieldImpact,feet:Point){
 return impact.kind==='strike'||impact.kind==='counter'||impact.kind==='shell'?impact.point:feet;
}

export class HopperFall {
 private live=false;
 private last=-Infinity;
 private point?:Point;
 private started=0;
 private frame=-1;
 private ink?:Phaser.GameObjects.Graphics;
 paint(scene:Phaser.Scene,cleared:boolean|undefined,impact:FieldImpact|null|undefined,reduced:boolean,now:number){
  if(cleared!==true){
   this.live=cleared===false;
   this.point=undefined;
   if(this.ink?.visible)this.ink.clear().setVisible(false);
   return;
  }
  if(this.live&&impact&&impact.until>now&&impact.until>this.last&&(impact.kind==='counter'||impact.kind==='strike')){
   this.point=impact.point;
   this.last=impact.until;
   this.started=now;
   this.frame=-1;
   this.live=false;
  }
  if(!this.point)return;
  const age=now-this.started;
  if(age>=2100){
   this.ink?.clear().setVisible(false);
   this.point=undefined;
   return;
  }
  const x=(this.point.x+.5)*TILE,y=(this.point.y+.5)*TILE;
  const g=this.ink??=scene.add.graphics();
  g.setAlpha(reduced ? .82 : Math.min(1,(2100-age)/520));
  const key=reduced?-2:Math.floor(Math.min(age,880)/33);
  if(key===this.frame)return;
  this.frame=key;
  const fall=reduced?1:Math.min(1,age/420);
  const pop=reduced?1:Math.min(1,Math.max(0,(age-420)/430));
  const ripple=Math.sin(pop*Math.PI);
  const h=-35+24*fall*fall-4*ripple;
  const edge=0x253e36,green=0x759856,belly=0xdccb79;
  g.clear().setVisible(true).setPosition(x,y).setDepth(y-40);
  g.fillStyle(0x394739,.38).fillEllipse(0,1,76,17);
  for(const side of [-1,1]){
   const knee=side*(29+6*Math.sin(fall*Math.PI));
   g.fillStyle(edge).fillEllipse(knee,h*.5,22,18);
   g.fillStyle(green).fillEllipse(knee,h*.5,17,13);
   g.lineStyle(6,edge).lineBetween(knee,h*.5,side*19,4);
   g.lineStyle(3,belly).lineBetween(knee,h*.5,side*19,4);
  }
  for(const offset of [-17,0,17]){
   const top=h-18+8*fall+Math.abs(offset)*.17;
   g.fillStyle(edge).fillEllipse(offset,top,22,26-9*fall);
   g.fillStyle(0x406860).fillEllipse(offset,top,18,21-9*fall);
   g.fillStyle(0x659184).fillEllipse(offset,top-6+3*fall,11,4);
  }
  g.fillStyle(edge).fillEllipse(0,h,61,50-21*fall);
  g.fillStyle(green).fillEllipse(0,h,56,44-21*fall);
  g.fillStyle(belly).fillEllipse(0,h+6,39,14);
  for(const side of [-1,1]){
   const eye=side*14;
   g.fillStyle(0x446d4a).fillEllipse(side*22,h+1,5,3).fillCircle(side*18,h+4,1.4);
   g.fillStyle(0x304c35).fillCircle(side*3,h-3,1.1);
   g.fillStyle(edge).fillCircle(eye,h-9,10);
   g.fillStyle(0x96ae65).fillCircle(eye,h-9,8);
   g.fillStyle(0xc3d37c).fillEllipse(eye-1,h-14,7,2.5);
   g.lineStyle(2.5,edge).lineBetween(eye-5,h-9,eye,h-7).lineBetween(eye,h-7,eye+5,h-9);
   g.lineStyle(7,edge).lineBetween(side*18,h+6,side*20,2);
   g.lineStyle(4,green).lineBetween(side*18,h+6,side*20,2);
   g.fillStyle(edge).fillEllipse(side*20,3,13,8);
   g.fillStyle(0xb99b53).fillEllipse(side*20,2,10,5);
   for(const toe of [-4,0,4]){
    const px=side*20+toe;
    g.fillStyle(edge).fillCircle(px,6,2.4);
    g.fillStyle(0xf0ce7c).fillCircle(px,5.6,1.4);
   }
   if(ripple>.01){
    g.fillStyle(0xc1e8da,ripple).fillCircle(side*(27+pop*21),-20*ripple,3);
    g.fillCircle(side*(22+pop*13),-32*ripple,2);
   }
  }
  g.fillStyle(0x503a30).fillEllipse(0,h+4,14,7);
  g.fillStyle(0xe39b7c).fillEllipse(2,h+7,9,5);
 }
}
