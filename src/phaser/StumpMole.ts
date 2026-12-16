import type Phaser from 'phaser';
import {drawBurrow} from '../art/toll-mole.ts';
import {beginBurrow} from '../game/toll-mole.ts';
import {TILE} from '../game/world.ts';

// This burrow sits at the foot of the existing stump. Keep its interaction
// and route on the same landmark even while the mole looks around.
export class StumpMole{
 private readonly image:Phaser.GameObjects.Image;
 constructor(scene:Phaser.Scene,point:{x:number;y:number}){
  const key='toll-mole-stump',width=216,height=118;
  if(!scene.textures.exists(key)){
   const sheet=scene.textures.createCanvas(key,width*4,height)!;
   for(let i=0;i<4;i++){
    const c=sheet.context;
    c.save();c.translate(i*width-42,17);
    drawBurrow(c,beginBurrow(i),[0,.6,1,.25][i],true);
    c.restore();sheet.add(String(i),0,i*width,0,width,height);
   }
   sheet.refresh();
  }
  const y=point.y*TILE;
  this.image=scene.add.image((point.x+.5)*TILE-29,y+7,key,'0')
   .setOrigin(.5,.9).setScale(.32).setDepth(y-.7*TILE);
 }
 update(ms:number,animate:boolean){
  const beat=animate?ms%5100:0;
  const frame=beat<2850?'0':beat<3040?'1':beat<3820?'2':beat<4210?'3':'0';
  if(frame!==this.image.frame.name)this.image.setFrame(frame);
 }
 hit(point:{x:number;y:number}){
  return this.image.visible&&Math.hypot((point.x-this.image.x)/21,(point.y-this.image.y+17)/17)<=1;
 }
 destroy(){this.image.destroy();}
}
