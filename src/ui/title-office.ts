import {tradeBadge} from '../art/trade-badge.ts';
import {approvedTitle,titleKey,type Deed} from '../game/title-office.ts';
import './title-office.css';

export function selectedTitle(owner:string,deeds:Deed[]){
 try{return approvedTitle(deeds,localStorage.getItem(titleKey(owner)));}catch{return undefined;}
}
export function titleOffice(owner:()=>string,read:()=>Deed[]){
 const openedFor=owner();
 const key=titleKey(openedFor);
 const watchKey='ih2:title-goal:v1:'+encodeURIComponent(openedFor);
 const tracking=document.createElement('button');
 tracking.type='button';
 const root=document.createElement('details');
 root.className='title-office';
 const heading=document.createElement('summary');
 const introduction=document.createElement('p');
 introduction.textContent='Deeds already done count. Choose one title for your Bag portrait on this browser. It changes no stats.';
 const select=document.createElement('select');
 select.setAttribute('aria-label','Review a title');
 const panel=document.createElement('section');
 const equip=document.createElement('button');
 const retire=document.createElement('button');
 equip.type=retire.type='button';retire.textContent='Use equipment honor';
 const status=document.createElement('p');status.role='status';
 const paint=(message='')=>{
  const rows=read();
  let pin:string|null=null;
  try{pin=localStorage.getItem(watchKey);}catch{/* Reading deeds still works. */}
  const watched=rows.find(d=>d.id===pin);
  const current=selectedTitle(openedFor,rows);
  const row=rows.find(d=>d.id===select.value)??watched??rows.find(d=>d.name===current)??rows.find(d=>d.earned)??rows[0]!;
  select.replaceChildren(...rows.map(d=>new Option((d.earned?'✓ ':'')+d.name,d.id)));
  select.value=row.id;
  heading.textContent='Title office · '+rows.filter(d=>d.earned).length+'/'+rows.length+(current?' · '+current:'');
  if(watched){
   const todo=watched.goals.find(g=>g.have<g.need);
   const line=document.createElement('span');
   line.className='title-goal';
   line.textContent=watched.name+' · '+(todo?todo.label+' '+todo.have+'/'+todo.need:'Ready to wear');
   heading.append(line);
  }
  const remove=watched?.id===row.id;
  tracking.hidden=row.earned&&!remove;
  tracking.textContent=remove?'Stop tracking':watched?'Track this title instead':'Track this title';
  tracking.onclick=()=>{
   if(!root.isConnected||openedFor!==owner())return;
   const fresh=read().find(d=>d.id===row.id);
   if(!fresh||(!remove&&fresh.earned))return paint('Your deeds changed. Check the list again.');
   try{
    if(localStorage.getItem(watchKey)!==pin)return paint('Tracked title changed. Check again.');
    if(remove)localStorage.removeItem(watchKey);else localStorage.setItem(watchKey,row.id);
    if(localStorage.getItem(watchKey)!==(remove?null:row.id))throw Error();
   }catch{return paint('Could not save your goal on this browser.');}
   paint(remove?'Goal removed.':'Goal pinned to the Title office heading.');
   select.focus({preventScroll:true});
  };
  const title=document.createElement('h3');title.textContent=row.name;
  const badge=tradeBadge(row.id,row.earned);
  if(badge)title.prepend(badge);
  const story=document.createElement('p');
  story.textContent=row.earned?row.story:'Application pending. The clerk has circled the following in red.';
  const steps=document.createElement('ul');
  for(const goal of row.goals){
   const li=document.createElement('li');
   li.dataset.done=String(goal.have===goal.need);
   li.textContent=(goal.have===goal.need?'✓ ':'')+goal.label+' · '+goal.have+'/'+goal.need;
   steps.append(li);
  }
  panel.replaceChildren(title,story,steps);
  panel.dataset.earned=String(row.earned);
  equip.textContent=current===row.name?'Wearing this title':'Wear this title';
  equip.disabled=!row.earned||current===row.name;
  retire.hidden=!current;
  status.textContent=message;
 };
 const save=(value:string|null)=>{
  if(!root.isConnected||openedFor!==owner())return;
  if(value&&!approvedTitle(read(),value))return paint('That title is unavailable. Check the deeds again.');
  try{
   if(value)localStorage.setItem(key,value);else localStorage.removeItem(key);
   if(localStorage.getItem(key)!==value)throw Error();
  }catch{return paint('Could not save your selection on this browser.');}
  paint(value?'Title issued. Open Bag to see it.':'Your equipped honor can show again.');
  select.focus({preventScroll:true});
 };
 equip.onclick=()=>save(select.value);
 retire.onclick=()=>save(null);
 select.onchange=()=>paint();
 root.ontoggle=()=>{if(root.open&&owner()===openedFor)paint();};
 root.append(heading,introduction,select,panel,tracking,equip,retire,status);
 paint();
 return root;
}


export function reviewTitle(body:HTMLElement,id:string){
 const office=body.querySelector<HTMLDetailsElement>('.title-office');
 const select=office?.querySelector('select');
 if(!office||!select||!Array.from(select.options).some(o=>o.value===id))return;
 office.open=true;
 select.value=id;
 select.dispatchEvent(new Event('change'));
 select.focus({preventScroll:true});
 select.scrollIntoView({block:'center'});
}
