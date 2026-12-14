import type Phaser from 'phaser';
import {WAVE_VISIBLE_MS} from '../game/town-wave.ts';

// The wrist follows the confirmed presence deadline, even if the camera
// brings a resident into view halfway through a greeting.
export function wristAngle(remaining:number,reduced:boolean){
 if(reduced)return -.18;
 const t=Math.max(0,Math.min(1,1-remaining/WAVE_VISIBLE_MS));
 return -.18+.34*Math.sin(6*Math.PI*t)*Math.min(1,8*t,8*(1-t));
}

function glove(scene:Phaser.Scene){
 const key='town-greeting';
 if(!scene.textures.exists(key)){
  const tile=scene.textures.createCanvas(key,64,72);
  if(!tile)return;
  const c=tile.context;
  c.lineJoin='round';c.lineCap='round';c.lineWidth=4;
  const patch=(d:string,fill:string,edge?:string)=>{
   const p=new Path2D(d);c.fillStyle=fill;c.fill(p);
   if(edge){c.strokeStyle=edge;c.stroke(p);}
  };
  patch('M23 58Q14 50 9 34Q10 26 17 32L21 38L13 16Q13 7 20 11L27 28L24 8Q27 0 33 7L36 26L38 10Q42 3 47 11L45 31L50 21Q57 16 58 25L52 47Q50 54 45 58Z','#fff5c8','#3f392d');
  patch('M20 38Q40 48 47 32L52 28Q50 52 43 55L25 54Z','#ecb366');
  patch('M18 55L48 53L49 65L21 68Z','#32695b','#263d37');
  patch('M22 57L46 55L46 58L22 60Z','#ffde8c');
  tile.refresh();
 }
 return scene.add.image(0,0,key).setOrigin(.5,.9).setScale(.25);
}

export class TownGreetings{
 private icons:Phaser.GameObjects.Image[]=[];
 private count=0;
 private scene:Phaser.Scene;
 constructor(scene:Phaser.Scene){this.scene=scene;}
 paint(label:Phaser.GameObjects.Text,remaining:number,reduced:boolean){
  if(!label.visible)return;
  const icon=this.icons[this.count]??glove(this.scene);
  if(!icon)return;
  this.icons[this.count++]=icon;
  icon.setVisible(true).setPosition(label.x-label.width/2+13,label.y-label.height/2+7)
   .setRotation(wristAngle(remaining,reduced)).setDepth(label.depth+.1);
 }
 finish(){
  for(let i=this.count;i<this.icons.length;i++)this.icons[i].setVisible(false);
  this.count=0;
 }
}
