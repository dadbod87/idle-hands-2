import type Phaser from 'phaser';
import {oval,light} from '../art/woodland-ridge.ts';
type Brush=CanvasRenderingContext2D;
const ink='#343532';

function pen(c:Brush){
 c.lineJoin='round';c.lineCap='round';
 return (d:string,fill:string,edge=ink,w=1.6)=>{
  const path=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(path);}
  if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke(path);}
 };
}

// Nella keeps a pencil in her hair. Her other one is behind the ear
// on the same side. Neither has been seen since Tuesday.
function carpenter(c:Brush){
 const p=pen(c);
 oval(c,35,72,21,5,'#31352259');
 oval(c,32,71,13,3,'#3131317a');
 for(const x of [23,34]){
  c.save();c.translate(x,0);
  p('M0 52H9L8 69H1Z','#414c56');
  p('M1 55V64','','#748993',2);
  p('M0 62H9L10 68Q16 72 8 72H0Z','#754734');
  p('M2 63H7M2 68H8','','#d39153',1.6);
  p('M1 71H11','','#302b2b',2);
  c.restore();
 }
 p('M22 33Q12 35 15 48L19 50L19 56Q22 61 26 55L25 44H39L40 56Q51 60 48 48Q51 34 41 33Z','#31766d');
 p('M16 42L19 37L24 35M43 36L46 39','','#76a97f',2);
 p('M15 46L22 47L21 52L14 51ZM41 46L49 45V50L42 51Z','#f6db9f');
 for(const x of [18,46]){
  oval(c,x,54,4,4.5,'#b57552',ink);
  oval(c,x-1,53,2,2,'#e2a36d');
 }
 p('M22 33L29 34L32 39L36 34L42 33L40 42L43 59H21L23 42Z','#894931');
 p('M25 42L37 42L40 56L24 56Z','#bf7442','');
 p('M22 49H41V52H22Z','#563a2b');
 p('M28 48H34V53H28Z','#e3ad50');
 p('M35 49L36 43M39 49L41 41','','#e6bf6e',2);
 p('M33 52L41 51V57L36 58L33 56Z','#a05b31');
 for(const x of [25,39])oval(c,x,39,1.4,1.4,'#fada7c');
 oval(c,21,12,9,10,'#593c32',ink);
 oval(c,19,10,6,6,'#986044');
 p('M15 16L28 7','','#e9a635',3);
 for(const x of [19,45])oval(c,x,24,3,4,'#ac6749',ink);
 p('M19 17Q18 5 33 6Q48 9 44 25Q44 34 34 36Q20 36 19 27Z','#ac6546');
 p('M20 19L33 11L42 18L40 28Q38 34 29 33Q20 32 20 25Z','#d69260','');
 p('M19 29Q13 17 18 11Q24 0 39 6Q46 5 47 19L41 17L36 13Q34 18 26 18L30 14L22 18Z','#613a2b');
 p('M18 16Q23 6 34 7L29 11L38 8Q43 8 44 13L37 10Q27 15 18 16','#965639','');
 p('M18 14Q28 1 42 9L44 13Q30 7 18 18Z','#318777');
 p('M21 12Q28 6 38 9','','#99c480');
 p('M13 6L23 13','','#342e2a',3.6);
 p('M13 6L21 12','','#f9be59',2);
 for(const x of [26,38]){
  oval(c,x,22.5,1.75,2.4,ink);
  oval(c,x-.4,21.6,.7,.7,'#fff8d4');
  oval(c,x,27,2.8,1.35,'#b75e45');
  p('M'+(x-2)+' 19l4 -.6','','#503628',1.25);
 }
 p('M30 30Q34 32 36 29','','#653829',1.2);
 oval(c,18,28,1.7,1.9,'#ffc85a',ink);
}

function board(c:Brush){
 const p=pen(c);
 oval(c,75,150,65,7,'#41393241');
 for(const x of [26,118]){
  c.save();c.translate(x,0);
  p('M-7 108H7V148H-7Z','#714831');
  p('M-5 123V145','','#d49658',3);
  p('M-8 136H8V141H-8Z','#415955');
  oval(c,-2,138,1.6,1.6,'#ffdc82');
  c.restore();
 }
 for(const x of [10,126]){
  c.save();c.translate(x,0);
  p('M-1 24H9V121H-1Z','#75412d');
  p('M1 27V117M5 44V61M5 80V96','','#d79653',1.3);
  for(const y of [36,106]){
   p('M-3 '+y+'h15v8h-15Z','#3d645d');
   oval(c,3,y+4,2,2,'#f1b350',ink);
  }
  c.restore();
 }
 p('M18 24H126V41L115 36H18Z','#67452854','');
 p('M10 22L33 4H111L134 22V28H10Z','#5e422f');
 p('M3 23L28 4H116L141 23Z','#295250');
 p('M12 17H132M22 10H122','','#498076',3);
 for(let x=29;x<=118;x+=13)p('M'+x+' 6l-4 7m-2 2l-4 6','','#233f40',1);
 p('M4 21H140V25H4Z','#975034');
 p('M6 21H138M29 4H115','','#f3ba70');
 p('M56 23L72 10L88 23L72 35Z','#25655c');
 p('M63 23L72 16L81 23L72 30Z','#e6af56','#ffda81');
 p('M7 113H137V123H7Z','#7b482c');
 p('M9 114H135M34 119H55M82 118H122','','#d99757',2);
 // Climbing ivy stays clear of the posted sheets, including the open state.
 for(const side of [-1,1]){
  const x=72+side*54;
  for(let i=0;i<(side<0?12:7);i++){
   const u=x+Math.sin(i*2.2)*6,v=27+i*4;
   oval(c,u,v,5,4,'#34594a','#293e35');
   oval(c,u-1,v-1,3,2,i%2?'#8d9b42':'#648748');
   if(i%3===1)oval(c,u-3,v+3,2,2,'#e7a33b');
  }
 }
 light(c,70,34,49,'#ffc86345');
}

// Retain each source's dimensions and pivot. Bake once per displayed state.
export function yardTexture(scene:Phaser.Scene,id:string){
 const key='yard-'+id;
 if(scene.textures.exists(key))return key;
 // Use the bare pine for both stages. The bundled logs replace the
 // small hanging supply icon on the original available sprite.
 const base=id.startsWith('pine-')?id.replace(/-available$/,'-exhausted'):id;
 const source=scene.textures.get(base).getSourceImage() as HTMLImageElement;
 const w=source.width,h=source.height;
 const texture=scene.textures.createCanvas(key,w*2,h*2);
 if(!texture)return id;
 const c=texture.context;c.scale(2,2);
 if(id==='carpentry-attendant')carpenter(c);
 else{
  c.drawImage(source,0,0,w,h);
  if(id.startsWith('pine-'))deadfall(c,id,h);
  else board(c);
 }
 texture.refresh();
 return key;
}

// The cut faces and cord disappear together when the common pile runs
// out. Leave shavings, pitch and a short rootstock, never a phantom bundle.
function deadfall(c:Brush,id:string,h:number){
 const p=pen(c);
 c.save();c.translate(56,h-10);
 const flip=id.includes('sheltered');
 if(flip)c.scale(-1,1);
 oval(c,3,1,50,7,'#21372d49');
 const chip=(x:number,y:number)=>{
  p('M'+x+' '+y+'l6 -3l-2 4l-5 1Z','#f1ca7b','#795032',.85);
 };
 for(const [x,y] of [[28,-4],[33,1],[21,4],[-39,5],[-32,-7]] as const)chip(x,y);
 c.lineWidth=1.5;
 p('M13 0L15 -14L21 -17L25 -14L29 -17L30 -4L37 0L24 -2L19 2Z','#64412c');
 p('M16 -11L17 -4M21 -12L22 -7M26 -14V-5','','#ac7746');
 oval(c,22,-15,8,3.5,'#e8b960',ink);
 oval(c,23,-15,4,1.7,'#a36c3b');
 for(const [x,y] of [[29,-3],[32,-4],[13,0],[-9,2],[-2,3]] as const){
  oval(c,x,y,5,3,'#466543','#304535');
  oval(c,x-1,y-1,3,1.5,'#9caa51');
 }
 if(id.endsWith('available')){
  // Stack different lengths around the fork, lit from the upper left.
  const log=(x:number,y:number,l:number)=>{
   c.save();c.translate(x,y);c.rotate(-.16);
   p('M0 -7H'+l+'q6 7 0 14H0Z','#794331');
   p('M0 -6H'+l+'v6H0Z','#b66d3b','');
   p('M1 -4H'+(l-3)+'M10 -2H18','','#f3b563',1.5);
   p('M9 3H21M25 2H31','','#4d342a',1.4);
   oval(c,0,0,7,7.4,'#f4c976',ink);
   oval(c,0,0,4,4.3,'#d48b43','#a85a32');
   oval(c,-1,0,1.5,2,'#ffdd92');
   c.restore();
  };
  oval(c,-15,1,34,6,'#2a322b77');
  log(-38,-4,48);log(-24,-3,38);log(-32,-15,45);
  p('M-12 -26Q-7 -23 -6 -1L-12 0Q-13 -21 -18 -25Z','#347362');
  p('M-15 -24Q-11 -19 -9 -3','','#f5c472',1.5);
  oval(c,-10,-13,3.4,3.5,'#febc50',ink);
 }
 c.restore();
}
