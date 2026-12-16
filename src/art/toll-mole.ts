import {digResult,rumble,type Burrow} from '../game/toll-mole.ts';

type Fill=string|CanvasGradient;
const ink='#252437',brass='#e5a449',light='#ffeba3';
export function drawBurrow(c:CanvasRenderingContext2D,b:Burrow,burst=0,portrait:boolean|'field'=false){
 c.save();
 if(!portrait)c.scale(c.canvas.width/300,c.canvas.height/352);
 c.lineCap='round';c.lineJoin='round';
 const path=(s:string,fill:Fill,line=ink,w=2)=>{
  const p=new Path2D(s);c.fillStyle=fill;c.fill(p);
  if(w){c.lineWidth=w;c.strokeStyle=line;c.stroke(p);}
 };
 const dot=(x:number,y:number,rx:number,ry:number,fill:Fill)=>{
  c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
 };
 const wash=(a:number,z:number,top:string,bottom:string)=>{
  const g=c.createLinearGradient(0,a,0,z);g.addColorStop(0,top);g.addColorStop(1,bottom);return g;
 };
 const crystal=(x:number,y:number,k:number)=>{
  c.save();c.translate(x,y);c.scale(k,k);
  const glow=c.createRadialGradient(0,-10,0,0,-10,26);
  glow.addColorStop(0,'#efff71ad');glow.addColorStop(1,'#d6ff6000');dot(0,-10,26,25,glow);
  path('M-11 1L-13-12L-5-8L0-25L8-14L7-7L15-13L10 1Z','#69b94d','#173e30');
  path('M-5-8L0-25L2-10L-1 0Z','#edffaf',ink,0);
  path('M-11-9L-6-5L-4 0L-8-1ZM4-1L12-10L9-2Z','#caff63',ink,0);
  c.restore();
 };
 const result=digResult(b),row=b.row;
 if(!portrait){
 c.fillStyle=wash(0,352,'#122e36','#36614a');c.fillRect(0,0,300,352);
 // The sides of the cut bank frame the playing area.
 for(const flip of [false,true]){
  c.save();if(flip){c.translate(300,0);c.scale(-1,1);}
  path('M0 0H48L40 20L43 48L74 77H0Z','#563d35');
  path('M11 0L27 7L31 40L60 69L23 53L17 25L0 11Z','#986044','#342b2e');
  path('M0 15Q21 17 19 38L35 74L11 62L5 42L0 35Z','#795039');
  for(let i=0;i<7;i++){
   const x=10+i*11,y=56+(i*13)%17;
   dot(x,y,15,12,'#193c33');dot(x-2,y-4,12,8,'#44734a');dot(x-5,y-8,5,2,'#97b45d');
  }
  crystal(54,53,.95);
  c.restore();
 }
 for(let i=0;i<20;i++)dot((i*89)%300,(i*13)%67,1.25,1.25,'#ffffa3b3');
 }else{
  dot(158,85,100,13,'#14262766');
  if(portrait!=='field'){crystal(78,69,1.3);crystal(221,69,1.6);}
 }
 dot(150,76,88,16,'#261e29');
 dot(150,69,81,16,'#986038');
 dot(150,70,69,12,'#3c2624');
 c.save();c.translate(150,46-11*burst);
 // Velvet coat, brass survey goggles and a receipt tucked into the hat.
 const fur=wash(-28,29,'#807080','#362e42');
 path('M-43 21Q-46-28 0-30Q46-28 43 21Q5 35-43 21Z',fur);
 path('M-35-17Q-29-41 6-35Q31-34 34-16L14-10Z',wash(-36,-12,'#dba248','#914731'));
 path('M13-20L19-40L32-37L27-15Z','#fff2bc');
 path('M-35-20Q-7-24 37-16L38-9L-37-13Z','#895135');
 dot(-1,-20,10,10,ink);dot(-1,-20,8,8,brass);dot(-2,-21,6,6,light);
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  dot(18,1,16,15,ink);dot(18,1,14,13,brass);dot(18,1,11,10,'#214758');
  dot(18+(row?4:-1),row?2:5,5,5,'#111726');dot(15,-3,4,3,'#cdf1da');
  c.translate(43,22-10*burst);c.rotate(side*.08);
  dot(0,0,15,10,ink);dot(0,-1,13,8,'#b06c5a');
  for(const x of [-8,0,8]){
   c.save();c.translate(x,0);path('M-3 0Q0-7 3 0L1 10Q-3 7-3 0Z','#ffe7bd',ink,1.3);c.restore();
  }
  c.restore();
 }
 dot(0,14,17,10,'#cc9072');dot(0,10,10,6,ink);dot(0,9,8,5,'#ee8378');dot(-3,8,3,1,'#ffd9b6');
 c.restore();
 if(portrait){
  for(let i=0;i<9;i++){
   dot(86+i*16,81+(i%3)*2,11,7,'#663d2c');
   dot(85+i*16,79+(i%3)*2,9,5,'#b0733d');
  }
  c.restore();return;
 }
 for(let i=0;i<9;i++){
  const x=54+i%3*96,y=131+Math.floor(i/3)*86;
  const danger=result==='playing'&&rumble(b,i),here=i===b.at&&result!=='won';
  c.save();c.translate(x,y);
  const slab='M-44-27L-34-37H33L44-28V26L36 36H-34L-44 27Z';
  c.translate(0,5);path(slab,danger?'#702f2a':'#53422e');
  c.translate(0,-5);path(slab,danger?wash(-37,36,'#ca6e44','#853937'):wash(-37,36,'#d7bd81','#957045'));
  path('M-42-23L-33-35H32L39-29L32-31H-31Z',danger?'#ffb979':'#ffe9ac',ink,0);
  for(let j=0;j<7;j++)dot(-30+((j*17+i*7)%60),-27+((j*13+i*3)%44),2+j%3,1.6,'#38272436');
  if(danger){
   path('M-29-25L-8-13L-16-2L4 7L-7 22L17 9L1-4L6-14Z','#5b2930',ink,0);
   for(const n of [-1,1]){
    c.save();if(!row)c.rotate(Math.PI/2);c.scale(n,1);
    path('M27-9L38 0L27 9L31 0Z','#ffdeb0','#612828',1.4);c.restore();
   }
  }
  if(b.glass.includes(i))crystal(here?-16:0,here?5:6,here?.82:1.05);
  if(here){
   const dx=b.glass.includes(i)?9:0;
   dot(dx,9,17,4,'#341b2b66');
   c.save();c.translate(dx,-2);
   path('M-8-16H5V-3Q17-4 16 8H-9Z','#467f94');
   path('M-11-19H8V-12H-11Z',light);
   path('M-9 5H16V10H-9Z',brass);
   c.restore();
  }
  if(burst&&danger)for(let j=0;j<6;j++)dot(-31+12*j,7-burst*(19+17*(j%2)),4,3,'#68352b');
  c.restore();
 }
 if(result==='won'){
  dot(150,228,125,105,'#12283acc');
  dot(150,276,72,15,'#0d1f31');
  dot(150,269,61,14,brass);
  dot(150,266,54,10,'#624430');
  crystal(150,260,4.1);
  for(const [x,y] of [[81,210],[187,166],[224,237],[113,173],[152,295]]){
   c.save();c.translate(x,y);path('M0-11L2-2L8 0L2 2L0 11L-2 2L-8 0L-2-2Z',light,ink,0);c.restore();
  }
 }
 c.restore();
}
