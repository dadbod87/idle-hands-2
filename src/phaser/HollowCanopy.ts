import type Phaser from 'phaser';
import {HOLLOW_WORLD,HOLLOW_POSTS} from '../game/briar-hollow-room.ts';
import {TILE} from '../game/world.ts';

type Brush=CanvasRenderingContext2D;
function oval(c:Brush,x:number,y:number,w:number,h:number,fill:string,stroke?:string){
 c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);c.fillStyle=fill;c.fill();
 if(stroke){c.strokeStyle=stroke;c.stroke();}
}
function light(c:Brush,x:number,y:number,r:number,color:string){
 const glow=c.createRadialGradient(x,y,0,x,y,r);
 glow.addColorStop(0,color);glow.addColorStop(1,color.slice(0,7)+'00');
 c.fillStyle=glow;c.fillRect(x-r,y-r,r*2,r*2);
}
function shape(c:Brush,path:string,fill:string,edge?:string){
 const p=new Path2D(path);c.fillStyle=fill;c.fill(p);
 if(edge){c.strokeStyle=edge;c.stroke(p);}
}

// One tree texture per crown. The roots sit beyond walkable terrain even
// when the desktop camera is wide enough to see the next ridge.
function tree(c:Brush,kind:number){
 const outline='#2b413b';
 c.translate(64,131);c.lineJoin='round';c.lineWidth=2;
 oval(c,9,1,46,10,'#273d3a3c');oval(c,0,0,23,5,'#1c2b2e59');
 shape(c,'M-14 2Q-4 -1 -6 -28L-20 -54L-5 -42L4 -60L7 -33L21 -47L9 -24Q7 -6 14 1L3 -2L0 3L-5 -2Z','#865839',outline);
 shape(c,'M-8 -2Q-1 -13 -5 -32L-1 -28L-2 -6Z','#d8a66b');
 shape(c,'M2 -4L4 -31L10 -35L7 -6Z','#583b35');
 if(kind===0){
  for(let tier=0;tier<4;tier++){
   c.save();c.translate(0,-18-tier*19);c.scale(1-tier*.145,1);
   shape(c,'M0 -50L23 -24L17 -25L36 -11L28 -12L43 3L21 -1L24 4L8 0L0 8L-12 0L-26 4L-23 -1L-43 1L-27 -13L-35 -11L-17 -26L-22 -24Z','#2c5549',outline);
   shape(c,'M0 -47L25 -15L9 -20L17 -10L4 -13L-4 -4L-20 -9L-34 -5L-19 -21L-10 -20Z','#467961');
   shape(c,'M0 -46L-2 -29L-12 -15L-10 -22L-21 -18Z','#88a66d');
   c.restore();
  }
  return;
 }
 const colors=kind===1?['#31594c','#4c7756','#82965c','#abb96e']:['#495d3d','#7d8246','#aba554','#d6bc6a'];
 for(const [x,y,r] of [[-21,-50,25],[21,-50,26],[0,-44,26],[0,-77,32],[-23,-74,19],[20,-77,20],[-5,-91,18]]){
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4;
   oval(c,x+Math.cos(a)*r*.71,y+Math.sin(a)*r*.67,r*.46,r*.46,colors[0],outline);
  }
  oval(c,x,y,r*.95,r*.91,colors[0]);
  oval(c,x-3,y-5,r*.84,r*.72,colors[1]);
  for(let j=0;j<8;j++){
   const u=x+(j%4-2)*r*.32,v=y+(Math.floor(j/4)-1)*r*.36+Math.sin(x+j)*4;
   oval(c,u,v,r*.24,r*.2,j<4?colors[2]:colors[1]);
   if(j<3)oval(c,u-1,v-2,r*.13,1.6,colors[3]);
  }
 }
}

export function woodlandRidge(scene:Phaser.Scene,w:number,h:number,ridge:string){
 let seed=14637;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<3;i++){
  const key='hollow-tree-'+i;
  if(scene.textures.exists(key))continue;
  const t=scene.textures.createCanvas(key,128,148);
  if(t){tree(t.context,i);t.refresh();}
 }
 const trees:{x:number;y:number;scale:number;kind:number;fade:number}[]=[];
 for(let row=-11;row<=18;row++)for(let col=-18;col<=26;col++){
  const x=col*94+rand()*65,y=row*85+rand()*48;
  if(x>-46&&x<w+46&&y>-18&&y<h+142)continue;
  if(y>h&&Math.abs(x-w/2)<115)continue;
  const distance=Math.max(-x,x-w,-y,y-h);
  const fade=Math.max(.25,1.1-distance/780);
  trees.push({x,y,scale:.72+rand()*.63,kind:Math.floor(rand()*3),fade});
 }
 // Bake the far hillside once. Hundreds of off-screen tree sprites would
 // otherwise be in the scene's display list on even the narrowest phone.

 const sorted=trees.sort((a,b)=>a.y-b.y);
 if(!scene.textures.exists(ridge)){
  const t=scene.textures.createCanvas(ridge,1408,896);
  if(!t)return;
  const c=t.context;
  c.scale(1/3,1/3);c.translate(1696,1060);
  for(const {x,y,scale,kind,fade} of sorted){
   if(fade>.68)continue;
   const source=scene.textures.get('hollow-tree-'+kind).getSourceImage();
   c.globalAlpha=fade;
   c.drawImage(source as HTMLCanvasElement,x-64*scale,y-131*scale,128*scale,148*scale);
  }
  t.refresh();
 }
 scene.add.image(-1696,-1060,ridge).setOrigin(0).setScale(3).setDepth(-2.9);
 for(const {x,y,scale,kind,fade} of sorted){
  if(fade<=.68)continue;
  scene.add.image(x,y,'hollow-tree-'+kind).setOrigin(.5,131/148).setScale(scale).setAlpha(Math.min(1,fade+.08)).setDepth(-2.6);
 }
 return rand;
}

export function hollowCanopy(scene:Phaser.Scene,path:readonly {x:number;y:number}[]){
 const w=HOLLOW_WORLD.width*TILE,h=HOLLOW_WORLD.height*TILE;
 const rand=woodlandRidge(scene,w,h,'hollow-ridge');
 if(!rand)return;
 const key='hollow-verge';
 if(!scene.textures.exists(key)){
  const t=scene.textures.createCanvas(key,w+256,h+256);
  if(!t)return;
  const c=t.context;c.translate(128,128);
  // Keep the chalk, warning trails and enemy feet on quiet ground.
  for(let i=0;i<620;i++){
   const x=rand()*(w+216)-108,y=rand()*(h+216)-108;
   if(x>227&&x<605&&y>124&&y<435)continue;
   if(y>413&&Math.abs(x-w/2)<62)continue;
   if(i%7===0)light(c,x,y,35+rand()*70,i%2?'#36624755':'#ffe89941');
   oval(c,x+2,y,8,2.6,'#394e3f32');
   for(let j=-1;j<=1;j++){
    const u=x+j*2,v=y-4-rand()*8;
    shape(c,`M${u-2} ${y}Q${u} ${v+3} ${u+j*5} ${v}L${u+1} ${y}Z`,j?'#42664f88':'#708548b3');
    if(i%8===0){
     oval(c,u+j*3,v,3,2.6,i%3?'#f6df97':'#db7355','#5d633c');
     oval(c,u+j*3-1,v-1,1,1,'#fff2c4');
    }
   }
  }
  // Worn strips of turf, with no new obstacles in the fighting space.
  for(let i=0;i<90;i++){
   const x=246+rand()*340,y=151+rand()*250;
   if(i%5===0)light(c,x,y,45+rand()*30,i%3?'#4760481c':'#ffdf882a');
   oval(c,x,y,2+rand()*4,1.3,'#63734638');
   oval(c,x-2,y-2,2,1,'#f1dc9f42');
  }
  for(const [i,point] of path.entries()){
   if(point.y>h+105)continue;
   for(let n=0;n<4;n++){
    const x=point.x+(rand()-.5)*49,y=point.y+rand()*9;
    oval(c,x,y,1+rand()*3,1.2,n%2?'#8d694750':'#ffe6b251');
   }
   if(i%2===0)oval(c,point.x+(i%4?36:-36),point.y,6,3,'#6a734a74');
  }
  for(const post of [HOLLOW_POSTS.left,HOLLOW_POSTS.right]){
   const x=(post+.5)*TILE,y=(HOLLOW_POSTS.y+.5)*TILE;
   light(c,x,y-26,66,'#ffd77999');
  }
  t.refresh();
 }
 scene.add.image(-128,-128,key).setOrigin(0).setDepth(-2.7);
}
