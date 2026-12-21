import {guestMark} from '../art/guest-seals.ts';
import {acceptsGuest,signedRooms,visitors,visitKey} from '../game/open-house.ts';
import type {WorkshopState} from '../game/live-workshop.ts';
import {roomDesigns} from '../game/room-plans.ts';

export function signatures(owner:string,state:WorkshopState){
 try{return signedRooms(state,i=>localStorage.getItem(visitKey(owner,i))==='signed');}
 catch{return roomDesigns.map(()=>false);}
}
export function guestbook(){
 const root=document.createElement('section');root.className='guestbook';
 const title=document.createElement('h4');
 const note=document.createElement('p');
 const invite=document.createElement('button');invite.type='button';
 root.append(title,note,invite);
 function show(i:number,who:string,state:WorkshopState,inside:boolean,valid:()=>boolean,refresh:(message:string)=>void){
  const visitor=visitors[i];
  root.hidden=!visitor;
  if(!visitor)return;
  const signed=signatures(who,state);
  const ready=acceptsGuest(state,i);
  title.textContent='Guestbook · '+signed.filter(Boolean).length+'/6';
  note.textContent=signed[i]?'“'+visitor[1]+'” — '+visitor[0]:
   !ready?'Match all six nooks to invite '+visitor[0]+'.':
   !inside?'Return to your workshop to host '+visitor[0]+'.':'Your guest is at the door.';
  note.prepend(guestMark(i));
  invite.hidden=!!signed[i]||!inside||!ready;
  invite.textContent='Invite '+visitor[0];
  invite.onclick=()=>{
   if(invite.hidden||!invite.isConnected||!valid())return;
   const key=visitKey(who,i);
   try{
    localStorage.setItem(key,'signed');
    if(localStorage.getItem(key)!=='signed')throw Error();
   }catch{refresh('Guestbook could not be saved on this browser.');return;}
   refresh(visitor[0]+' signed the guestbook.');
   title.tabIndex=-1;title.focus();
  };
 }
 return {root,show};
}
