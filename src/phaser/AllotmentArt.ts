import {paintAda} from '../art/ada.ts';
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

const glazes = [
 {base:'#38716a',light:'#89b59b',flower:'#ffdf8c'},
 {base:'#9a513c',light:'#ed9565',flower:'#fff3ca'},
 {base:'#3b6072',light:'#88abc0',flower:'#ef8768'},
];

// The trellis feet sit on the rear rail. Leave the centre open so the
// crop silhouette, bed number and walking lanes stay clear at minimum zoom.
function trellis(c:Brush,index:number){
 const {base,light,flower}=glazes[index];
 c.save();
 c.lineJoin='round';c.lineWidth=2;
 shape(c,'M-37 0V-52Q0 -78 37 -52V0H30V-48Q0 -66 -30 -48V0Z',base,ink);
 shape(c,'M-38 -52Q0 -80 38 -52L38 -46Q0 -67 -38 -46Z',light,ink);
 shape(c,'M-37 -52Q0 -78 37 -52Q0 -73 -37 -50Z','#fff0bb');
 for(const sign of [-1,1]){
  c.save();c.scale(sign,1);
  shape(c,'M30 -45H33V-2H30Z',light);
  shape(c,'M28 -8H39V1H28Z','#9b7546',ink);
  oval(c,33,-5,1.5,1.5,'#ffdd91');
  // Honeysuckle runs over the arch in opposite directions.
  const count=sign===(index===1?1:-1)?14:8;
  for(let i=0;i<count;i++){
   const x=34-Math.max(0,i-8)*6+Math.sin(i*1.7+index)*4;
   const y=-8-Math.min(8,i)*5.4-Math.max(0,i-8)*2.2;
   c.save();c.translate(x,y);c.rotate(i%2?.54:-.62);
   shape(c,'M0 3Q-9 4 -10 -6Q-2 -7 0 0Q3 -8 9 -6Q9 2 0 3Z',i%3?'#44724c':'#71873e','#344b35');
   shape(c,'M-8 -5Q-2 -6 -1 0Z M1 0Q3 -6 8 -5Z','#adbd64');
   if((i+index)%3===1){
    oval(c,1,1,5,5,'#59392d88');
    for(let k=0;k<5;k++)oval(c,Math.cos(k*1.257)*3,Math.sin(k*1.257)*3,2.4,2.4,flower);
    oval(c,0,0,2,2,'#ae6429');
   }
   c.restore();
  }
  c.restore();
 }
 c.restore();
}

function gardenerTrail(c:Brush){
 // Flush flagstones and scuffed turf, entirely passable.
 for(const offset of [0,128]){
  for(let i=0;i<8;i++){
   const x=240+offset+Math.sin(i*4)*3,y=363-i*18;
   c.save();c.translate(x,y);c.rotate(.15*Math.sin(i*6+offset));
   glow(c,0,0,26,'#a88549a3');
   shape(c,'M-11 -3L-5 -7H7L11 -2L8 5L-4 7L-10 4Z','#57574687');
   shape(c,'M-11 -5L-5 -8H7L11 -3L8 3L-4 5L-10 2Z',i%2?'#b8a77f':'#caba94');
   shape(c,'M-11 -5L-5 -8H7L-4 -6L-10 1Z','#fff1bfaf');
   c.restore();
  }
 }
}

function soil(c:Brush,key:string,w:number,h:number){
 grain(c,w,h);
 const index=ALLOTMENT_LAYERS.findIndex(id=>id===key);
 const {base,light}=glazes[index];
 // Stained rails, bevelled inside edge and three hand-dug furrows.
 c.fillStyle=base;c.fillRect(2,4,5,86);c.fillRect(89,4,5,86);
 c.fillStyle=light;c.fillRect(2,4,2,79);c.fillRect(89,4,2,79);
 for(let row=0;row<3;row++){
  c.save();c.translate(11,29+row*18);
  c.scale(row?1:.64,1);c.rotate(.02*Math.sin(row+index));
  shape(c,'M0 1Q8 -8 27 -6T73 -5Q67 0 44 1T0 1Z','#503428b8');
  shape(c,'M1 3Q15 -1 35 0T72 -3Q55 7 30 5T1 3Z','#c48c55a6');
  shape(c,'M6 3Q25 0 36 2L17 4Z','#edb873a3');
  c.restore();
 }
 c.fillStyle='#432b255e';c.fillRect(8,8,54,6);c.fillRect(8,14,5,69);
 c.fillStyle='#ffe2a3';c.fillRect(6,2,84,1);
 for(const x of [4,92])for(const y of [5,88]){
  oval(c,x,y,2.1,2.1,ink);oval(c,x-.4,y-.6,1.3,1.3,'#daa755');
 }
 for(let i=0;i<24;i++){
  const x=16+(i*53+index*19)%69,y=29+(i*i*31+i*13+index*7)%49;
  oval(c,x,y,1+i%3,1.4,'#442f29aa');oval(c,x-1,y-1,.9,.5,'#e5bc89');
 }
}

// A stamped wooden label identifies the crop even before its leaves appear.
function cropStake(c:Brush,radish:boolean){
 c.save();c.translate(19,17);c.rotate(-.14);
 c.lineWidth=1.6;c.lineJoin='round';
 oval(c,3,24,9,3,'#3b2b2966');
 shape(c,'M-2 24V5H2V24Z','#b57741',ink);
 shape(c,'M-11 -10H11V10H-11Z','#ffe4a9',ink);
 shape(c,'M-10 7H10V9H-10Z','#c59856');
 if(radish){
  shape(c,'M0 -1Q-7 -4 -6 -8Q0 -8 0 -4Q2 -9 6 -8Q5 -3 0 -1Z','#427246');
  shape(c,'M0 7Q-10 0 -4 -3Q0 -5 4 -3Q10 0 0 7Z','#ca5051','#6f352f');
  oval(c,-2,0,1.4,1.4,'#ffbb87');
 }else{
  oval(c,0,0,7.5,7.5,'#a85b26');
  for(let i=0;i<6;i++)oval(c,Math.sin(i*Math.PI/3)*4,Math.cos(i*Math.PI/3)*4,3,3,'#ffbd32');
  oval(c,0,0,3,3,'#86381f');
 }
 c.restore();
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
  if(key==='garden-bed-empty')return;
  cropStake(c,key.includes('radish'));
  if(key.endsWith('-sow')){
   for(const x of [30,48,66]){
    oval(c,x,62,7,3,'#442b25a3');
    oval(c,x,60,3.4,2.2,'#e9c583');
    oval(c,x-1,59,1.6,.9,'#fff3bf');
   }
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
 c.clearRect(0,0,w,h);
 paintAda(c);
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
 gardenerTrail(c);
 for(const [index,{x,y}] of ALLOTMENT_BED_FEET.entries()){
  c.save();c.translate(x,y-94);
  shape(c,'M-44 0L-28 17H60L42 -5Z','#2c393b52');
  trellis(c,index);
  c.restore();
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

// One cached texture for the whole room. A lit lamp and a check-shaped
// cutout mark a harvest, so hue isn't the only signal.
export function harvestLamp(scene:Phaser.Scene,x:number,y:number){
 const key='allotment-harvest-lamp';
 if(!scene.textures.exists(key)){
  const texture=scene.textures.createCanvas(key,104,104);
  if(!texture)return;
  const c=texture.context;
  c.translate(52,52);c.lineJoin='round';c.lineWidth=2;
  glow(c,0,0,52,'#ffbc31db');
  glow(c,0,0,31,'#ffda63ff');
  shape(c,'M-1 -35H1V-14H-1Z','#e3b163',ink);
  shape(c,'M-14 -8L0 -19L14 -8L10 12L0 17L-10 12Z','#355853',ink);
  shape(c,'M-10 -7H10L7 10L0 12L-7 10Z','#fff2a3','#976324');
  shape(c,'M-7 1L-5 -1L-2 2L5 -5L7 -3L-2 7Z','#315343');
  shape(c,'M-11 -10L0 -18L10 -10L0 -14Z','#f4b34e');
  oval(c,0,17,2.8,2.8,'#ffde74');
  texture.refresh();
 }
 return scene.add.image(x,y-121,key).setDepth(-978);
}

// A low, walkable flower border grows across the back path. Four small
// cached motifs, one for each earned Gardening rank. No new colliders.
export function gardenBorder(scene:Phaser.Scene,rank:number){
 const key='garden-rosette-'+rank;
 if(!scene.textures.exists(key)){
  const t=scene.textures.createCanvas(key,104,92);
  if(!t)return;
  const c=t.context;
  c.translate(52,51);
  const [petal,sun,shade]=[
   ['#f2ac32','#ffed91','#b35329'],
   ['#f47555','#ffbe7c','#9c3d39'],
   ['#a889cf','#ebd7ff','#594078'],
   ['#fff5c7','#ffffff','#dc9842'],
  ][rank-2];
  glow(c,6,4,44,'#374e3977');
  oval(c,3,8,40,13,'#3548374e');
  for(const side of [-1,1]){
   c.save();c.scale(side,1);
   shape(c,'M28 8Q44 -8 50 -2Q44 5 28 8Z','#44663c');
   shape(c,'M26 5Q40 6 44 23Q28 22 26 5Z','#5d803c');
   shape(c,'M30 10Q41 15 42 21Z','#d0d875');
   oval(c,46,10,3.6,3.1,shade);oval(c,45,9,2.5,2.3,sun);
   c.restore();
  }
  c.lineWidth=1.6;c.lineJoin='round';
  for(let i=0;i<14;i++){
   c.save();c.scale(1,.65);c.rotate(i*Math.PI/7);
   const s=i%2?.78:1;
   c.scale(s,s);
   shape(c,'M0 3Q-17 -22 0 -39Q16 -28 0 3Z',i%3?'#376346':'#577947','#2c4936');
   shape(c,'M0 -5Q-10 -22 0 -36L5 -28Z','#8eaa50');
   shape(c,'M0 -35L2 -32L0 -18Z','#d3d781');
   c.restore();
  }
  for(const [x,y,size] of [[-26,-4,.64],[24,-8,.78],[-15,13,.53],[17,12,.56],[0,-15,1]]){
   c.save();c.translate(x,y);
   c.scale(size,size);
   oval(c,2,6,17,10,'#213a3699');
   const count=rank+4;
   for(let i=0;i<count;i++){
    c.save();c.rotate(i*Math.PI*2/count);
    shape(c,'M0 0Q-13 -12 -3 -17Q4 -21 7 -14Q8 -8 0 0Z',petal,shade);
    shape(c,'M-2 -6Q-9 -15 -1 -16L3 -15Z',sun);
    c.restore();
   }
   oval(c,0,1,7,7,ink);oval(c,0,0,5,5,shade);oval(c,-1,-2,3,2,'#ffdb62');
   oval(c,-2,-3,1,1,'#fff6c1');
   c.restore();
  }
  t.refresh();
 }
 return scene.add.image(304+(rank-3.5)*82,120+Math.abs(rank-3.5)*9,key).setScale(.85).setDepth(-982);
}

// Display only the resident's confirmed choice. Changing or withdrawing a
// marker reuses one post, independently of seed, crop and bed updates.
export function finishMarker(scene:Phaser.Scene,id:string){
 finishIllustration(scene,id,(c,key,w,h)=>{
  grain(c,w,h);
  oval(c,51,87,31,6,'#21362d46');
  const errand=key.endsWith('almost-straight');
  for(const x of errand?[35,60]:[48]){
   c.fillStyle='#643e2d';c.fillRect(x-5,69,10,16);
   c.fillStyle='#946139';c.fillRect(x-4,70,6,14);
   c.fillStyle='#efba62';c.fillRect(x-4,70,8,2);
   oval(c,x,77,1.5,1.5,'#ffd786');
  }
  if(errand){
   shape(c,'M59 24L82 19L76 26L83 31L58 34Z','#bb563b',ink);
   shape(c,'M61 25L78 21L76 23L61 27Z','#ffd288');
   oval(c,64,28,2.4,2.4,'#ffe493');
   for(const x of [39,61])oval(c,x,44,1.6,1.6,'#ac753d');
  }else if(key.endsWith('sunburst')){
   oval(c,42,26,5,2,'#ffeb9c');
   for(const x of [39,57])oval(c,x,36,2.5,1.5,'#dc874b');
  }else if(key.endsWith('pennant')){
   shape(c,'M50 16L70 24L50 32Z','#28685d','#ffe591');
   shape(c,'M58 21L61 24L58 27L55 24Z','#ffdda3');
  }else{
   shape(c,'M48 44Q36 22 48 10Q60 24 48 44Z','#58834f',ink);
   shape(c,'M48 41Q44 28 48 15L49 33Z','#d2d676');
  }
  for(const x of [24,32,42,53,65,72]){
   oval(c,x,86,7,4,ink);oval(c,x-1,85,6,3,'#55744a');
   oval(c,x-3,84,3,1.5,'#a4ad66');
   if(x%3===0)oval(c,x+1,82,2.6,2.6,'#ffda89');
  }
 });
}
