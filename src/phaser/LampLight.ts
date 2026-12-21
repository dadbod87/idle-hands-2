import type Phaser from 'phaser';
import {cuts,type Lamp} from '../game/moon-mica.ts';

// One neutral pool of light per game, tinted at the point of use. The lamp
// and all furniture stay in front of this layer. The small stencil is drawn
// separately so refitting a cut does not allocate another floor texture.
const textureKey='brass-lantern-spill';
function spill(scene:Phaser.Scene){
 if(scene.textures.exists(textureKey))return true;
 const texture=scene.textures.createCanvas(textureKey,256,160);
 if(!texture)return false;
 const c=texture.context;
 c.translate(128,80);c.scale(1,.625);
 const pool=c.createRadialGradient(0,0,5,0,0,123);
 pool.addColorStop(0,'#ffffffd0');pool.addColorStop(.36,'#ffffff99');
 pool.addColorStop(.77,'#ffffff35');pool.addColorStop(1,'#ffffff00');
 c.fillStyle=pool;c.fillRect(-128,-128,256,256);
 c.fillStyle='#ffffff24';
 for(let i=0;i<6;i++){
  c.rotate(Math.PI/3);
  c.beginPath();c.moveTo(20,-5);c.lineTo(86,-24);c.lineTo(107,0);c.lineTo(86,24);c.lineTo(20,5);c.fill();
 }
 texture.refresh();
 return true;
}

export class LampLight{
 private pool?:Phaser.GameObjects.Image;
 private fish?:Phaser.GameObjects.Graphics;
 private scene:Phaser.Scene;
 private active=false;
 private last=-1;
 constructor(scene:Phaser.Scene){this.scene=scene;}
 fit(lamp:Lamp|null,x:number,y:number){
  this.active=lamp?.cut==='sunscale';
  this.fish?.setVisible(this.active);
  this.pool?.setVisible(!!lamp);
  if(!lamp||!spill(this.scene))return;
  const color=cuts[lamp.cut].color;
  this.pool??=this.scene.add.image(x+37,y+61,textureKey).setDepth(-980);
  this.pool.setTint(parseInt(color.slice(1),16)).setBlendMode('ADD');
  if(this.active)this.fish??=this.scene.add.graphics().setPosition(x+62,y+68).setDepth(-979);
  this.last=-1;
 }
 update(ms:number,animate:boolean,minute:number){
  if(!this.pool?.visible)return;
  const night=minute<360||minute>=1080;
  const frame=animate?Math.floor(ms/90):0;
  const key=frame*2+Number(night);
  if(key===this.last)return;
  this.last=key;
  const t=frame*.12;
  this.pool.setAlpha((night?.48:.26)+.018*Math.sin(t)+.009*Math.sin(t*2.7));
  if(!this.active||!this.fish)return;
  const pen=this.fish.clear();
  const x=Math.sin(t*.47)*21,y=Math.cos(t*.47)*9;
  const d=Math.cos(t*.47),tail=Math.sin(t*2.3)*3;
  const size=6+Math.abs(d)*17;
  pen.fillStyle(0xfff5af,night?.76:.58)
   .fillTriangle(x-7*d,y,x-20*d,y-7+tail,x-20*d,y+7+tail)
   .fillEllipse(x,y,size,11);
  pen.fillStyle(0x98451f,.7).fillCircle(x+6*d,y-1,1.5);
  for(let i=0;i<3;i++){
   const p=(t*.39+i/3)%1;
   pen.lineStyle(1.4,0xfff7ce,.82*(1-p)).strokeCircle(x+14*d+Math.sin(i+t)*3,y-3-p*18,1+p*3);
  }
 }
}
