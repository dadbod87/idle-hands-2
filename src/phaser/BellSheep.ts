import type Phaser from 'phaser';
import {Hoofprints} from '../game/bell-companion.ts';
import type {PavilionSong} from '../game/pond-pavilion.ts';
import {TILE,type Point} from '../game/world.ts';

const ink=0x372534,flax=0xffedbc,gold=0xf4bd54;
const px=(n:number)=>(n+.5)*TILE;
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
const gate={x:64.77,y:60.73};
export class BellSheep{
 private trail=new Hoofprints();
 private g:Phaser.GameObjects.Graphics;
 private frame='';
 private movingUntil=0;
 private joined=false;
 private second=false;
 spot:Point|null=null;
 constructor(private scene:Phaser.Scene){this.g=scene.add.graphics();}
 destroy(){this.g.destroy();}
 paint(p:Point,walk:boolean,song:PavilionSong,time:number,motion:boolean,second:boolean){
  const waiting=song.active&&!!song.custom&&song.played===4;
  let next:Point|null;
  if(walk){
   if(second!==this.second){
    this.trail=new Hoofprints(second);this.second=second;
   }
   if(!this.joined){this.trail.clear();this.spot=null;}
   this.joined=true;
   const lead=this.trail.trace(p);
   next=waiting?gate:lead;
   if(!next&&this.spot&&distance(this.spot,p)<2.25&&distance(this.spot,p)>.88)next=this.spot;
  }else{
   this.joined=false;
   const age=motion?time*.00051:0;
   next={x:42.12+Math.sin(age)*.6,y:72.23+Math.cos(age)*.31};
  }
  const g=this.g;
  if(!next||distance(next,p)<.87){
   this.spot=null;g.setVisible(false);return;
  }
  const x=px(next.x),y=px(next.y),v=this.scene.cameras.main.worldView;
  if(walk&&this.spot&&distance(this.spot,next)>.025)this.movingUntil=time+175;
  this.spot=next;
  if(x<v.left-33||x>v.right+33||y<v.top-4||y>v.bottom+54){g.setVisible(false);return;}
  const face=walk?Math.sign(p.x-next.x):-1;
  const behind=Math.abs(next.x-p.x)<.96&&p.y<next.y&&p.y>next.y-2.12;
  g.setVisible(true).setPosition(x,y).setDepth(y-.4).setAlpha(behind?.32:1);
  const moving=motion&&time<this.movingUntil;
  const key=face+':'+walk+':'+(motion?Math.floor(time/(moving?64:140)):0);
  if(key===this.frame)return;
  this.frame=key;
  const wave=motion?Math.sin(time/340):0;
  const step=moving?Math.sin(time/63):0;
  const bob=-20-Math.abs(step)*3;
  g.clear().fillStyle(ink,.22).fillEllipse(2,0,43,11);
  function circle(a:number,b:number,r:number,color:number){
   g.fillStyle(color).fillCircle(a,b,r).lineStyle(1.45,ink).strokeCircle(a,b,r);
  }
  for(const side of [-1,1])circle(side*9,-4+step*side*2,4,0x65382d);
  circle(0,bob,17,flax);
  for(let i=0;i<8;i++){
   const angle=i*Math.PI/4;
   circle(13*Math.cos(angle),bob+11*Math.sin(angle),7,i>0&&i<4?0xd6ae75:flax);
  }
  g.fillStyle(flax).fillEllipse(0,bob,31,22);
  const cx=face*8,cy=bob-4+(walk?wave:6+wave*2);
  circle(cx,cy,11,0x754136);
  for(const side of [-1,1]){
   const u=cx+side*12;
   circle(u,cy-5,7,0xb66833);
   g.lineStyle(2.5,gold).beginPath().arc(u,cy-5,4,-.7,4.3).strokePath();
   circle(cx+side*4,cy-2,2.3,0xffe7b6);
   g.fillStyle(ink).fillCircle(cx+side*4+face*.7,cy-2,1.5);
  }
  g.fillStyle(0xf4a579).fillEllipse(cx,cy+5,12,6);
  for(const side of [-1,1])g.fillStyle(ink).fillCircle(cx+side*2,cy+5,1);
  if(walk){
   g.lineStyle(4,0x237470).lineBetween(cx-8,cy+9,cx+8,cy+9);
   circle(cx+wave*2,cy+12,4,gold);
   g.fillStyle(ink).fillRect(cx+wave*2-3,cy+13,6,1);
  }else{
   g.lineStyle(2,0x3d793f).lineBetween(cx,cy+6,cx-7,cy+11+wave*2);
   circle(cx-8,cy+11+wave*2,2.4,0xffd974);
  }
 }
}
