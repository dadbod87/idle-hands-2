import {burnishedMark} from '../art/field-imprint.ts';
import type {Animal} from '../game/inkwood-wildlife.ts';
import {names,type ImprintAction} from '../game/field-imprint.ts';
import './engraving-bench.css';

export function engravingBench(pages:Animal[],worn:Animal|undefined,stamp:(id:ImprintAction)=>void,turn:()=>void){
 const box=document.createElement('section');
 box.className='die-bench';
 const title=document.createElement('strong');title.textContent='Sketch to brass';
 const choice=document.createElement('select');choice.setAttribute('aria-label','Engraving pattern');
 for(const id of pages)choice.append(new Option(names[id],id));
 choice.value=pages.find(id=>id!==worn)??pages[0];
 const jig=document.createElement('canvas');jig.width=360;jig.height=312;
 jig.setAttribute('aria-hidden','true');
 const c=jig.getContext('2d')!;
 c.scale(2,2);c.translate(90,78);
 const hint=document.createElement('span');hint.setAttribute('role','status');
 const tap=(name:string)=>{
  const b=document.createElement('button');b.textContent=name;b.type='button';b.className='destination';return b;
 };
 const left=tap('Turn left'),right=tap('Turn right'),strike=tap('Stamp brass');
 const actions=document.createElement('div');actions.append(left,right);
 box.append(title,choice,jig,hint,actions,strike);
 const id=()=>choice.value as Animal;
 let angle=0;
 function paint(){
  const done=worn===id(),fit=angle===0;
  c.clearRect(-90,-78,180,156);
  c.fillStyle='#332727';c.beginPath();c.arc(0,3,67,0,Math.PI*2);c.fill();
  for(let tick=0;tick<8;tick++){
   c.save();c.rotate(tick*Math.PI/4);
   c.fillStyle=tick===0?'#ffdf94':'#8a7154';c.fillRect(-2,-66,4,10);c.restore();
  }
  c.fillStyle=fit?'#9aebcb':'#ffe5a4';c.fill(new Path2D('M-9 -76 L0 -65 L9 -76Z'));
  c.save();c.rotate(angle*Math.PI/4);
  burnishedMark(c,id());
  c.fillStyle=fit?'#9aebcb':'#ffb365';c.fill(new Path2D('M-7 -49 L0 -61 L7 -49Z'));c.restore();
  hint.textContent=done?'Fitted · '+names[id()]:fit?'Aligned. Stamp to fit the brass finish to your vest.':
   'Meet the triangles at the top. Turn '+Math.abs(angle)+' '+(angle>0?'left':'right')+'.';
  strike.disabled=done||!fit;left.disabled=right.disabled=done;
 }
 function reset(){
  angle=worn===id()?0:({fox:2,owl:-3,snail:3})[id()];paint();
 }
 function rotate(step:number){
  if(worn===id())return;
  angle=(angle+step+12)%8-4;paint();turn();
 }
 choice.onchange=reset;
 left.onclick=()=>rotate(-1);right.onclick=()=>rotate(1);
 let origin:number|undefined;
 jig.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  jig.setPointerCapture(e.pointerId);origin=e.clientX;
 };
 jig.onpointermove=e=>{
  if(!e.isPrimary||origin===undefined||!jig.hasPointerCapture(e.pointerId))return;
  while(Math.abs(e.clientX-origin)>=28){
   const step=Math.sign(e.clientX-origin);rotate(step);origin+=step*28;
  }
 };
 jig.onlostpointercapture=()=>{origin=undefined;};
 strike.onclick=()=>{if(!angle&&worn!==id()&&box.isConnected)stamp('engrave-'+id() as ImprintAction);};
 reset();return box;
}
