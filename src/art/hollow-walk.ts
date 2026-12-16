import {oval,light} from './woodland-ridge.ts';
import {fern,type Brush} from './woodland.ts';

// The foresters laid a narrow circuit for spectators around the outside
// of the court. Keep the ground flush and the entire playing surface clear.
export function hollowWalk(c:Brush){
 c.save();
 c.lineCap='round';c.lineJoin='round';
 const loop=new Path2D('M408 506 C305 506 233 553 155 519 C65 480 126 413 113 325 C90 151 184 83 326 88 Q415 92 501 84 C668 70 741 216 728 333 C715 429 781 466 676 521 C597 562 504 506 408 506Z');
 const stroke=(path:Path2D,tone:string,w:number)=>{
  c.lineWidth=w;c.strokeStyle=tone;c.stroke(path);
 };
 for(const side of [-1,1]){
  c.save();c.translate(416,0);c.scale(side,1);
  const cool=c.createLinearGradient(180,0,460,0);
  cool.addColorStop(0,'#2e4c4100');cool.addColorStop(.76,'#183e3b40');cool.addColorStop(1,'#0f31314f');
  c.fillStyle=cool;c.fillRect(180,-128,380,860);
  for(let i=0;i<24;i++){
   const x=350+Math.sin(i*1.12)*49,y=i*30-30;
   light(c,x,y,94,'#2147374f');
   oval(c,x-2,y,42+i%5*7,18+i%6,'#264b3e18');
   oval(c,x-39,y+25,22,13,'#25473913');
   if((i+side)%4===0)light(c,x-58,y-18,63,'#ffe58466');
  }
  c.restore();
 }
 stroke(loop,'#66543444',36);stroke(loop,'#ede1a07a',32);stroke(loop,'#ad956870',28);
 c.setLineDash([1,4,2,9,1,11,2,4]);stroke(loop,'#e4cf9985',3);c.setLineDash([]);
 c.lineWidth=1.2;
 for(let i=0;i<220;i++){
  const a=i*2.4,x=415+(304+Math.sin(i*9.12)*16)*Math.cos(a),y=300+(211+Math.sin(i*21.6)*18)*Math.sin(a);
  oval(c,x,y,1+i%3,1.2,i%4?'#7d6c4155':'#fff1ac99');
 }
 // The short stretch behind the posts still has its old cobbles.
 for(let i=0;i<33;i++){
  const x=206+i*13,y=88+Math.max(0,Math.abs(x-416)-80)**2*.0028+Math.sin(i*.38)*3;
  c.save();c.translate(x,y);c.rotate((x-416)*.0037);
  for(let j=-1;j<=1;j++){
   const u=j?2:-1,v=j*9+(i*13+j*7)%3;
   const slab=new Path2D();
   if(slab.roundRect)slab.roundRect(u-5.8,v-3.8,11.6,7.6,2.5);
   else slab.rect(u-5.8,v-3.8,11.6,7.6);
   c.fillStyle=i%3?'#b0a382':'#9a9677';c.fill(slab);
   stroke(slab,'#5b594cb3',1.3);
   oval(c,u-1,v-2,3.9,.9,'#eed29c');
  }
  c.restore();
 }
 for(const side of [-1,1]){
  for(let i=0;i<46;i++){
   const x=416+side*(350+Math.sin(i*7.31+side)*39+Math.cos(i*2.1)*22),y=(i*161)%544;
   if(y>475||i%4===1||x>84&&x<754&&y>229)continue;
   oval(c,x+6,y+2,16,5,'#19362f45');
   if(i%5===0)fern(c,x,y,.64,i%2===0);
   for(let j=0;j<4;j++){
    const u=x+j*4,v=y+Math.sin(j+i)*3;
    oval(c,u,v,4.6,3.1,'#354e36');
    oval(c,u,v-1.6,3.8,2.4,j%2?'#67823f':'#588053');
    if(j===2&&i%3!==1){
     oval(c,u,v-5,3.8,3.7,i%4?'#d47850':'#ffca69','#543429');
     oval(c,u-1,v-6,2,1.5,'#ffe39a');
    }
   }
  }
  // A pair of broad, low stones marks each turn toward a practice post.
  for(let i=0;i<8;i++){
   const x=416+side*(32+i*19),y=506+i*2+i*i*.15;
   oval(c,x+2,y+3,9,4,'#604f3c68');
   oval(c,x,y,8.8,4.5,'#b6aa88','#6c614d');
   oval(c,x-1,y-2,6,1.7,'#e0cc99');
  }
 }
 c.restore();
}
