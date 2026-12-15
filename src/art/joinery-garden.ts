import {fern,paintWoodlandTree,crownCount} from './woodland.ts';

// A cutaway of the workshop in the mill garden. Only the floor inside the
// existing timber frame is playable. Cache this scenery once per texture.
type Brush=CanvasRenderingContext2D;
type Shade=string|CanvasGradient;
export const gardenPlate={left:-544,top:-288,width:1664,height:1088};
const ink='#263934';
export const gardenLights=[[-105,150],[682,396],[215,566],[393,566],[90,-24],[479,-24]] as const;
function oval(c:Brush,x:number,y:number,w:number,h:number,fill:Shade,angle=0){
 c.beginPath();c.ellipse(x,y,w,h,angle,0,2*Math.PI);c.fillStyle=fill;c.fill();
}
function path(c:Brush,d:string,color:Shade,edge=ink,width=2){
 const shape=new Path2D(d);
 if(color){c.fillStyle=color;c.fill(shape);}
 if(width){c.strokeStyle=edge;c.lineWidth=width;c.stroke(shape);}
}
function board(c:Brush,x:number,y:number,w:number,h:number,color:Shade,r=3){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();c.strokeStyle='#3b342a';c.lineWidth=1.8;c.stroke();
}
function wash(c:Brush,x:number,y:number,r:number,color:string){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 oval(c,x,y,r,r,g);
}
function span(c:Brush){
 c.save();c.translate(-240,219);c.rotate(-.056);
 oval(c,8,12,127,47,'#14313461');
 for(let i=0;i<15;i++){
  const x=i*15-112,y=-35+Math.cos(i*.45)*6;
  board(c,x,y,15,79,i%2?'#a36c47':'#946446');
  path(c,`M${x+4} ${y+3}v65`,'','#e8b568',1.3);
  for(const j of [6,66])oval(c,x+8,y+j,1.6,1.6,ink);
 }
 for(const y of [-29,41]){
  for(let i=0;i<4;i++){
   const x=-106+i*70;
   board(c,x-6,y-24,12,30,'#79513b');
   oval(c,x,y-23,7,4,ink);oval(c,x,y-24,6,3,'#e0b171');
   if(i<3){
    const rope=`M${x} ${y-18}q35 16 70 0`;
    path(c,rope,'','#393932',5);path(c,rope,'','#d9b66e',2);
   }
  }
 }
 c.restore();
}
function* stream(c:Brush,rand:()=>number){
 const river='M-335 -320Q-211 -104 -303 18T-241 184Q-165 266 -250 378T-208 865';
 for(const [w,color] of [[183,'#374e3ec7'],[170,'#927e5a'],[159,'#614d3c'],[151,'#89bbac'],[139,'#468986'],[118,'#337983'],[84,'#2c6a79']] as const)path(c,river,'',color,w);
 c.save();c.lineWidth=144;
 const shape=new Path2D(river);
 for(let i=0;i<1050;i++){
  if(i%36===0)yield;
  const x=-451+rand()*401,y=-280+rand()*1080;
  if(!c.isPointInStroke(shape,x-gardenPlate.left,y-gardenPlate.top))continue;
  oval(c,x,y,3+rand()*24,1+rand()*3,i%2?'#1d566d59':'#63a29e61');
  if(i%4===0){
   path(c,`M${x-8} ${y}q4 -3 8 0t9 0`,'','#abded099',1.3);
   c.lineWidth=144;
  }
 }
 c.restore();
 for(const [x,y] of [[-278,61],[-311,93],[-201,359],[-253,442],[-292,573],[-219,-86]]){
  for(let i=0;i<7;i++){
   const u=x+rand()*36,v=y+rand()*30;
   oval(c,u+3,v+3,15,6,'#173f47a8');oval(c,u,v,11,6,'#233f3b');
   oval(c,u-1,v-1,10,5,'#689556');oval(c,u-4,v-3,5,1.4,'#bad477');
   if(i===6){
    for(let j=-2;j<=2;j++)oval(c,u+j*2,v-5,2.8,5,'#ffcfba',j*.49);
    oval(c,u,v-4,3,2,'#efaa46');
   }
  }
 }
 span(c);
}
function stack(c:Brush,x:number,y:number){
 c.save();c.translate(x,y);c.rotate(-.076);
 oval(c,5,-7,75,22,'#182e2e76',-.32);
 for(let row=0;row<3;row++)for(let j=0;j<3-row;j++){
  const u=-50+row*10+j*20,v=-16*row;
  path(c,`M${u} ${v-10}l66 -25q12 3 10 17l-74 28Z`,'#855036');
  path(c,`M${u+3} ${v-7}l61 -23m-13 9l11 -4`,'','#d49250',1.7);
  for(const [r,color] of [[11,ink],[9,'#e8b775'],[6,'#9c6039'],[4,'#ffd285'],[1.8,'#89563c']] as const)oval(c,u,v,r,r,color);
 }
 c.restore();
}
function plinth(c:Brush){
 for(let i=0;i<9;i++){
  c.fillStyle='#231e2720';c.beginPath();c.roundRect(4-i*3,32+i*2,569+i*6,484,14);c.fill();
 }
 for(let i=0;i<16;i++){
  const x=13+i*34.5;
  board(c,x,478,34,37,i%3?'#716954':'#877863',5);
  path(c,`M${x+3} 503h27`,'','#b39c73',2);
 }
 for(let i=0;i<3;i++){
  const x=239-6*i,y=495+11*i;
  board(c,x,y,130+i*12,14,'#85583c');
  path(c,`M${x+3} ${y+2}h${124+i*12}`,'','#e0ad67',2);
 }
 for(const x of [4,557]){
  board(c,x,17,16,479,'#6e4332');
  for(let y=41;y<482;y+=54){
   board(c,x-2,y,20,17,'#9e673e');
   oval(c,x+7,y+7,4,4,'#402e2b');oval(c,x+6,y+6,2,2,'#efc578');
  }
 }
 // Head of the cutaway roof. The stepped copper flashing catches the sun.
 for(let row=0;row<3;row++){
  const x=1+row*6,y=8-row*12;
  board(c,x,y,574-12*row,16,['#59392c','#863f30','#a75837'][row]);
  for(let j=0;j<22;j++){
   const u=x+j*(574-12*row)/22;
   path(c,`M${u+2} ${y+1}l-1 11h20`,'','#392e2b9c',2);
   path(c,`M${u+3} ${y+8}h17`,'','#e69752a8',1.3);
  }
 }
 board(c,12,-21,552,8,'#7e4f33');
 path(c,'M16 -19H560','','#ebba6c',2);
}
function lantern(c:Brush,x:number,y:number){
 oval(c,x+6,y,22,5,'#182f315e');
 board(c,x-4,y-47,8,47,'#72472e');
 board(c,x-10,y-46,20,24,'#c48b4a');
 board(c,x-7,y-43,14,17,'#f5c164');
 path(c,`M${x-14} ${y-46}l14 -14l14 14Z`,'#28544d');
 oval(c,x,y-60,3,3,'#ffd380');
 wash(c,x,y-35,35,'#ffe9a7a1');
}
// Pause only between complete brush operations. Preserve the seed and canvas
// transform so the final picture is identical after a direction change.
export function* millGarden(c:Brush){
 let seed=5518;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 c.save();c.translate(-gardenPlate.left,-gardenPlate.top);c.lineJoin='round';c.lineCap='round';
 const ranch=c.createRadialGradient(288,242,110,288,242,886);
 ranch.addColorStop(0,'#a19b60');ranch.addColorStop(.51,'#6b8653');ranch.addColorStop(1,'#284640');
 c.fillStyle=ranch;c.fillRect(-544,-288,1664,1088);
 for(let i=0;i<330;i++){
  if(i%24===0)yield;
  wash(c,rand()*1664-544,rand()*1088-288,34+rand()*90,i%3?'#27443940':'#f8d37939');
 }
 const lane='M-395 217Q-115 157 -78 321T131 544Q265 547 319 598T306 878M319 582Q792 529 713 297T962 39';
 for(const [w,col]of [[86,'#33483153'],[76,'#987e55'],[72,'#b99e70'],[55,'#cbb17e']] as const)path(c,lane,'',col,w);
 const road=new Path2D(lane);
 for(let i=0;i<2700;i++){
  if(i%24===0)yield;
  const x=rand()*1550-500,y=rand()*1000-250;
  c.lineWidth=77;
  if(c.isPointInStroke(road,x+544,y+288)){
   oval(c,x,y,rand()*5+1,2,'#7756374b');oval(c,x-1,y-1,3,1,'#ffe9b776');continue;
  }
  if(i%11===0)fern(c,x,y,.5+rand()*.34,i%2===0);
  else{
   oval(c,x,y,5,1.5,'#253e3766');
   for(let j=-1;j<=1;j++)oval(c,x+j*2,y-2,1.3,4,'#416442',j*.7);
   if(i%7===0){
    oval(c,x,y-7,3,3,'#4d4833');oval(c,x,y-8,2.5,2.5,i%3?'#e89162':'#ffdc83');
   }
  }
 }
 yield* stream(c,rand);
 yield;
 const trees=new Map<number,HTMLCanvasElement>();
 for(let j=-3;j<10;j++)for(let i=-6;i<=12;i++){
  if(i%5===0)yield;
  const x=i*94+rand()*65,y=j*89+rand()*52;
  if(x>-99&&x<670&&y>-60&&y<613||x>-379&&x<-120||y>490&&x>150&&x<467)continue;
  c.lineWidth=115;if(c.isPointInStroke(road,x+544,y+288))continue;
  const kind=Math.floor(rand()*crownCount),size=.72+rand()*.61;
  if(!trees.has(kind)){
   const tile=document.createElement('canvas');tile.width=128;tile.height=148;
   yield;
   paintWoodlandTree(tile.getContext('2d')!,kind);trees.set(kind,tile);
  }
  c.drawImage(trees.get(kind)!,x-64*size,y-131*size,size*128,size*148);
 }
 yield;
 stack(c,655,170);stack(c,651,233);
 // Group cut flowers beneath the windows rather than scattering them
 // across the approach to the door.
 for(const side of [-1,1]){
  c.save();c.translate(288,0);c.scale(side,1);
  for(let j=0;j<3;j++){
   yield;
   c.save();c.translate(304,92+148*j);
   oval(c,9,14,27,68,'#1d342d5c');
   board(c,-16,-54,34,108,'#874d39');
   board(c,-12,-49,26,98,'#453731');
   for(let i=0;i<37;i++){
    const x=rand()*18-9,y=rand()*86-43;
    oval(c,x,y,11,8,'#234839');oval(c,x-2,y-3,9,6,'#55804a');
    oval(c,x-3,y-6,5,3,'#9eaf53');
    if(i%2){
     oval(c,x,y-5,5,5,'#6a4e32');oval(c,x,y-6,4,4,j===1?'#f4cb6a':'#dc7650');
     oval(c,x-1,y-7,1.7,1.7,'#ffecaa');
    }
   }
   c.restore();
  }
  c.restore();
 }
 // Calm the exterior and fade out beyond the camera's usual limits.
 const shade=c.createRadialGradient(288,257,156,288,257,855);
 shade.addColorStop(0,'#17363310');shade.addColorStop(.62,'#17363346');shade.addColorStop(1,'#122f38af');
 c.fillStyle=shade;c.fillRect(-544,-288,1664,1088);
 yield;
 plinth(c);
 for(const [x,y] of gardenLights)lantern(c,x,y);
 yield;
 c.globalCompositeOperation='destination-in';
 for(const vertical of [false,true]){
  const g=vertical?c.createLinearGradient(0,-288,0,800):c.createLinearGradient(-544,0,1120,0);
  g.addColorStop(0,'#0000');g.addColorStop(.105,'#000');g.addColorStop(.895,'#000');g.addColorStop(1,'#0000');
  c.fillStyle=g;c.fillRect(-544,-288,1664,1088);
 }
 c.restore();
}

export function nightLamp(c:Brush){
 wash(c,64,64,64,'#ffae3394');wash(c,64,64,37,'#ffcc559c');
 wash(c,64,64,16,'#fff7adad');
 c.fillStyle='#fff3ad';c.fillRect(59,57,10,14);
}

// Floor depth is below the rug, placeable objects and walk markers.
export function floorLight(c:Brush){
 c.save();c.beginPath();c.roundRect(24,92,528,395,5);c.clip();
 const dark=c.createRadialGradient(283,270,125,283,270,325);
 dark.addColorStop(0,'#71391e00');dark.addColorStop(1,'#63302358');
 c.fillStyle=dark;c.fillRect(24,92,528,395);
 for(const [x,y,w] of [[176,181,93],[400,190,71],[125,320,55]]){
  oval(c,x+7,y,w,12,'#422a2839',.018);
  oval(c,x+14,y+7,w+5,13,'#422a2818',.018);
 }
 const rim=c.createLinearGradient(0,92,0,119);
 rim.addColorStop(0,'#482a246b');rim.addColorStop(1,'#482a2400');
 c.fillStyle=rim;c.fillRect(24,92,528,27);
 c.restore();
}
