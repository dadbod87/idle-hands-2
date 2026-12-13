import {dyeTub} from './dye-tub.ts';
import {isLooks,LOOK_LIMIT,recallLook,type Look} from '../game/saved-looks.ts';
import {sameDress,visibleDress,DYES,dyeOf} from '../game/dye-tub.ts';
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
  if(!isLooks(saved.looks??[])||!isDress(saved.outfit)||!Number.isInteger(saved.revision))throw Error();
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
  help.textContent='Cosmetic only. Armor fits over clothing. Hand props stay packed during field combat.';
  const tub=dyeTub(()=>draft,next=>{draft=next;refresh();},saved.pigments??[],saved.progress,()=>saved.outfit);
  let looks:Look[]=saved.looks??[];
  const book=document.createElement('details');book.className='dye-tub saved-looks';
  const summary=document.createElement('summary');
  const list=document.createElement('div');
  const name=document.createElement('input');name.maxLength=20;name.placeholder='Name this look';
  name.setAttribute('aria-label','Look name');name.autocomplete='off';
  const hint=document.createElement('p');hint.textContent='Private to you. Save changes below to keep them.';
  book.append(summary,list,name);
  const add=button(book,'Add current look',()=>{
   const next=[...looks,{name:name.value.trim(),dress:visibleDress(draft)}];
   if(!isLooks(next)){status.textContent='Use a unique name with letters, numbers, spaces, apostrophes or dashes.';name.focus();return;}
   looks=next;name.value='';refresh();
  });
  book.append(hint);
  function renderBook(){
   summary.textContent='Saved looks · '+looks.length+'/'+LOOK_LIMIT;
   list.replaceChildren();
   for(const look of looks){
    const line=document.createElement('div');line.className='look-row';
    const use=button(line,look.name,()=>{draft=recallLook(draft,look);refresh();});
    use.disabled=pending;use.setAttribute('aria-pressed',String(sameDress(visibleDress(draft),look.dress)));
    const remove=button(line,'Remove',()=>{looks=looks.filter(item=>item!==look);refresh();});
    remove.disabled=pending;remove.setAttribute('aria-label','Remove '+look.name);
    list.append(line);
   }
   name.hidden=add.hidden=looks.length>=LOOK_LIMIT;
   name.disabled=add.disabled=pending;
  }
  let comparing=false;
  const compare=button(root,'',()=>{comparing=!comparing;updatePreview();});
  compare.className='compare-look';
  const chip=document.createElement('span');
  compare.append(preview,chip);
  root.replaceChildren(compare,row,controls,tub.root,book,status);
  book.ontoggle=tub.root.ontoggle=()=>{
   book.hidden=tub.root.open;tub.root.hidden=book.open;
   row.hidden=controls.hidden=tub.root.open||book.open;
   const dialog=root.closest('dialog');
   if(dialog)requestAnimationFrame(()=>{if(root.isConnected)dialog.scrollTop=0;});
  };
  const save=button(root,'Wear outfit',async()=>{
   if(pending)return;
   pending=true;refresh();status.textContent='Saving…';
   try{
    const result=await fetch(url,{method:'POST',headers,body:JSON.stringify({revision:saved.revision,outfit:draft,looks})});
    if(result.status!==409&&!result.ok)throw Error();
    const state=await result.json();
    if(!isLooks(state.looks??[])||!isDress(state.outfit)||!Number.isInteger(state.revision))throw Error();
    if(!root.isConnected)return;
    if(result.status===409){
     looks=state.looks??[];Object.assign(saved,state,{looks});draft={...state.outfit};pending=false;refresh();
     status.textContent='Another save arrived first. Showing your saved outfit.';
    }else apply(state.outfit);
   }catch{pending=false;refresh();status.textContent='Save unconfirmed. Reopen Wardrobe to check.';}
  });
  save.className='primary';root.append(help);
  function paint(){
   const shown:Dress=comparing?saved.outfit:draft;
   g.clearRect(0,0,480,208);
   if(!base.naturalWidth)return;
   for(const [i,direction] of (['south','east','north'] as const).entries()){
    g.save();g.scale(2,2);g.translate(40+80*i,24);
    const draw=()=>g.drawImage(base,64*residentFrame(direction,0),0,64,80,-32,0,64,80);
    if(direction==='north')paintStyle(g,rig,direction,shown,'hand');
    draw();
    for(const slot of SLOTS)if(slot!=='hand'||direction!=='north')paintStyle(g,rig,direction,shown,slot);
    g.restore();
   }
  }
  function refresh(){
   renderBook();tub.render(pending);
   selectors.forEach((el,k)=>{el.value=draft[k];el.disabled=pending;});
   choices.forEach((button,i)=>{
    button.disabled=pending;
    button.setAttribute('aria-pressed',String(SLOTS.every(k=>draft[k]===STYLES[i])));
   });
   comparing=false;
   updatePreview();
  }
  function updatePreview(){
   const shown:Dress=comparing?saved.outfit:draft;
   const description=SLOTS.map(k=>{
    const color=k==='hand'?undefined:dyeOf(shown,k);
    return sets[shown[k]][k]+(color?' in '+DYES[color][0]:'');
   }).join(', ');
   const label='Front, side and back · '+description;
   preview.setAttribute('aria-label',label);
   compare.disabled=pending||sameDress(visibleDress(draft),visibleDress(saved.outfit));
   chip.hidden=compare.disabled;
   chip.textContent=comparing?'Show preview':'Compare';
   compare.setAttribute('aria-label',(compare.disabled?'':chip.textContent+' · ')+label);
   compare.setAttribute('aria-pressed',String(comparing));
   add.disabled=pending||comparing;
   const changed=JSON.stringify(looks)!==JSON.stringify(saved.looks??[]);
   save.textContent=changed?(sameDress(draft,saved.outfit)?'Save looks':'Save looks and wear'):'Wear outfit';
   save.disabled=pending||comparing||(!changed&&sameDress(draft,saved.outfit));
   status.textContent=outfitName(shown)+(comparing||sameDress(draft,saved.outfit)?' · Wearing':' · Preview')+(changed?' · Unsaved looks':'');
   paint();
  }
  base.onload=paint;base.onerror=()=>{status.textContent='Preview unavailable. Reopen Wardrobe to retry.';};
  base.src='/art/travelers/resident-'+rig+'.svg';refresh();
  if(openTub){
   if(draft.coat==='plain'&&draft.head==='plain')status.textContent='Choose a hat or coat first. We tried dyeing the traveler once.';
   else tub.root.open=true;
  }
 }catch{status.textContent='Could not load your outfit. Reopen Wardrobe to retry.';}
}
