import type Phaser from 'phaser';
import {northbound,approach,allotmentArt,boardingArt,joineryArt} from '../game/door-approach.ts';
import {TILE,type Point} from '../game/world.ts';

// The trim stays on the facade. A small number of cached poses move
// the handle and swing only the leaf into a lantern-lit interior.
type Interior='garden'|'workshop'|'lodging';
const prefix=(kind:Interior)=>'threshold-'+kind+'-';
function bake(scene:Phaser.Scene,i:number,kind:Interior){
 const key=prefix(kind);
 if(scene.textures.exists(key+i))return;
 const pixels=kind==='workshop'?164:108;
 const t=scene.textures.createCanvas(key+i,112,pixels);
 if(!t)return;
 const c=t.context;
 c.scale(2,2*pixels/164);c.translate(9,5);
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
 if(kind==='lodging'){
  // A turned-down quilt and the brass end of the bed.
  fill(3,21,32,20,'#4b2c27');fill(4,18,28,8,'#fff1c1');
  fill(3,24,30,12,'#45645f');fill(4,25,27,2,'#8dc5ac');
  for(let j=0;j<4;j++)fill(5+j*7,24,2,12,'#d69852');
  fill(30,16,4,25,'#97602d');fill(29,14,6,5,'#ffca60');
 }else{
 fill(2,31,35,4,'#54302a');fill(2,31,35,1,'#fbbe63');
 for(let j=0;j<4;j++){
  const x=7+j*8;
  fill(x,22+j%2*3,5,9-j%2*3,'#3f4d40');
  fill(x+1,19+j%2*3,3,4,'#516654');
  fill(x+1,24+j%2*3,1,3,'#fdd580');
 }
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
// Two short leaves swing away under the climbing roses. Each hinge stays
// planted at the inner edge of its post. Only the free ends recede.
function gatePose(scene:Phaser.Scene,i:number){
 const key=prefix('garden')+i;
 if(scene.textures.exists(key))return;
 const texture=scene.textures.createCanvas(key,112,136);
 if(!texture)return;
 const c=texture.context;
 c.scale(2,2);c.translate(28,59);
 const angle=i*Math.PI/21,reach=Math.cos(angle),rise=Math.sin(angle);
 for(const side of [-1,1]){
  c.save();c.translate(22*side,0);c.scale(-side,1);
  c.fillStyle='#332f2555';c.beginPath();c.moveTo(0,-3);
  c.lineTo(22*reach,-3-rise*12);c.lineTo(22*reach+3,4-rise*12);c.lineTo(1,5);c.fill();
  c.transform(.14+.86*reach,-.54*rise,0,1,0,0);
  for(let j=0;j<3;j++){
   const x=j*7,h=[38,34,33][j];
   c.beginPath();c.moveTo(x,-4);c.lineTo(x,-h);c.lineTo(x+3.5,-h-4);
   c.lineTo(x+7,-h);c.lineTo(x+7,-4);c.closePath();
   c.fillStyle=['#387063','#487e69','#427267'][j];c.fill();
   c.lineWidth=1.5;c.strokeStyle='#273b36';c.stroke();
   c.fillStyle='#abd194';c.fillRect(x+1,-h,1,h-7);
   c.fillStyle='#244c46';c.fillRect(x+5,-h,1,h-5);
  }
  for(const y of [-29,-13]){
   c.fillStyle='#332f27';c.fillRect(-2,y,24,6);
   c.fillStyle='#a76a3e';c.fillRect(-2,y+1,23,3);
   c.fillStyle='#ffd588';c.fillRect(-2,y+1,23,1);
   for(const x of [2,16])c.fillRect(x,y+2,2,2);
  }
  c.fillStyle='#573a26';c.beginPath();c.arc(18,-21,4,0,2*Math.PI);c.fill();
  c.fillStyle='#e8a14c';c.beginPath();c.arc(18,-21.5,3,0,2*Math.PI);c.fill();
  c.fillStyle='#fff4aa';c.fillRect(16,-24,2,2);
  c.restore();
 }
 texture.refresh();
}
export class ThresholdDoor{
 private leaf?:Phaser.GameObjects.Image;
 private key:string;
 readonly art:typeof allotmentArt|typeof joineryArt|typeof boardingArt;
 warmed=false;
 private light:Phaser.GameObjects.Graphics;
 private door:Point;
 private last=-1;
 opening=0;
 animating=false;
 constructor(private scene:Phaser.Scene,x:number,y:number,depth:number,readonly kind:Interior){
  this.key=prefix(kind);
  this.art=kind==='garden'?allotmentArt:kind==='workshop'?joineryArt:boardingArt;
  this.door={x:x/TILE-.5,y:y/TILE-.5};

  this.light=scene.add.graphics().setPosition(x,y).setDepth(depth+.1).setVisible(false);
  if(kind==='garden'){
   gatePose(scene,0);
   this.leaf=scene.add.image(x,y-59,this.key+0).setOrigin(.5,0).setScale(.5).setDepth(depth-.1);
   this.last=0;
   return;
  }
  for(let j=0;j<12;j++){
   this.light.fillStyle(0xffce69,.052).fillEllipse(5,10,87-j*4,42-j*2);
  }
  this.light.fillStyle(0xffed94,.32).fillTriangle(-14,0,18,0,32,31);
 }
 ahead(p:Point,dx:number,dy:number,speed:number){
  return northbound(p,dx,dy,speed,this.door);
 }
 update(p:Point,delta:number,reduced:boolean){
  if(!this.opening&&(Math.abs(p.x-this.door.x)>3||Math.abs(p.y-this.door.y)>5))return false;
  const {warm,opening}=approach(p,this.door,this.opening,delta,reduced);
  this.opening=opening;this.animating=opening>0&&opening<1;
  const i=Math.round(10*opening);
  if(i&&!this.leaf){
   const {x,y,depth}=this.light;
   this.leaf=this.scene.add.image(x-28,y-(this.kind==='workshop'?76:50),'__WHITE').setScale(.5).setOrigin(0).setDepth(depth+.1);
  }
  if(this.leaf&&this.last!==i){
   if(this.kind==='garden'){
    gatePose(this.scene,i);
    this.leaf.setTexture(this.key+i);
    this.last=i;
    return warm;
   }
   if(i)bake(this.scene,i,this.kind);
   this.last=i;
   if(i)this.leaf.setTexture(this.key+i);
   this.leaf.setVisible(i>0);
   this.light.setVisible(i>0).setAlpha(opening);
  }
  return warm;
 }
}
