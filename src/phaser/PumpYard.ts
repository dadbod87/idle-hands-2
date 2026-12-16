import type Phaser from 'phaser';
import {springArch,springLane} from '../art/spring-yard.ts';
import {PUMPWORKS_FRONT} from '../game/pumpworks-room.ts';
import {TILE,type Point} from '../game/world.ts';

// Both sessions use the same approach. The spring project belongs only
// to solo characters. Keep two bounded textures per game, not per return.
export class PumpYard{
 private arch?:Phaser.GameObjects.Image;
 private steam?:Phaser.GameObjects.Graphics;
 private x=(PUMPWORKS_FRONT.x+.5)*TILE;
 private y=PUMPWORKS_FRONT.y*TILE;
 constructor(private scene:Phaser.Scene){}
 private sheet(key:string,w:number,h:number,paint:(c:CanvasRenderingContext2D)=>void){
  const scene=this.scene;
  if(!scene.textures.exists(key)){
   const t=scene.textures.createCanvas(key,2*w,2*h);
   if(!t)return;
   paint(t.context);t.refresh();
  }
  return scene.add.image(this.x,this.y,key).setOrigin(0).setDisplaySize(w,h);
 }
 paint(p:Point,reported:boolean,now:number,motion:boolean){
  const x=this.x,y=this.y,view=this.scene.cameras.main.worldView;
  // Include the first actor position before the camera catches up after
  // a doorway. Prepaint beyond the first visible part of the flagstones.
  if((view.bottom<y-270||view.top>y+172||view.right<x-205||view.left>x+475)&&
     (Math.abs(p.x-PUMPWORKS_FRONT.x)>14||Math.abs(p.y-PUMPWORKS_FRONT.y)>12))return;
  if(!this.arch){
   this.sheet('willow-walk',460,206,springLane)?.setPosition(x-98,y-112).setDepth(-959);
   this.arch=this.sheet('willow-pump-house',182,174,springArch)?.setPosition(x-91,y-157).setDepth(y);
   this.arch??=this.scene.add.image(x,y,'pumpworks-hatch').setOrigin(.5,.96).setDepth(y);
   this.steam=this.scene.add.graphics().setPosition(x-20,y-141).setDepth(y+.2);
  }
  const dx=Math.abs(p.x-PUMPWORKS_FRONT.x),dy=PUMPWORKS_FRONT.y-p.y;
  const fade=dx<2.28&&dy>.5&&dy<5.3;
  this.arch.setAlpha(fade?.25:1);
  const steam=this.steam!;
  steam.setVisible(reported&&motion&&!fade);
  if(!steam.visible)return;
  steam.clear();
  for(let i=0;i<4;i++){
   const u=(now/1960+i*.25)%1;
   steam.fillStyle(0xfff7e2,.46*Math.sin(Math.PI*u)).fillEllipse(18*u*u,-u*37,9+13*u,6+12*u);
  }
 }
}
