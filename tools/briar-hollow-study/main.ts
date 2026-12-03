import {routeTo,type Point} from '../../src/game/world.ts';
import {distance} from '../../src/game/lower-pumpworks.ts';
import {HOLLOW_HEALTH,HOLLOW_POSTS,HOLLOW_WORLD,inHollow,snackHollow,startHollow,stepHollow,strikeHollow} from '../../src/design/briar-hollow.ts';

const canvas=document.querySelector('canvas')!;
const ink=canvas.getContext('2d')!;
const notes=document.querySelector<HTMLElement>('#notes')!;
const phase=document.querySelector<HTMLElement>('#phase')!;
const health=document.querySelector<HTMLMeterElement>('#health')!;
const healthText=document.querySelector<HTMLElement>('#health-text')!;
const snack=document.querySelector<HTMLButtonElement>('#snack')!;
const swing=document.querySelector<HTMLButtonElement>('#strike')!;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const keys=new Set<string>();
let state=startHollow(performance.now());
let path:Point[]=[];
let travel=0,moving=false;
let width=0,height=0,dpr=1,scale=48,ox=0,oy=0;

function resize(){
 const rect=canvas.getBoundingClientRect();
 width=rect.width;height=rect.height;dpr=Math.min(2,devicePixelRatio);
 canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
 scale=width<500?Math.max(31,Math.min(44,(height-38)/4.4)):Math.max(42,Math.min(59,width/23));
}
new ResizeObserver(resize).observe(canvas);
resize();

function screen(point:Point){
 return {x:(point.x+.5)*scale-ox,y:(point.y+.5)*scale-oy};
}
function direction():Point{
 const x=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
 const y=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
 if(x||y){path=[];return{x,y};}
 while(path[0]&&distance(state.player,path[0])<.13)path.shift();
 const next=path[0];
 return next?{x:next.x-state.player.x,y:next.y-state.player.y}:{x:0,y:0};
}
canvas.addEventListener('pointerdown',event=>{
 const r=canvas.getBoundingClientRect();
 const target={x:(event.clientX-r.left+ox)/scale-.5,y:(event.clientY-r.top+oy)/scale-.5};
 path=routeTo('trail',state.player,target,HOLLOW_WORLD);
});
const movingKeys=['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright'];
window.addEventListener('keydown',event=>{
 const key=event.key.toLowerCase();
 if(movingKeys.includes(key)){keys.add(key);event.preventDefault();}
 if(event.repeat)return;
 if(key===' '&&!(document.activeElement instanceof HTMLButtonElement)){event.preventDefault();state=strikeHollow(state);}
 if(key==='r')state=snackHollow(state);
 if(key==='escape')path=[];
});
window.addEventListener('keyup',event=>keys.delete(event.key.toLowerCase()));
window.addEventListener('blur',()=>{keys.clear();path=[];});
swing.onclick=()=>state=strikeHollow(state);
snack.onclick=()=>state=snackHollow(state);
document.querySelector<HTMLButtonElement>('#reset')!.onclick=()=>{
 keys.clear();path=[];state=startHollow(performance.now());canvas.focus();
};

const ground=('#a8b58b');
const grass='#7b915f';
function oval(x:number,y:number,rx:number,ry:number,color:string,edge?:string){
 ink.beginPath();ink.ellipse(x,y,rx,ry,0,0,Math.PI*2);
 ink.fillStyle=color;ink.fill();
 if(edge){ink.strokeStyle=edge;ink.lineWidth=.046;ink.stroke();}
}
function line(x:number,y:number,ex:number,ey:number,color:string,weight:number){
 ink.beginPath();ink.moveTo(x,y);ink.lineTo(ex,ey);ink.strokeStyle=color;ink.lineWidth=weight;ink.stroke();
}
function pill(x:number,y:number,w:number,h:number,fill:string,edge:string){
 ink.beginPath();ink.roundRect(x,y,w,h,Math.min(w,h)*.19);
 ink.fillStyle=fill;ink.fill();ink.strokeStyle=edge;ink.lineWidth=.045;ink.stroke();
}
function sign(x:number,y:number,label:string){
 ink.font='bold .28px Georgia';
 const w=ink.measureText(label).width+.4;
 line(x,y,x,y+.6,'#695337',.12);
 pill(x-w/2,y-.45,w,.58,'#eadab1','#6a6141');
 ink.fillStyle='#374031';ink.textAlign='center';ink.fillText(label,x,y-.08);
}
function shrub(x:number,y:number,relative:number){
 oval(x,y+.08,.67,.18,'#6d795b64');
 const c=relative>1?'#77966a':'#91a675';
 oval(x-.38,y-.24,.35,.34,c,'#5f7955');
 oval(x+.38,y-.23,.38,.36,c,'#5f7955');
 oval(x,y-.39,.44,.46,'#a5b981','#5f7955');
}
function terrain(){
 ink.fillStyle=ground;ink.fillRect(0,0,HOLLOW_WORLD.width,HOLLOW_WORLD.height);
 // Spaced sketches of ground foliage use room coordinates so they never follow the camera.
 for(let i=0;i<43;i++){
  const x=.35+((i*193)%257)/10,y=.6+((i*143)%175)/10;
  oval(x,y,.3+(i%4)*.16,.2+(i%3)*.06,i%2?'#b6c498':'#96a87d');
  line(x-.1,y,x,y-.14,grass,.03);line(x,y-.14,x+.1,y,grass,.03);
 }
 oval(13.4,8.35,7.15,4.93,'#9eae79');
 ink.beginPath();ink.moveTo(0,17.7);ink.quadraticCurveTo(9,14.1,13,15.7);ink.quadraticCurveTo(20,17.15,26,15.3);
 ink.strokeStyle='#c0ac77';ink.lineWidth=2.25;ink.stroke();
 ink.strokeStyle='#d7c497';ink.lineWidth=1.95;ink.stroke();
 for(const [x,y,w,h] of HOLLOW_WORLD.blocked){
  oval(x+w*.51,y+h*.58,w*.49,h*.49,'#5e7256');
  for(let i=0;i<4;i++){
   const dx=x+.38+(w-.76)*i/3;
   oval(dx,y+.96,.48,.65,i%2?'#81977a':'#8da48a','#526853');
   line(dx-.3,y+.76,dx+.28,y+.56,'#aebc97',.07);
  }
 }
 for(const [x,y] of [[1.8,5],[2.1,8.15],[4.7,1.8],[8,2.8],[12,2.2],[17,2.55],[23,4],[24,9.2],[23.2,12],[2,13],[7,17],[24.4,17]] as const)shrub(x,y,x%3);
 const {left,right,y}=HOLLOW_POSTS;
 const row=y+.5;
 ink.setLineDash([.15,.18]);line(left+.5,row,right+.5,row,'#8b6c40',.095);ink.setLineDash([]);
 for(const x of [left+.5,right+.5,10.1,16.6])pill(x-.12,row-.35,.24,.56,'#ae8d59','#594b35');
 sign(10.9,row+.84,'Safe trail');
 sign(14.85,row-.75,'Bailiff’s patch');
}
function foeFigure(){
 const foe=state.foe,x=foe.position.x+.5,y=foe.position.y+.5;
 if(foe.phase==='cleared'){
  oval(x,y,.29,.19,'#e1b360','#654931');line(x-.12,y,x+.12,y,'#694d30',.06);return;
 }
 const crouch=foe.phase==='warning',opening=foe.phase==='opening';
 const bob=reduced.matches?0:Math.sin(state.at/145)*.055;
 oval(x,y+.14,.55,.18,'#58664e65');
 ink.save();ink.translate(x,y+bob);
 const coat=crouch?'#b47448':'#7b6247';
 for(const leg of [-1,1]){
  line(leg*.38,-.12,leg*.48,.2,'#493c2a',.095);
  oval(leg*.44,-.55,.17,.19,'#8c7352','#463c2c');
 }
 oval(0,-.23,.57,crouch?.31:.42,coat,'#473b2d');
 oval(0,-.23,.27,.25,opening?'#e1ab65':'#bd9a60','#473b2d');
 oval(-.15,-.32,.045,.053,'#2e2d24');oval(.15,-.32,.045,.053,'#2e2d24');
 line(-.08,-.16,.08,-.16,'#59432d',.05);
 if(crouch)line(-.09,-.78,.09,-.78,'#fbdf93',.09);
 ink.restore();
 const w=.78;
 pill(x-w/2,y-.91,w,.115,'#72624a','#4e4b36');
 ink.fillStyle='#c78b58';ink.fillRect(x-w/2+.038,y-.875,(w-.076)*foe.health/7,.047);
}
function resident(){
 const {player,facing}=state,x=player.x+.5,y=player.y+.5;
 const step=moving&&!reduced.matches?Math.sin(travel*10)*.065:0;
 oval(x,y+.14,.31,.12,'#54614c70');
 pill(x-.188,y-.18+step,.15,.34,'#48524f','#3b4035');pill(x+.03,y-.18-step,.15,.34,'#48524f','#3b4035');
 pill(x-.22,y-.52,.44,.40,'#627c70','#364b3d');
 oval(x,y-.66,.205,.22,state.health?'#c69067':'#907458','#544433');
 oval(x,y-.82,.24,.085,'#7e8054','#3f4734');
 if(state.at<state.effectUntil){
  const sx=x+.3*facing.x,sy=y-.34+.3*facing.y;
  line(sx,sy,sx+facing.x*.77,sy+facing.y*.77,'#e7cb84',.12);
 }
}
function draw(){
 const maxX=HOLLOW_WORLD.width*scale,maxY=HOLLOW_WORLD.height*scale;
 // A little lead into the clearing keeps a close enemy in view on a phone.
 const lead=width<500?Math.min(1.15,Math.max(0,(HOLLOW_POSTS.y+1.4-state.player.y)*.65)):0;
 const center={x:state.player.x+.5,y:state.player.y+.5-lead};
 ox=width>=maxX?(maxX-width)/2:Math.max(0,Math.min(maxX-width,center.x*scale-width/2));
 oy=height>=maxY?(maxY-height)/2:Math.max(0,Math.min(maxY-height,center.y*scale-height*.50));
 ink.setTransform(dpr,0,0,dpr,0,0);
 ink.fillStyle='#84956f';ink.fillRect(0,0,width,height);
 ink.setTransform(dpr*scale,0,0,dpr*scale,-ox*dpr,-oy*dpr);
 terrain();
 const warning=state.foe.warning;
 if(warning){
  const {from,target}=warning;
  ink.lineCap='round';
  line(from.x+.5,from.y+.5,target.x+.5,target.y+.5,'#99493390',1.44);
  ink.setLineDash([.22,.14]);
  line(from.x+.5,from.y+.5,target.x+.5,target.y+.5,'#f6d69b',.11);
  ink.setLineDash([]);ink.lineCap='butt';
 }
 foeFigure();resident();
}
function updateUI(){
 const next=!state.health?'Trial ended':state.foe.phase==='cleared'?'Clearing won':
  state.foe.phase==='warning'?'Bailiff rushing':state.foe.phase==='opening'?'Opening · swing':
  inHollow(state.player)?'Briar Bailiff':'Safe path';
 if(phase.textContent!==next)phase.textContent=next;
 if(notes.textContent!==state.message)notes.textContent=state.message;
 if(health.value!==state.health)health.value=state.health;
 const label=state.health+' / '+HOLLOW_HEALTH+' Health';
 if(healthText.textContent!==label)healthText.textContent=label;
 swing.disabled=!state.health||state.foe.phase==='cleared';
 snack.disabled=!state.health||!state.snack||state.health===HOLLOW_HEALTH;
 const snackLabel=state.snack?'Eat · 1':'Eat · 0';
 if(snack.textContent!==snackLabel){
  snack.textContent=snackLabel;
  snack.setAttribute('aria-label',state.snack?'Eat oatcake, one left':'Eat oatcake, none left');
 }
}
function frame(at:number){
 const before=state.player;
 state=stepHollow(state,at,direction());
 const step=distance(before,state.player);
 moving=step>0;travel+=step;
 draw();updateUI();
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Read-only for design playback and retention of exact evidence.
Object.defineProperty(window,'briarStudy',{value:{view:()=>structuredClone(state),screen},writable:false});
