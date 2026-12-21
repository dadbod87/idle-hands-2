import {paintWaymarker,markerStage,type Loan} from '../art/waymarker.ts';
import type Phaser from 'phaser';

// Bake the two clearings once. They are ground decoration only, below the
// moving feet, and never participate in collision or gathering.
type Brush=CanvasRenderingContext2D;
const edge='#343d39';
function brushes(c:Brush){
 const oval=(x:number,y:number,w:number,h:number,color:string,angle=0)=>{
  c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fillStyle=color;c.fill();
 };
 const path=(d:string,color:string,outline='',width=1.6)=>{
  const p=new Path2D(d);
  if(color){c.fillStyle=color;c.fill(p);}
  if(outline){c.strokeStyle=outline;c.lineWidth=width;c.stroke(p);}
 };
 c.lineCap='round';c.lineJoin='round';
 return {oval,path};
}

function clearing(c:Brush,forest:boolean){
 const {oval,path}=brushes(c);
 let state=forest?4317:1982;
 const roll=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 // Leave unpainted pockets around the hem so the local grass shows through.
 for(let i=0;i<74;i++){
  const a=roll()*Math.PI*2,r=Math.sqrt(roll());
  oval(Math.cos(a)*r*106,Math.sin(a)*r*54,14+roll()*23,6+roll()*12,
    forest?(i%4?'#52694124':'#76824441'):(i%4?'#b5976942':'#947d5734'),roll()*.32-.16);
 }
 oval(5,0,96,36,forest?'#59493027':'#ccac796b');
 oval(14,1,76,13,'#31483533');
 for(let i=0;i<115;i++){
  const a=roll()*Math.PI*2,r=Math.sqrt(roll());
  const x=Math.cos(a)*r*110,y=Math.sin(a)*r*52;
  if(forest)oval(x,y,2+roll()*4,.7,i%3?'#65452c80':'#f9d47aab',roll()*3);
  else oval(x,y,1+roll()*2,1+roll(),i%3?'#74552f42':'#ffdf9c80');
 }
 const fern=(x:number,y:number,size:number)=>{
  c.save();c.translate(x,y);c.scale(size,size);
  oval(2,1,17,5,'#2e453c50');
  for(let i=-2;i<=2;i++){
   c.save();c.rotate(i*.57);
   path('M0 0Q-9-13 1-19Q8-9 0 0Z',i%2?'#537647':'#6a8948','#3b5744',1.4);
   path('M0-3L0-14M0-7L-3-10','','#b9bf66',1.2);c.restore();
  }
  c.restore();
 };
 const stone=(x:number,y:number,r:number)=>{
  c.save();c.translate(x,y);c.scale(r,r);
  oval(2,4,14,5,'#3748364d');
  path('M-11 2L-6-7L4-9L11-2L9 4L-4 6Z','#686a60','#485046');
  path('M-10 1L-5-6L4-8L8-4L1 0Z','#a7a28a');
  path('M-7-4L-4-6L3-7','','#e2cc97',1.4);
  oval(-6,3,5,2.5,'#87944a');c.restore();
 };
 for(const side of [-1,1]){
  stone(side*74,-9,1.12);stone(side*91,-4,.65);
  fern(side*85,3,.85);fern(side*104,-18,.59);fern(side*63,8,.48);
  for(let j=0;j<7;j++){
   const x=side*(74+roll()*33),y=10+roll()*17;
   oval(x,y,4,1.8,'#48573588');
   oval(x,y-3,1.4,4,'#54753e',side*.47);
   oval(x,y-7,3.1,2.7,forest?'#f4d28d':'#eee1ad');
   oval(x,y-7,1.4,1.4,'#cd7333');
  }
 }
 if(forest){
  for(const [x,y,s] of [[-58,12,1],[-49,14,.7],[98,-9,.76]]){
   c.save();c.translate(x,y);c.scale(s,s);
   oval(0,1,7,2,'#313f3a55');oval(0,-3,2.8,5,'#f4d6a1');
   path('M-7-5Q-3-19 5-12L8-6Q3-3-7-5Z','#ad4937','#5e4635',1.3);
   oval(-2,-10,1.8,1.4,'#ffeab2');oval(4,-8,1,1,'#ffeab2');c.restore();
  }
 }
}

export function prepareFloor(scene:Phaser.Scene,forest:boolean){
 const key=forest?'pine-litter':'woodland-workyard';
 if(!scene.textures.exists(key)){
  const tex=scene.textures.createCanvas(key,300,160);
  if(!tex)return;
  tex.context.translate(150,80);
  clearing(tex.context,forest);
  tex.refresh();
 }
 return key;
}

export function woodlandFloor(scene:Phaser.Scene,x:number,y:number,forest:boolean,flip=false){
 const key=prepareFloor(scene,forest);
 if(key)scene.add.image(x,y,key).setFlipX(flip).setDepth(-930);
}

// The desk keeps its old 200 × 180 box and contact point. A map and a
// broken sign on the counter hint at the job before the notebook opens.
export function woodlandDesk(scene:Phaser.Scene){
 const key='wayfinders-counter';
 if(scene.textures.exists(key))return key;
 const tex=scene.textures.createCanvas(key,400,360);
 if(!tex)return 'outing-desk';
 const c=tex.context;
 c.scale(2,2);
 const {oval,path}=brushes(c);
 const box=(x:number,y:number,w:number,h:number,fill:string,stroke=edge,line=2)=>{
  c.fillStyle=fill;c.fillRect(x,y,w,h);
  if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.strokeRect(x,y,w,h);}
 };
 oval(105,163,81,11,'#263d3866');oval(98,163,67,7,'#2d3229a3');
 // Split oak feet and the narrow side return.
 for(const x of [42,141]){
  box(x,115,15,50,'#704536');box(x+2,122,5,39,'#bd7844','');
  box(x-2,154,19,8,'#544437');box(x,155,14,2,'#ba9858','');
 }
 path('M153 114L170 94V139L153 154Z','#664634',edge,2.4);
 box(40,103,117,48,'#764735');
 for(let i=0;i<3;i++)box(43,109+i*13,111,12,['#526853','#466158','#335048'][i],edge,1.2);
 for(const x of [47,139]){
  box(x,107,10,43,'#af7347');box(x+1,109,2,37,'#dcaa67','');
  for(const y of [114,142])oval(x+5,y,2,2,'#f8dc89');
 }
 box(38,145,121,6,'#926240');
 path('M38 145H158M62 116H81M111 129H132','','#dcad70',1.6);
 path('M30 101L47 80H177L163 101Z','#cb9553',edge,2.8);
 path('M42 89H164M37 96H154','','#875032',1.4);
 box(30,101,133,10,'#96603c');box(31,102,131,3,'#f3c683','');
 path('M163 101L177 80V91L163 111Z','#704433',edge,2);
 // Layered brass forestry seal with an enamel fir.
 for(const [r,color] of [[20,edge],[18,'#c38b43'],[16,'#ffe09b'],[14,'#27493f']] as const)oval(98,129,r,r,color);
 path('M98 116L90 126H94L87 134H96V139H100V134H109L102 126H106Z','#e7c66d');
 path('M98 118L92 125L98 123Z','#fff4be');
 // A posted paper contour map and a dotted detour around a blue stream.
 box(66,31,78,55,'#825338');box(70,34,70,49,'#d7ad69');
 path('M73 36L97 38L114 35L138 38L136 78L116 76L92 80L71 76Z','#f7e2ac','#604736');
 path('M104 38Q122 50 107 58T113 76','','#68a3a1',4);
 path('M80 65Q90 50 101 62T130 49','','#934737',1.6);
 for(const x of [80,93,128])path(`M${x} 46l-5 9h10Z`,'#64744c');
 for(const x of [75,135])oval(x,40,2.5,2.5,'#9b4b36');
 // Stacked ledgers, a short waymarker and a spool of cord.
 for(const y of [85,78]){
  box(115,y,36,8,y===85?'#603838':'#325450');
  box(118,y+2,30,4,'#f8d89a','');
 }
 path('M61 85L70 78L108 82L106 94L69 91Z','#cb8e4a',edge,2);
 path('M69 85L97 88M84 81L81 88L86 92','','#744532',1.7);
 oval(153,91,10,4,'#734832');box(145,77,16,13,'#cc945d');
 for(let j=0;j<4;j++)oval(153,88-3*j,9,3,j%2?'#f7cd7d':'#b98148');
 oval(153,76,10,4,'#7c5435');oval(152,75,7,2,'#daae72');
 // Hanging work light, with a narrow reflection on the front lip.
 box(45,34,7,52,'#915a35');box(33,32,30,6,'#af7243');
 path('M38 37V49M34 49Q38 37 42 49','','#473b32',3);
 box(25,51,26,32,'#46403b');box(29,55,18,22,'#ffbf4a','#91632f');
 path('M21 52L34 44H42L55 52Z','#315549',edge,2.3);
 path('M31 56H45V71H31Z','#fff2ae');box(37,54,2,24,'#715037','');
 const glow=c.createRadialGradient(38,67,2,38,67,38);
 glow.addColorStop(0,'#fff29999');glow.addColorStop(.36,'#ffca5370');glow.addColorStop(1,'#ef972300');
 c.fillStyle=glow;c.fillRect(0,29,76,76);
 oval(50,94,12,2,'#ffed9ba6');
 tex.refresh();
 return key;
}

export function woodlandMarker(scene:Phaser.Scene,kind:'wind'|'soft-bank'|'detour',crossed=false){
 const key='woodland-'+kind+(crossed?'-supported':'');
 if(scene.textures.exists(key))return key;
 const tex=scene.textures.createCanvas(key,200,180);
 if(!tex)return 'outing-'+kind;
 const c=tex.context;
 const {oval,path}=brushes(c);
 const timber=(d:string,w:number)=>{
  path(d,'',edge,w+4);path(d,'','#834c32',w);
  c.save();c.translate(-1,-2);
  path(d,'','#bc7d44',w*.62);path(d,'','#f3c176',1.6);c.restore();
 };
 oval(105,149,70,12,'#41382b38');oval(91,147,56,7,'#393d2f47');
 if(kind==='wind'){
  if(crossed)timber('M112 149L122 91M118 111L108 98',9);
  timber('M49 142L82 116L146 81M83 117L91 79M113 102L150 114',13);
  for(const [x,y] of [[49,142],[91,79],[150,114]]){
   oval(x,y,8,7,edge);oval(x,y,6,5,'#fbca84');oval(x,y,3,2,'#aa643a');
  }
  for(const [x,y,a] of [[145,75,-.7],[136,73,.6],[159,85,.3],[151,61,-1.4],[130,88,-.2],[95,92,-.6]]){
   oval(x,y,14,7,a>0?'#365842':'#53733f',a);
   oval(x-1,y-3,11,3,a>0?'#719353':'#a8b451',a);
  }
  if(crossed)path('M113 94L126 101M115 90L128 97','','#f7d37e',3);
 }else if(kind==='soft-bank'){
  path('M30 139Q66 118 116 132T176 130Q147 157 92 146T30 139Z','#458282','#38645c',2);
  path('M51 138L76 134M121 141L140 142','','#bce6d5',2);
  for(const x of [59,139])timber(`M${x} 139v-44`,9);
  const line=crossed?'M55 104L142 105':'M55 104Q89 139 142 105';
  path(line,'',edge,7);path(line,'','#e0b260',4);
 }else{
  timber('M95 151V57',14);
  path('M49 68H130L152 87L130 104H49Z','#865037',edge,3);
  path('M49 62H130L152 81L130 99H49Z','#e2b15e',edge,3);
  path('M53 66H129L143 79M57 93H86','','#ffe3a2',3);
  path('M71 81H127M115 72L127 81L115 90','','#264e44',5);
  for(const y of [72,90])oval(58,y,3,3,edge);
  path('M87 114L103 117M87 119L103 122','','#f7d77b',3);
 }
 for(const x of [38,71,154]){
  oval(x,152,15,4,'#34483955');
  for(const v of [-1,0,1])oval(x+v*5,148,3,9,v?'#52703d':'#899b49',v*.8);
 }
 tex.refresh();
 return key;
}

// The journal records the route but not which tool was returned. Use the
// town's permanent bands once signed off, never infer a loan from the weather.
export function woodlandPost(scene:Phaser.Scene,stage:number,tool?:Loan){
 const state=markerStage(stage);
 const key='waymarker-'+state+(stage===4?'-'+(tool??'town'):'');
 if(scene.textures.exists(key))return key;
 const tex=scene.textures.createCanvas(key,200,180);
 if(!tex)return 'outing-post-'+state;
 paintWaymarker(tex.context,stage,tool??'town');
 tex.refresh();
 return key;
}
