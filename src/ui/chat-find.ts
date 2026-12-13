import {CHAT_HISTORY_MS} from '../game/nearby-chat.ts';

const fold=(s:string)=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
export function matchesChat(query:string,fields:string[],sentAt:number,now:number){
 const words=fold(query);
 if(!words||!Number.isFinite(sentAt)||sentAt+CHAT_HISTORY_MS<=now)return false;
 const text=fold(fields.join(' '));
 return words.split(/\s+/).every(word=>text.includes(word));
}

// Look only through rows the resident can already see. No extra history
// requests and no second copy of the text to clear on mute or session change.
export function chatFind(list:HTMLOListElement,now:()=>number){
 const root=document.createElement('details');
 root.className='chat-find';
 const toggle=document.createElement('summary');
 toggle.textContent='Find a message';
 const input=document.createElement('input');
 input.type='search';input.autocomplete='off';input.maxLength=80;
 input.placeholder='Name, place or words';
 input.setAttribute('aria-label','Find in recent chat');
 const status=document.createElement('span');
 status.role='status';
 const older=document.createElement('button'),newer=document.createElement('button');
 older.textContent='Older';newer.textContent='Newer';
 older.type=newer.type='button';
 let selected:string|undefined;
 const refresh=(step=0,reveal=false)=>{
  list.querySelector('[data-found]')?.removeAttribute('data-found');
  if(!root.open||!input.value.trim()){
   status.textContent='';older.hidden=newer.hidden=true;selected=undefined;return;
  }
  const time=now();
  const rows=Array.from(list.querySelectorAll<HTMLElement>('li[data-sequence]')).filter(row=>
   matchesChat(input.value,Array.from(row.querySelectorAll('strong,span,p'),node=>node.textContent??''),
    Date.parse(row.querySelector('time')?.dateTime??''),time));
  const previous=rows.findIndex(row=>row.dataset.sequence===selected);
  const index=Math.min(rows.length-1,Math.max(0,(previous<0?rows.length-1:previous)+step));
  older.hidden=newer.hidden=rows.length<2;
  older.disabled=index<=0;newer.disabled=index>=rows.length-1;
  const row=rows[index];
  selected=row?.dataset.sequence;
  status.textContent=row?(index+1)+' of '+rows.length:'No matches in recent chat.';
  if(!row)return;
  row.dataset.found='';
  if(reveal){
   list.scrollTop+=row.getBoundingClientRect().top-list.getBoundingClientRect().top-list.clientTop;
   list.scrollIntoView({block:'nearest'});
  }
 };
 input.oninput=()=>{selected=undefined;refresh(0,true);};
 input.onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='Enter'){e.preventDefault();e.stopPropagation();refresh(e.shiftKey?1:-1,true);}
  if(e.key==='Escape'&&input.value){e.preventDefault();e.stopPropagation();input.value='';refresh();}
 };
 older.onclick=()=>refresh(-1,true);newer.onclick=()=>refresh(1,true);
 root.ontoggle=()=>{
  if(root.open)input.focus();else input.value='';
  refresh();
 };
 root.append(toggle,input,status,older,newer);
 return {root,refresh};
}
