import {postmarked} from '../game/return-post.ts';
import {cuts,type Cut} from '../game/moon-mica.ts';
import {aligned,blanks,grindLens,lampwright,lensPar,lensQuality,rotateLens,type Ring} from '../game/lampwright.ts';
import type {LampHost} from './moon-lamp.ts';

const names=['Outer','Middle','Inner'],directions=['up','right','down','left'];
function dial(c:CanvasRenderingContext2D,cut:Cut,angles:readonly number[]){
 const {color,light}=cuts[cut];
 c.save();c.scale(2,2);c.translate(110,111);
 const halo=c.createRadialGradient(0,0,1,0,0,109);
 halo.addColorStop(0,color);halo.addColorStop(1,'#102d31');
 c.fillStyle=halo;c.fillRect(-110,-111,220,220);
 function disc(x:number,y:number,r:number,tone:string){
  c.fillStyle=tone;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
 }
 disc(0,3,94,'#0c2127');disc(0,0,94,'#93603e');disc(0,-1,92,'#f3c77c');
 for(const [i,n] of angles.entries()){
  const radius=89-i*23;
  disc(0,0,radius,'#0e2830');disc(0,0,radius-3,i%2?'#42575c':'#234647');
  for(let j=0;j<16;j++){
   c.save();c.rotate(j*Math.PI/8);
   disc(0,9-radius,j%4?1:2,j%4?'#70918c':'#c4995f');
   c.restore();
  }
  c.save();c.rotate(n*Math.PI/2);c.translate(0,13-radius);
  const gem=new Path2D('M0 -11L9 0L0 11L-9 0Z');
  c.fillStyle=n?'#f7aa49':color;c.fill(gem);
  c.lineWidth=2;c.strokeStyle=n?'#ffe0a3':light;c.stroke(gem);
  c.fillStyle=n?'#744638':'#16383a';c.fill(new Path2D(n?'M-4 2L0 -4L4 2Z':'M-5 0L-2 4L5 -3L3 -5L-2 0L-4 -2Z'));
  c.restore();
 }
 disc(0,0,22,'#112b32');disc(0,0,18,'#daa461');disc(0,0,15,color);
 c.fillStyle=light;c.fill(new Path2D('M0 -14L3 -3L11 0L3 3L0 14L-3 3L-11 0L-3 -3Z'));
 c.translate(0,-99);c.fillStyle='#ffe78e';
 c.fill(new Path2D('M0 -10L3 -3L11 0L3 3L0 11L-3 3L-11 0L-3 -3Z'));
 c.restore();
}

export function cutLens(h:LampHost,cut:Cut){
 if(!h.atBench())return;
 h.open('Lampwright · '+cuts[cut].name);
 const frame=document.createElement('section');frame.className='lens-bench';
 const canvas=document.createElement('canvas');canvas.width=canvas.height=440;
 canvas.setAttribute('role','img');
 const guide=document.createElement('p');
 guide.textContent='Aim all gems at the star. Outer pulls Middle along. Middle reverses Inner.';
 const status=document.createElement('p');status.role='status';
 const controls=document.createElement('div');
 frame.append(canvas,guide,controls,status);h.body.append(frame);
 const moves:Ring[]=[];
 const par=lensPar(cut);
 let angles:readonly [number,number,number]=blanks[cut];
 const action=(text:string,fn:()=>void,parent:HTMLElement=frame)=>{
  const b=document.createElement('button');b.type='button';b.textContent=text;
  b.className='destination moonpool-action';b.onclick=fn;parent.append(b);return b;
 };
 const turns=([0,1,2] as const).map(i=>action(names[i],()=>{
  if(moves.length>=48||aligned(angles))return;
  moves.push(i);angles=rotateLens(angles,i);paint();h.tick();
 },controls));
 // The rings themselves are the large-screen pointer targets. The same
 // turns stay available as full-size controls for keys and small thumbs.
 canvas.addEventListener('click',event=>{
  const rect=canvas.getBoundingClientRect();
  const x=(event.clientX-rect.left)*220/rect.width-110;
  const y=(event.clientY-rect.top)*220/rect.height-111;
  const distance=Math.hypot(x,y);
  if(distance<20||distance>95)return;
  turns[distance>65?0:distance>42?1:2]?.click();
 });
 const clip=action('Clip lens to belt',()=>{
  if(!h.atBench()||!grindLens(h.storage,h.skills(),cut,moves)){
   status.textContent='No change. Check the fitted lamp or reopen the bench.';return;
  }
  h.changed();clip.hidden=true;
  const progress=lampwright(h.storage);
  status.textContent=progress.title+' · '+(moves.length===par?'Precision lens. Wider pool of light.':'Travel lens. Try '+par+' turns for a wider glow.')+' Fitted to your belt.'+(postmarked(h.storage)?' The moths have filed a flight plan.':' Pause beside the post boat west of the bridge.');
 });
 action('Reset rings',()=>{moves.length=0;angles=blanks[cut];paint();});
 function paint(){
  dial(canvas.getContext('2d')!,cut,angles);
  const done=aligned(angles);
  canvas.setAttribute('aria-label',angles.map((n,i)=>names[i]+' gem points '+directions[n]).join('. '));
  for(const [i,b] of turns.entries()){
   const n=angles[i];
   const direction=document.createElement('span');
   direction.textContent=['✓','→','↓','←'][n];
   b.replaceChildren(names[i],direction);
   b.setAttribute('aria-label','Turn '+names[i].toLowerCase()+' ring clockwise, pointing '+directions[n]);
   b.disabled=done||moves.length>=48;
  }
  const best=lensQuality(h.storage,cut);
  const upgrade=best===0||best===1&&moves.length===par;
  clip.hidden=!done||!upgrade;
  status.textContent=done?(upgrade?(moves.length===par?'Precision cut!':'Aligned!')+' Clip it on to keep this cut.':'Your fitted lens is as good or better.'):
   moves.length>=48?'Reset the rings for another try.':moves.length+(moves.length===1?' turn':' turns')+' · '+par+' for precision.'+(moves.length?'':' Start outside.');
 }
 paint();
}
