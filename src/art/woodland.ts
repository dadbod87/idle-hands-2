// Small original canopy studies for the forest outside the play area.
// One stable texture per silhouette, independent of the gameplay RNG.
export type Brush=CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D;
type Shade=string|CanvasGradient;
const outline='#243940';
export const crownCount=12;
const groves=[
 ['#20413f','#2c5a49','#407259','#74a063','#c6cf7b'],
 ['#29423e','#406044','#627d46','#9ea755','#efd47d'],
 ['#1c393e','#285452','#376e60','#669765','#b9c978'],
 ['#41443a','#685538','#956339','#c68946','#ffd577'],
 ['#233d3e','#3e5b47','#4e8056','#82a86a','#cfe489'],
 ['#293f44','#33595b','#447575','#679884','#b3d3a1'],
] as const;

function paint(c:Brush,p:Path2D,fill:Shade,edge=outline,w=1.8){
 if(fill){c.fillStyle=fill;c.fill(p);}
 if(w){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p);}
}
function path(c:Brush,d:string,fill:Shade,edge?:string,w?:number){
 paint(c,new Path2D(d),fill,edge,w);
}
function lens(c:Brush,x:number,y:number,w:number,h:number,color:Shade,angle=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fill();
}
export function fern(c:Brush,x:number,y:number,size:number,light:boolean){
 c.save();c.translate(x,y);c.scale(size,size);
 lens(c,1,0,15,3.5,'#1d39384d');
 for(const i of [-2,2,-1,1,0]){
  c.save();c.rotate(i*.46);
  c.scale(1,1-.13*Math.abs(i));
  path(c,'M0 0Q-5 -10 0 -20Q6 -12 0 0Z',light?'#76954d':'#3a6950','#29443b',1.25);
  path(c,'M0 -17Q2 -10 0 -3','',light?'#d9cf72':'#97b765',1.2);
  c.restore();
 }
 c.restore();
}
function bole(c:Brush,birch:boolean){
 // Split roots, rim light and a cast shadow weighted to the lower right.
 lens(c,8,0,48,10,'#18363642',.06);lens(c,3,0,24,6,'#1b333957');
 path(c,'M-26 6Q-5 -3 -10 -33L-25 -62L-9 -49L0 -70L9 -40L26 -58L10 -28Q8 -5 21 3L8 1L4 9L-3 2L-14 5L-10 0Z',
  birch?'#c4b798':'#81513e');
 path(c,'M-17 3Q-4 -5 -8 -34L-4 -39Q2 -13 -7 -3L-5 -1Z',birch?'#f3ebbe':'#d59355',outline,0);
 path(c,'M5 5L2 -23L11 -38L8 -14L14 0L7 -3Z',birch?'#7c7962':'#523637',outline,0);
 path(c,'M-6 -22L0 -19M0 -12L7 -14M-3 -6L-2 0','',birch?'#493f37':'#5f3e35',1.5);
 path(c,'M-15 -1L-11 -6L-6 -6L-4 -3L-8 -3Z','#799553','#425741',1);
}
function spruce(c:Brush,id:number){
 const colors=groves[id===0?2:id===3?5:id===6?0:4];
 const narrow=id===3||id===9;
 for(let tier=0;tier<5;tier++){
  c.save();c.translate(Math.sin(tier+id)*3,-15-tier*16);
  c.scale((narrow?.82:1.05)*(1-tier*.125),1);
  path(c,'M0 -47Q-16 -23 -33 -15L-25 -15Q-35 -4 -46 1L-25 -1L-29 5L-8 1L-3 9L9 2L28 6L25 0L45 4L27 -15L36 -12Q15 -26 0 -47Z',colors[0]);
  path(c,'M0 -44L29 -16L21 -18L35 -3L12 -10L17 -3L-4 -8L-18 -3L-17 -9L-37 -4L-21 -18L-26 -18Z',colors[2],outline,0);
  path(c,'M0 -42L6 -20L-3 -22L-5 -14L-16 -17L-28 -9L-20 -19Z',colors[3],outline,0);
  path(c,'M-18 -19L-3 -35L-12 -20L-10 -23Z',colors[4],outline,0);
  path(c,'M-24 -6L-20 -10M-11 -8L-8 -12M5 -13L8 -9M18 -12L22 -9','',colors[1],2);
  c.restore();
 }
}
function branches(c:Brush,id:number,rand:()=>number){
 const shades=groves[[0,4,1,5,0,2,5,3,0,4,1,2][id]];
 const slim=id===1||id===8;
 c.save();c.translate((id%4-1)*2,-66);
 c.scale(slim?.79:1,slim?1.06:.96);
 // Each lobe has its own irregular silhouette. Lower lobes sit in shade.
 for(const [x0,y0,r] of [[-26,7,26],[26,7,24],[4,18,25],[24,-14,23],[-20,-14,27],[1,-30,24],[0,-3,26]]){
  const x=x0+rand()*5-2.5,y=y0+rand()*5-2.5;
  c.save();c.translate(x,y);c.scale(r/25,r/25);
  const p=new Path2D();
  for(let j=0;j<11;j++){
   const a=j*Math.PI*2/11,b=(j+1)*Math.PI*2/11,mid=(a+b)/2,radius=28+rand()*6;
   if(!j)p.moveTo(22,0);
   p.quadraticCurveTo(Math.cos(mid)*radius,Math.sin(mid)*radius*.9,22*Math.cos(b),19.8*Math.sin(b));
  }
  const gradient=c.createRadialGradient(-9,-13,1,0,1,27);
  gradient.addColorStop(0,shades[y0<0?3:2]);gradient.addColorStop(.52,shades[y0<0?2:1]);gradient.addColorStop(1,shades[0]);
  paint(c,p,gradient,shades[0],2.1);
  // Crescent-shaped tufts keep the crowns legible at gameplay scale.
  for(let j=0;j<12;j++){
   const u=rand()*31-16,v=(rand()-.5)*24-(j<6?6:0);
   c.save();c.translate(u,v);c.rotate(rand()*.9-.6);
   const color=shades[j<5&&v<0?(y0<0?3:2):v<2?2:1];
   path(c,'M-6 2Q-5 -5 0 -3Q5 -5 7 1Q2 -1 0 3Q-2 0 -6 2Z',color,outline,0);
   if(j<4&&v<-4)lens(c,-1,-2.5,2.7,1.25,shades[y0<0?4:3],-.41);
   c.restore();
  }
  if((id===4||id===11)&&y0>=-15&&x0!==4){
   for(let k=0;k<3;k++){
    const u=rand()*22-11,v=rand()*14-4;
    lens(c,u,v,3.7,4.2,'#263a36');lens(c,u,v-1,3,3.4,id===4?'#d65d37':'#da983f');
    lens(c,u-1,v-2,1.35,.94,'#ffe2a2');
   }
  }
  c.restore();
 }
 c.restore();
}
export function paintWoodlandTree(c:Brush,id:number){
 let seed=(id+19)*631;
 const draw=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 c.save();c.translate(64,131);c.lineJoin='round';c.lineCap='round';
 bole(c,id===1||id===8);
 if(id%3===0)spruce(c,id);else branches(c,id,draw);
 if(id%3!==0)fern(c,id%2?-21:24,5,.72+draw()*.32,id%2===1);
 if(id===1||id===10||id===6){
  for(const [x,y] of [[17,5],[26,3],[32,7]]){
   lens(c,x,y,6,2,'#1b302d60');
   lens(c,x,y-3,2.5,4,'#f8e0ac');
   lens(c,x,y-7,5.2,3.6,'#5b3933');lens(c,x,y-8,4.5,3.4,'#cc5937');
   lens(c,x-1,y-9,1.5,1,'#ffeaa0');
  }
 }
 c.restore();
}
