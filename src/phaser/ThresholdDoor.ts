import type Phaser from 'phaser';
import {approach} from '../game/door-approach.ts';
import {TILE,type Point} from '../game/world.ts';

// The trim stays on the facade. A small number of cached poses move
// the handle and swing only the leaf into a lantern-lit interior.
const key='threshold-leaf-';
function bake(scene:Phaser.Scene,i:number){
 if(scene.textures.exists(key+i))return;
 const t=scene.textures.createCanvas(key+i,112,164);
 if(!t)return;
 const c=t.context;
 c.scale(2,2);c.translate(9,5);
 const fill=(x:number,y:number,w:number,h:number,color:string|CanvasGradient)=>{
  c.fillStyle=color;c.fillRect(x,y,w,h);
 };
 const progress=i/10;
 const angle=Math.max(0,(progress-.18)/.82)*1.35;
 const gain=1-Math.cos(angle);
 const width=38*Math.cos(angle);
 const warm=c.createLinearGradient(0,0,0,71);
 warm.addColorStop(0,'#382431');warm.addColorStop(.56,'#a0522d');warm.addColorStop(1,'#ffe4a1');
 fill(0,0,38,71,warm);
 // A shelf of bottles, a pool of warm light, and receding plank seams.
 fill(2,31,35,4,'#54302a');fill(2,31,35,1,'#fbbe63');
 for(let j=0;j<4;j++){
  const x=7+j*8;
  fill(x,22+j%2*3,5,9-j%2*3,'#3f4d40');
  fill(x+1,19+j%2*3,3,4,'#516654');
  fill(x+1,24+j%2*3,1,3,'#fdd580');
 }
 for(const y of [50,55,62])fill(1,y,36,1,'#865231');
 c.save();c.beginPath();c.moveTo(0,0);c.lineTo(width,7*gain);c.lineTo(width,71-11*gain);c.lineTo(0,71);c.closePath();c.clip();
 c.scale(width/38,1);
 const sea=c.createLinearGradient(0,0,38,0);
 sea.addColorStop(0,'#253337');sea.addColorStop(.38,'#40635a');sea.addColorStop(1,'#1c383c');
 fill(0,0,38,71,sea);
 for(let j=1;j<=4;j++)fill(j*7,0,1,71,'#1c3134');
 fill(6,6+gain*3,26,21,'#472f28');fill(8,8+gain*3,22,17,'#ffdd82');
 fill(18,8+gain*3,2,17,'#795138');fill(8,16+gain*3,22,2,'#795138');
 fill(34,0,4,71,'#18292b');fill(33,0,1,71,'#d29e60');
 c.translate(30,54-9*gain);c.rotate(-.55*Math.sin(Math.min(1,progress/.35)*Math.PI));
 fill(-9,-2,11,5,'#442d25');fill(-8,-1,10,3,'#ffc564');fill(-7,-1,7,1,'#fff8b0');
 c.restore();t.refresh();
}
export class ThresholdDoor{
 private leaf:Phaser.GameObjects.Image;
 private light:Phaser.GameObjects.Graphics;
 private door:Point;
 private last=-1;
 opening=0;
 animating=false;
 constructor(scene:Phaser.Scene,x:number,y:number,depth:number){
  for(let i=0;i<=10;i++)bake(scene,i);
  this.door={x:x/TILE-.5,y:y/TILE-.5};
  this.leaf=scene.add.image(x-28,y-76,key+0).setScale(.5).setOrigin(0).setDepth(depth+.2).setVisible(false);
  this.light=scene.add.graphics().setPosition(x,y).setDepth(depth+.1).setVisible(false);
  for(let j=0;j<12;j++){
   this.light.fillStyle(0xffce69,.052).fillEllipse(5,10,87-j*4,42-j*2);
  }
  this.light.fillStyle(0xffed94,.32).fillTriangle(-14,0,18,0,32,31);
 }
 update(p:Point,delta:number,reduced:boolean){
  const {warm,opening}=approach(p,this.door,this.opening,delta,reduced);
  this.opening=opening;this.animating=opening>0&&opening<1;
  const i=Math.round(10*opening);
  if(this.last!==i){
   this.last=i;
   this.leaf.setTexture(key+i).setVisible(i>0);
   this.light.setVisible(i>0).setAlpha(opening);
  }
  return warm;
 }
}
