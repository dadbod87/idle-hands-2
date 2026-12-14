import {TILE} from '../game/world.ts';
import {finishIllustration} from './HouseFront.ts';
import type Phaser from 'phaser';
import {TRAIL_ART} from '../art/trail.ts';
import {woodlandRidge} from './HollowCanopy.ts';

type Brush=CanvasRenderingContext2D;
function oval(c:Brush,x:number,y:number,w:number,h:number,color:string){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();
}
function wash(c:Brush,x:number,y:number,r:number,color:string){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}

// Trace the bed of trail-ground.svg. This is paint only, never pathfinding.
function verge(c:Brush,rand:()=>number,w:number,h:number){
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
 const shadows=[
  ...TRAIL_ART.treePlacements.map(t=>[(t.tileX+1)*TILE,(t.tileY+2)*TILE]),
  ...Object.values(TRAIL_ART.landmarks).map(({point})=>[(point.x+.5)*TILE,point.y*TILE])
 ];
 for(const [x,y] of shadows){
  oval(c,x+15,y,48,9,'#2b3f3647');wash(c,x+21,y-9,67,'#263b3652');
 }
}

function arbor(c:Brush){
 c.translate(96,105);
 const shape=(path:string,color:string,edge?:string)=>{
  const p=new Path2D(path);
  c.fillStyle=color;c.fill(p);
  if(edge){c.strokeStyle=edge;c.stroke(p);}
 };
 c.lineWidth=2;c.lineJoin='round';
 oval(c,4,0,46,8,'#2c453843');
 shape('M-28 0V-42Q0 -89 28 -42V0H21V-38Q0 -72 -21 -38V0Z','#966240','#413827');
 shape('M-37 -36L0 -73L37 -36L21 -43L0 -60L-21 -43Z','#25534b','#273c38');
 shape('M-36 -36L0 -72L1 -65Z','#85a064');
 shape('M0 -73L5 -66L0 -59L-5 -66Z','#ffce72','#513e28');
 for(const sign of [-1,1]){
  c.save();c.scale(sign,1);
  shape('M18 1L20 -12H29L32 1Z','#887963','#463e35');
  shape('M21 -36L24 -36V-14H21Z','#d8a560');
  for(let i=0;i<6;i++){
   const x=26+Math.sin(i*2)*5,y=-17-i*5;
   oval(c,x,y,5,4,'#304d3d');oval(c,x-1,y-1,3,2,'#82a05b');
   if(i%2)oval(c,x+2,y,1.9,2,'#eaa060');
  }
  c.restore();
 }
 shape('M0 -60L9 -49L6 -48V-35H-6V-48H-9Z','#614833','#3c362a');
 wash(c,0,-41,53,'#ffbe43df');
 shape('M-4 -47H4V-37H-4Z','#fff2ab');
}
function finishSign(c:Brush,key:string,w:number,h:number){
 c.save();
 c.globalCompositeOperation='source-atop';
 const light=c.createLinearGradient(0,0,w,h);
 light.addColorStop(0,'#fff2aa9e');light.addColorStop(.4,'#ffe69608');
 light.addColorStop(.7,'#412e2a43');light.addColorStop(1,'#212a32a6');
 c.fillStyle=light;c.fillRect(0,0,w,h);
 const line=(path:string,color:string,width=1)=>{
  c.lineWidth=width;c.strokeStyle=color;c.stroke(new Path2D(path));
 };
 if(key.startsWith('glasshouse-')){
  line('M46 44L70 19H111M10 58L24 37H50M52 53V81M112 53V81','#fff9c98c',1.5);
  line('M45 47H141M9 61H45','#223d3680',3);
  line('M22 65L15 74M29 65L16 81M61 51L52 63M73 51L53 78M122 51L112 64M134 51L113 79','#fffedf56',2.5);
  if(key==='glasshouse-restored')for(const x of [63,122])wash(c,x,66,28,'#ffde79af');
 }else if(key===TRAIL_ART.landmarks.trailhead.key){
  line('M21 56Q51 80 75 55M18 86Q51 101 78 85','#423830',5);
  line('M21 55Q51 79 75 54M18 85Q51 100 78 84','#baa15c',2);
  line('M22 70L20 81M31 72L29 86M44 73L43 88M48 15H56','#ffe39aab',2);
  oval(c,63,47,6,6,'#703627');oval(c,62,46,4,4,'#cd5d38');
  oval(c,61,45,1.5,1,'#ffa765');
 }else if(key===TRAIL_ART.landmarks.lookout.key){
  line('M12 70V18H83M22 76V98M71 76V98','#ffe7a8',2);
  line('M14 70H84V17M17 25H79','#60403291',3);
  for(const x of [13,83])for(const y of [19,70])oval(c,x,y,1.8,1.8,'#62402b');
 }else{
  line('M14 50H74L83 40M15 70L24 79H70','#563c2a94',4);
  line('M16 30H73L81 39M16 69L23 62H66M45 86V82','#fff0bdbe',2);
  for(const y of [34,46,65,74])oval(c,48,y,2,2,'#745434');
 }
 c.restore();
}

export function inkwoodArt(scene:Phaser.Scene,x:number,y:number,glass:readonly string[]){
 for(const {key} of Object.values(TRAIL_ART.landmarks))finishIllustration(scene,key,finishSign);
 for(const key of glass)finishIllustration(scene,key,finishSign);
 const {width:w,height:h}=TRAIL_ART.size;
 const rand=woodlandRidge(scene,w,h,'inkwood-ridge');
 if(!rand)return;
 if(!scene.textures.exists('inkwood-verge')){
  const tile=scene.textures.createCanvas('inkwood-verge',w+256,h+256);
  if(!tile)return;
  verge(tile.context,rand,w,h);tile.refresh();
 }
 scene.add.image(-128,-128,'inkwood-verge').setOrigin(0).setDepth(-3);
 if(!scene.textures.exists('inkwood-arbor')){
  const arch=scene.textures.createCanvas('inkwood-arbor',192,144);
  if(!arch)return;
  arbor(arch.context);arch.refresh();
 }
 scene.add.image(x,y,'inkwood-arbor').setOrigin(.5,105/144).setDepth(y);
}
