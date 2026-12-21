import type Phaser from 'phaser';
import type {Point} from '../game/world.ts';

// One reusable text object per combatant. Keep the contact anchored to the ground.
export class HitLabel{
 private readonly camera:Phaser.Cameras.Scene2D.Camera;
 private readonly text:Phaser.GameObjects.Text;
 private anchor:Point={x:0,y:0};
 private start=-Infinity;
 constructor(scene:Phaser.Scene){
  this.camera=scene.cameras.main;
  this.text=scene.add.text(0,0,'',{fontFamily:'Georgia',fontSize:'18px',fontStyle:'bold',stroke:'#182635',strokeThickness:4})
   .setOrigin(.5).setDepth(4000).setVisible(false);
 }
 clear(){this.start=-Infinity;this.text.setVisible(false);}
 show(at:number,anchor:Point,message:string,color:string){
  this.anchor=anchor;this.start=at;
  this.text.setText(message).setColor(color);
 }
 paint(now:number,reduced:boolean){
  const age=now-this.start;
  if(age<0||age>=1100){if(this.text.visible)this.clear();return;}
  // Keep the whole result visible on a short playfield. The world
  // anchor remains unchanged when scrolling or resizing mid-contact.
  const view=this.camera.worldView;
  const dx=this.text.width/2+4,dy=this.text.height/2+4;
  const x=Math.max(view.left+dx,Math.min(view.right-dx,this.anchor.x));
  const y=Math.max(view.top+dy,Math.min(view.bottom-dy,this.anchor.y-(reduced?0:age/42)));
  this.text.setVisible(true).setPosition(x,y)
   .setAlpha(reduced?1:Math.min(1,(1100-age)/240));
 }
}
