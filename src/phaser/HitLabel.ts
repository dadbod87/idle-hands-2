import type Phaser from 'phaser';
import type {Point} from '../game/world.ts';

// One reusable text object per combatant. Keep the contact anchored to the ground.
export class HitLabel{
 private readonly text:Phaser.GameObjects.Text;
 private anchor:Point={x:0,y:0};
 private start=-Infinity;
 constructor(scene:Phaser.Scene){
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
  this.text.setVisible(true).setPosition(this.anchor.x,this.anchor.y-(reduced?0:age/42))
   .setAlpha(reduced?1:Math.min(1,(1100-age)/240));
 }
}
