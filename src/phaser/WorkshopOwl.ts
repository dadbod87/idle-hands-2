import type Phaser from 'phaser';
import type {WorkshopState} from '../game/live-workshop.ts';

type Order=WorkshopState['job'];

// Ledgerwick's shift supervisor. Read the confirmed order only. The dial
// never settles work and an arrival with an old order never rings again.
export function dialStep(job:Order,now:number){
 if(!job)return -1;
 if(now>=job.readyAt)return 60;
 const span=Math.max(1,job.readyAt-job.startedAt);
 return Math.max(0,Math.min(59,Math.floor((now-job.startedAt)*60/span)));
}

export class WorkshopOwl{
 private face:Phaser.GameObjects.Graphics;
 private tag:Phaser.GameObjects.Text;
 private order:Order=null;
 private announced=false;
 private step=-1;
 private lift=0;
 private lastLift=-1;
 constructor(scene:Phaser.Scene,x:number,y:number,depth:number){
  this.face=scene.add.graphics().setPosition(x,y).setDepth(depth).setVisible(false);
  this.tag=scene.add.text(x,y+22,'Ready',{fontFamily:'Georgia',fontSize:12,fontStyle:'bold',
   color:'#3f2b1d',backgroundColor:'#ffdc80',padding:{x:5,y:2}})
   .setOrigin(.5,.5).setDepth(depth+.1).setVisible(false);
 }
 get progress(){return this.step;}
 update(job:Order,now:number,delta:number,motion:boolean,opacity:number){
  const step=dialStep(job,now);
  const finished=step===60;
  const same=job?.startedAt===this.order?.startedAt&&job?.readyAt===this.order?.readyAt&&
   job?.recipe===this.order?.recipe;
  if(!same)this.announced=false;
  const ring=finished&&same&&!this.announced;
  // Server time estimates can move backward on reconnect.
  if(finished)this.announced=true;
  this.order=job;
  if(this.face.alpha!==opacity){
   this.face.setAlpha(opacity);this.tag.setAlpha(opacity);
  }
  if(ring&&motion)this.lift=620;
  if(!finished||!motion)this.lift=0;
  this.lift=Math.max(0,this.lift-Math.min(60,delta));
  const wing=Math.round(Math.sin(Math.PI*this.lift/620)*12);
  if(step===this.step&&this.lastLift===wing)return false;
  this.lastLift=wing;this.step=step;
  this.face.clear().setVisible(step>=0);
  this.tag.setVisible(finished);
  if(step>=0)this.paint(wing);
  return ring;
 }
 private paint(wing:number){
  const g=this.face,ink=0x302e27,gold=0xffce6b,ready=this.step===60;
  g.fillStyle(ink).fillRoundedRect(-23,-14,46,35,5);
  g.fillStyle(0x956147).fillRoundedRect(-21,-12,42,31,4);
  g.fillStyle(0x182128,.35).fillEllipse(3,17,57,15);
  if(ready)for(let r=42;r>15;r-=4)g.fillStyle(0xffcf56,.068).fillCircle(0,-1,r);
  for(const side of [-1,1]){
   const tilt=-side*(ready?.8+wing*.04:.24);
   g.save().translateCanvas(14*side,-6).rotateCanvas(tilt);
   g.fillStyle(ink).fillRoundedRect(-7,-4,15,26,7);
   g.fillStyle(0x32716a).fillRoundedRect(-5,-3,11,22,5);
   for(let i=0;i<3;i++)g.lineStyle(1.7,i===0?gold:0x79ada0).lineBetween(-4,4+i*4,5,7+i*4);
   g.restore();
  }
  g.fillStyle(ink).fillCircle(0,0,19);
  g.fillStyle(0xaf6239).fillCircle(0,0,17);
  g.fillStyle(gold).fillCircle(0,-1,15);
  g.fillStyle(0x203d3a).fillCircle(0,-1,13);
  for(const side of [-1,1]){
   g.fillStyle(ink).fillTriangle(side*16,-21,side*14,-8,side*3,-14);
   g.fillStyle(0xc07748).fillTriangle(side*14,-18,side*13,-11,side*7,-14);
  }
  if(!ready){
   const end=-Math.PI/2+Math.PI*2*this.step/60;
   if(this.step)g.lineStyle(3,0x89dca8).beginPath().arc(0,-1,10,-Math.PI/2,end).strokePath();
   g.lineStyle(2.5,0xffefb6).lineBetween(0,-1,Math.cos(end)*10,Math.sin(end)*10-1);
   g.fillStyle(gold).fillCircle(0,-1,3);
   return;
  }
  for(const side of [-1,1]){
   const x=side*6;
   g.fillStyle(0xffefc0).fillCircle(x,-4,6);
   g.fillStyle(ink).fillCircle(x,-3,3.3);
   g.fillStyle(0xffffff).fillCircle(x-1,-4,1.1);
   g.fillStyle(gold).fillRoundedRect(side*10-4,11,8,5,2);
   const sx=side*32;
   g.fillStyle(0xffeea2).fillTriangle(sx,-22,sx-2,-15,sx+2,-15).fillTriangle(sx,-9,sx-2,-15,sx+2,-15);
   g.fillRect(sx-5,-16,10,2);
  }
  g.fillStyle(0xf6a340).fillTriangle(-4,1,4,1,0,7);
 }
}
