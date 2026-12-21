import {workshopHonors} from '../game/workshop-trades.ts';
import {biscuitDeed} from '../game/biscuit-inquest.ts';
import {readInquest} from './biscuit-inquest.ts';
import {hostDeed} from '../game/open-house.ts';
import {signatures} from './open-house.ts';
import {witnessCard} from '../art/mouse-witness.ts';
import {hearing,hearingKey} from '../game/mouse-hearing.ts';
import type {WorkshopState} from '../game/live-workshop.ts';
import {titleDeeds,type FieldDeeds} from '../game/title-office.ts';
import './mouse-hearing.css';

function votes(owner:string){
 try{return localStorage.getItem(hearingKey(owner));}catch{return null;}
}
export function hasPetition(owner:string,s:WorkshopState){
 return s.stats.planterPlacedAfterCraft&&!planterTenant(owner,s);
}
export function planterTenant(owner:string,s:WorkshopState){
 const ruling=hearing(s,votes(owner));
 return ruling.award?{record:ruling.record,story:ruling.award.story}:null;
}
export function residentDeeds(owner:string,s:WorkshopState,field?:FieldDeeds,solo=false){
 const rows=titleDeeds(s,field);
 rows.push(...workshopHonors(s));
 if(solo){
  const signed=signatures(owner,s);
  rows.push(hostDeed(signed),biscuitDeed(signed,readInquest(owner)));
 }
 const award=hearing(s,votes(owner)).award;
 if(award)rows.push(award);
 return rows;
}
export function mouseHearing(owner:()=>string,state:()=>WorkshopState,changed:()=>void,
 next?:(stage:number)=>{label:string;open:()=>void}|undefined){
 const resident=owner();
 const root=document.createElement('details');root.className='mouse-hearing';
 const summary=document.createElement('summary');
 const panel=document.createElement('section');
 const status=document.createElement('p');status.role='status';
 root.append(summary,panel,status);
 const paint=(note='')=>{
  const before=votes(resident);
  const {stage,record,item,answers,award}=hearing(state(),before);
  summary.textContent='The mouse v. your workshop · '+stage+'/3';
  const heading=document.createElement('h3');heading.tabIndex=-1;
  heading.textContent=item?.name??award!.name;
  const story=document.createElement('p');story.textContent=item?.story??award!.story;
  const task=document.createElement('p');
  task.textContent=item?(item.met?'✓ ':'')+item.goal:'Your title is ready. Open Title office to wear it.';
  task.className='mouse-goal';
  // A furnished planter is already confirmed. Make the cost of the invitation explicit.
  if(stage===0&&item?.met&&root.classList.contains('pot-letter')){
   task.className='mouse-reply';
   task.textContent='Your reply changes the story. No items spent.';
  }
  const history=document.createElement('p');
  history.textContent=answers.join(' → ');history.hidden=!answers.length;
  const picture=document.createElement('img');
  picture.alt='';picture.width=224;picture.height=112;
  picture.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(witnessCard(stage));
  panel.replaceChildren(history,heading,picture,story,task);
  status.textContent=note;
  const choose=(label:string,next:string,enabled:boolean)=>{
   const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=!enabled;
   b.onclick=()=>{
    if(!b.isConnected||owner()!==resident)return;
    const live=hearing(state(),votes(resident));
    if(votes(resident)!==before||live.record!==record||item&&!live.item?.met)return paint('The file changed. Check the evidence again.');
    try{
     localStorage.setItem(hearingKey(resident),next);
     if(votes(resident)!==next)throw Error();
    }catch{status.textContent='Could not file your choice. Check browser storage.';return;}
    changed();paint('Reply filed · Saved in this browser.');
    panel.querySelector('h3')?.focus();
   };
   panel.append(b);
  };
  if(item&&!item.met){
   const trip=next?.(stage);
   if(trip){
    const walk=document.createElement('button');walk.type='button';
    walk.className='destination';walk.textContent=trip.label;
    walk.onclick=()=>{
     if(!walk.isConnected||owner()!==resident)return;
     const live=hearing(state(),votes(resident));
     const action=next?.(stage);
     if(live.record!==record||live.item?.met||action?.label!==trip.label)return paint('The next stop changed. Check again.');
     action.open();
    };
    panel.append(walk);
   }
  }
  if(item)item.options.forEach((label,i)=>choose(label,record+i,item.met));
  else{
   const note=document.createElement('p');
   note.textContent='Another ruling replaces this title. Your workshop and harvest stay as they are.';
   panel.append(note);
   choose('Reconsider the last ruling',record.slice(0,-1),true);
  }
  if(stage>0&&item?.met)choose('Go back one choice',record.slice(0,-1),true);
 };
 root.ontoggle=()=>{if(root.open&&owner()===resident)paint();};
 paint();return root;
}
