import {CAVE} from '../game/moonpool.ts';

// A single, seeded painting behind the animated water and light puzzle.
// World coordinates stay consistent with the walkable cave and its walls.
type Brush=CanvasRenderingContext2D;
type Paint=string|CanvasGradient;
const ink='#101e31';
function flat(c:Brush,d:string,fill:Paint,stroke=ink,w=1.8){
 const p=new Path2D(d);
 if(fill){c.fillStyle=fill;c.fill(p);}
 if(w){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p);}
}
function lens(c:Brush,x:number,y:number,w:number,h:number,fill:Paint){
 c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);c.fillStyle=fill;c.fill();
}
function glow(c:Brush,x:number,y:number,r:number,color:string){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');lens(c,x,y,r,r,g);
}
function quartz(c:Brush,x:number,y:number,height:number,tilt:number,blue:boolean){
 c.save();c.translate(x,y);c.rotate(tilt);c.scale(height/48,height/48);
 const light=blue?'#a7e5ff':'#acffe5';
 flat(c,'M-10 -4L-12 -33L-2 -49L10 -35L13 -6L1 0Z',blue?'#436098':'#277c8d',ink,2.4);
 flat(c,'M-2 -46L7 -34L1 -27L-10 -33Z',light,ink,0);
 flat(c,'M-9 -31L0 -26L1 -4L-8 -8Z',blue?'#6ab6d7':'#48cfc0',ink,0);
 flat(c,'M3 -26L8 -32L10 -10L4 -5Z',blue?'#697cc4':'#359aaa',ink,0);
 flat(c,'M-7 -29L-6 -15M-1 -44L4 -36','','#e5fff7',2);
 c.restore();
}
function spire(c:Brush,x:number,y:number,scale:number,height:number,pale:boolean){
 c.save();c.translate(x,y);c.scale(scale,height);
 lens(c,5,2,35,8,'#08182b99');
 flat(c,'M-27 -39L-20 -50L0 -56L19 -52L26 -41L22 -7L13 1L-14 0L-25 -7Z',pale?'#4a6176':'#34435e');
 flat(c,'M-23 -35L-7 -29L-3 -5L-18 -10Z',pale?'#688191':'#475774',ink,0);
 flat(c,'M10 -32L25 -43L21 -9L10 -1L-2 -2Z','#182a42ba',ink,0);
 flat(c,'M-27 -39L-20 -50L0 -56L19 -52L26 -41L4 -32L-12 -34Z',pale?'#779195':'#516782','#21334b',1.6);
 flat(c,'M-23 -40L-18 -48L0 -53L12 -51M-17 -36L-2 -34','','#b9d2c68c',2);
 flat(c,'M-13 -46L-1 -43L10 -45M-17 -21L-4 -18L2 -23M15 -19L20 -24','','#172f4780',1.6);
 c.restore();
}
export const surround={x:-384,y:-230,width:1632,height:1068};
export function cavern(c:Brush){
 let seed=7741;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 c.save();c.translate(-surround.x,-surround.y);c.lineJoin='round';c.lineCap='round';
 // Depth falls away from the ring of basalt columns, into a flooded gallery.
 for(let j=-5;j<21;j++)for(let i=-8;i<27;i++){
  const x=i*46+rand()*31,y=j*44+rand()*21;
  if(x>12&&x<852&&y>5&&y<585)continue;
  const d=Math.max(-x,x-864,-y,y-608,0);
  c.globalAlpha=Math.max(0,.91-d/240);
  spire(c,x,y,.8+rand()*.73,.6+rand(),rand()<.15);
  if(rand()<.16){
   glow(c,x,y-47,65,'#298fb690');
   quartz(c,x,y-44,33+rand()*40,rand()-.5,true);
   quartz(c,x+14,y-40,23,.3,false);
  }
 }
 c.globalAlpha=1;
 // Damp stone edges and glints in the path, away from the mirror faces.
 for(let i=0;i<280;i++){
  const x=64+rand()*736,y=69+rand()*466;
  if(i%6===0)glow(c,x,y,70+rand()*73,i%5?'#10263952':'#7fcab332');
  lens(c,x,y,2+rand()*6,2,'#20354770');lens(c,x-1,y-1,3,1,'#abc2b977');
 }
 for(const [x,y,w,h] of CAVE.blocked.slice(0,8)){
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const u=16+(x+i)*32,v=(y+j+1)*32-1;
   const lift=.55+rand()*.75;
   spire(c,u,v,.71+rand()*.27,lift,rand()<.46);
   if(rand()<.22){
    const a=v-42*lift;
    glow(c,u,a-8,60,'#46cbc88c');
    quartz(c,u-7,a+2,15+rand()*18,-.32,true);
    quartz(c,u,a,26+rand()*27,.12,false);
    quartz(c,u+8,a+3,16+rand()*8,.49,false);
   }else if(rand()<.22){
    for(let k=0;k<10;k++){
     const dx=u+rand()*28-14,dy=v-43*lift+rand()*10;
     lens(c,dx,dy,5,3,'#214347');lens(c,dx-1,dy-1,4,2,'#568476');
     lens(c,dx-2,dy-2,2,1,'#a4bf81');
    }
   }
  }
 }
 for(const [x,y] of [[83,215],[780,383],[297,476],[501,526],[162,125],[562,104]]){
  glow(c,x,y,93,'#ffc66c64');lens(c,x+14,y,33,8,'#1623366e');
 }
 c.restore();
}

// One 288-square underpainting. Keep rays, the clerk, fish and moving surface
// streaks on separate layers. The two lobes follow the actual stone coping.
export function moonBasin(c:Brush){
 c.save();c.translate(-288,-128);
 const pool=new Path2D('M322 160H352V155Q352 128 379 128H485Q512 128 512 155V160H542Q576 160 576 194V350Q576 384 542 384H512V389Q512 416 485 416H379Q352 416 352 389V384H322Q288 384 288 350V194Q288 160 322 160Z');
 c.clip(pool);
 const water=c.createRadialGradient(423,256,11,432,269,170);
 water.addColorStop(0,'#16415a');water.addColorStop(.48,'#1b566d');
 water.addColorStop(.77,'#298487');water.addColorStop(1,'#153450');
 c.fillStyle=water;c.fillRect(288,128,288,288);
 // Sunken courses and scattered shells sink into shadow beneath the rim.
 for(let i=0;i<105;i++){
  const a=i*2.4,r=104+Math.sin(i*171)*29;
  const x=432+Math.cos(a)*r,y=270+Math.sin(a)*r;
  const w=3+i%8,h=2+i%5;
  lens(c,x+1,y+3,w+2,h,'#0b243979');
  lens(c,x,y,w,h,i%3?'#41908a71':'#58abab83');
  lens(c,x-1,y-h*.54,w*.64,.75,'#9bddd86b');
 }
 c.strokeStyle='#0e254aa1';c.lineWidth=26;c.stroke(pool);
 c.strokeStyle='#0c2033';c.lineWidth=8;c.stroke(pool);
 c.strokeStyle='#6dcac394';c.lineWidth=2;c.stroke(pool);
 c.lineWidth=1.4;
 for(let j=0;j<12;j++){
  c.beginPath();
  for(let i=0;i<=16;i++){
   const x=283+i*19+Math.sin(j+i)*5,y=153+j*21+Math.sin(i*1.32+j)*5;
   if(!i)c.moveTo(x,y);
   else c.quadraticCurveTo(x-8,y-9+(i*13+j*5)%18,x,y);
  }
  c.strokeStyle=j%2?'#80f2d134':'#7eecde21';c.stroke();
 }
 // Crystal reflections break into horizontal bands at the water line.
 for(const [x,y] of [[310,209],[367,191],[472,149],[518,197],[548,341],[328,336],[385,385]] as const){
  glow(c,x,y,34,'#5afff982');
  for(let j=0;j<9;j++)lens(c,x+Math.sin(j*7+x)*4,y+j*3,11-j,1.3,j%2?'#61ebdf70':'#cfffe17b');
 }
 // A crescent reflected in the well, with a broken path of light beneath.
 glow(c,432,235,83,'#8cead884');
 const moon=new Path2D('M446 206A32 32 0 1 0 459 252A27 27 0 0 1 446 206Z');
 c.fillStyle='#beffdc';c.fill(moon);
 for(let i=0;i<15;i++){
  const u=427+Math.sin(i*3.45)*10;
  lens(c,u,237+i*5,12+i%4*4,.9,i<6?'#226481a1':'#abfada81');
 }
 c.restore();
}
