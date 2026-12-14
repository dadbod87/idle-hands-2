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
   const previous=seat.value;
   seat.replaceChildren();
   visitors.forEach(([name],i)=>{
    if(i!==exclude&&(seat===second||signed[i]))seat.add(new Option(name+(signed[i]?'':' · invite first'),String(i)));
   });
   if(Array.from(seat.options).some(o=>o.value===previous))seat.value=previous;
   else if(seat===second){
    const available=Array.from(seat.options).find(o=>signed[Number(o.value)]);
    if(available)seat.value=available.value;
   }
  };
  options(first,-1);
  options(second,Number(first.value));
  const b=Number(second.value);
  hear.textContent=signed[b]?'Listen in':'Plan a visit with '+visitors[b][0];
  hear.onclick=()=>{
   if(!root.isConnected)return;
   const fresh=read();
   if(!fresh||fresh.some((s,i)=>s!==signed[i])){paint();return;}
   if(!fresh[b]){visit(b);return;}
   const exchange=tableTalk(fresh,Number(first.value),b);
   if(!exchange)return;
   lines.replaceChildren(...exchange.map(({name,line})=>{
    const p=document.createElement('p'),speaker=document.createElement('strong');
    speaker.textContent=name;
    p.append(speaker,' “'+line+'”');
    return p;
   }));
   lines.scrollIntoView({block:'center'});
  };
 }
 first.onchange=second.onchange=()=>paint();

 return {root,paint};
}
