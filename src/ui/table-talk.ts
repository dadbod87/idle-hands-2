import {guestMark} from '../art/guest-seals.ts';
import {visitors} from '../game/open-house.ts';
import {tableTalk} from '../game/table-talk.ts';

export function supper(read:()=>boolean[]|undefined,visit:(i:number)=>void){
 const root=document.createElement('details');
 root.className='table-talk';
 const title=document.createElement('summary');
 const note=document.createElement('p');
 note.textContent='Seat two guests who signed your book. The chairs have agreed to keep quiet.';
 const seats=['First chair','Second chair'].map(label=>{
  const select=document.createElement('select');
  select.setAttribute('aria-label',label);
  return select;
 });
 const [first,second]=seats;
 const hear=document.createElement('button');
 hear.type='button';
 const lines=document.createElement('div');
 lines.role='status';
 root.append(title,note,first,second,hear,lines);
 function paint(){
  const signed=read();
  root.hidden=!signed?.some(Boolean);
  lines.replaceChildren();
  if(!signed||root.hidden)return;
  const count=signed.filter(Boolean).length;
  title.textContent='Table talk · '+count+' of '+visitors.length+' guests';
  const options=(seat:HTMLSelectElement,exclude:number)=>{
   const choices=visitors.map((_,i)=>i).filter(i=>i!==exclude&&(seat===second||signed[i]));
   const previous=seat.value;
   seat.replaceChildren(...choices.map(i=>new Option(visitors[i][0]+(signed[i]?'':' · invite first'),String(i))));
   seat.value=choices.some(i=>String(i)===previous)?previous:String(choices.find(i=>signed[i])??choices[0]);
  };
  options(first,-1);
  options(second,Number(first.value));
  const b=Number(second.value);
  let course:1|2=1;
  hear.textContent=signed[b]?'Listen in':'Plan a visit with '+visitors[b][0];
  hear.onclick=()=>{
   if(!root.isConnected)return;
   const fresh=read();
   if(!fresh||fresh.some((s,i)=>s!==signed[i])){paint();return;}
   if(!fresh[b]){visit(b);return;}
   const exchange=tableTalk(fresh,Number(first.value),b,course);
   if(!exchange)return;
   lines.replaceChildren(...exchange.map(({seat,name,line})=>{
    const p=document.createElement('p'),speaker=document.createElement('strong');
    speaker.textContent=name;
    p.append(guestMark(seat),speaker,' “'+line+'”');
    return p;
   }));
   course=course===1?2:1;
   hear.textContent=course===2?'Stay for seconds':'Listen again';
   // Keep the focused replay control below the sticky Journal header,
   // even when a landscape phone has room for only two lines per guest.
   const head=root.closest('dialog')?.querySelector('.dialog-head');
   hear.style.scrollMarginTop=((head?.getBoundingClientRect().height??0)+7)+'px';
   hear.scrollIntoView({block:'start'});
  };
 }
 first.onchange=second.onchange=()=>paint();

 return {root,paint};
}
