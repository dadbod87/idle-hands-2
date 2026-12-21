import type Phaser from 'phaser';
import type {TownPersonId} from '../game/town-people.ts';
import type {Facing} from '../art/kit.ts';
import {residentFrame} from '../art/variety.ts';

const ink=0x352c31, gold=0xf4bd55, cream=0xffedba;

// Personal to the viewer. No movement, collider or shared simulation changes.
// Draw each tool once. Only the hand and the resident's facing can move.
export class TownHands {
 private readonly tool:Phaser.GameObjects.Graphics;
 private readonly hand:Phaser.GameObjects.Graphics;
 facing:Facing='south';
 attentive=false;
 constructor(scene:Phaser.Scene,private readonly image:Phaser.GameObjects.Image,private readonly id:TownPersonId){
  const a=this.tool=scene.add.graphics().setDepth(image.depth+.04);
  const b=this.hand=scene.add.graphics().setDepth(image.depth+.05);
  for(const g of [a,b])g.lineStyle(1.5,ink);
  if(id==='clerk'){
   a.fillStyle(0x894132).fillRoundedRect(-12,-5,24,12,2).strokeRoundedRect(-12,-5,24,12,2);
   for(const x of [-10,1]){
    a.fillStyle(cream).fillRoundedRect(x,-6,9,10,1);
    a.fillStyle(0xa27650).fillRect(x+1,-4,6,1).fillRect(x+1,-2,4,1);
   }
   a.fillStyle(gold).fillRect(-1,1,2,7);
   b.fillStyle(0x548987).fillEllipse(5,-8,6,13).strokeEllipse(5,-8,6,13);
   b.lineStyle(1.4,ink).lineBetween(0,1,6,-12).lineStyle(1,cream).lineBetween(3,-5,6,-11);
  }else if(id==='courier'){
   a.fillStyle(0x934a30).fillRoundedRect(-8,-5,16,12,3).strokeRoundedRect(-8,-5,16,12,3);
   a.fillStyle(0xc47439).fillRoundedRect(-7,-4,14,5,2).fillStyle(gold).fillRect(-2,0,4,3);
   b.fillStyle(cream).fillRoundedRect(-8,-5,16,10,1).strokeRoundedRect(-8,-5,16,10,1);
   b.lineStyle(1,0x96644a).lineBetween(-7,-4,0,1).lineBetween(0,1,7,-4);
   b.fillStyle(0xbc3931).fillCircle(0,1,2.4).fillStyle(gold).fillCircle(-.5,.5,.8);
  }else{
   a.strokeCircle(0,-4,6);
   a.fillStyle(0xb57439).fillRoundedRect(-9,-3,18,9,3).strokeRoundedRect(-9,-3,18,9,3);
   a.fillStyle(gold).fillRect(-8,-1,16,1).fillRect(-7,2,14,1);
   for(const x of [-6,0,6]){
    const y=x?-4:-6;
    a.fillStyle(0x235d47).fillCircle(x,y,4).fillStyle(x?cream:0xf28462).fillCircle(x,y,3).fillStyle(0xbc682b).fillCircle(x,y,1.3);
   }
   b.lineStyle(2,0x214533).lineBetween(0,3,0,-7);
   b.fillStyle(0x568641).fillEllipse(-2,-2,5,3).fillEllipse(2,0,5,3);
   for(let i=0;i<5;i++)b.fillStyle(0xffdf83).fillCircle(Math.cos(i*1.257)*3,-8+Math.sin(i*1.257)*3,2.4);
   b.fillStyle(0x943d24).fillCircle(0,-8,2.4);
  }
 }
 update(x:number,y:number,time:number,animate:boolean){
  const {image,tool,hand,id}=this;
  const dx=x-image.x,dy=y-image.y,d2=dx*dx+dy*dy;
  this.attentive=d2<(this.attentive?104:88)**2;
  const side=this.facing==='east'||this.facing==='west';
  const facing:Facing=!this.attentive?'south':d2<36?this.facing:
   Math.abs(dx)>Math.abs(dy)*(side?.90:1.22)?dx>0?'east':'west':dy>0?'south':'north';
  if(facing!==this.facing){
   this.facing=facing;
   image.setFrame(residentFrame(facing,0));
  }
  // Turn the tools away with the hands. Keep the face and both feet clear.
  const back=facing==='north',sign=facing==='west'?-1:1;
  const offset=facing==='south'?0:sign*8;
  tool.setVisible(!back).setPosition(image.x+offset-(id==='clerk'?0:sign*6),image.y-20);
  hand.setVisible(!back);
  if(back)return;
  const beat=animate?Math.sin(time/340+image.x):0;
  if(id==='clerk'){
   const writing=this.attentive?0:beat;
   hand.setPosition(tool.x+sign*(5+writing*3),tool.y+writing).setScale(sign,1).setRotation(sign*writing*.18);
  }else{
   const lift=this.attentive?1:animate?Math.max(0,Math.sin(time/835+image.x))**4:0;
   hand.setPosition(image.x+sign*(9+lift*5),image.y-20-lift*(id==='caretaker'?4:8)+beat).setRotation(sign*(.26-.5*lift));
  }
 }
}
