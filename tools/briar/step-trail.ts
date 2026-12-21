import type Phaser from 'phaser';
import type {Point} from '../../src/game/world.ts';

// Keep the wake at boot height. The head and tip follow actual movement,
// so stepping into a wall can never paint a path through it.
export class StepTrail{
 private start?:Point;
 private ink:Phaser.GameObjects.Graphics;
 constructor(scene:Phaser.Scene){
  this.ink=scene.add.graphics().setVisible(false);
 }
 paint(active:boolean,from:Point,to:Point,reduced:boolean){
  const ink=this.ink;
  if(!active||reduced){
   this.start=undefined;
   if(ink.visible)ink.setVisible(false);
   return;
  }
  this.start??=from;
  const dx=to.x-this.start.x,dy=to.y-this.start.y;
  const length=Math.hypot(dx,dy);
  if(length<3)return;
  ink.clear().setVisible(true).setPosition(this.start.x,this.start.y).setDepth(to.y-.1)
   .setRotation(Math.atan2(dy,dx)).setAlpha(Math.max(.06,1-length/45));
  for(const side of [-1,1]){
   const end=length*.83;
   ink.lineStyle(3,0x244f46,.75).lineBetween(length*.08,side*8,end,side*5);
   ink.lineStyle(1.5,0xffebb4,1).lineBetween(length*.1,side*8,end,side*5);
   ink.fillStyle(0xe4e7b3,.94).fillCircle(2,side*10,2).fillCircle(-4,side*6,1.5);
  }
 }
}
