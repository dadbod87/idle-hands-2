import {guestMark} from '../art/guest-seals.ts';
import {biscuitNest} from '../art/biscuit-nest.ts';
import {biscuitKey,biscuitProgress,inquiries,testimony,guestRecollection} from '../game/biscuit-inquest.ts';
import {visitors} from '../game/open-house.ts';
import {roomDesigns} from '../game/room-plans.ts';

export function readInquest(who:string){
 try{return localStorage.getItem(biscuitKey(who));}catch{return null;}
}
export function inquest(owner:string,read:()=>boolean[]|undefined,visit:(index:number)=>void){
 const root=document.createElement('details');
 root.className='biscuit-inquest';
 const title=document.createElement('summary');
 const question=document.createElement('h4');
 question.tabIndex=-1;
 const clues=document.createElement('ol');
 const actions=document.createElement('div');
 const status=document.createElement('p');
 status.role='status';
 const findings=document.createElement('details');
 findings.className='case-notes';
 const notes=document.createElement('summary');
 const record=document.createElement('ol');
 findings.append(notes,record);
 const ending=document.createElement('img');
 ending.className='biscuit-ending';ending.hidden=true;ending.alt='Six sleeping mice tucked into the biscuit tin';
 root.append(title,question,ending,clues,actions,status,findings);
 const button=(label:string,click:()=>void)=>{
  const control=document.createElement('button');
  control.type='button';control.textContent=label;control.onclick=click;
  actions.append(control);
 };
 function paint(message=''){
  const signed=read();
  root.hidden=!signed?.some(Boolean);
  if(!signed||root.hidden)return;
  const raw=readInquest(owner);
  const progress=biscuitProgress(signed,raw);
  const q=progress.question;
  const lead=progress.missing.length?'Witnesses · '+(2-progress.missing.length)+'/2':q?'Ready to rule':'Case closed';
  title.textContent='The missing biscuit tin · '+progress.solved+'/3';
  const badge=document.createElement('small');
  badge.textContent=lead;
  title.append(badge);
  findings.hidden=!progress.solved;
  notes.textContent='Filed findings · '+progress.solved;
  record.replaceChildren();
  // Replay only verdicts still backed by both signatures on this save.
  for(const [n,caseFile] of inquiries.slice(0,progress.solved).entries()){
   const entry=document.createElement('li');
   const outcome=document.createElement('strong');
   outcome.textContent=caseFile.answers[caseFile.right];
   entry.append(outcome);
   for(const i of [2*n,2*n+1]){
    const quote=document.createElement('p');
    quote.textContent=visitors[i][0]+' · “'+testimony[i]+'”';
    quote.prepend(guestMark(i));
    entry.append(quote);
   }
   record.append(entry);
  }
  status.textContent=message;
  clues.replaceChildren();actions.replaceChildren();
  question.textContent=q?.question??'Nine o’clock. Under the bench. One very small tenant.';
  ending.hidden=!!q;
  if(!q){
   if(!ending.src)ending.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(biscuitNest());
   status.textContent='The mouse opens the tin. Six baby mice are asleep inside on a bed of crumbs. “You did say furnished.” See Title office for Licensed Biscuit Inspector.';
   return;
  }
  for(const index of [progress.solved*2,progress.solved*2+1]){
   if(!signed[index]){
    button('Find '+visitors[index][0]+' · '+roomDesigns[index].name,()=>{
     if(root.isConnected&&read())visit(index);
    });
    continue;
   }
   const quote=document.createElement('li');
   quote.textContent=visitors[index][0]+' · “'+testimony[index]+'”';
   quote.prepend(guestMark(index));
   clues.append(quote);
  }
  if(progress.missing.length){
   status.textContent='Collect both guest signatures to hear the case.';
   return;
  }
  q.answers.forEach((answer,i)=>button(answer,()=>{
   if(!root.isConnected)return;
   const latest=read();
   if(!latest)return;
   if(readInquest(owner)!==raw||JSON.stringify(latest)!==JSON.stringify(signed)){
    paint('The testimony changed. Check the case again.');return;
   }
   if(i!==q.right){status.textContent=q.hint;return;}
   const next=progress.saved+i;
   try{
    localStorage.setItem(biscuitKey(owner),next);
    if(readInquest(owner)!==next)throw Error();
   }catch{status.textContent='This browser could not save the answer. Your signatures are safe.';return;}
   paint('Correct · '+answer+'.');question.focus();
  }));
 }
 root.ontoggle=()=>{if(root.open)paint();};
 return {root,paint};
}

import {signatures} from './open-house.ts';
import type {WorkshopState} from '../game/live-workshop.ts';

export function guestConversation(id:string,owner:string,read:()=>WorkshopState,openJournal:()=>HTMLElement){
 const recall=()=>guestRecollection(id,signatures(owner,read()),readInquest(owner));
 const guest=recall();
 if(!guest)return;
 const root=document.createElement('details');
 root.className='biscuit-inquest guest-recollection';
 const title=document.createElement('summary');
 title.textContent='Ask '+visitors[guest.seat][0]+' about the biscuit tin';
 const line=document.createElement('p'),lead=document.createElement('p');
 const go=document.createElement('button');
 go.type='button';go.className='destination';
 root.append(title,line,lead,go);
 function refresh(){
  const story=recall();
  root.hidden=!story;
  if(!story)return;
  line.textContent='“'+story.line+'”';
  line.prepend(guestMark(story.seat));
  const names=story.missing.map(i=>visitors[i][0].replace(/^The /,'the '));
  lead.textContent=story.closed?'Case closed.':names.length?
   'You still need a statement from '+names.join(' and ')+'.':'Both witnesses have signed. You can rule now.';
  go.textContent=story.closed?'Read the findings':'Open the biscuit case';
  return story;
 }
 refresh();
 root.ontoggle=()=>{
  if(!root.open||!root.isConnected||!refresh())return;
  const head=root.closest('dialog')?.querySelector('.dialog-head');
  root.style.scrollMarginTop=((head?.getBoundingClientRect().height??0)+8)+'px';
  root.scrollIntoView({block:'nearest',behavior:'instant'});
 };
 go.onclick=()=>{
  if(!root.isConnected||!root.open||!refresh())return;
  const plans=openJournal().querySelector<HTMLDetailsElement>('.room-plans');
  if(!plans)return;
  // Plans read the latest signatures on their native toggle event.
  plans.addEventListener('toggle',()=>{
   const file=plans.querySelector<HTMLDetailsElement>('.biscuit-inquest');
   if(!plans.isConnected||!plans.open||!file||file.hidden)return;
   file.open=true;
   const notes=file.querySelector<HTMLDetailsElement>('.case-notes');
   if(notes&&recall()?.closed)notes.open=true;
   const heading=file.querySelector('h4');
   heading?.focus({preventScroll:true});
   heading?.scrollIntoView({block:'center'});
  },{once:true});
  plans.open=true;
 };
 return root;
}
