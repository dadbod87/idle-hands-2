import {oval,light} from './woodland-ridge.ts';
import type {Brush} from './woodland.ts';

// A retired millstone in the turf. Its rings are broken and its dyes have
// leached into the stone. Solid lines belong to the live combat projection.
export function briarPaving(c:Brush,cx:number){
 c.save();
 c.translate(cx,279);c.scale(1,.74);
 const tau=2*Math.PI;
 const arc=(r:number,a:number,b:number,ink:string,w:number)=>{
  c.beginPath();c.arc(0,0,r,a,b);c.strokeStyle=ink;c.lineWidth=w;c.stroke();
 };
 const stone=(inner:number,outer:number,a:number,b:number,color:string)=>{
  c.beginPath();c.arc(0,0,outer,a,b);c.arc(0,0,inner,b,a,true);c.closePath();
  c.fillStyle=color;c.fill();
 };
 // The edges of the old court are being swallowed by the wood.
 for(let i=0;i<31;i++){
  const t=i*2.4,r=155+(i*37%33),x=r*Math.cos(t),y=r*Math.sin(t);
  light(c,x,y,37+i*13%52,i%4?'#3d604540':'#ffde9755');
 }
 const clay=c.createLinearGradient(-44,-120,62,130);
 clay.addColorStop(0,'#a4976c');clay.addColorStop(.32,'#c5ae78');
 clay.addColorStop(.69,'#c4b683');clay.addColorStop(1,'#a4956e');
 c.fillStyle=clay;c.beginPath();c.arc(0,0,120,0,tau);c.fill();
 for(let i=0;i<24;i++){
  const a=i*tau/24+.009,b=(i+1)*tau/24-.009;
  const r=133+(i*19%5);
  if(i===5||i===6||i===15||i===19)continue;
  stone(113,r+2,a-.009,b+.009,'#675f44');
  stone(114,r,a,b,i%3?'#a49972':'#90916e');
  arc(r-.7,a,b,'#d4c392',1.5);
  arc(116,a,b,'#716746',2);
  if(i%3===0){
   c.save();c.rotate((a+b)/2);c.translate(125,0);
   c.fillStyle='#596d58';c.fill(new Path2D('M-7 0L0 -10L7 0L0 10Z'));
   oval(c,-1,-1,2.7,3,'#dab573');c.restore();
  }else{
   arc(127,a+.035,a+.08,'#71695188',2);
   arc(120,b-.13,b-.06,'#f7dfa775',2);
  }
 }
 // Scattered chips, windblown leaves and moss lap over the broken rim.
 for(let i=0;i<72;i++){
  const a=i*2.4+.15*Math.sin(i*19),r=129+(i*13%49);
  const x=Math.cos(a)*r,y=Math.sin(a)*r;
  if(y>0&&Math.abs(x)<34)continue;
  c.save();c.translate(x,y);c.rotate(Math.sin(i)*1.6);
  oval(c,1,3,8,4,'#4a563848');
  if(i%4===0){
   c.lineWidth=.9;oval(c,0,0,5,4,'#a4a278','#737653');
   oval(c,-1,-2,3,1,'#d5c790');
  }else{
   c.fillStyle=['#855734','#60713d','#60683a'][i%3]!;
   c.fill(new Path2D('M-7 0Q-5 -7 6 -2Q5 5 -7 0Z'));
   c.fillStyle=['#d48a40','#9ca946','#cdb445'][i%3]!;
   c.fill(new Path2D('M-7 0Q-4 -6 5 -2Z'));
  }
  c.restore();
 }
 // Join the gap in the rim to the path below the wicket.
 const worn=c.createLinearGradient(0,107,0,187);
 worn.addColorStop(0,'#b9ab7b');worn.addColorStop(.36,'#beaf7e');
 worn.addColorStop(1,'#c9b88800');
 c.fillStyle=worn;
 c.fill(new Path2D('M-28 107Q0 113 28 107Q24 142 -1 194L-57 188Q-30 137 -28 107Z'));
 for(let i=0;i<29;i++){
  const y=111+i*19%64,x=(i*23%39)-19-(y-111)*.29+4*Math.sin(i*6.9);
  oval(c,x,y,1+i%4,1+i%2,i%2?'#78513847':'#fce8b07a');
 }
 for(let i=0;i<12;i++){
  const a=i*tau/12;
  arc(94,a+.035,a+.45,'#8d724953',2);
  arc(96,a+.035,a+.45,'#ffefb253',2);
 }
 // The Bailiff signed the deed. Nobody has found a larger ink pad since.
 c.save();c.rotate(-.19);
 const seal=new Path2D('M-36 14Q-31 6 -20 -5Q0 -29 20 -5Q46 17 35 29Q27 40 9 34Q0 31 -9 34Q-43 45 -36 14Z');
 for(const offset of [3,0]){
  c.save();c.translate(0,offset);
  const dye=offset?'#ffefb369':'#78553555';
  c.fillStyle=dye;c.fill(seal);
  for(const side of [-1,1]){
   oval(c,side*14,-36,10,15,dye);
   oval(c,side*38,-16,9,13,dye);
  }
  c.restore();
 }
 c.restore();
 for(let i=0;i<105;i++){
  const a=i*2.4,r=23+(i*19%96);
  const x=Math.sin(a)*r,y=Math.cos(a)*r;
  oval(c,x,y,1.4+i%4,.8+i%2,i%3?'#82633938':'#ffecaf6b');
 }
 light(c,-42,-58,137,'#ffe59c66');
 c.restore();
}
