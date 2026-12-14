import type Phaser from 'phaser';
import type {Point} from '../../src/game/world.ts';

// Artwork uses the same 64 by 80 local coordinates and heel anchor as Devon.
// The knee swings out as the hips drop. The hand plants before the body lands.
export function seatedPose(ms:number,reduced=false){
 const t=reduced?1:Math.min(1,Math.max(ms/920,0));
 const fall=Math.min(1,t/.41);
 const drop=fall*fall;
 const land=Math.min(1,Math.max(0,(t-.41)/.59));
 const kick=Math.sin(Math.PI*Math.min(1,land*2))*(1-land);
 const hip=54+drop*12-kick*3;
 const head=22+drop*15+Math.sin(fall*Math.PI)*2-kick*2;
 const cap=1-Math.min(1,land*1.9);
 return {t,hip,head,drop,foot:69+drop*3-kick*5,knee:61-drop*3-kick*5,
  hand:54+Math.min(1,fall*1.32)*13,cap:head-3-cap*3-Math.sin(Math.PI*cap)*11,
  dust:4*land*(1-land),spread:land*22,done:t>=1};
}

type Ink=Phaser.GameObjects.Graphics;
export function drawSeated(g:Ink,pose:ReturnType<typeof seatedPose>){
 const {t,hip,head,drop,foot,knee,hand,cap,dust,spread}=pose;
 const ink=0x343c36,skin=0xbe8b6b,blue=0x69758c,gold=0xf8c263;
 const oval=(color:number,x:number,y:number,w:number,h:number)=>g.fillStyle(color,1).fillEllipse(x,y,w,h);
 const line=(color:number,size:number,x:number,y:number,u:number,v:number)=>g.lineStyle(size,color,1).lineBetween(x,y,u,v);
 const x=32-4*drop,y=hip-18;
 g.clear();
 g.fillStyle(0x23332b,.28).fillEllipse(32,73,31+drop*19,7);
 for(const s of [-1,1]){
  const palm=32+s*(12+10*drop);
  line(ink,10,x+10*s,y,palm,hand);
  line(0x8490a2,6,x+10*s,y,palm,hand);
  oval(ink,palm,hand,9,8);oval(skin,palm,hand,6,5);
 }
 oval(ink,31,hip-6,30,29);oval(blue,31,hip-7,26,25);
 line(0x4b5369,2,31,hip-16,31,hip);
 for(const offset of [5,10])oval(gold,31,y+offset,2.6,2.6);
 for(const s of [-1,1]){
  const ankle=32+s*(5+9*drop),joint=32+s*(5+4*drop);
  for(const [width,color] of [[10,ink],[6,0x52635a]] as const){
   line(color,width,32+s*5,hip,joint,knee);
   line(color,width,joint,knee,ankle,foot);
   oval(color,joint,knee,width,width);
  }
  oval(ink,ankle,foot,13,10);oval(0x684739,ankle,foot,10,7);
  line(0xc4a784,1.5,ankle-3,foot-1,ankle+3,foot-1);
  oval(ink,x+s*12,head+1,7,9);oval(skin,x+s*12,head+1,4,6);
 }
 oval(ink,x,head,27,27);oval(skin,x,head,24,24);
 for(const s of [-1,1])line(ink,2,x+s*3,head+1,x+s*7,head+2);
 oval(0x66392c,x,head+7,4,3);
 oval(ink,x,cap-5,30,19);oval(0x3c5f55,x,cap-5,26,16);
 line(0x769581,1.3,x-9,cap-9,x+2,cap-12);
 oval(gold,x+5,cap-6,5,5);
 line(ink,8,x-14,cap,x+14,cap+5*drop);
 line(0x89ab8b,5,x-14,cap,x+14,cap+5*drop);
 if(dust>0)for(const s of [-1,1])for(let i=0;i<3;i++){
  g.fillStyle(0xffe1ab,dust*.72).fillEllipse(32+s*(14+spread+i*3),71-i*4-spread*.24,(7+i)*dust,6*dust);
 }
 // The court's last star hangs above the hat when motion is reduced.
 for(let i=0;i<3;i++){
  const angle=t*Math.PI*2+i*Math.PI*2/3;
  const u=x+Math.cos(angle)*16,v=cap-20+Math.sin(angle)*4;
  line(ink,3,u-3,v,u+3,v);line(ink,3,u,v-3,u,v+3);
  line(gold,1.7,u-3,v,u+3,v);line(gold,1.7,u,v-3,u,v+3);
 }
}

export class Tumble{
 private start?:number;
 private settled=false;
 private ink:Ink;
 constructor(ink:Ink){this.ink=ink;ink.setVisible(false);}
 paint(down:boolean,at:number,feet:Point,reduced:boolean){
  if(!down){
   if(this.start!==undefined)this.ink.setVisible(false).clear();
   this.start=undefined;this.settled=false;return;
  }
  this.start??=at;
  if(this.settled)return;
  const pose=seatedPose(at-this.start,reduced);
  this.ink.setVisible(true).setScale(.9).setPosition(feet.x-28.8,feet.y-64.8).setDepth(feet.y+.02);
  drawSeated(this.ink,pose);
  this.settled=pose.done;
 }
}
