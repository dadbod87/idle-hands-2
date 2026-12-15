import {crownCount,paintWoodlandTree} from '../art/woodland.ts';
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

// Paint one missing silhouette per approach frame. A direct room load
// fills whatever remains using exactly the same keys and deterministic art.
export function prepareCrowns(scene:Phaser.Scene,limit=1){
 let painted=0;
 for(let i=0;i<crownCount;i++){
  const key='hollow-tree-'+i;
  if(scene.textures.exists(key))continue;
  if(painted>=limit)return false;
  const t=scene.textures.createCanvas(key,128,148);
  if(!t)return false;
  paintWoodlandTree(t.context,i);t.refresh();painted++;
 }
 return true;
}

export function woodlandRidge(scene:Phaser.Scene,w:number,h:number,ridge:string){
 let seed=14637;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 prepareCrowns(scene,crownCount);
 const trees:{x:number;y:number;scale:number;kind:number;fade:number}[]=[];
 for(let row=-11;row<=18;row++)for(let col=-18;col<=26;col++){
  const x=col*94+rand()*65,y=row*85+rand()*48;
  if(x>-46&&x<w+46&&y>-18&&y<h+142)continue;
  if(y>h&&Math.abs(x-w/2)<115)continue;
  const distance=Math.max(-x,x-w,-y,y-h);
  const fade=Math.max(.25,1.1-distance/780);
  trees.push({x,y,scale:.72+rand()*.63,kind:Math.floor(rand()*crownCount),fade});
 }
 // Bake the far hillside once. Hundreds of off-screen tree sprites would
 // otherwise be in the scene's display list on even the narrowest phone.

 const sorted=trees.sort((a,b)=>a.y-b.y);
 if(!scene.textures.exists(ridge)){
  const t=scene.textures.createCanvas(ridge,1408,896);
  if(!t)return;
  const c=t.context;
  c.scale(1/3,1/3);c.translate(1696,1060);
  // Paint the understory on the same distant plate. Leave the walking
  // area clear, feathering into shade as the forest closes in.
  for(const side of [-1,1]){
   c.save();c.translate(side<0?0:w,0);c.scale(side,1);
   const ground=c.createLinearGradient(0,0,900,0);
   ground.addColorStop(0,'#315b4400');ground.addColorStop(.18,'#315b44ad');
   ground.addColorStop(.42,'#234c48ed');ground.addColorStop(1,'#49706a');
   c.fillStyle=ground;c.fillRect(0,-1060,1696,2688);
   for(const tree of sorted){
    const u=side<0?-tree.x:tree.x-w;
    if(u<40)continue;
    const v=tree.y;
    light(c,u,v,75+tree.kind*5,tree.kind%3?'#162f3866':'#bbcf685c');
    oval(c,u+12,v,53,11,'#17333054');
    if(tree.kind%2===0){
     for(let i=0;i<4;i++){
      const x=u+29+i*8,y=v+5+Math.sin(tree.kind+i)*7;
      oval(c,x,y,13,10,'#24473e');
      oval(c,x-2,y-4,10,6,i%2?'#52784a':'#45664a');
      oval(c,x-6,y-7,4,2,'#93a75f');
     }
    }
   }
   c.restore();
  }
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
