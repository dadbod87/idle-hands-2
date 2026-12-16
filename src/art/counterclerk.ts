import type {EncounterActor} from '../phaser/EncounterActor.ts';
import {tideMotion} from './tide-motion.ts';
import {warning,type Duel,type Stone} from '../game/counterclerk.ts';

const ink='#17263c';
type Brush=CanvasRenderingContext2D;
export function drawDocket(c:Brush,d:Duel,progress=0,destination?:Stone,actor?:EncounterActor){
 c.save();c.scale(c.canvas.width/540,c.canvas.height/276);
 c.lineJoin='round';c.lineCap='round';
 const {path,dot,shine}=brushes(c);
 const water=c.createLinearGradient(0,0,0,276);
 water.addColorStop(0,'#111b32');water.addColorStop(.54,'#287684');water.addColorStop(1,'#11334b');
 c.fillStyle=water;c.fillRect(0,0,540,276);
 shine(270,95,165,'#8ef9e38e');
 for(let i=0;i<17;i++){
  c.save();c.translate(i*36-12,0);c.scale(1,.35+.66*Math.sin(i*1.71)**2);
  path('M-40 -9H35L16 20L6 25L-11 73L-13 26L-27 17Z','#192e46','#101f33',2);
  path('M-13 26L3 15L-10 60Z','#396077',ink,0);c.restore();
 }
 for(let i=0;i<48;i++)dot((i*111)%540,145+(i*47)%129,5+i%23,1.5,'#8efcfa47');
 const w=warning(d);
 const {hop,strike,load,splash,beam,crack}=tideMotion(progress);
 const x=(i:number)=>90+i*180;
 const target=destination??d.stone;
 const hit=w?.claws.includes(target),flash=w?.moon===target&&!hit;
 const recoil=flash?Math.sin(Math.PI*crack):0;
 const jolt=Math.sin(Math.PI*splash);
 const sealX=270+(d.shells-1)*17-25.5;
 const sealY=135+strike*10-recoil*10;
 for(const i of [0,1,2] as const){
  const u=x(i),hot=w?.claws.includes(i),moon=w?.moon===i;
  c.save();
  if(hot)c.translate(0,jolt*9);
  if(moon&&!hot){
   const beam=c.createLinearGradient(0,0,0,210);
   beam.addColorStop(0,'#fffcc400');beam.addColorStop(1,'#fff4ab9e');
   c.fillStyle=beam;c.fillRect(u-35,0,70,217);
   shine(u,186,79,'#ffec848c');
  }
  dot(u,238,79,21,'#071f37a3');
  dot(u,228,73,23,ink);dot(u,227,68,20,'#4c6170');
  dot(u,219,72,23,ink);dot(u,216,68,20,hot?'#c54943':moon?'#eab54a':'#59a7a4');
  dot(u,217,61,15,hot?'#8b3640':moon?'#ffdf80':'#347785');
  if(hot){
   for(const sign of [-1,1]){
    c.save();c.translate(u+46*sign,215);
    path('M-8 -8L8 8M-8 8L8 -8','','#ffe19d',5);c.restore();
   }
  }
  if(moon){
   c.save();c.translate(36,0);
   shine(u,172,36,hot?'#ff6a4455':'#ffe587ba');
   dot(u,172,17,17,hot?'#ffba87':'#fff3ab');dot(u+7,166,14,14,'#346477');
   if(hot)path('M'+(u-15)+' 187l30 -30','','#ff694f',6);
   c.restore();
  }
  if(hot){
   for(const sign of [-1,1]){
    c.save();c.translate(u+sign*47,177+load*8);
    path('M-12 -6L0 4L12 -6L12 3L0 14L-12 3Z','#ff9756',ink,3);c.restore();
   }
  }
  c.restore();
 }
 drawClerk(c,270,103-recoil*10,strike,target,d.shells,w?.claws??[]);
 if(!w&&d.shells===0){c.restore();return;}
 // The water reacts at the claw, including when the player escapes.
 if(w&&splash>0){
  for(const stone of w.claws){
   const px=x(stone);
   c.save();c.translate(px,225);c.globalAlpha=1-splash*splash;
   c.strokeStyle='#acf9ff';c.lineWidth=4;
   c.beginPath();c.ellipse(0,4,43+54*splash,10+25*splash,0,0,2*Math.PI);c.stroke();
   for(const sign of [-1,1]){
    c.save();c.scale(sign,1);
    for(let n=0;n<5;n++){
     const dx=31+8*n+splash*(19+6*n),dy=-(37+12*(n%3))*jolt;
     dot(dx,dy,3+n%3,6,'#acfafa');
     dot(dx-7,dy-12,2.5,3,'#efffff');
    }
    c.restore();
   }
   c.restore();
  }
 }
 const u=x(d.stone)+(x(target)-x(d.stone))*hop;
 if(flash&&beam>0){
  const bx=u+(sealX-u)*beam,by=202+(sealY-202)*beam;
  c.save();c.globalAlpha=1-crack;
  const ray='M'+(u+(actor?18:0))+' 202L'+bx+' '+by;
  path(ray,'','#ffcc5896',17);path(ray,'','#ffffd9',6);shine(bx,by,43,'#fff2aaee');
  c.restore();
  if(crack>0){
   c.save();c.translate(sealX,sealY);
   dot(0,0,9,9,ink);
   c.globalAlpha=1-crack*crack;
   for(let j=0;j<8;j++){
    c.rotate(Math.PI/4);
    c.save();c.translate(0,6+crack*(28+10*(j%3)));c.rotate(j+crack*5);
    path('M-6 -5L6 0L-3 8Z',j%2?'#ff829e':'#ffe99c',ink,1);c.restore();
   }
   c.restore();
  }
 }
 const arc=Math.sin(hop*Math.PI);
 dot(u,228,19-arc*8,5,'#12243785');
 if(arc>.01&&target!==d.stone){
  for(let k=1;k<=5;k++){
   const back=Math.max(0,hop-k*.058);
   dot(x(d.stone)+(x(target)-x(d.stone))*back,203-Math.sin(back*Math.PI)*46,9-k,6-k,'#97fff586');
  }
 }
 c.translate(u,215-arc*46-(hit?18*jolt:0));
 if(actor){
  const pose=arc>.16&&target!==d.stone?(target<d.stone?actor.left:actor.right):actor.ready;
  c.save();c.translate(-8,9);c.rotate((target-d.stone)*arc*.12+(hit?jolt*.47:0));
  c.drawImage(pose,-34,-81.6,68,88.4);c.restore();
  c.translate(18,-2);c.scale(.88,.88);
 }
 c.rotate((target-d.stone)*arc*.48+(hit?jolt*1.1:0));
 if(hit&&jolt>0)shine(0,-10,50,'#ff776bcc');
 path('M0 -7V12','',ink,12);path('M0 -7V12','','#ffc763',6);
 dot(0,-11,18,18,ink);dot(0,-11,14,14,'#ffcf73');dot(0,-11,11,11,'#54bada');
 path('M-6 -10L0 -18M0 -6L6 -14','','#ecffff',3);
 c.restore();
}

function brushes(c:Brush){
 const path=(shape:string,fill:string|CanvasGradient,edge=ink,width=4)=>{
  const p=new Path2D(shape);
  if(fill){c.fillStyle=fill;c.fill(p);}
  if(width){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p);}
 };
 const dot=(x:number,y:number,w:number,h:number,color:string|CanvasGradient)=>{
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill();
 };
 const shine=(x:number,y:number,r:number,color:string)=>{
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  dot(x,y,r,r,g);
 };
 return {path,dot,shine};
}

// The bottom plate stays put. Only the short thumb rotates onto it.
// Use the same shell in the hearing, the pool and both bank attacks.
export function drawPincer(c:Brush,closed=false){
 const {path,dot}=brushes(c);
 const glaze=c.createLinearGradient(-24,-39,12,27);
 glaze.addColorStop(0,'#ffcd78');glaze.addColorStop(.38,'#f56b3e');
 glaze.addColorStop(.72,'#cd3d37');glaze.addColorStop(1,'#722540');
 path('M-20 21Q-39 8 -18 -9L-2 -9L13 -24L16 -49Q46 -36 42 -6Q40 16 18 24Q-3 31 -20 21Z',glaze);
 path('M6 -13L16 -24L18 -43L24 -37L21 -19L9 -8Z','#9d3940',ink,0);
 path('M-21 11Q16 30 39 -8Q35 18 12 21Q-12 26 -21 11Z','#74283e',ink,0);
 path('M23 -38Q35 -27 34 -14','','#ffc969',5);
 path('M28 -30L31 -24','','#fff1b5',3);
 c.save();
 if(closed){c.translate(-15,0);c.rotate(.34);c.translate(15,0);}
 path('M-22 17Q-47 -8 -29 -35Q-16 -51 0 -48L-9 -21L1 -7L-4 8',glaze);
 path('M-29 -10Q-30 -28 -10 -39','','#ffae59',7);
 path('M-26 -23Q-24 -29 -17 -33','','#fff3ae',4);
 c.restore();
 path('M-23 9Q-12 14 5 7Q17 3 22 -9','','#ff924a',4);
 dot(14,7,4,3,'#f8b061');dot(23,2,2.7,2.5,'#fdd380');
 if(closed){
  dot(-7,-3,14,13,ink);dot(-7,-3,11,10,'#c88840');
  dot(-7,-5,9,8,'#ffda72');
  path('M-11 -9V-1M-4 -9V-1','','#743c32',3);
 }
}

// The same crab appears in the pool before a hearing. The seal count and
// gaze vary without baking the arena or its controls into the world sprite.
export function drawClerk(c:Brush,x:number,y:number,slam:number,target:Stone,shells:number,claws:readonly Stone[],raised=0,stung=false){
 const {path,dot,shine}=brushes(c);
 c.save();c.translate(x,y+slam*10);
 dot(0,57,106,13,'#12283988');
 for(const sign of [-1,1]){
  c.save();c.scale(sign,1);
  for(let j=0;j<3;j++){
   c.save();c.translate(52,12+j*9);c.rotate(-.25+j*.3);
   path('M-13 3Q29 -22 53 5L68 40L48 18L-9 22Z','#ab4650');
   path('M5 3Q38 -8 50 10','','#f88d57',5);c.restore();
  }
  if(raised===2||raised===sign){c.restore();continue;}
  const attack=claws.includes(sign<0?0:2);
  const middle=claws.includes(1)&&(!attack);
  const reach=attack?174:middle?89-46*slam:126;
  const height=attack||middle?-40+slam*140:5;
  c.save();c.translate(67,0);
  const dx=reach-67,len=Math.hypot(dx,height);
  c.rotate(Math.atan2(height,dx));c.scale(len/90,1);
  path('M-6 -13Q44 -21 89 -10L90 9Q40 17 -5 13Z','#a84440');
  path('M8 -6L80 -4','','#e58b53',6);c.restore();
  c.translate(reach,height);c.rotate((attack||middle?.42:-.38)+slam*1.45);
  if(attack||middle)shine(0,0,62,'#ff7b4588');
  drawPincer(c,(attack||middle)&&slam>.82);
  c.restore();
 }
 const shell=c.createLinearGradient(0,-57,0,52);
 shell.addColorStop(0,'#ffad51');shell.addColorStop(.53,'#d9543c');shell.addColorStop(1,'#802f42');
 path('M-80 -12L-67 -19Q-51 -61 0 -55Q51 -61 67 -19L80 -12L72 12Q63 50 0 53Q-63 50 -72 12Z',shell);
 path('M-74 -9Q-67 20 -35 31L-38 42Q-67 29 -74 -9M74 -9Q67 20 35 31L38 42Q67 29 74 -9','#8c3040',ink,0);
 path('M-62 -23Q-48 -52 -14 -49M17 -50Q44 -54 60 -25','','#ffd581',4);
 for(const side of [-1,1]){
  for(let i=0;i<3;i++)dot(side*(61+i*4),-11+i*7,3,2.5,'#ffb464');
 }
 path('M-58 15Q0 3 58 15L43 41Q0 58 -43 41Z','#ffc678');
 path('M-26 19Q0 25 26 19M-24 32H24','','#ae5148',3);
 for(const s of [-1,1]){
  const u=s*33;
  dot(u,-28,22,25,ink);dot(u,-28,18,21,'#ffebc3');
  if(stung){
   c.save();c.translate(u,-28);c.scale(s,1);
   path('M10 -10L-10 0L10 10','',ink,6);
   c.restore();
  }else{
   dot(u+(target-1)*6,-24,10,14,ink);dot(u-3+(target-1)*6,-31,4,4,'#fff');
  }
  dot(u,0,21,14,ink);dot(u,0,17,10,'#559baa');
  dot(u-6,-3,7,3,'#b3fff2');
 }
 path('M-12 0Q0 -8 12 0','','#ffce67',4);
 if(stung){
  dot(0,14,9,12,ink);dot(0,19,5,4,'#ff8d7a');
  c.save();c.translate(-16,-12);c.rotate(.23);
 }
 path('M-36 -52L-32 -77L-11 -70L0 -88L13 -70L32 -77L36 -52Z','#aa692d');
 path('M-29 -60H29','','#ffe599',5);
 dot(0,-69,9,10,ink);dot(0,-70,7,8,'#ffdfd6');dot(-2,-73,3,3,'white');
 if(stung)c.restore();
 for(let i=0;i<4;i++){
  dot(i*17-25.5,32,8,8,ink);dot(i*17-25.5,32,5,5,i<shells?'#ff96ba':'#684763');
 }
 c.restore();
}

// A pearl on a velvet-lined half shell, presented on the middle stone.
export function pearlPrize(c:Brush){
 c.save();c.scale(c.canvas.width/540,c.canvas.height/276);
 const {path,dot,shine}=brushes(c);
 c.translate(270,213);
 shine(0,-13,86,'#ffe6a9a0');
 dot(0,26,68,12,'#15294aaa');
 path('M-60 5Q-72 -24 -48 -30Q-40 -49 -21 -43Q0 -62 21 -43Q40 -49 48 -30Q72 -24 60 5Z','#875175','#33283b',5);
 for(let i=-2;i<=2;i++)path('M0 12L'+i*22+' '+(-43+Math.abs(i)*8),'','#ffb1ae',4);
 dot(0,8,65,18,ink);dot(0,6,61,15,'#f6b06e');dot(0,4,52,12,'#a54053');
 const pearl=c.createRadialGradient(-10,-23,1,1,-12,28);
 pearl.addColorStop(0,'#fff');pearl.addColorStop(.32,'#fff4e5');pearl.addColorStop(.62,'#feb5dc');pearl.addColorStop(.88,'#92529c');pearl.addColorStop(1,'#81ddd6');
 c.beginPath();c.arc(0,-14,26,0,Math.PI*2);c.fillStyle=pearl;c.fill();c.lineWidth=3;c.strokeStyle=ink;c.stroke();
 dot(-9,-24,6,5,'#fff');dot(-1,-30,3,3,'#fff');
 for(const [x,y,r] of [[55,-48,8],[-64,-29,7],[-36,-61,5],[73,-17,4]]){
  c.save();c.translate(x,y);c.scale(r,r);
  path('M0 -1.5L.24 -.24L1 0L.24 .24L0 1.5L-.24 .24L-1 0L-.24 -.24Z','#ffec9b',ink,0);c.restore();
 }
 c.restore();
}
