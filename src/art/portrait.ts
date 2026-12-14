import type {Portrait} from '../game/portrait.ts';
import {FACINGS,type Facing} from './kit.ts';
import type {ResidentId} from './variety.ts';

const tones={porcelain:'#f7d8bc',peach:'#efb28a',honey:'#d99a64',copper:'#bc7852',umber:'#92563e',ebony:'#663e36'};
const hairColors={charcoal:'#323037',walnut:'#64402e',auburn:'#a4492c',wheat:'#dda956',silver:'#cccac2',plum:'#72415a'};
const iris={brown:'#62341f',green:'#27715b',blue:'#32799e'};
const original={aster:0xd8a57c,bea:0x91684f,casey:0xedc8a0,devon:0xbe8b6b};
type Brush=CanvasRenderingContext2D;

// Head coordinates follow the 64 × 80 traveler frames, including walk bob.
export function paintPortrait(c:Brush,p:Portrait,facing:Facing){
 const ink='#302c29',hair=hairColors[p.hair],skin=tones[p.skin];
 const beard=p.beardColor&&p.beardColor!=='match'?hairColors[p.beardColor]:hair;
 const profile=facing==='east'||facing==='west',back=facing==='north';
 const line=(d:string,fill:string,stroke=ink,width=1.3)=>{
  const path=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(path);}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(path);}
 };
 const oval=(x:number,y:number,w:number,h:number,fill:string,stroke='',width=1)=>{
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);
  c.fillStyle=fill;c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
 };
 c.save();c.lineCap='round';c.lineJoin='round';
 if(facing==='west'){c.translate(64,0);c.scale(-1,1);}
 const width=p.shape==='broad'?13:p.shape==='taper'?11:12;
 const jaw=p.shape==='broad'?12:p.shape==='taper'?6:9;
 const shade=c.createLinearGradient(26,12,36,34);
 shade.addColorStop(0,'#fff3c943');shade.addColorStop(.45,'#f49c630d');shade.addColorStop(1,'#632e2666');
 if(p.style==='bob')line('M19 34Q15 5 32 6Q49 5 45 34L39 37H25Z',hair);
 for(const x of [32-width,32+width])oval(x,23,2.6,3.3,skin,ink,1.1);
 const face=new Path2D('M'+(32-width)+' 21Q'+(32-width)+' 7 32 7Q'+(32+width)+' 7 '+(32+width)+' 21Q'+(32+jaw)+' 35 32 35Q'+(32-jaw)+' 35 '+(32-width)+' 21Z');
 c.fillStyle=skin;c.fill(face);c.fillStyle=shade;c.fill(face);c.strokeStyle=ink;c.lineWidth=1.45;c.stroke(face);
 if(back&&p.style!=='shaved'){
  line('M19 19Q18 6 32 6Q46 6 45 19L43 29Q32 36 21 29Z',hair);
  line('M23 23Q25 29 32 30M42 20Q41 27 37 28','','#ffffff33',1.2);
 }
 if(!back){
  if(profile)line('M43 21Q49 25 43 26',skin);
  for(const x of profile?[38]:[27,37]){
   const dx=x<32?1:-1;
   oval(x,22,1.8,2.15,'#ffefce');
   oval(x+(profile?.45:0),22,1.42,1.87,iris[p.eyes],ink,.5);
   oval(x+.1,22,.72,1.23,ink);oval(x-.43,21.2,.5,.5,'#fffde5');
   const y=p.expression==='wry'&&x>32?17.2:18.6;
   c.save();c.translate(x,y);c.scale(dx,1);
   if(p.expression==='bold')c.rotate(.32);
   if(p.brows==='fine')line('M-2.4 0 Q0 -2.2 2.4 0','',ink,.8);
   else if(p.brows==='bushy')line('M-3 0L-2 -1L-1 -.6L0 -1.5L2.5 0L2 .6L-2 .4Z',hair,ink,.72);
   else if(p.brows==='notch'&&x>32)line('M-2.5 0L-1.7 -.4M-.1 -.5L2.5 0','',ink,1.5);
   else line('M-2 0Q0 -1 2 0','',ink,1.1);
   c.restore();
   const cheek=x-1.6*dx;
   oval(cheek,25.6,2.65,1.35,'#dd694659');
   if(p.detail==='freckles')for(const [a,b] of [[-1,0],[0,1],[1,-.4]])oval(cheek+a,25.5+b,.44,.44,'#6a3528');
   if(p.detail==='lines')line('M'+(x-2*dx)+' 23l'+(-1.35*dx)+' 1M'+(x+dx)+' 27l'+(-1.2*dx)+' 2','','#653d328c',.8);
  }
  if(!profile)line('M32 23L31 25.5L33 26','','#6f3a2c99',.86);
  if(p.detail==='scar')line('M39 24L36 28','','#ffe4c8',1.15);
  if(p.beard==='fork'){
   line(profile?'M26 24Q35 31 44 26L42 39L39 36L36 40Q27 35 26 24Z':'M21 24Q26 30 32 27Q38 30 43 24Q43 35 35 40L32 36L29 40Q21 35 21 24Z',beard,ink,1);
   line(profile?'M31 31L36 36M41 31V35':'M25 31L29 36M39 31L35 36','','#fff0ba80',1);
  }else if(p.beard==='full'){
   line(profile?'M26 24Q33 31 43 27L40 34L35 37Q24 34 26 24Z':'M21 24Q25 30 32 27Q39 30 43 24Q43 34 32 37Q21 34 21 24Z',beard,ink,1);
   line(profile?'M33 33L36 34':'M26 32L29 34M36 33L38 31','','#ffffff55',1);
  }
  const mouth=profile?40:32;
  c.save();c.translate(mouth,29);
  line(p.expression==='bold'?'M-2 0H2':p.expression==='wry'?'M-2 1Q1 1 2 -1':'M-2 0Q0 2 2 0','',(p.beard==='full'||p.beard==='fork')?'#ffdeb0':ink,1.1);
  if(p.beard!=='none')line('M0 -2Q-3 -3 -5 0Q-2 1 0 -1Q2 1 4 0Q2 -3 0 -2Z',beard,ink,.65);
  c.restore();
 }
 if(p.style==='crop'){
  line('M19 22Q15 10 26 7L39 4L37 7L45 8L42 11L46 16L37 14L31 17L32 14L23 17L22 22Z',hair);
  line('M21 14Q25 9 32 9M26 13L36 10','','#ffdda559',1.5);
 }else if(p.style==='curls'){
  for(const [x,y] of [[20,18],[44,17],[21,11],[42,10],[27,8],[36,7],[32,10]]){
   oval(x,y,4.9,4.6,hair,ink,.88);
   oval(x+.6,y+1.5,3.8,2.7,'#29181635');
   oval(x-1.4,y-2,2.2,1.1,'#ffe9ae53');
   line('M'+(x-2.4)+' '+y+'q3 -3 4.6 0q1 2 -1 2','','#321b1d6b',.68);
  }
 }else if(p.style==='bob'){
  line('M17 33L18 15Q19 4 32 5Q45 4 46 16L47 34L42 35L41 15Q33 18 23 16L22 35Z',hair);
  line('M20 19Q20 9 29 9M34 9L40 12','','#ffe1a354',1.4);
 }else if(p.style==='knot'){
  oval(29,6,7,5.2,hair,ink,1.3);
  line('M24 10L34 9','','#d49e47',3);
  line('M19 21Q17 8 30 9Q43 6 45 18Q39 17 33 13Q27 16 22 17L21 22Z',hair);
  line('M25 5L30 3M22 14L28 11','','#ffe1a372',1.2);
 }else oval(28,12,4,1.65,'#fff4d52e');
 if(profile)oval(26,23,2.35,2.85,skin,ink,1);
 c.restore();
}

// One bake per changed look and source sheet. Keep tools, boots, torso,
// animation timing and original foot contacts from the authored art.
export function paintTravelerSheet(c:Brush,source:HTMLImageElement|HTMLCanvasElement,rig:ResidentId,p:Portrait,density:number){
 const {width,height}=c.canvas;
 c.clearRect(0,0,width,height);c.drawImage(source,0,0,width,height);
 const data=c.getImageData(0,0,width,height),pixels=data.data;
 const from=original[rig],to=parseInt(tones[p.skin].slice(1),16);
 for(let i=0;i<pixels.length;i+=4){
  if((pixels[i]<<16|pixels[i+1]<<8|pixels[i+2])!==from)continue;
  pixels[i]=to>>16;pixels[i+1]=(to>>8)&255;pixels[i+2]=to&255;
 }
 c.putImageData(data,0,0);
 const cols=width/(64*density),count=cols*height/(80*density),stride=count/4;
 for(let i=0;i<count;i++){
  const phase=i%stride,bob=stride===7&&phase?.8*Math.abs(Math.sin((phase-1)*Math.PI/3)):0;
  c.save();c.scale(density,density);c.translate((i%cols)*64,Math.floor(i/cols)*80);
  c.clearRect(14,0,36,34);
  c.translate(0,-bob);paintPortrait(c,p,FACINGS[Math.floor(i/stride)]);
  c.restore();
 }
}
