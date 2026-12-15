import {deck,waterline} from '../game/inkwood-ford.ts';
import {fern,type Brush} from './woodland.ts';
import {oval,light} from './woodland-ridge.ts';

// Baked into the same verge in the preview worker and on direct entry.
export function paintFord(c:Brush,rand:()=>number){
 c.save();
 c.lineJoin=c.lineCap='round';
 const ink='#303b39';
 const shape=(path:Path2D,fill:string|CanvasGradient,edge?:string,w=1.6)=>{
  c.fillStyle=fill;c.fill(path);
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(path);}
 };
 const line=(path:Path2D,color:string,w:number)=>{
  c.strokeStyle=color;c.lineWidth=w;c.stroke(path);
 };
 const rock=new Path2D('M-13 0L-7 -8L4 -10L12 -5L14 2L6 6L-6 5Z');
 const cap=new Path2D('M-11 -1L-6 -7L4 -9L11 -5L5 0Z');
 function stone(x:number,y:number,size:number){
  c.save();c.translate(x,y);c.scale(size,size);c.rotate(rand()*.48-.24);
  oval(c,4,5,17,4,'#20343967');
  shape(rock,'#676162',ink);
  shape(cap,'#aca186');
  line(new Path2D('M-9 -3L-5 -7L2 -8'),'#e5d9aa',1.8);
  shape(new Path2D('M7 0L12 -4L13 2L6 5Z'),'#494c51');
  c.restore();
 }
 const shore=new Path2D();
 shore.moveTo(-96,960);
 for(let x=-96;x<=704;x+=4)shore.lineTo(x,waterline(x));
 shore.lineTo(704,960);
 line(shore,'#34523d7f',21);
 line(shore,'#b8a16a',14);
 line(shore,'#534b41',7);
 const water=c.createLinearGradient(0,745,0,875);
 water.addColorStop(0,'#548e7a');water.addColorStop(.47,'#347378');water.addColorStop(1,'#27526a');
 shape(shore,water);
 c.save();c.clip(shore);
 line(shore,'#163e47af',17);line(shore,'#a9e2bf',5);
 c.translate(0,7);line(shore,'#92ddcb7a',2);c.translate(0,-7);
 for(let i=0;i<145;i++){
  const x=rand()*730-55,y=757+rand()*140;
  if(i%3)oval(c,x,y,rand()*26+7,rand()*3+1,i%2?'#8ecbb22b':'#163d5129');
  else{
   c.save();c.translate(x,y);
   line(new Path2D('M-12 0Q-7 -3 0 0T10 0M14 0h3'),'#b4e4cd85',1.4);
   c.restore();
  }
 }
 for(const s of [-1,1]){
  const x=deck.x+s*62;
  light(c,x,802,48,'#ffd55a5e');
  for(let i=0;i<9;i++)oval(c,x+rand()*12-6,800+i*5,rand()*9+4,1.4,'#ffd67592');
 }
 c.restore();
 // Pockets of coloured saxifrage and moss on the bank and along the bends.
 for(const [x,y,side] of [[110,731,-1],[208,752,1],[399,750,-1],[510,769,1],
  [158,583,-1],[307,542,1],[447,394,1],[244,272,-1],[193,195,1],[77,405,-1]]){
  light(c,x,y,53,'#20483869');
  stone(x+side*13,y-5,.86);stone(x+side*24,y,.48);
  fern(c,x-6,y,.65,side===1);
  for(let i=0;i<10;i++){
   const u=x+rand()*46-23,v=y+rand()*16-6;
   oval(c,u+1,v+3,6,2,'#29413188');
   oval(c,u-2,v,4,2.7,'#3b5a3d');oval(c,u+2,v-2,3,3,'#738142');
   if(i%3===0)continue;
   oval(c,u,v-5,3.9,3.4,'#444735');
   oval(c,u,v-5.6,3,2.7,side>0?'#d9664d':'#f2c162');
   oval(c,u-.9,v-6.6,1.5,1,'#ffedbf');
   oval(c,u,v-5,1.1,.9,'#763c2f');
  }
 }
 for(const x of [28,67,153,179,420,443,468,563]){
  stone(x,waterline(x)-5,1.16);
  stone(x+14,waterline(x+14),.62);
 }
 c.translate(deck.x,deck.top);
 c.fillStyle='#17333778';c.fillRect(-deck.half+3,6,deck.half*2+7,155);
 const wood=c.createLinearGradient(-50,0,50,0);
 wood.addColorStop(0,'#654035');wood.addColorStop(.12,'#956544');
 wood.addColorStop(.53,'#cb925c');wood.addColorStop(.89,'#a27049');wood.addColorStop(1,'#674436');
 for(let i=0;i<13;i++){
  c.save();c.translate(0,13*i);c.rotate((rand()-.5)*.023);
  const n=deck.half-rand()*2;
  const plank=new Path2D();plank.rect(-n,0,n*2,12.5);
  shape(plank,wood,'#45362f',2);
  line(new Path2D('M-44 2H43'),'#f4c17e',1.6);
  c.translate(rand()*20-10,0);
  line(new Path2D('M-31 7Q-13 5 -5 8T22 7'),'#79412c7d',1.2);
  c.restore();
  for(const side of [-1,1])oval(c,40*side,i*13+6,1.9,1.6,'#473634');
 }
 c.restore();
}
