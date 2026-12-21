import type Phaser from 'phaser';
import {TILE,type Point} from '../game/world.ts';
import {fall,inReach,lift,type Rally} from '../game/orchard-volley.ts';

const px=(v:number)=>(v+.5)*TILE;
const ink=0x362738,honey=0xffcf63;
export class OrchardBat{
 private g:Phaser.GameObjects.Graphics;
 private apple={x:0,y:0};
 constructor(scene:Phaser.Scene){
  this.g=scene.add.graphics().setDepth(90000);
 }
 destroy(){this.g.destroy();}
 hits(p:Point,zoom:number){return Math.hypot(p.x-this.apple.x,p.y-this.apple.y)*zoom<=25;}
 paint(r:Rally,feet:Point,time:number,motion:boolean){
  const g=this.g.clear(),x=px(104),y=px(45),side=Math.sign(r.target.x-104);
  const bob=motion?Math.sin(time/85):0;
  const ready=inReach(r,feet)&&!r.cooldown;
  const flying=r.phase==='fall',back=r.phase==='return';
  const u=flying?r.ms/fall:back?(r.contact??1)*Math.max(0,1-r.ms/370):r.phase==='drop'?1:0;
  const hit=back&&r.ms>=370?Math.sin((r.ms-370)/370*Math.PI):0;
  const bx=x-side*(18+hit*9),by=y-77+bob*2-hit*7;
  const oval=(x:number,y:number,w:number,h:number,c:number)=>{
   g.fillStyle(c).fillEllipse(x,y,w,h).lineStyle(1.6,ink).strokeEllipse(x,y,w,h);
  };
  const tri=(a:number,b:number,c:number,d:number,e:number,f:number,color:number)=>{
   g.fillStyle(color).fillTriangle(a,b,c,d,e,f).lineStyle(1.5,ink).strokeTriangle(a,b,c,d,e,f);
  };
  // Russet ears and a plum cape. Raise the throwing wing as a directional tell.
  for(const s of [-1,1]){
   const tip=by-7-bob*5-(r.phase==='lift'&&s===side?12*r.ms/lift:0);
   tri(bx+6*s,by-1,bx+32*s,tip,bx+23*s,by+7,0x725280);
   tri(bx+6*s,by-1,bx+23*s,by+7,bx+11*s,by+12,0x503b66);
   g.lineStyle(2,0xb48194).lineBetween(bx+10*s,by-2,bx+29*s,tip+1);
   tri(bx+5*s,by-6,bx+15*s,by-18,bx+13*s,by,0xe2946f);
  }
  oval(bx,by+5,22,24,0x68405b);
  oval(bx,by,28,22,0xa35648);
  g.fillStyle(0xffcb85).fillEllipse(bx,by+4,18,10);
  for(const s of [-1,1]){
   const ex=bx+s*7;
   if(hit)g.lineStyle(2,ink).lineBetween(ex-2,by,ex+2,by-2).lineBetween(ex+2,by-2,ex-2,by-4);
   else g.fillStyle(ink).fillCircle(ex,by-2,3.5).fillStyle(0xfffada).fillCircle(ex+1,by-3,1.4);
  }
  g.fillStyle(ink).fillTriangle(bx-3,by+2,bx+3,by+2,bx,by+5);
  for(let i=0;i<3;i++)oval(bx+(i-1)*10,by+19,8,8,i<r.hits?honey:0x483547);
  // The throwing arc crosses the basket on the inside of the catcher's arm.
  const ax=bx+(px(r.target.x)-bx)*u;
  const ay=by+14+(y-19-by-14)*u-39*Math.sin(Math.PI*u);
  this.apple={x:ax,y:ay};
  g.fillStyle(ink,.29).fillEllipse(ax,y,18+u*6,6);
  if(r.phase==='drop'||hit){
   const dx=hit?bx:ax,dy=hit?by:y,t=hit?hit:Math.min(1,r.ms/490);
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    g.fillStyle(hit?honey:0xef5538,hit?1:1-t).fillCircle(dx+Math.cos(a)*(17+t*15),dy+Math.sin(a)*(13+t*11),3);
   }
  }else{
   if(ready)g.lineStyle(3,honey).strokeCircle(ax,ay,16).lineStyle(1,0xfffbe2).strokeCircle(ax,ay,19);
   oval(ax,ay,19,18,0xe64737);
   g.fillStyle(0xff9058).fillCircle(ax-3,ay-3,5).fillStyle(0xfff9ce).fillCircle(ax-4,ay-4,2);
   g.lineStyle(2,ink).lineBetween(ax,ay-6,ax+2,ay-13);
   oval(ax+5,ay-11,9,5,0x91b842);
  }
  const a=px(feet.x),b=px(feet.y)-17;
  const stroke=back?Math.min(1,r.ms/240):r.cooldown?1-r.cooldown/510:0;
  const reach=back&&stroke<1?Math.sin(Math.PI*stroke):0;
  const cx=a-side*(18-36*stroke)*(1-reach)+(ax-a)*reach;
  const cy=b-17*Math.sin(Math.PI*stroke)+(ay-b)*reach*.58;
  if(stroke&&stroke<1)g.lineStyle(4,0xfff6b2,.86).beginPath().arc(a,b,23,Math.PI,2*Math.PI).strokePath();
  oval(cx,cy,24,14,0xd48a46);
  g.lineStyle(3,ink).lineBetween(cx-13,cy-4,cx+13,cy-4);
  g.lineStyle(2,honey).lineBetween(cx-11,cy-3,cx+11,cy-3);
 }
}
