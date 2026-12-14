import type {Portrait} from '../game/portrait.ts';
import {paintTravelerSheet} from '../art/portrait.ts';
import {soloWardrobe} from '../game/solo-wardrobe.ts';
import {dyeTub} from './dye-tub.ts';
import {isLooks,LOOK_LIMIT,recallLook,reviseLook,wardrobeChange,type Look} from '../game/saved-looks.ts';
import {sameDress,visibleDress,DYES,dyeOf} from '../game/dye-tub.ts';
import {paintStyle} from '../art/traveler-style.ts';
import {residentArt,residentFrame} from '../art/variety.ts';
import {TOWN_SCHEMA} from '../game/protocol-version.ts';
import {dressSet,isDress,outfitName,SLOTS,STYLES,sets,type Dress} from '../game/traveler-style.ts';

export async function wardrobe(body:HTMLElement,id:string,apply:(d:Dress,wornChanged:boolean)=>void,openTub=false,solo=false,portrait:Portrait|null=null){
 const root=document.createElement('section');
 root.className='traveler-style';body.append(root);
 const status=document.createElement('p');
 status.setAttribute('role','status');status.textContent='Opening wardrobe…';root.append(status);
 const headers={'X-IH2-Schema':TOWN_SCHEMA,'Content-Type':'application/json'};
 const url='/api/town/wardrobe';
 try{
  const saved=solo?(await soloWardrobe()).state:await fetch(url,{headers,cache:'no-store'}).then(reply=>{
   if(!reply.ok)throw Error();
   return reply.json();
  });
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
  help.textContent=solo?'Saved in this browser. Choose Everyday to show your usual headwear. Clothes are cosmetic.':'Cosmetic only. Armor fits over clothing. Hand props stay packed during field combat.';
  const tub=dyeTub(()=>draft,next=>{draft=next;refresh();},saved.pigments??[],saved.progress,()=>saved.outfit,solo);
  let looks:Look[]=saved.looks??[];
  const book=document.createElement('details');book.className='dye-tub saved-looks';
  const summary=document.createElement('summary');
  const list=document.createElement('div');
  const name=document.createElement('input');name.maxLength=20;name.placeholder='Name this look';
  name.setAttribute('aria-label','Look name');name.autocomplete='off';
  const hint=document.createElement('p');
  hint.textContent='Private to you. Save below to keep your changes. The coat check accepts no responsibility for capes.';
  let editing=-1,previous:Look[]|undefined;
  const editor=document.createElement('div');editor.className='look-editor';
  const replace=document.createElement('input');replace.type='checkbox';
  const switchLabel=document.createElement('label');switchLabel.append(replace,'Replace clothes with this preview');
  const error=document.createElement('p');error.setAttribute('role','alert');
  editor.append(name,switchLabel,error);
  function finishEdit(index:number){
   editing=-1;name.value='';replace.checked=false;error.textContent='';
   refresh();
   const buttons=list.querySelectorAll<HTMLButtonElement>('.look-use');
   (buttons[Math.min(index,buttons.length-1)]??name).focus();
  }
  function changeBook(next:Look[],index:number){
   previous=looks;looks=next;finishEdit(index);
  }
  const add=button(editor,'Add current look',()=>{
   if(pending||comparing)return;
   const index=editing<0?looks.length:editing;
   const next=reviseLook(looks,index,name.value,editing<0||replace.checked?draft:undefined);
   if(!next){error.textContent='Use a unique name of 1–20 letters, numbers, spaces, apostrophes or dashes.';name.focus();return;}
   changeBook(next,index);
  });
  const cancel=button(editor,'Cancel edit',()=>finishEdit(editing));
  const remove=button(editor,'Remove look',()=>changeBook(looks.filter((_,i)=>i!==editing),editing));
  name.onkeydown=event=>{
   if(event.key==='Enter'&&!event.isComposing){event.preventDefault();add.click();}
  };
  book.append(summary,list,editor);
  const undo=button(book,'Undo last change',()=>{
   if(!previous||pending)return;
   looks=previous;previous=undefined;finishEdit(0);
  });
  book.append(hint);
  function renderBook(){
   summary.textContent='Saved looks · '+looks.length+'/'+LOOK_LIMIT;
   list.replaceChildren();
   for(const [index,look] of looks.entries()){
    const line=document.createElement('div');line.className='look-row';
    const use=button(line,look.name,()=>{
     draft=recallLook(draft,look);refresh();
     list.querySelectorAll<HTMLButtonElement>('.look-use')[index]?.focus({preventScroll:true});
    });
    use.className='look-use';
    use.disabled=pending;use.setAttribute('aria-pressed',String(sameDress(visibleDress(draft),look.dress)));
    const edit=button(line,'Edit',()=>{
     editing=index;name.value=look.name;replace.checked=false;error.textContent='';
     refresh();name.focus();name.select();
    });
    edit.disabled=pending;edit.setAttribute('aria-label','Edit '+look.name);
    list.append(line);
   }
   const changing=editing>=0;
   list.hidden=changing;
   editor.hidden=!changing&&looks.length>=LOOK_LIMIT;
   switchLabel.hidden=cancel.hidden=remove.hidden=!changing;
   replace.disabled=name.disabled=cancel.disabled=remove.disabled=pending;
   add.textContent=changing?'Apply edit':'Add current look';
   undo.hidden=!previous||changing;undo.disabled=pending;
   if(changing)remove.setAttribute('aria-label','Remove '+looks[editing].name);
  }
  let comparing=false;
  const compare=button(root,'',()=>{comparing=!comparing;updatePreview();});
  compare.className='compare-look';
  const chip=document.createElement('span');
  compare.append(preview,chip);
  const rack=document.createElement('div');
  rack.className='outfit-rack';
  const tools=document.createElement('div');
  tools.className='outfit-tools';
  tools.append(tub.root,book);
  rack.append(tools,row,controls);
  root.replaceChildren(compare,rack,status);
  book.ontoggle=tub.root.ontoggle=()=>{
   if(!book.open&&editing>=0){
    editing=-1;name.value='';error.textContent='';replace.checked=false;refresh();
   }
   book.hidden=tub.root.open;tub.root.hidden=book.open;
   row.hidden=controls.hidden=tub.root.open||book.open;
   const dialog=root.closest('dialog');
   if(dialog)requestAnimationFrame(()=>{if(root.isConnected){dialog.scrollTop=0;rack.scrollTop=0;}});
  };
  async function commit(wear:boolean){
   if(pending||comparing||editing>=0)return;
   pending=true;refresh();status.textContent='Saving…';
   try{
    const change=wardrobeChange(saved.revision,saved.outfit,draft,looks,wear);
    const result=solo?await soloWardrobe(change):await fetch(url,{method:'POST',headers,body:JSON.stringify(change)}).then(async reply=>{
     if(reply.status!==409&&!reply.ok)throw Error();
     return {status:reply.status,state:await reply.json()};
    });
    const state=result.state;
    if(!isLooks(state.looks??[])||!isDress(state.outfit)||!Number.isInteger(state.revision))throw Error();
    if(!root.isConnected)return;
    if(result.status===409){
     previous=undefined;looks=state.looks??[];Object.assign(saved,state,{looks});draft={...state.outfit};pending=false;refresh();
     status.textContent='Another save arrived first. Showing your saved outfit.';
    }else apply(state.outfit,!sameDress(state.outfit,saved.outfit));
   }catch{pending=false;refresh();status.textContent='Save unconfirmed. Reopen Wardrobe to check.';}
  }
  const keep=button(root,'Save looks only',()=>void commit(false));
  const save=button(root,'Wear outfit',()=>void commit(true));
  save.className='primary';rack.append(help);
  let custom:HTMLCanvasElement|undefined;
  function paint(){
   const shown:Dress=comparing?saved.outfit:draft;
   g.clearRect(0,0,480,208);
   if(!base.naturalWidth)return;
   for(const [i,direction] of (['south','east','north'] as const).entries()){
    g.save();g.scale(2,2);g.translate(40+80*i,24);
    const draw=()=>custom?g.drawImage(custom,128*residentFrame(direction,0),0,128,160,-32,0,64,80)
     :g.drawImage(base,64*residentFrame(direction,0),0,64,80,-32,0,64,80);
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
   compare.disabled=pending||editing>=0||sameDress(visibleDress(draft),visibleDress(saved.outfit));
   chip.hidden=compare.disabled;
   chip.textContent=comparing?'Show preview':'Compare';
   compare.setAttribute('aria-label',(compare.disabled?'':chip.textContent+' · ')+label);
   compare.setAttribute('aria-pressed',String(comparing));
   add.disabled=pending||comparing;
   const changed=JSON.stringify(looks)!==JSON.stringify(saved.looks??[]);
   save.textContent=changed?(sameDress(draft,saved.outfit)?'Save looks':'Save looks and wear'):'Wear outfit';
   keep.hidden=!changed||sameDress(draft,saved.outfit);
   keep.disabled=pending||comparing||editing>=0;
   save.disabled=pending||comparing||editing>=0||(!changed&&sameDress(draft,saved.outfit));
   status.textContent=outfitName(shown)+(comparing||sameDress(draft,saved.outfit)?' · Wearing':' · Preview')+(changed?' · Unsaved looks':'');
   paint();
  }
  base.onload=()=>{
   if(solo&&portrait){
    custom=document.createElement('canvas');custom.width=3584;custom.height=160;
    paintTravelerSheet(custom.getContext('2d')!,base,rig,portrait,2);
   }
   paint();
  };
  base.onerror=()=>{status.textContent='Preview unavailable. Reopen Wardrobe to retry.';};
  base.src='/art/travelers/resident-'+rig+'.svg';refresh();
  if(openTub){
   if(draft.coat==='plain'&&draft.head==='plain')status.textContent='Choose a hat or coat first. We tried dyeing the traveler once.';
   else tub.root.open=true;
  }
 }catch{status.textContent=solo?'This wardrobe could not be read. Your saved items were left untouched.':'Could not load your outfit. Reopen Wardrobe to retry.';}
}
