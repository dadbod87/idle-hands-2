import './preserves.css';
import type {KitchenCue} from '../audio/pan-and-counters.ts';
import {batches,makePreserve,pantry,type Batch,type Step} from '../game/hollow-preserves.ts';
import {drawJar,drawFruit} from '../art/hollow-fruit.ts';

import {readCuff} from '../game/waxed-cuff.ts';
import {candleLink} from './hive-candle.ts';
export type PanHost=Host;
type Host={
 storage:Pick<Storage,'getItem'|'setItem'>;body:HTMLElement;
 open:(name:string)=>void;atBench:()=>boolean;home:()=>void;outing?:()=>void;nell?:()=>void;
 sound:(cue:KitchenCue|'trade-rank'|'trade-mastery')=>void;changed:()=>void;
};

const motion:Record<Step,string>={
 slice:'Slice across the plums',crush:'Press the blackberries down',
 stir:'Stir across the pan',fold:'Fold the fruit upward',seal:'Press the lid down',
};

function paint(c:CanvasRenderingContext2D,id:Batch,step:Step|undefined,count:number,pull=0){
 c.save();c.scale(2,2);c.clearRect(0,0,280,158);
 c.lineCap='round';c.lineJoin='round';
 const ink='#2c2b34',color=batches[id].color;
 function shape(d:string,tone:string|CanvasGradient,border=2){
  const p=new Path2D(d);c.fillStyle=tone;c.fill(p);
  if(border){c.lineWidth=border;c.strokeStyle=ink;c.stroke(p);}
 }
 function oval(x:number,y:number,w:number,h:number,tone:string|CanvasGradient,edge=0){
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=tone;c.fill();
  if(edge){c.lineWidth=edge;c.strokeStyle=ink;c.stroke();}
 }
 const table=c.createLinearGradient(0,0,0,158);
 table.addColorStop(0,'#143834');table.addColorStop(1,'#31605a');
 shape('M12 1H268Q279 1 279 12V146Q279 157 268 157H12Q1 157 1 146V12Q1 1 12 1Z',table);
 for(let i=0;i<6;i++)oval(i*46+25,135,13,1,'#e2b57832');
 oval(141,129,94,14,'#12272999');
 if(!step){
  c.translate(140,132);c.scale(2.6,2.6);drawJar(c,0,0,color);
  c.restore();return;
 }
 const copper=c.createLinearGradient(63,0,217,0);
 for(const [x,tone] of [[0,'#85452c'],[.2,'#ffc471'],[.46,'#c97139'],[.86,'#86372b'],[1,'#eb9444']] as const) copper.addColorStop(x,tone);
 for(const x of [59,221]){
  oval(x,84,23,10,'#daa052',3);oval(x,84,14,4,ink);
 }
 shape('M62 67Q66 132 140 132Q214 132 218 67Z',copper,3);
 oval(140,67,80,32,'#ffc67b',3);oval(140,67,73,25,'#653b2e',2);
 oval(140,70,70,21,color,2);
 if(step==='seal')oval(140,40+24*pull,79,29,copper,3);
 else{
  const stir=step==='stir'?pull*1.9:0;
  for(let i=0;i<10;i++){
   const x=140+Math.cos(i*2.34+stir)*51,y=68+Math.sin(i*2.34+stir)*12;
   c.save();c.translate(x,y);
   if(step==='crush')c.scale(1+pull*.15,1-pull*.65);
   if(step==='slice')c.translate(Math.sign(x-140)*pull*6,0);
   drawFruit(c,0,0,id==='both'?i%2?'berry':'plum':id,Math.max(.38,1-count*.18));c.restore();
  }
  for(let j=0;j<count*4;j++)oval(140+Math.sin(j*2)*41,68+Math.cos(j)*13,3,2,'#ffe5a9');
 }
 if(step==='stir'||step==='fold'){
  c.save();c.translate(step==='fold'?0:44*pull-22,step==='fold'?17*(1-pull):0);
  shape('M128 74L180 17Q190 10 193 22L139 79Z','#e4ac69');
  oval(134,74,16,7,'#d18c54',2);c.restore();
 }
 if(step==='seal')oval(140,22+24*pull,19,10,'#ffce83',3);
 if(pull){
  c.fillStyle=ink;c.fillRect(76,141,128,7);
  c.fillStyle='#ffd580';c.fillRect(77,142,126*pull,5);
 }
 c.translate(140,68);c.rotate(step==='fold'?-Math.PI/2:step==='crush'||step==='seal'?Math.PI/2:0);
 c.globalAlpha=1-pull*.85;
 shape('M-31 -4H12V-13L31 0L12 13V4H-31Z','#fff3b9',2.5);
 c.restore();
}

function cook(h:Host,id:Batch){
 if(!h.atBench()||!pantry(h.storage).ready.includes(id))return;
 const recipe=batches[id],steps:Step[]=[];
 h.open(recipe.name);
 const pot=document.createElement('canvas'),note=document.createElement('p'),action=document.createElement('button');
 pot.width=560;pot.height=316;pot.style.cursor='grab';
 pot.setAttribute('role','img');pot.setAttribute('aria-label','Copper preserving pan');
 action.className='destination';action.type='button';note.role='status';
 const pan=document.createElement('div'),controls=document.createElement('div');
 pan.className='preserve-pan';controls.append(note,action);pan.append(pot,controls);h.body.append(pan);
 function render(){
  const step=recipe.steps[steps.length];
  paint(pot.getContext('2d')!,id,step,steps.length);
  if(step){
   note.textContent=(steps.length+1)+' / '+recipe.steps.length+' · Drag with the arrow or use the button.';
   action.textContent=motion[step];return;
  }
  const hadFocus=document.activeElement===action;
  action.remove();
  pot.style.cursor='default';
  pot.setAttribute('aria-label',recipe.name+' jar');
  if(!h.atBench()||!makePreserve(h.storage,id,steps)){
   note.textContent='Check the shelf and reopen the bench. No extra jar was made.';
   if(hadFocus){note.tabIndex=-1;note.focus();}
   return;
  }
  h.changed();
  const stock=pantry(h.storage);
  // The chime begins after a 240 ms rest, leaving the brass lid clear.
  h.sound('jar-lid');h.sound(stock.blend?'trade-mastery':'trade-rank');
  note.textContent=stock.title+' · Preserving '+stock.rank+'/3. Your next Hollow oatcake restores up to '+stock.healing+' Health. Or throw it into a basket to lure the Bailiff.'+
   (stock.blend?' The Bailiff has subpoenaed the spoon.':stock.rank===2?' Contempt of tart is ready to cook.':'');
  if(stock.ready.length)buttons(h,stock.ready);
  outing(h);
  if(hadFocus){note.tabIndex=-1;note.focus();}
 }
 function work(){
  const next=recipe.steps[steps.length];
  if(!pot.isConnected||!next||!h.atBench())return;
  steps.push(next);
  if(next!=='seal')h.sound(next==='crush'?'crush-fruit':next==='slice'?'slice-fruit':'wooden-spoon');
  render();
 }
 action.onclick=()=>{if(!start)work();};
 let start:PointerEvent|undefined;
 pot.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||!action.isConnected)return;
  pot.setPointerCapture(e.pointerId);start=e;
 };
 const travel=(e:PointerEvent)=>{
  if(!start)return 0;
  const step=recipe.steps[steps.length],dx=e.clientX-start.clientX,dy=e.clientY-start.clientY;
  return step==='fold'?-dy:step==='slice'||step==='stir'?dx:dy;
 };
 pot.onpointermove=e=>{
  if(start?.pointerId!==e.pointerId)return;
  paint(pot.getContext('2d')!,id,recipe.steps[steps.length],steps.length,Math.min(1,Math.max(0,travel(e)/28)));
 };
 pot.onpointercancel=e=>{
  if(start?.pointerId===e.pointerId){start=undefined;render();}
 };
 pot.onpointerup=e=>{
  if(!start||start.pointerId!==e.pointerId)return;
  const done=travel(e)>=28;
  start=undefined;
  if(done)work();else render();
 };
 render();
}
function buttons(h:Host,ids:readonly Batch[]){
 for(const id of ids){
  const b=document.createElement('button');b.type='button';b.className='destination';
  b.textContent='Cook '+batches[id].name;b.onclick=()=>cook(h,id);h.body.append(b);
 }
}
function outing(h:Host){
 if(!h.outing)return;
 const b=document.createElement('button');b.type='button';b.className='destination';
 b.textContent='Take preserves to the Hollow sign';b.onclick=h.outing;h.body.append(b);
}
export function preserveLink(h:Host){
 candleLink(h);
 const stock=pantry(h.storage);
 if(h.nell&&(stock.candle==='lit'||stock.candle==='cool')&&!readCuff(h.storage)){
  const b=document.createElement('button');
  b.type='button';b.textContent='Visit Nell · Weave a waxed cuff for the field bow';b.onclick=h.nell;
  h.body.append(b);
 }
 if(!stock.berry&&!stock.plum)return;
 const p=document.createElement('p');
 p.textContent='Preserving '+stock.rank+'/3 · '+stock.title+' · '+(stock.berry?'Blackberries':'')+(stock.berry&&stock.plum?' & ':'')+(stock.plum?'Gold plums':'')+
 (stock.rank?' · Hollow oatcake +'+stock.healing+' Health.':'.');
 h.body.append(p);
 if(stock.rank)outing(h);
 if(!stock.ready.length)return;
 if(h.atBench())buttons(h,stock.ready);
 else{
  const b=document.createElement('button');b.type='button';b.className='destination';
  b.textContent='Walk to the bench for preserves';b.onclick=h.home;h.body.append(b);
 }
}
