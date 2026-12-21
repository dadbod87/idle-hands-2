import type Phaser from 'phaser';
import {TILE,type Point} from '../game/world.ts';
import {QuayFlock} from '../game/quay-gulls.ts';

const key='quay-gulls';
function plumage(scene:Phaser.Scene){
 if(scene.textures.exists(key))return;
 const sheet=scene.textures.createCanvas(key,400,80);
 if(!sheet)return;
 const c=sheet.getContext();
 const ink='#343439',white='#fff4d6',grey='#96b5b6';
 c.scale(2,2);c.lineWidth=1.3;c.lineJoin='round';c.lineCap='round';
 const shape=(fill:string)=>{c.fillStyle=fill;c.fill();c.strokeStyle=ink;c.stroke()};
 function oval(x:number,y:number,a:number,b:number,fill:string){
  c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);shape(fill);
 }
 function wing(frame:number,far=false){
  const bend=[0,0,-15,-6,6][frame],tip=[0,0,-18,0,11][frame];
  c.beginPath();c.moveTo(1,-8);
  c.quadraticCurveTo(-3,-9+bend,-8,-7+bend);
  c.lineTo(-16,-7+tip);c.lineTo(-10,-2+tip);c.quadraticCurveTo(-8,-2+bend,-2,-5);
  shape(far?grey:white);
  c.beginPath();c.moveTo(-16,-7+tip);c.lineTo(-10,-2+tip);c.lineTo(-9,-6+tip);shape(ink);
 }
 for(let frame=0;frame<5;frame++){
  c.save();c.translate(frame*40+20,27);
  if(frame>=2){c.save();c.scale(-.87,.88);wing(frame,true);c.restore();}
  else for(const u of [-3,2]){
   c.beginPath();c.moveTo(u,-4);c.lineTo(u,0);c.lineTo(u+2,0);c.strokeStyle='#a55427';c.stroke();
  }
  c.beginPath();c.moveTo(-4,-9);c.lineTo(-13,-10);c.lineTo(-6,-5);shape(grey);
  oval(-1,-7,8,4.4,white);
  c.save();c.translate(5,-8);if(frame===1)c.rotate(1.08);
  c.beginPath();c.moveTo(4,-5);c.lineTo(10,-3);c.lineTo(4,-2);shape('#ef9d32');
  oval(2,-4,4.5,5,white);oval(3,-5,.65,.7,ink);
  c.restore();
  if(frame>=2)wing(frame);
  else{
   c.beginPath();c.moveTo(1,-9);c.quadraticCurveTo(-4,-11,-10,-8);
   c.quadraticCurveTo(-4,-3,1,-7);shape(grey);
  }
  c.restore();
  sheet.add(frame,0,frame*80,0,80,80);
 }
 sheet.refresh();
}
export class QuayGulls{
 private flock=new QuayFlock();
 private birds;
 private still=false;
 get state(){return this.flock.state}
 constructor(scene:Phaser.Scene){
  plumage(scene);
  this.birds=([0,1] as const).map(i=>({
   i,shadow:scene.add.ellipse(0,0,21,5,0x3a3324,.24).setDepth(-2),
   gull:scene.add.image(0,0,key,0).setOrigin(.5,27/40).setScale(i?.41:.48),
  }));
  this.paint(790);
 }
 private paint(ms:number){
  for(const {i,gull,shadow} of this.birds){
   const p=this.flock.pose(i,ms),x=(p.x+.5)*TILE,y=(p.y+.5)*TILE;
   shadow.setPosition(x,y).setAlpha(.24-p.lift*.003);
   gull.setPosition(x,y-p.lift).setFlipX(p.left);
   if(gull.frame.name!==String(p.frame))gull.setFrame(p.frame);
   const depth=y+(p.lift>6?120:0);
   if(gull.depth!==depth)gull.setDepth(depth);
  }
 }
 update(ms:number,feet:Point,moving:boolean,animate:boolean){
  if(!animate){
   if(!this.still){this.flock=new QuayFlock();this.paint(790);this.still=true;}
   return false;
  }
  this.still=false;
  if(Math.abs(feet.x-22)>28||Math.abs(feet.y-25)>20)return false;
  const lift=this.flock.update(ms,feet,moving);
  this.paint(ms);
  return lift;
 }
}
