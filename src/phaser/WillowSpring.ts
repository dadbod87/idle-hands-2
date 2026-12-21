import type Phaser from 'phaser';
import {SPRING,working,type SpringState} from '../game/willow-spring.ts';
import {TILE} from '../game/world.ts';

type Pen=Phaser.GameObjects.Graphics;
const dark=0x372e34,edge=0x594138,brass=0xf4b753;
function board(g:Pen,x:number,y:number,w:number,h:number,color:number){
 g.fillStyle(color).fillRoundedRect(x,y,w,h,3).lineStyle(1.7,dark).strokeRoundedRect(x,y,w,h,3);
 g.lineStyle(1.5,0xffe2a4,.62).lineBetween(x+2,y+2,x+w-3,y+2);
}
function circle(g:Pen,x:number,y:number,r:number,color:number){
 g.fillStyle(color).fillCircle(x,y,r).lineStyle(1.5,dark).strokeCircle(x,y,r);
}
function miri(g:Pen){
 // Copper curls, an apron and the two little brass bells from the letter.
 for(const x of [7,20])board(g,x-5,-13,10,10,edge);
 board(g,0,-36,27,28,0x277675);
 board(g,6,-34,15,24,0xe3c47e);
 for(const x of [0,27])circle(g,x,-20,5,0xda9769);
 circle(g,14,-45,17,0x823d2d);
 circle(g,14,-43,14,0xf1b880);
 for(const x of [7,19])circle(g,x,-42,1.6,dark);
 for(const [x,y,r] of [[1,-50,6],[7,-55,7],[17,-56,6],[25,-52,6],[29,-45,4]]){
  circle(g,x,y,r,0xb15b33);g.fillStyle(0xe58b49).fillCircle(x-1,y-2,2);
 }
 g.lineStyle(1.4,edge).beginPath().arc(13,-40,5,.4,2.6).strokePath();
 g.lineStyle(4,0x345856).lineBetween(0,-54,25,-59);
 for(const x of [6,21])circle(g,x,-30,3,brass);
}
function fixture(g:Pen,stage:SpringState,primed:boolean){
 g.clear();
 const wet=stage==='flow'||working(stage),open=working(stage);
 g.fillStyle(0x352739,.21).fillEllipse(6,-1,112,22);
 for(let i=-2;i<3;i++){
  board(g,i*19-10,-12+(i%2),20,12,i%2?0x94826c:0xc0a47d);
 }
 for(const x of [-35,32])board(g,x,-76,8,68,0x8d5638);
 if(open){
  const warm=stage==='lantern';
  board(g,-42,-81,88,15,0x82402e);
  for(let i=0;i<8;i++){
   const x=-46+i*12;
   const c=i%2?0xffe4aa:warm?0xb95431:0x26777a;
   g.fillStyle(c).fillTriangle(x+6,-79,x,-61,x+12,-61).fillTriangle(x+6,-79,x+18,-79,x+12,-61);
   board(g,x,-63,12,10,c);
  }
  board(g,-38,-84,83,6,edge);
  if(!warm){
   g.lineStyle(1,0xcedbb2,.77).lineBetween(-28,-76,-31,-63).lineBetween(15,-76,12,-64);
  }
  if(warm){
   g.lineStyle(3,edge).lineBetween(35,-70,56,-70).lineBetween(52,-70,52,-55);
   for(let r=45;r>7;r-=4)g.fillStyle(0xffc342,.091).fillCircle(52,-45,r);
   board(g,44,-57,16,23,brass);
   g.fillStyle(0xfff6c4).fillRoundedRect(47,-54,10,17,2);
   g.lineStyle(2,edge).lineBetween(44,-50,60,-50).lineBetween(43,-34,61,-34);
   g.fillStyle(0xffffff).fillEllipse(52,-43,5,9);
  }
  g.fillStyle(0x2a1831,.33).fillRoundedRect(-26,-53,60,35,5);
  miri(g);
 }else{
  board(g,-40,-75,84,8,0x8b6341);
  for(const x of [-30,-13,4,21])board(g,x,-69,12,8,0x744128);
  board(g,-13,-58,38,25,0xc6a16e);
  g.lineStyle(2,edge).lineBetween(-7,-49,18,-49).lineBetween(-7,-44,11,-44);
  circle(g,18,-38,4,0xc04433);
 }
 board(g,-41,-22,89,17,0x935338);
 board(g,-45,-23,98,7,0xd49554);
 for(const x of [-36,42])circle(g,x,-12,2,brass);
 g.fillStyle(wet?0x2d8885:0x483d3b).fillEllipse(4,-23,85,9);
 for(const x of [28,38])board(g,x,-32,9,10,0xf5e0b7);
 if(wet){
  for(let i=0;i<11;i++){
   const x=(i<6?-47:48)+Math.sin(i*38)*10,y=Math.cos(i*13)*9-8;
   g.fillStyle(0x397051).fillEllipse(x,y,11,6);
   circle(g,x,y-4,3,i%3?0xffc966:0xea7751);
  }
 }else if(primed){
  g.fillStyle(0x81e3ee).fillTriangle(-25,-39,-29,-31,-21,-31).fillCircle(-25,-31,4);
 }
}
export class WillowSpring{
 private base:Pen;
 private turn:Pen;
 private last='';
 private x=(SPRING.point.x+.5)*TILE;
 private y=(SPRING.point.y+.5)*TILE-22;
 constructor(private scene:Phaser.Scene){
  this.base=scene.add.graphics().setPosition(this.x,this.y).setDepth(this.y);
  this.turn=scene.add.graphics().setPosition(this.x,this.y).setDepth(this.y+.1);
 }
 paint(stage:SpringState,primed:boolean,time:number,motion:boolean,feet:{x:number;y:number},free:boolean){
  const view=this.scene.cameras.main.worldView;
  if(view.right<this.x-72||view.left>this.x+72||view.bottom<this.y-106||view.top>this.y+25)return;
  const fade=Math.abs(feet.x-SPRING.point.x)<1.93&&feet.y<SPRING.point.y-.66&&feet.y>SPRING.point.y-3.6;
  this.base.setAlpha(fade?.28:1);this.turn.setAlpha(fade?.28:1);
  const key=stage+String(primed)+String(free)+(motion?'m':'s');
  const wet=stage==='flow'||working(stage);
  if(this.last===key&&(!wet||!motion))return;
  if(this.last!==key){fixture(this.base,stage,primed);this.last=key;}
  const g=this.turn.clear();
  if(wet){
   const phase=motion?time*.0014:0;
   for(let j=0;j<4;j++){
    const x=-29+j*17,y=-23+Math.sin(phase*4+j*9)*1.6;
    g.lineStyle(1.5,0xb5f5df).lineBetween(x,y,x+10,y);
   }
   g.lineStyle(4,0x83e2dd,.9).lineBetween(-19,-29,-15,-23);
   for(let i=0;i<6;i++){
    const a=i*1.047+phase*2;
    g.fillStyle(0xe1ffff,.85).fillCircle(-14+Math.sin(a)*7,-24-Math.abs(Math.cos(a))*6,1.5);
   }
  }
  if(working(stage)&&motion){
   const wave=Math.sin(time/270);
   if(time%4100<990){
    g.lineStyle(6,0x296e6a).lineBetween(25,-24,34,-32+wave*3);
    circle(g,35,-34+wave*3,4,0xf1b880);
   }
   if(time%3500<130)g.lineStyle(2,0xf1b880).lineBetween(3,-42,23,-42);
  }
  if(free&&working(stage)){
   for(const x of [-37,29]){
    const i=x+(motion?Math.sin(time/510)*2:0);
    g.lineStyle(2,edge).lineBetween(x,-80,i,-69);
    circle(g,i,-68,6,brass);
    g.lineStyle(2,edge).lineBetween(i-5,-65,i+5,-65);
    g.fillStyle(0xffffc6).fillCircle(i-2,-70,2);
   }
  }
  const cx=-27,cy=-34;
  circle(g,cx,cy,18,0x693f30);
  circle(g,cx,cy,14,0xb77643);
  for(let i=0;i<(wet?8:2);i++){
   const a=i*Math.PI/4+(wet&&motion?time*.0014:0);
   const dx=Math.cos(a),dy=Math.sin(a);
   g.lineStyle(4,edge).lineBetween(cx,cy,cx+dx*16,cy+dy*16);
   g.lineStyle(2,brass).lineBetween(cx+dx*7,cy+dy*7,cx+dx*14,cy+dy*14);
  }
  circle(g,cx,cy,5,brass);
 }
}
