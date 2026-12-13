import {DYES,dip,dyeOf,type Dye,type Fabric} from '../game/dye-tub.ts';
import {sets,type Dress} from '../game/traveler-style.ts';

export function dyeTub(read:()=>Dress,change:(outfit:Dress)=>void){
 const root=document.createElement('details');root.className='dye-tub';
 const summary=document.createElement('summary');summary.textContent='Dye tub';
 const row=document.createElement('div');row.className='dye-target';
 const swatches=document.createElement('div');swatches.className='dye-swatches';
 const vessel=document.createElement('div');vessel.className='dye-vessel';
 const line=document.createElement('p');line.setAttribute('role','status');
 let slot:Fabric='coat';
 let pending=false;
 function button(host:HTMLElement,label:string,fn:()=>void){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;host.append(b);return b;
 }
 function reveal(){
  const dialog=root.closest('dialog');
  if(dialog&&dialog.clientHeight>=600)dialog.scrollTop=0;
 }
 const targets=(['head','coat'] as const).map(key=>button(row,key==='head'?'Headwear':'Clothing',()=>{slot=key;render(pending);reveal();}));
 const colors=(Object.keys(DYES) as Dye[]).map(dye=>{
  const [name,shade,color,highlight]=DYES[dye];
  const b=button(swatches,name,()=>{change(dip(read(),slot,dye));reveal();});
  b.style.background='linear-gradient(160deg,'+highlight+','+color+' 50%,'+shade+')';
  b.title=name;b.setAttribute('aria-label',name);return b;
 });
 const clear=button(swatches,'Original',()=>{change(dip(read(),slot));reveal();});
 const guidance=document.createElement('p');
 guidance.textContent='Wear outfit saves each piece’s dye. Metal keeps its finish.';
 root.append(summary,row,vessel,line,swatches,guidance);
 function render(busy:boolean){
  pending=busy;
  const d=read(),dye=dyeOf(d,slot),plain=d[slot]==='plain';
  const tint=dye?DYES[dye]:undefined;
  targets.forEach((b,i)=>{b.disabled=busy;b.setAttribute('aria-pressed',String(i===(slot==='head'?0:1)));});
  for(const [i,b] of colors.entries()){
   const chosen=Object.keys(DYES)[i]===dye;
   b.disabled=busy||plain;b.setAttribute('aria-pressed',String(chosen));
   b.textContent=chosen?'✓':'';
  }
  clear.disabled=busy||!dye;
  vessel.style.setProperty('--bath',tint?.[2]??'#88aba4');
  line.textContent=plain?'Choose a wardrobe piece first.':sets[d[slot]][slot]+' · '+(tint?.[0]??'Original');
 }
 return {root,render};
}
