import type Phaser from 'phaser';
import {deck,fordSurface,waterline} from '../game/inkwood-ford.ts';

type Ripple={x:number;y:number;at:number};
export class FordCurrent{
 private ink:Phaser.GameObjects.Graphics;
 private rings:Ripple[]=[];
 private last=-1;
 private lastX=0;
 private lastY=0;
 private wet=false;
 constructor(scene:Phaser.Scene){
  this.ink=scene.add.graphics().setDepth(-2.4);
 }
 get activity(){return {frame:this.last,rings:this.rings.length,wet:this.wet};}
 update(ms:number,enabled:boolean,bottom:number,x:number,y:number){
  const frame=Math.floor(ms/70);
  if(!enabled||bottom<deck.top){
   if(this.last!==-1)this.ink.clear();
   this.last=-1;this.wet=false;this.rings.length=0;
   return;
  }
  const wet=fordSurface(x,y)==='pool';
  if(wet&&(!this.wet||Math.hypot(x-this.lastX,y-this.lastY)>30)){
   this.lastX=x;this.lastY=y;
   if(this.rings.length>=4)this.rings.shift();
   this.rings.push({x,y,at:ms});
  }
  this.wet=wet;
  if(this.last===frame)return;
  this.last=frame;
  const g=this.ink.clear(),t=frame*.07;
  for(const side of [-1,1]){
   // Short glints run through the reflected lamp, never across the planks.
   for(let i=0;i<7;i++){
    const phase=t*3.7-i*1.4+side;
    const px=deck.x+side*64+Math.sin(phase)*4;
    g.fillStyle(0xffe494,.37+.21*Math.sin(phase)).fillEllipse(px,798+i*5,13+7*Math.cos(phase),1.7);
   }
   // Draw a fallen leaf travelling downstream, disappearing under the deck.
   const cycle=(t/7+(side===1?.26:0))%1;
   const u=side===1?cycle:1-cycle;
   const px=deck.x+side*(59+u*119),py=811+Math.sin(t*2+side)*3;
   const fade=Math.min(1,cycle*10,(1-cycle)*10);
   g.fillStyle(0x153743,.8*fade).fillEllipse(px+1,py+2,14,4);
   g.fillStyle(0xe5a247,fade).fillTriangle(px-7,py,px+2,py-4,px+7,py);
   g.fillStyle(0x994c31,fade).fillTriangle(px-7,py,px+2,py+2,px+7,py);
   g.lineStyle(1,0xd4e9c7,.72*fade).lineBetween(px-7,py,px-14,py-1);
   for(let i=0;i<6;i++){
    const x0=deck.x+side*(82+21*i)+Math.sin(t*1.4+i)*5;
    const y0=waterline(x0)+14+Math.sin(t*2.2+i*2)*3;
    g.lineStyle(1.6,0xbcf5df,.3+.2*Math.sin(t*2+i)).lineBetween(x0,y0,x0+10,y0-.8);
   }
  }
  while(this.rings.length&&ms-this.rings[0].at>=670)this.rings.shift();
  for(const ring of this.rings){
   const age=(ms-ring.at)/670;
   const width=12+age*36;
   g.lineStyle(2,0xc5ffee,.88*(1-age)).strokeEllipse(ring.x+age*5,ring.y,width,width*.37,20);
  }
 }
}
