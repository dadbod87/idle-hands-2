import {DYE_GOALS,type DyeProgress,RARE_DYES,type RareDye,DYES,dip,dyeOf,type Dye,type Fabric} from '../game/dye-tub.ts';
import {sets,type Dress} from '../game/traveler-style.ts';

export function dyeTub(read:()=>Dress,change:(outfit:Dress)=>void,earned:RareDye[],progress:DyeProgress|undefined,original:()=>Dress,solo=false){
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
 let rare=false;
 const hints=document.createElement('p');hints.setAttribute('role','status');
 const keys=Object.keys(DYES) as Dye[];
 const toggle=button(root,'',()=>{rare=!rare;render(pending);reveal();});
 toggle.style.width='100%';toggle.hidden=solo;
 const colors=keys.map(dye=>{
  const [name,shade,color,highlight]=DYES[dye];
  const b=button(swatches,name,()=>{
   if(Object.hasOwn(RARE_DYES,dye)&&!earned.includes(dye as RareDye)){
    const key=dye as RareDye;
    const count=progress?progress[key]+' / '+DYE_GOALS[key]+' · ':'';
    hints.textContent=name+' · '+count+RARE_DYES[key];return;
   }
   change(dip(read(),slot,dye));reveal();
  });
  b.style.background='linear-gradient(160deg,'+highlight+','+color+' 50%,'+shade+')';
  b.title=name;b.setAttribute('aria-label',name);return b;
 });
 const clear=button(swatches,'Original',()=>{change(dip(read(),slot));reveal();});
 const guidance=document.createElement('p');
 guidance.textContent='Reusable dyes · Cloth only';
 root.append(summary,row,vessel,line,toggle,swatches,hints,guidance);
 function render(busy:boolean){
  pending=busy;
  const d=read(),dye=dyeOf(d,slot),plain=d[slot]==='plain';
  const tint=dye?DYES[dye]:undefined;
  targets.forEach((b,i)=>{b.disabled=busy;b.setAttribute('aria-pressed',String(i===(slot==='head'?0:1)));});
  toggle.textContent=rare?'Back to common dyes':'Rare dyes · '+earned.length+' / 4';
  toggle.disabled=busy;
  hints.textContent=rare?(earned.length===4?'All four rare dyes are yours. So is the stain on the ceiling.':'Select ? to check your progress.'):'';
  guidance.hidden=rare;
  swatches.classList.toggle('rare-dyes',rare);
  for(const [i,b] of colors.entries()){
   const color=keys[i];
   const special=Object.hasOwn(RARE_DYES,color);
   const locked=special&&!earned.includes(color as RareDye);
   b.hidden=special!==rare;
   b.setAttribute('aria-label',DYES[color][0]+(locked?' · How to unlock':''));
   const chosen=color===dye;
   b.disabled=busy||plain&&!locked;b.setAttribute('aria-pressed',String(chosen));
   b.textContent=chosen?'✓':locked?'?':'';
  }
  clear.disabled=busy||!dye;
  vessel.style.setProperty('--bath',tint?.[2]??'#88aba4');
  const before=dyeOf({...original(),[slot]:d[slot]},slot);
  const from=before===dye?'':(before?DYES[before][0]:'Original')+' → ';
  line.textContent=plain?'Choose a wardrobe piece first.':sets[d[slot]][slot]+' · '+from+(tint?.[0]??'Original');
  clear.setAttribute('aria-pressed',String(!plain&&!dye));
 }
 return {root,render};
}
