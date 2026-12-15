import type {OutingState} from '../game/outing.ts';

export type Loan=NonNullable<OutingState['active']>['tool'];
export const markerStage=(stage:number)=>stage>=4?'repaired':stage===3?'pinned':stage===2?'aligned':'broken';

// Coordinates are in the same 200 × 180 box as the field prop. Only
// confirmed stage changes move. Pause, reopening and reload show the result.
export function markerPose(stage:number,fraction:number){
 const t=Math.max(0,Math.min(1,fraction));
 const ease=t*t*(3-2*t);
 const settle=Math.sin(t*Math.PI*2)*t*(1-t);
 return {
  tilt:stage<2?.41:stage===2?.41*(1-ease)-.23*settle:0,
  pin:stage<3?0:stage===3?ease:1,
  tie:stage<4?0:ease
 };
}

export function paintWaymarker(c:CanvasRenderingContext2D,stage:number,tool:Loan|'town',progress=1){
 const {tilt,pin,tie}=markerPose(stage,progress);
 const edge='#36383a';
 c.save();c.clearRect(0,0,200,180);c.lineJoin='round';c.lineCap='round';
 const path=(d:string,color:string,stroke='',width=2)=>{
  const p=new Path2D(d);
  if(color){c.fillStyle=color;c.fill(p);}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}
 };
 const line=(d:string,stroke:string,width=2)=>path(d,'',stroke,width);
 const dot=(x:number,y:number,r:number,fill:string,h=r)=>{
  c.fillStyle=fill;c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);c.fill();
 };
 dot(110,159,71,'#2f433638',11);dot(101,157,36,'#26393461',8);
 path('M87 159L88 23L98 15L112 20L114 159Z','#875134',edge,3);
 path('M89 157L90 24L104 22L101 155Z','#be7946');
 line('M92 149L94 117M99 130L98 100M92 34V26','#efb464',2);
 path('M88 23L98 15L112 20L104 25Z','#ffd08a',edge);
 path('M75 156L89 143L93 157L113 149L129 160Z','#615444',edge);
 for(const side of [-1,1]){
  c.save();c.translate(100,158);c.scale(side,1);
  path('M19 2L14-13L25-6L31-24L34-7L49-17L41 0Z','#557546','#3d5742');
  line('M27-2L30-13M32-3L38-8','#b1b969');
  dot(45,-11,4,'#a95d37');dot(45,-12,2,'#f6da7d');c.restore();
 }
 if(tool==='brace'&&tie>0){
  c.save();c.translate(0,32*(1-tie));c.globalAlpha=tie;
  path('M103 133L145 76L156 82L113 142Z','#955832',edge,3);
  line('M108 131L146 81','#e6ad60',4);dot(113,130,3,edge);c.restore();
 }
 c.save();c.translate(100,66);c.rotate(tilt);
 path('M-85 5L-49-30L-46-21H67L70-10L66 3L71 24L-47 26L-49 36Z','#764630',edge,3);
 path('M-85 0L-48-33L-48-25L66-26L63-15L69-4L62 1L67 19L-48 21L-48 31Z','#d99248',edge,3);
 path('M-79 0L-51-26V-21L62-23L56-12L-49-11Z','#f6c56c');
 line('M-43 12L-19 11M15 9L48 8L57 12M24-15L54-16','#a26636',1.7);
 line('M-21-2L-61-2M-49-13L-61-2L-49 10','#243f39',6);
 // Matching pine seal on the counter and on the departing arrow.
 dot(38,-2,16,'#663e2f');dot(38,-3,14,'#254e48');
 path('M38-14L31-5H34L29 2H36V7H40V2H47L42-5H45Z','#ffdb84');
 dot(0,1,12,'#794829');dot(0,0,10,'#483128');dot(-2,-2,6,'#262c2a');
 c.restore();
 if(pin>0){
  const x=100+36*(1-pin),y=66-40*(1-pin);
  if(pin<1)line(`M100 66L${x} ${y}`,'#866539',7);
  dot(x,y+2,12,edge);dot(x,y,10,'#b97532');dot(x-1,y-2,8,'#f9c552');
  dot(x-4,y-5,3,'#fff6b4');line(`M${x-3} ${y+3}l7-6`,'#835529',2.5);
  if(pin>.72&&pin<1){
   c.save();c.globalAlpha=Math.sin((pin-.72)/.28*Math.PI);
   for(let i=0;i<8;i++){
    c.save();c.translate(100,66);c.rotate(i*Math.PI/4);
    line('M16 0H26','#fff1ae',3);c.restore();
   }
   c.restore();
  }
 }
 if(tie>0){
  for(let i=0;i<(tool==='rope'?5:3);i++){
   const amount=Math.min(1,Math.max(0,tie*5-i));
   if(!amount)continue;
   const d=`M84 ${93+i*6}l${32*amount} ${5*amount}`;
   line(d,edge,8);line(d,tool==='rope'?'#cc8b40':'#337269',5);
   line(d,tool==='rope'?'#f8d578':'#a4c299',1.5);
  }
  if(tie>.8&&tool==='rope'){
   line('M107 115Q128 98 126 116T107 115L124 133','#6c432b',7);
   line('M107 115Q128 98 126 116T107 115L124 133','#f5c879',3.5);
  }
 }
 c.restore();
}
