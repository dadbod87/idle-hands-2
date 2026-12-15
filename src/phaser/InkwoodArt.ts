import {verge,oval,wash} from '../art/inkwood-verge.ts';
import {TILE} from '../game/world.ts';
import {finishIllustration} from './HouseFront.ts';
import type Phaser from 'phaser';
import {TRAIL_ART} from '../art/trail.ts';
import {fern} from '../art/woodland.ts';
import {woodlandRidge} from './HollowCanopy.ts';

type Brush=CanvasRenderingContext2D;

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
  verge(tile.context,rand,w,h,TILE);tile.refresh();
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
  if(!lamp)return [];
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
 return [-1,1].map(side=>{
  const px=x+side*62;
  const image=scene.add.image(px,y,key).setOrigin(64/136,106/132).setDepth(y);
  return {image,x:px-24,y,width:48,height:62};
 });
}

// A worn strip of grass and water plants trace the other end of the
// bridge. Keep the walkable bank low and the centre clear of scenery.
export function inkwoodShore(scene:Phaser.Scene,x:number,y:number){
 const key='inkwood-bridge-landing';
 if(!scene.textures.exists(key)){
  const sheet=scene.textures.createCanvas(key,544,312);
  if(!sheet)return;
  const c=sheet.context;
  c.translate(272,220);
  const path=new Path2D('M0 0C0 -113 -128 -64 -82 -209');
  c.lineCap='round';
  for(const [width,color] of [[89,'#61743d'],[81,'#b28e58'],[75,'#d5b782'],[53,'#e0c994']] as const){
   const stripe=c.createLinearGradient(0,-195,0,0);
   stripe.addColorStop(0,color+'00');stripe.addColorStop(.55,color+'69');stripe.addColorStop(1,color+'dc');
   c.lineWidth=width;c.strokeStyle=stripe;c.stroke(path);
  }
  let seed=3905;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<165;i++){
   const u=rand()*230-159,v=-rand()*157;
   c.lineWidth=88;
   if(!c.isPointInStroke(path,u+272,v+220))continue;
   c.lineWidth=68;
   const centre=c.isPointInStroke(path,u+272,v+220);
   c.globalAlpha=1+v/168;
   oval(c,u,v,centre?2:5,centre?1:2,centre?'#86674755':'#8a603980');
   oval(c,u-1,v-1,centre?1:4,1,'#ffe2a6bc');
  }
  c.globalAlpha=1;
  for(const side of [-1,1]){
   c.save();c.scale(side,1);
   for(const [u,v] of [[110,-18],[166,-7],[208,-37],[63,-82]]){
    if(side===-1&&u===63)continue;
    wash(c,u,v-6,55,'#4a693b96');
    for(let j=0;j<12;j++){
     const px=u+rand()*54-27,py=v-rand()*13;
     oval(c,px+3,py+1,11,3,'#37473157');
     fern(c,px,py,.33+rand()*.32,j%3===0);
     if(j%3===2){
      for(let k=0;k<5;k++)oval(c,px+Math.sin(k*1.257)*3,py-6+Math.cos(k*1.257)*3,2,2,j%2?'#e98555':'#fff2ca');
      oval(c,px,py-6,2,2,'#86412f');
     }
    }
   }
   // Smooth stones, reed heads and a broken lantern reflection.
   for(const u of [90,142,204]){
    const v=u===142?63:3;
    oval(c,u+4,v+3,22,6,'#203e425e');
    for(const d of [-10,4,14]){
     const r=d===4?10:6;
     oval(c,u+d,v-1,r,r*.66,'#364943');
     oval(c,u+d,v-3,r-1,r*.55,'#807c71');
     oval(c,u+d-2,v-5,r*.6,r*.24,'#b4b094');
    }
    for(let j=0;j<5;j++){
     const a=u+10+j*3,b=v-12-rand()*13;
     c.strokeStyle='#586336';c.lineWidth=1.7;c.beginPath();c.moveTo(u+17,v);c.lineTo(a,b);c.stroke();
     if(j%2)oval(c,a,b,2,5,'#8b5432');
    }
   }
   for(let j=0;j<6;j++)oval(c,62+rand()*8-4,7+j*4,10-j,1.25,'#ffda843f');
   c.restore();
  }
  sheet.refresh();
 }
 scene.add.image(x,y,key).setOrigin(.5,220/312).setDepth(-10);
}
