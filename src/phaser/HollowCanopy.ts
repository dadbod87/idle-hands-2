import {hollowWalk} from '../art/hollow-walk.ts';
import {bailiffCourt} from '../art/bailiff-court.ts';
import {ridgeLayout,paintRidge,oval,light} from '../art/woodland-ridge.ts';
import {crownCount,paintWoodlandTree} from '../art/woodland.ts';
import type Phaser from 'phaser';
import {HOLLOW_WORLD,HOLLOW_POSTS} from '../game/briar-hollow-room.ts';
import {TILE} from '../game/world.ts';

type Brush=CanvasRenderingContext2D;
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
 prepareCrowns(scene,crownCount);
 const {sorted,rand}=ridgeLayout(w,h);
 if(!scene.textures.exists(ridge)){
  const t=scene.textures.createCanvas(ridge,1408,896);
  if(!t)return;
  paintRidge(t.context,w,sorted,kind=>scene.textures.get('hollow-tree-'+kind).getSourceImage() as HTMLCanvasElement);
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
  hollowWalk(c);
  bailiffCourt(c);
  for(const post of [HOLLOW_POSTS.left,HOLLOW_POSTS.right]){
   const x=(post+.5)*TILE,y=(HOLLOW_POSTS.y+.5)*TILE;
   light(c,x,y-26,66,'#ffd77999');
  }
  t.refresh();
 }
 scene.add.image(-128,-128,key).setOrigin(0).setDepth(-2.7);
}
