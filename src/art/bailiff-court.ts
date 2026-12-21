import {briarPaving} from './briar-paving.ts';
import {fern,type Brush} from './woodland.ts';
import {oval,light} from './woodland-ridge.ts';
import {HOLLOW_WORLD} from '../game/briar-hollow-room.ts';
import {TILE} from '../game/world.ts';

// Cut from the same oak, but only one shelter has had its shingles replaced.
// Both seal posts stand in the existing hedge footprints. In the ring itself
// use only low contrast scuffs, so the live chalk and foot marks read first.
export function bailiffCourt(c:Brush){
 const ink='#304039';
 function paint(d:string,fill:string,edge=ink,width=1.6){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p);}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p);}
 }
 const cx=HOLLOW_WORLD.width*TILE/2;
 briarPaving(c,cx);
 c.save();c.lineJoin='round';c.lineCap='round';
 c.save();c.translate(cx,279);c.scale(1,.74);
 light(c,0,0,194,'#ffdd9259');
 for(let i=0;i<32;i++){
  const a=i*2.4,r=88+i*17%54;
  c.beginPath();c.arc(0,0,r,a,a+.06+(i%5)*.05);
  c.strokeStyle=i%3?'#83653826':'#fff0b036';c.lineWidth=1+i%4;c.stroke();
 }
 c.restore();
 for(let i=0;i<8;i++){
  const x=cx-165+i*47;
  light(c,x,83+12*Math.sin(i*3),92,i%3?'#29534255':'#ffeb8655');
  const v=122+9*Math.cos(i*2);
  for(let j=0;j<6;j++){
   const u=x+5*j;
   oval(c,u,v+j%3*5,3+j%3,2,'#54613f55');
   oval(c,u-1,v+j%3*5-1,2+j%3,1,'#dbca8366');
  }
 }
 // Low banks of autumn ground cover at the entrance. Do not suggest
 // collision under a walkable verge.
 for(const side of [-1,1]){
  for(let i=0;i<23;i++){
   const x=cx+side*(103+(i*29)%140),y=416+(i*23)%21+Math.sin(i*1.8)*10;
   oval(c,x+4,y+4,18,4,'#47512e28');
   if(i%3===0)fern(c,x,y+4,.52+i%4*.06,i%2===0);
   for(let j=0;j<3;j++){
    const u=x+j*6,v=y+(i*j)%9;
    oval(c,u,v,4,3,'#465d39');
    oval(c,u-1,v-1,3,2,i%2?'#819042':'#669054');
    if(j===1){
     oval(c,u,v-4,3.2,3.4,i%3?'#d17546':'#e8bb4d','#704835');
     oval(c,u-1,v-5,1.6,1.4,'#ffe097');
    }
   }
  }
 }
 for(const [i,[left,top,w,h]] of HOLLOW_WORLD.blocked.entries()){
  const x=(left+w/2)*TILE,y=(top+h/2)*TILE;
  light(c,x,y,111,'#244d3f70');
  oval(c,x+19,y+8,64,19,'#30443949');
  for(let j=0;j<7;j++){
   const u=x-54+j*18,v=y+19+Math.sin(j*1.6)*6;
   fern(c,u,v,.58+j%3*.17,j%3===0);
   oval(c,u+6,v+1,5,3,'#404c3d');
   oval(c,u+5,v-1,4.5,2.8,'#918874');
   oval(c,u+4,v-2,3,1,'#cdbe91');
  }
  if(i>1)continue;
  c.save();c.translate(x+(i?34:-34),y-16);
  const tile=i?'#34716a':'#894638';
  paint('M-13 10L-10 -66H10L13 10Z','#563d32');
  paint('M-8 10L-7 -63H6V10Z','#ae7346','');
  paint('M-5 -3L-4 -40M1 -8L3 -27','','#e6aa5e');
  paint('M-20 -60H20V-27L0 -16L-20 -27Z','#785033');
  paint('M-17 -56H17V-29L0 -20L-17 -29Z',tile,'#ecc078',1.4);
  paint('M-20 -62L1 -82L22 -61L18 -53L0 -57L-20 -52Z','#48362d');
  paint('M-32 -57L0 -83L32 -57L19 -58L0 -73L-20 -56Z',tile);
  paint('M-33 -59L0 -87L33 -59L30 -56L0 -80L-30 -56Z','#cf945a');
  paint('M-31 -60L0 -86L22 -68','','#ffde8c',1.4);
  // The Bailiff has stamped every available surface.
  oval(c,0,-36,7.5,5.7,'#f0c46d',ink);
  for(const side of [-1,1]){
   oval(c,side*4,-46,2.9,3.8,'#ffe39a',ink);
   oval(c,side*10,-42,2.5,3.1,'#ffcf7a',ink);
   fern(c,side*20,-6,.85,side>0);
  }
  for(let j=0;j<7;j++){
   const u=(i?1:-1)*(17+Math.cos(j*1.5)*3),v=-56+j*5;
   oval(c,u,v,5,4,'#507344','#314536');
   oval(c,u-1,v-1,3,2,'#9dac54');
   if(j%3===0)oval(c,u+2,v+2,2.4,2.4,'#da6341','#7b4936');
  }
  c.restore();
 }
 c.restore();
}
