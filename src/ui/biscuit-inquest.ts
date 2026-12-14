import {biscuitKey,biscuitProgress,testimony} from '../game/biscuit-inquest.ts';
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
 root.append(title,question,clues,actions,status);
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
  title.textContent='The missing biscuit tin · '+progress.solved+'/3';
  status.textContent=message;
  clues.replaceChildren();actions.replaceChildren();
  question.textContent=q?.question??'Nine o’clock. Under the bench. One very small tenant.';
  if(!q){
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
