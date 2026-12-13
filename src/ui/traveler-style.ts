import {dyeTub} from './dye-tub.ts';
import {sameDress} from '../game/dye-tub.ts';
import {paintStyle} from '../art/traveler-style.ts';
import {residentArt,residentFrame} from '../art/variety.ts';
import {TOWN_SCHEMA} from '../game/protocol-version.ts';
import {dressSet,isDress,outfitName,SLOTS,STYLES,sets,type Dress} from '../game/traveler-style.ts';

export async function wardrobe(body:HTMLElement,id:string,apply:(d:Dress)=>void,openTub=false){
 const root=document.createElement('section');
 root.className='traveler-style';body.append(root);
 const status=document.createElement('p');
 status.setAttribute('role','status');status.textContent='Opening wardrobe…';root.append(status);
 const headers={'X-IH2-Schema':TOWN_SCHEMA,'Content-Type':'application/json'};
 const url='/api/town/wardrobe';
 try{
  const reply=await fetch(url,{headers,cache:'no-store'});
  if(!reply.ok)throw Error();
  const saved=await reply.json();
  if(!isDress(saved.outfit)||!Number.isInteger(saved.revision))throw Error();
  if(!root.isConnected)return;
  let draft:Dress={...saved.outfit},pending=false;
  const rig=residentArt(id),base=new Image();
  const preview=document.createElement('canvas');preview.width=480;preview.height=208;
  preview.setAttribute('role','img');
  const g=preview.getContext('2d')!;
  const row=document.createElement('div');row.className='style-sets';
  const controls=document.createElement('fieldset');
  const legend=document.createElement('legend');legend.textContent='Mix pieces';
  controls.append(legend);
  const selectors=new Map<typeof SLOTS[number],HTMLSelectElement>();
  function button(host:HTMLElement,name:string,run:()=>void){
   const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=run;host.append(b);return b;
  }
  const choices=STYLES.map(style=>button(row,sets[style].name,()=>{draft={...draft,...dressSet(style)};refresh();}));
  for(const slot of SLOTS){
   const label=document.createElement('label');
   label.textContent={head:'Head',coat:'Body',hand:'Hand'}[slot];
   const select=document.createElement('select');
   for(const style of STYLES)select.add(new Option(sets[style][slot],style));
   select.onchange=()=>{draft[slot]=STYLES[select.selectedIndex];refresh();};
   label.append(select);controls.append(label);selectors.set(slot,select);
  }
  const help=document.createElement('p');
  help.textContent='Town clothes only. No stat changes. Your usual gear returns in the field. Equipped tools and shields take priority over props.';
  const tub=dyeTub(()=>draft,next=>{draft=next;refresh();},saved.pigments??[]);
  root.replaceChildren(preview,row,controls,tub.root,status);
  tub.root.ontoggle=()=>{
   row.hidden=controls.hidden=tub.root.open;
   const dialog=root.closest('dialog');
   if(dialog)requestAnimationFrame(()=>{if(root.isConnected)dialog.scrollTop=0;});
  };
  const save=button(root,'Wear outfit',async()=>{
   if(pending)return;
   pending=true;refresh();status.textContent='Saving…';
   try{
    const result=await fetch(url,{method:'POST',headers,body:JSON.stringify({revision:saved.revision,outfit:draft})});
    if(result.status!==409&&!result.ok)throw Error();
    const state=await result.json();
    if(!isDress(state.outfit)||!Number.isInteger(state.revision))throw Error();
    if(!root.isConnected)return;
    if(result.status===409){
     Object.assign(saved,state);draft={...state.outfit};pending=false;refresh();
     status.textContent='Another save arrived first. Showing your saved outfit.';
    }else apply(state.outfit);
   }catch{pending=false;refresh();status.textContent='Save unconfirmed. Reopen Wardrobe to check.';}
  });
  save.className='primary';root.append(help);
  function paint(){
   g.clearRect(0,0,480,208);
   if(!base.naturalWidth)return;
   for(const [i,direction] of (['south','east','north'] as const).entries()){
    g.save();g.scale(2,2);g.translate(40+80*i,24);
    const draw=()=>g.drawImage(base,64*residentFrame(direction,0),0,64,80,-32,0,64,80);
    if(direction==='north')paintStyle(g,rig,direction,draft,'hand');
    draw();
    for(const slot of SLOTS)if(slot!=='hand'||direction!=='north')paintStyle(g,rig,direction,draft,slot);
    g.restore();
   }
  }
  function refresh(){
   tub.render(pending);
   selectors.forEach((el,k)=>{el.value=draft[k];el.disabled=pending;});
   choices.forEach((button,i)=>{
    button.disabled=pending;
    button.setAttribute('aria-pressed',String(SLOTS.every(k=>draft[k]===STYLES[i])));
   });
   const description=SLOTS.map(k=>sets[draft[k]][k]).join(', ');
   preview.setAttribute('aria-label','Front, side and back · '+description);
   save.disabled=pending||sameDress(draft,saved.outfit);
   status.textContent=outfitName(draft)+(save.disabled?' · Wearing':' · Preview');
   paint();
  }
  base.onload=paint;base.onerror=()=>{status.textContent='Preview unavailable. Reopen Wardrobe to retry.';};
  base.src='/art/variety/resident-'+rig+'.svg';refresh();
  if(openTub){
   if(draft.coat==='plain'&&draft.head==='plain')status.textContent='Choose a piece, then open the dye tub.';
   else tub.root.open=true;
  }
 }catch{status.textContent='Could not load your outfit. Reopen Wardrobe to retry.';}
}
