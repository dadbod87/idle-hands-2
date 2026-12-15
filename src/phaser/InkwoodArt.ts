import {TILE} from '../game/world.ts';
import {finishIllustration} from './HouseFront.ts';
import type Phaser from 'phaser';
import {TRAIL_ART} from '../art/trail.ts';
import {fern} from '../art/woodland.ts';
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
  const x=(tree.tileX+1)*TILE,y=(tree.tileY+2)*TILE;
  for(let i=0;i<32;i++){
   const u=x+rand()*106-29,v=y+rand()*50-34;
   oval(c,u,v,5+rand()*14,3+rand()*6,'#1e493628');
   if(i%3===0)oval(c,u-4,v-3,4,2,'#ffe89566');
  }
  fern(c,x-21,y+4,.85,true);fern(c,x+14,y+6,.63,false);
 }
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
  const open=key==='glasshouse-restored';
  const glass=c.createLinearGradient(0,18,0,47);
  glass.addColorStop(0,'#f7edb886');glass.addColorStop(.46,open?'#55b5ab9e':'#46959c77');
  glass.addColorStop(1,'#254858c9');
  c.fillStyle=glass;c.fill(new Path2D('M44 44L70 18H114L143 44Z'));
  line('M48 44L73 19M64 43L74 19M94 44V19M114 44L112 19M138 44L114 19','#24413f',2);
  line('M70 18H115M47 45H141M10 58H45','#58412f',3);
  line('M70 17H115M48 44H140M12 57H45','#e9b764',1);
  line('M78 20L66 40M83 20L78 29M106 21L99 33','#eaf7c88e',2.4);
  for(const x of [52,112]){
   c.fillStyle=open?'#ebbc4140':'#16545842';c.fillRect(x,51,23,31);
   line(`M${x} 82h24`,'#47352d',3);
   line(`M${x} 81h23`,'#eab65d',1);
  }
  line('M46 44L70 19H111M10 58L24 37H50M52 53V81M112 53V81','#fff9c98c',1.5);
  line('M45 47H141M9 61H45','#223d3680',3);
  line('M22 65L15 74M29 65L16 81M61 51L52 63M73 51L53 78M122 51L112 64M134 51L113 79','#fffedf56',2.5);
  c.globalCompositeOperation='source-over';
  if(open){
   for(const x of [77,107]){
    wash(c,x,65,33,'#ffc73dad');oval(c,x,65,2.4,3,'#fff3aa');
   }
  }else if(key==='glasshouse-overgrown'){
   for(const x of [21,38,58,72,121,135]){
    const y=x<44?95:102;
    fern(c,x,y,.82,x%2===0);
    for(let j=0;j<4;j++){
     const u=x+Math.sin(j+x)*8,v=y-3-j*3;
     oval(c,u,v,3.2,3,'#394d37');oval(c,u,v-.8,2.5,2.1,j%2?'#b75c43':'#e5b55f');
     oval(c,u-.4,v-1,1,1,'#ffe9a1');
    }
   }
  }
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
  line('M19 36Q27 38 33 36T44 36M58 44Q63 41 73 44M27 69L42 68M58 73L68 72','#a4794c7f',1.4);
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

// The same rope-bound lamps mark both banks. Their feet sit off the path,
// so passing beneath the glow never changes the clear width of the route.
export function ferryLights(scene:Phaser.Scene,x:number,y:number){
 const key='inkwood-bank-light';
 if(!scene.textures.exists(key)){
  const lamp=scene.textures.createCanvas(key,136,132);
  if(!lamp)return;
  const c=lamp.context;
  c.translate(64,106);
  const line=(d:string,color:string,w:number)=>{
   c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.stroke(new Path2D(d));
  };
  wash(c,6,0,38,'#47363168');
  oval(c,7,1,22,5,'#382e3552');
  fern(c,12,0,.55,true);
  line('M0 0V-32','#3f3433',13);
  line('M0 -2V-31','#925339',9);
  line('M-2 -3V-31','#d69554',3);
  for(const h of [9,12,24]){
   line('M-6 -'+h+'l12 -2','#4e352f',4);
   line('M-6 -'+h+'l12 -2','#edc47c',2);
  }
  c.fillStyle='#293a40';c.fill(new Path2D('M-9 -28V-46H-13L0 -57L13 -46H9V-28Z'));
  c.fillStyle='#b67243';c.fill(new Path2D('M-8 -48L0 -55L-2 -48Z'));
  c.fillStyle='#ec973e';c.fillRect(-6,-44,12,13);
  c.fillStyle='#fff1a5';c.fillRect(-5,-44,7,11);
  line('M2 -44V-31','#82532a',1.5);
  wash(c,0,-38,60,'#ffb33585');wash(c,0,-38,23,'#ffe37c99');
  lamp.refresh();
 }
 for(const side of [-1,1])scene.add.image(x+side*62,y,key).setOrigin(64/136,106/132).setDepth(y);
}
