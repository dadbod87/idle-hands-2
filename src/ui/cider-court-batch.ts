import {CIDER_APPLES,CIDER_PRESS_MS,CIDER_WINDOW_MS,ciderPhase,type CiderBatch,type CiderCommand,type CiderJournalState} from '../game/cider-court-batch.ts';
import {SNACK_CAP,type OrchardPantry} from '../game/orchard.ts';
import {duration} from './workshop.ts';

type Host={
 read:()=>{open:boolean;batch:CiderBatch|null;pantry:OrchardPantry|'unavailable'|null;pending:boolean};
 now:()=>number;
 send:(command:CiderCommand,present:()=>boolean)=>Promise<string>;
 openBag:()=>void;
};

export function showCiderBatch(body:HTMLElement,host:Host){
 const section=document.createElement('section');
 section.className='cider-batch';
 section.dataset.ciderBatch='';
 const heading=document.createElement('h3');
 heading.textContent='Shared cider batch';
 heading.tabIndex=-1;
 const note=document.createElement('p'),inventory=document.createElement('p');
 const receipt=document.createElement('p');
 receipt.setAttribute('role','status');
 receipt.tabIndex=-1;
 receipt.hidden=true;
 const action=document.createElement('button'),bag=document.createElement('button');
 action.type=bag.type='button';
 action.className='primary';
 bag.textContent='Open Bag · Orchard snacks';
 bag.onclick=host.openBag;
 section.append(heading,note,inventory,action,bag,receipt);
 body.append(section);
 let timer:number|undefined,working=false,displayed:CiderCommand|null=null;
 const present=()=>section.isConnected;
 const paint=()=>{
  window.clearTimeout(timer);
  if(!present())return;
  const {open,batch,pantry,pending}=host.read(),now=host.now();
  section.hidden=!open;
  if(!open){displayed=null;return;}
  const phase=ciderPhase(batch,now),apples=pantry==='unavailable'?0:pantry?.apples??0;
  const snacks=pantry==='unavailable'?0:pantry?.snacks??0;
  section.dataset.phase=phase;
  const expiry=batch?batch.startedAt+CIDER_WINDOW_MS:now;
  note.textContent=phase==='available'?'Press '+CIDER_APPLES+' apples together for two snacks. One per resident.':
   phase==='pressing'?'Pressing · '+duration(batch!.startedAt+CIDER_PRESS_MS-now)+' left.':
   phase==='empty'?'All snacks packed. Next batch in '+duration(expiry-now)+'.':
   batch!.mine?'You packed one. '+batch!.remaining+' remains for a neighbor.':
   batch!.remaining+' '+(batch!.remaining===1?'snack':'snacks')+' ready · '+duration(expiry-now)+' to collect.';
  inventory.textContent=pantry==='unavailable'?'Your orchard stash could not be checked.':
   phase==='available'?apples+' apples in Bag':
   phase==='serving'?snacks+' / '+SNACK_CAP+' snacks in your pouch':'';
  inventory.hidden=!inventory.textContent;
  displayed=phase==='available'?{kind:'cider-press',expectedBatchId:batch?.id??null}:
   phase==='serving'&&!batch!.mine?{kind:'cider-collect',expectedBatchId:batch!.id}:null;
  action.hidden=displayed===null;
  action.textContent=phase==='available'?'Press '+CIDER_APPLES+' apples':'Pack one orchard snack';
  action.disabled=pending||working||pantry==='unavailable'||(phase==='available'?apples<CIDER_APPLES:snacks>=SNACK_CAP);
  bag.hidden=!batch?.mine||snacks===0;
  if(phase!=='available')timer=window.setTimeout(paint,1000);
 };
 action.onclick=async()=>{
  const input=displayed;
  if(!present()||!input||working||action.disabled)return;
  const {open,batch,pending}=host.read(),phase=ciderPhase(batch,host.now());
  if(!open||pending||input.expectedBatchId!==(batch?.id??null)||
   (input.kind==='cider-press'?phase!=='available':phase!=='serving'||!!batch?.mine)){
   paint();
   return;
  }
  working=true;
  const focused=document.activeElement===action;
  paint();
  try{receipt.textContent=await host.send(input,present);}
  catch(error){receipt.textContent=error instanceof Error?error.message:'The press could not confirm the request.';}
  finally{
   working=false;
   receipt.hidden=false;
   paint();
   if(focused&&present()&&(document.activeElement===document.body||document.activeElement===action))
    (action.hidden||action.disabled?receipt:action).focus({preventScroll:true});
  }
 };
 paint();
 return paint;
}

export function showCiderJournal(
 body:HTMLElement,read:()=>CiderJournalState,walk:()=>void,
){
 const section=document.createElement('section');
 section.dataset.ciderJournal='';
 const heading=document.createElement('h3');
 heading.setAttribute('aria-live','polite');
 const action=document.createElement('button');
 action.type='button';
 action.className='destination';
 action.textContent='Walk to the Cider court';
 action.onclick=()=>{if(read())walk();};
 section.append(heading,action);
 body.insertBefore(section,body.querySelector('[data-journal-guidance]'));

 let shown:CiderJournalState|undefined;
 function refresh(){
  if(!section.isConnected)return;
  const state=read();
  if(state===shown)return;
  shown=state;
  if(!state&&section.contains(document.activeElement)){
   body.closest('dialog')?.querySelector<HTMLButtonElement>('[aria-label="Close panel"]')?.focus({preventScroll:true});
  }
  section.hidden=!state;
  section.classList.toggle('journal-ready-return',!!state);
  if(state)heading.textContent=state==='pressing'?'Cider is pressing':
   state==='pouch-full'?'Cider ready · pouch full':'Cider ready to collect';
 }
 refresh();
 return refresh;
}
