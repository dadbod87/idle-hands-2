import type Phaser from 'phaser';
import {TILE,type Point} from '../game/world.ts';
import {grips,ramReady,tension,pawTime,pullTime,type Ram} from '../game/hydraulic-ram.ts';

const px=(n:number)=>(n+.5)*TILE;
const ink=0x382632,cream=0xffefc3,gold=0xffbd46,teal=0x46e7d6;
export class HydraulicRam{
 private wool:Phaser.GameObjects.Graphics;
 private cord:Phaser.GameObjects.Graphics;
 private pulls:Point[]=[];
 pullAt(p:Point,zoom:number){
  return this.pulls.find(t=>Math.hypot(p.x-px(t.x),p.y-px(t.y)+8)*zoom<=23);
 }
 private center={x:0,y:0};
 constructor(scene:Phaser.Scene){
  this.wool=scene.add.graphics();
  this.cord=scene.add.graphics().setDepth(89999);
 }
 destroy(){this.cord.destroy();this.wool.destroy();}
 hit(p:Point,zoom:number){return Math.hypot(p.x-this.center.x,p.y-this.center.y)*zoom<29;}
 paint(r:Ram,p:Point,motion:boolean){
  const x=px(r.feet.x),y=px(r.feet.y),a=px(p.x),b=px(p.y)-22;
  const hold=r.phase==='hold',ready=ramReady(r,p),paw=r.phase==='paw',run=r.phase==='run';
  const tilt=hold?Math.max(-1,Math.min(1,tension(r,p))):0;
  const hop=motion?(run?Math.abs(Math.sin(r.ms*.015))*7:r.phase==='scout'?Math.abs(Math.sin(r.ms*.011))*3:
   r.phase==='pluck'?Math.max(0,Math.sin(r.ms*.006))*10:0):0;
  const g=this.wool.clear().setPosition(x,y).setDepth(y-.6);
  const h=this.cord.clear();
  this.center={x,y:y-20};
  const oval=(u:number,v:number,w:number,t:number,c:number)=>{
   g.fillStyle(c).fillEllipse(u,v,w,t).lineStyle(1.55,ink).strokeEllipse(u,v,w,t);
  };
  const line=(u:number,v:number,i:number,j:number,w:number,c:number)=>{
   g.lineStyle(w,c).lineBetween(u,v,i,j);
  };
  const cx=r.dir.x*8-tilt*4,cy=-27-hop;
  g.fillStyle(0x281d30,.24).fillEllipse(3,0,51,13);
  if(run||r.phase==='bump'){
   for(const k of [-1,0,1]){
    const sx=k*14*r.dir.y,sy=-15-k*14*r.dir.x;
    line(sx,sy,sx-r.dir.x*33,sy-r.dir.y*33,2,cream);
   }
  }
  for(const side of [-1,1]){
   const stamp=paw&&side<0&&motion?Math.max(0,Math.sin(r.ms*.027))*8:0;
   oval(side*11,-7-hop-stamp,10,14,0x654039);
   if(stamp>3)g.fillStyle(0xffe2af,.84).fillCircle(-20,-stamp,3).fillCircle(-26,-stamp*2,2);
  }
  oval(0,cy+3,46,35,0xab8174);
  for(let i=0;i<8;i++){
   const t=i*Math.PI/4,s=Math.sin(t);
   oval(Math.cos(t)*17,cy+s*12,19,17,s>.2?0xe2b980:cream);
  }
  g.fillStyle(0xffe7b0).fillEllipse(0,cy-3,35,24);
  const face=cy+3+r.dir.y*5+(paw?8*r.ms/pawTime:run?7:0);
  oval(cx,face,28,26,0x805043);
  for(const sign of [-1,1]){
   const u=cx+sign*17,v=face-7;
   oval(u,v,17,21,0xbe683b);
   g.lineStyle(3,gold).beginPath().arc(u,v,6,-.8,4.2).strokePath();
   oval(u,v+1,6,6,0x754036);
   const eye=cx+sign*5;
   if(r.phase==='bump'||r.phase==='pluck'||r.phase==='miss')line(eye-2,face-1,eye+2,face+1,2,ink);
   else{
    oval(eye,face-1,6,8,0xfff8d3);
    g.fillStyle(ink).fillCircle(eye+r.dir.x,face+r.dir.y,2);
    if(paw||run)line(eye,face-4,eye+sign*5,face-7,2,ink);
   }
   const loose=r.phase==='pluck'&&r.caught===(sign<0?1:2);
   if(r.caught<(sign<0?1:2)||loose){
    const f=loose?r.ms/960:0;
    const i=u+sign*(6+f*24),j=v-8-Math.sin(f*Math.PI)*22+f*26;
    if(!loose)line(u,v,i,j,3,0xc34324);
    if(ready||hold)g.fillStyle(teal,.6).fillCircle(i,j,10);
    oval(i,j,11,12,ready?teal:gold);
    line(i-4,j+3,i+4,j+3,1.5,ink);
    g.fillStyle(0xffffff).fillCircle(i-2,j-2,1.6);
   }
  }
  oval(cx,face+7,17,10,0xeaa080);
  for(const sign of [-1,1])g.fillStyle(ink).fillCircle(cx+sign*3,face+6,1.2);
  this.pulls=grips(r);
  if(hold&&r.grip){
   const qx=x+cx,qy=y+face-5;
   h.lineStyle(5,ink).lineBetween(qx,qy,a,b).lineStyle(2.5,r.ms>pullTime*.75?gold:teal).lineBetween(qx,qy,a,b);
   for(const t of this.pulls){
    const dx=Math.sign(t.x-r.grip.x),dy=Math.sign(t.y-r.grip.y);
    const u=px(t.x)+dx*4,v=px(t.y)+dy*4-8;
    h.fillStyle(0x15443d,.93).fillCircle(u-dx*4,v-dy*4,15);
    h.lineStyle(1.6,cream).strokeCircle(u-dx*4,v-dy*4,15);
    for(const w of [6,3]){
     h.lineStyle(w,w===6?ink:teal);
     for(const k of [-1,1])h.lineBetween(u-9*dx+k*dy*7,v-9*dy-k*dx*7,u,v);
    }
   }
  }
  if(r.phase==='bump'||r.phase==='pluck'||r.phase==='miss'){
   const hit=r.phase==='bump',radius=motion?Math.min(r.ms/14,27):21;
   for(let i=0;i<6;i++){
    const t=i*Math.PI/3+(motion?r.ms*.002:0);
    const u=(hit?a:x)+Math.cos(t)*radius,v=(hit?b:y-32)+Math.sin(t)*radius;
    h.fillStyle(hit?0xff6637:gold,.91).fillEllipse(u,v,5,9).fillEllipse(u,v,9,4);
   }
  }
 }
}
