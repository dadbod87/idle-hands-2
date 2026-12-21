import {paintFord} from './inkwood-ford.ts';
import {fern,type Brush} from './woodland.ts';
import {TRAIL_ART} from './trail.ts';

export function oval(c:Brush,x:number,y:number,w:number,h:number,color:string){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();
}
export function wash(c:Brush,x:number,y:number,r:number,color:string){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}

// Trace the bed of trail-ground.svg. This is paint only, never pathfinding.
export function verge(c:Brush,rand:()=>number,w:number,h:number,tile:number){
 c.translate(128,128);
 const path=new Path2D('M304 832V752Q300 710 258 665L208 592Q208 554 258 519L357 440Q418 405 400 385Q368 354 301 349L210 318Q151 303 144 272Q145 233 166 207');
 // Soften the boundary between the original ground and the distant trees.
 for(const x of [0,w]){
  const edge=c.createLinearGradient(x-90,0,x+90,0);
  edge.addColorStop(0,'#637d5900');edge.addColorStop(.5,'#637d59ef');edge.addColorStop(1,'#637d5900');
  c.fillStyle=edge;c.fillRect(x-90,-100,180,h+200);
 }
 c.lineWidth=97;c.lineCap='round';c.lineJoin='round';
 c.strokeStyle='#8857343a';c.stroke(path);
 for(let i=0;i<1400;i++){
  const x=rand()*(w+224)-112,y=rand()*(h+224)-112;
  if(i%6===0)wash(c,x,y,42+rand()*85,i%5?'#28583c35':'#ffe19048');
  if(c.isPointInStroke(path,x+128,y+128)){
   oval(c,x,y,1+rand()*4,1.5,'#75523b47');
   oval(c,x-1,y-1,2,1,'#fff3c991');
   continue;
  }
  if(i%2)continue;
  oval(c,x+2,y,8,2,'#31493433');
  for(let j=-1;j<=1;j++){
   const u=x+j*2,v=y-4-rand()*6;
   c.fillStyle=j?'#41634698':'#718341bb';
   c.beginPath();c.moveTo(u-2,y);c.lineTo(u+j*6,v);c.lineTo(u+1,y);c.fill();
   if(i%14===0){
    oval(c,u+j*3,v,3.2,2.8,'#49593e');
    oval(c,u+j*3,v-.8,2.7,2.4,i%4?'#fbda81':'#ed9075');
    oval(c,u+j*3,v-1,1,1,'#844934');
   }
  }
 }
 c.lineWidth=78;c.strokeStyle='#e1c18d61';c.stroke(path);
 c.lineWidth=58;c.strokeStyle='#ffe3ae30';c.stroke(path);
 // Loose stone and fallen leaves along the two shoulders. Keep the
 // central lane quiet for footprints, the tea tins and the post moth.
 c.save();
 for(let i=0;i<1700;i++){
  const x=rand()*400+80,y=rand()*680+160;
  c.lineWidth=111;
  if(!c.isPointInStroke(path,x+128,y+128))continue;
  c.lineWidth=64;
  if(c.isPointInStroke(path,x+128,y+128))continue;
  c.save();c.translate(x,y);c.rotate(rand()*.8-.4);
  const size=.45+rand()*.78;c.scale(size,size);
  if(i%3){
   oval(c,1,2,5,1.7,'#71513461');
   c.fillStyle=i%2?'#a3815894':'#aa976eae';
   c.fill(new Path2D('M-5 1L-3 -2L1 -3L5 -1L4 2L-3 2Z'));
   oval(c,-1,-1.5,2.8,1,'#f8df9b9c');
  }else{
   oval(c,0,1,6,1.5,'#71513441');
   c.fillStyle=i%2?'#b6763fbf':'#ac9b48b0';
   c.fill(new Path2D('M-6 1Q-2 -6 6 -2Q3 3 -6 1Z'));
   oval(c,-2,-1,2.4,.6,'#fadd859c');
  }
  c.restore();
 }
 c.restore();
 for(const tree of TRAIL_ART.treePlacements){
  const x=(tree.tileX+1)*tile,y=(tree.tileY+2)*tile;
  for(let i=0;i<32;i++){
   const u=x+rand()*106-29,v=y+rand()*50-34;
   oval(c,u,v,5+rand()*14,3+rand()*6,'#1e493628');
   if(i%3===0)oval(c,u-4,v-3,4,2,'#ffe89566');
  }
  fern(c,x-21,y+4,.85,true);fern(c,x+14,y+6,.63,false);
 }
 paintFord(c,rand);
 const shadows=[
  ...TRAIL_ART.treePlacements.map(t=>[(t.tileX+1)*tile,(t.tileY+2)*tile]),
  ...Object.values(TRAIL_ART.landmarks).map(({point})=>[(point.x+.5)*tile,point.y*tile])
 ];
 for(const [x,y] of shadows){
  oval(c,x+15,y,48,9,'#2b3f3647');wash(c,x+21,y-9,67,'#263b3652');
 }
}
