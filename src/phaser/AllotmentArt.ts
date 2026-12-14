import type Phaser from 'phaser';
import {ALLOTMENT_BED_FEET,ALLOTMENT_LAYERS} from '../art/allotment.ts';
import {TILE,worlds} from '../game/world.ts';
import {finishIllustration} from './HouseFront.ts';
import {woodlandRidge} from './HollowCanopy.ts';

type Brush=CanvasRenderingContext2D;
const ink='#373d32';
function oval(c:Brush,x:number,y:number,w:number,h:number,fill:string){
 c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();
}
function shape(c:Brush,d:string,color:string,edge?:string){
 const p=new Path2D(d);c.fillStyle=color;c.fill(p);
 if(edge){c.strokeStyle=edge;c.stroke(p);}
}
function glow(c:Brush,x:number,y:number,r:number,color:string){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
function grain(c:Brush,w:number,h:number){
 c.save();c.globalCompositeOperation='source-atop';
 const g=c.createLinearGradient(0,0,w,h);
 g.addColorStop(0,'#ffeea98c');g.addColorStop(.46,'#e59d5408');g.addColorStop(1,'#291b28a6');
 c.fillStyle=g;c.fillRect(0,0,w,h);c.restore();
}

function soil(c:Brush,_key:string,w:number,h:number){
 grain(c,w,h);
 c.fillStyle='#432b255e';c.fillRect(8,8,54,6);c.fillRect(8,14,5,69);
 c.fillStyle='#ffe2a3';c.fillRect(6,2,84,1);
 for(const x of [4,92])for(const y of [5,88]){
  oval(c,x,y,2.1,2.1,ink);oval(c,x-.4,y-.6,1.3,1.3,'#daa755');
 }
 for(let i=0;i<24;i++){
  const x=16+(i*53)%69,y=29+(i*i*31+i*13)%49;
  oval(c,x,y,1+i%3,1.4,'#442f29aa');oval(c,x-1,y-1,.9,.5,'#e5bc89');
 }
}

export function finishPlant(scene:Phaser.Scene,id:string){
 finishIllustration(scene,id,(c,key,w,h)=>{
  grain(c,w,h);
  c.fillStyle='#ffcc82';c.fillRect(8,84,80,1);
  c.fillStyle='#452e27';c.fillRect(7,100,82,2);
  for(const x of [11,85]){
   c.fillStyle='#514234';c.fillRect(x-3,84,6,18);
   for(const y of [87,98])oval(c,x,y,1.6,1.6,'#deaf65');
  }
  if(!key.endsWith('-ready'))return;
  c.lineWidth=1.6;c.lineJoin='round';
  for(const side of [-1,1]){
   c.save();c.translate(48,80);c.scale(side,1);
   shape(c,'M0 2Q-6 -24 -31 -21Q-31 -3 0 2Z','#44744c','#314b39');
   shape(c,'M-3 0L-28 -19Q-14 -19 -3 0Z','#96b75c');
   shape(c,'M-4 -5Q-7 -30 -24 -38L-12 -18Z','#cbd982');
   c.restore();
  }
  if(key.includes('radish')){
   shape(c,'M31 83Q32 74 48 76Q69 74 63 90Q60 101 48 105Q34 101 31 83Z','#b64b55','#553538');
   shape(c,'M34 84Q36 74 53 79L49 87L39 91Z','#ee7764');
   shape(c,'M37 96Q48 101 59 95Q54 102 48 104Q41 101 37 96Z','#f9dba9');
   oval(c,40,81,3,1.8,'#fff1b5');
  }else{
   for(let i=0;i<10;i++){
    c.save();c.translate(48,35);c.rotate(i*Math.PI/5);
    oval(c,0,-11,4.2,7,'#eb812d');oval(c,-1,-15,2.7,4,'#ffcc51');c.restore();
   }
   oval(c,48,35,10,10,'#984424');oval(c,47,33,8,7,'#cd6b26');
   for(const x of [43,48,53])oval(c,x,32+Math.sin(x)*2,1.6,1.6,'#ffe17d');
  }
  oval(c,82,76,11,11,'#264735');oval(c,82,76,9,9,'#477b49');
  shape(c,'M75 75L81 79L88 70L90 73L81 84L74 78Z','#fff4b7');
 });
}

function keeper(c:Brush,_key:string,w:number,h:number){
 grain(c,w,h);c.lineWidth=1.45;
 shape(c,'M21 40L27 34L32 39L37 34L43 40V55L23 56Z','#31584c',ink);
 shape(c,'M25 40L25 54H39V40L36 37V43H28V37Z','#b37640',ink);
 shape(c,'M27 46H37L36 52H28Z','#e7ab59','#724734');
 shape(c,'M17 16Q22 1 38 6Q46 7 47 17Z','#d49c4d',ink);
 shape(c,'M20 12L44 13L46 18H18Z','#356450',ink);
 oval(c,32,18,22,3.3,ink);oval(c,31,17,20,2.7,'#f2c578');
 oval(c,42,11,4,4,'#ad5426');oval(c,41,10,2.6,2.6,'#ffc94f');
 for(const x of [27,37]){oval(c,x,24,2,2.6,ink);oval(c,x-.5,23,.7,.8,'#ffffda');}
}

function borders(c:Brush,rand:()=>number,w:number,h:number){
 c.translate(128,128);c.lineJoin='round';c.lineWidth=1.6;
 // A gravel path continues past the two lamps toward the square.
 shape(c,'M263 526L335 526L359 704H269Z','#9d8c62');
 shape(c,'M268 526L330 526L350 704H275Z','#cbb58d');
 for(let i=0;i<74;i++){
  const y=532+(i*31)%168,x=275+((i*17)%52)+(y-532)*.069;
  oval(c,x,y,1+i%4,1.3,'#87644161');
  oval(c,x-1,y-1,1.5,.7,'#fbe5b0aa');
 }
 // Wrap the room edge in a low flowering hedge. Its roots are outside
 // the playable area and leave the southern path open.
 for(let side=0;side<4;side++)for(let i=0;i<=32;i++){
  const offset=i*18;
  if(side===3&&offset>238&&offset<365)continue;
  const x=side===0?-5:side===1?w+5:offset;
  const y=side===2?-4:side===3?h+5:offset;
  oval(c,x+6,y+8,22,11,'#3947354a');
  for(let j=0;j<5;j++){
   const u=x+Math.sin(i+j*3)*9,v=y+Math.cos(i+j*2)*6;
   oval(c,u,v,9,9,'#304d3f');oval(c,u-1,v-2,8,6,i%3?'#4e754c':'#65814b');
   oval(c,u-3,v-5,4,2,'#99ab5f');
   if((i+j)%6===0){
    oval(c,u,v,3.6,3.6,i%2?'#ffe6b4':'#d46e51');oval(c,u,v,1.5,1.5,'#995d30');
   }
  }
 }
 for(let i=0;i<720;i++){
  const x=rand()*(w+200)-100,y=rand()*(h+200)-100;
  if(i%6===0)glow(c,x,y,40+rand()*69,i%4?'#31594346':'#ffe79c66');
  if((y>369&&y<540&&x>91&&x<484)||(y>510&&Math.abs(x-304)<46))continue;
  oval(c,x,y,7,2,'#3e53352e');
  for(const j of [-1,0,1]){
   const u=x+j*3,v=y-4-rand()*5;
   shape(c,`M${u-2} ${y}L${u+j*5} ${v}L${u+1} ${y}Z`,j?'#486a4a91':'#788b42ae');
   if(i%12===0){
    oval(c,u+j*2,v,3.6,3.2,'#4b5a3f');
    oval(c,u+j*2,v-1,2.9,2.8,i%8?'#ed8b67':'#ffe8a7');
    oval(c,u+j*2,v-1,1.1,1.2,'#8a5d2e');
   }
  }
 }
 // The same space remains walkable between all three plots.
 for(const {x,y} of ALLOTMENT_BED_FEET){
  oval(c,x+5,y+6,58,9,'#343c354e');
  glow(c,x+10,y-24,64,'#37272c52');
 }
 for(const y of [35,548]){
  c.save();c.translate(0,y);
  for(let x=35;x<=516;x+=48){
   if(y===548&&x>=275&&x<=323)continue;
   oval(c,x+6,12,19,5,'#2634324d');
   shape(c,`M${x-5} 10v-27l5 -6 5 6v27Z`,'#95623d',ink);
   c.fillStyle='#efc381';c.fillRect(x-4,-15,3,22);
  }
  for(const [x,end] of y===35?[[27,548]]:[[27,250],[348,548]]){
   for(const v of [-10,2]){
    c.fillStyle='#493627';c.fillRect(x,v,end-x,7);
    c.fillStyle='#ae7b49';c.fillRect(x+1,v+1,end-x-2,4);
    c.fillStyle='#f2c380';c.fillRect(x+2,v+1,end-x-5,1);
   }
  }
  c.restore();
 }
 for(const x of [250,349]){
  c.save();c.translate(x,556);
  oval(c,4,0,17,4,'#48352e55');
  shape(c,'M-6 0V-31H6V0Z','#936641',ink);
  shape(c,'M-9 -24L-12 -46L0 -58L12 -46L9 -24Z','#294745',ink);
  shape(c,'M-8 -44H8L6 -28H-6Z','#f6bd62');
  glow(c,0,-34,64,'#ffc555bb');oval(c,0,-35,4,8,'#fff3b1');c.restore();
 }
 for(let i=0;i<84;i++){
  const x=114+rand()*344,y=394+rand()*115;
  oval(c,x,y,1+rand()*4,1.6,'#88654348');
  oval(c,x-1,y-1,2,1,'#ffeab182');
 }
 oval(c,178,451,27,6,'#47382c44');
}

export function allotmentArt(scene:Phaser.Scene){
 const w=worlds.garden.width*TILE,h=worlds.garden.height*TILE;
 const rand=woodlandRidge(scene,w,h,'allotment-ridge');
 for(const key of ALLOTMENT_LAYERS.slice(0,3))finishIllustration(scene,key,soil);
 finishIllustration(scene,'garden-attendant',keeper);
 if(!rand)return;
 const key='allotment-borders';
 if(!scene.textures.exists(key)){
  const t=scene.textures.createCanvas(key,w+256,h+256);
  if(!t)return;
  borders(t.context,rand,w,h);t.refresh();
 }
 scene.add.image(-128,-128,key).setOrigin(0).setDepth(-985);
}
