import {gameMotion} from './motion-preference.ts';
import {postmarked} from '../game/return-post.ts';
import {cuts,type Cut} from '../game/moon-mica.ts';
import {aligned,blanks,grindLens,lampwright,lensPar,lensQuality,rotateLens,type Ring} from '../game/lampwright.ts';
import type {LampHost} from './moon-lamp.ts';

const names=['Outer','Middle','Inner'],directions=['up','right','down','left'];
function dial(c:CanvasRenderingContext2D,cut:Cut,angles:readonly number[]){
 const {color,light,edge}=cuts[cut];
 c.save();c.scale(2,2);c.translate(110,111);
 const halo=c.createRadialGradient(0,0,1,0,0,109);
 halo.addColorStop(0,color);halo.addColorStop(1,'#102d31');
 c.fillStyle=halo;c.fillRect(-110,-111,220,220);
 function disc(x:number,y:number,r:number,tone:string|CanvasGradient){
  c.fillStyle=tone;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
 }
 const metal=c.createLinearGradient(-60,-83,55,87);
 for(const [i,tone] of ['#fff7b4','#c08042','#fae195','#84502b','#ffc26a'].entries())
  metal.addColorStop(i/4,tone);
 const enamel=c.createLinearGradient(-52,-70,64,72);
 enamel.addColorStop(0,'#668c83');enamel.addColorStop(.31,'#285956');
 enamel.addColorStop(.58,'#133537');enamel.addColorStop(1,'#416965');
 disc(0,5,96,'#091e27');disc(0,2,96,'#75432c');disc(0,0,95,metal);
 disc(0,0,91,'#412e22');disc(0,0,90,metal);
 for(let k=0;k<4;k++){
  c.save();c.rotate(Math.PI/4+k*Math.PI/2);c.translate(0,-98);
  disc(0,0,9,'#38271f');disc(0,-1,7,metal);disc(0,-1,4,edge);disc(-1,-2,2,light);
  c.restore();
 }
 for(const [i,n] of angles.entries()){
  const radius=89-i*23;
  disc(0,0,radius,'#091f27');disc(0,1,radius-2,metal);disc(0,0,radius-3,enamel);
  c.save();c.rotate(n*Math.PI/2);
  for(let j=0;j<32;j++){
   c.save();c.rotate(j*Math.PI/16);
   if(j%8===0){
    disc(0,13-radius,3.6,'#10272a');disc(0,12-radius,2.4,'#e6b471');
    disc(-.6,11-radius,1,'#fff3bf');
   }else{
    c.fillStyle=j%2?'#a5c8af':'#f9cd86';c.fillRect(-.75,5-radius,1.5,j%2?3:6);
   }
   c.restore();
  }
  c.translate(0,13-radius);
  const seated=Number.isInteger(n)&&n%4===0;
  if(seated){
   const shine=c.createRadialGradient(0,0,3,0,0,17);
   shine.addColorStop(0,light);shine.addColorStop(1,'transparent');disc(0,0,17,shine);
  }
  const gem=new Path2D('M0 -11L9 0L0 11L-9 0Z');
  c.fillStyle=seated?color:'#f7aa49';c.fill(gem);
  c.fillStyle='#fff9bd8c';c.fill(new Path2D('M0 -10L-8 0L-4 2Z'));
  c.fillStyle='#45203a66';c.fill(new Path2D('M8 0L0 10L4 -2Z'));
  c.lineWidth=2;c.strokeStyle=seated?light:'#ffe0a3';c.stroke(gem);
  c.fillStyle=seated?'#16383a':'#744638';c.fill(new Path2D(seated?'M-5 0L-2 4L5 -3L3 -5L-2 0L-4 -2Z':'M-4 2L0 -4L4 2Z'));
  c.restore();
 }
 disc(0,0,22,'#112b32');disc(0,0,19,metal);disc(0,0,16,edge);disc(0,0,14,color);
 c.fillStyle=light;c.fill(new Path2D('M0 -14L3 -3L11 0L3 3L0 14L-3 3L-11 0L-3 -3Z'));
 disc(-6,-6,2,'#ffffffaf');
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
 // Keep the display unwrapped. The inner ring can cross zero backwards.
 // A fresh tap retargets the current pose without queuing or losing a turn.
 const motion=gameMotion(),ctx=canvas.getContext('2d')!;
 let pose:number[]=[...angles],target=[...pose],request=0;
 function rotate(){
  target=target.map((a,k)=>{
   const turn=(angles[k]-a%4+4)%4;
   return a+(turn===3?-1:turn);
  });
  if(request)cancelAnimationFrame(request);
  const from=pose,start=performance.now();
  function draw(now:number){
   request=0;
   if(!canvas.isConnected)return;
   const t=motion.matches||document.hidden?1:Math.max(0,Math.min(1,(now-start)/185));
   pose=t===1?[...target]:from.map((a,k)=>a+(target[k]-a)*t*t*(3-2*t));
   dial(ctx,cut,pose);
   if(t<1)request=requestAnimationFrame(draw);
  }
  draw(start);
 }
 const turns=([0,1,2] as const).map(i=>action(names[i],()=>{
  if(moves.length>=48||aligned(angles))return;
  moves.push(i);angles=rotateLens(angles,i);rotate();paint();h.tick(i);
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
  bank.hidden=postmarked(h.storage);
  frame.classList.add('lens-fitted');
  const progress=lampwright(h.storage);
  status.textContent=progress.title+' · '+(moves.length===par?'Precision lens. Wider pool of light.':'Travel lens. Try '+par+' turns for a wider glow.')+' Fitted to your belt. Circle the Mossward to flash its petals.'+(postmarked(h.storage)?' The moths have filed a flight plan.':' Pause beside the post boat west of the bridge.');
 });
 const bank=action('Walk to the bridge · Find the post boat',h.bank);
 bank.classList.add('lens-bank');
 bank.hidden=true;
 action('Reset rings',()=>{
  if(request)cancelAnimationFrame(request);
  frame.classList.remove('lens-fitted');
  request=0;moves.length=0;angles=blanks[cut];pose=[...angles];target=[...pose];
  dial(ctx,cut,pose);paint();
 });
 function paint(){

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
 dial(ctx,cut,pose);paint();
}
