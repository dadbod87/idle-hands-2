import {CHAT_HISTORY_MS} from '../game/nearby-chat.ts';

const fold=(s:string)=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
export function matchesChat(query:string,fields:string[],sentAt:number,now:number,
 scope='all',mine=false,sender=''){
 const words=fold(query);
 if(!Number.isFinite(sentAt)||sentAt+CHAT_HISTORY_MS<=now)return false;
 if(scope==='mine'&&!mine||scope==='others'&&mine)return false;
 const specific=scope.startsWith('speaker:');
 if(specific&&(mine||!sender||scope!=='speaker:'+sender))return false;
 if(!words)return specific||scope==='mine'||scope==='others';
 const text=fold(fields.join(' '));
 return words.split(/\s+/).every(word=>text.includes(word));
}

// Look only through rows the resident can already see. No extra history
// requests and no second copy of the text to clear on mute or session change.
export function chatFind(list:HTMLOListElement,now:()=>number){
 const identities=new WeakMap<HTMLElement,string>();
 const speakers=document.createElement('optgroup');
 speakers.label='Recent speakers';
 const root=document.createElement('details');
 root.className='chat-find';
 const toggle=document.createElement('summary');
 toggle.textContent='Find a message';
 const input=document.createElement('input');
 input.type='search';input.autocomplete='off';input.maxLength=80;
 input.placeholder='Name, place or words';
 input.setAttribute('aria-label','Find in recent chat');
 const scope=document.createElement('select');
 scope.setAttribute('aria-label','Search messages from');
 scope.add(new Option('Everyone','all'));
 scope.add(new Option('Just me','mine'));
 scope.add(new Option('Other players','others'));
 const status=document.createElement('span');
 status.role='status';
 const older=document.createElement('button'),newer=document.createElement('button');
 older.textContent='Older';newer.textContent='Newer';
 older.type=newer.type='button';
 let selected:string|undefined;
 let previousRoster='';
 function roster(rows:HTMLElement[],time:number){
  const names=new Map<string,string>();
  for(const row of rows){
   const id=identities.get(row);
   const name=row.querySelector('strong')?.textContent;
   const sent=Date.parse(row.querySelector('time')?.dateTime??'');
   if(id&&name&&matchesChat('',[''],sent,time,'others',row.hasAttribute('data-mine')))names.set(id,name);
  }
  const key=JSON.stringify([...names]);
  if(key===previousRoster)return;
  previousRoster=key;
  const value=scope.value;
  const seen=new Map<string,number>();
  speakers.replaceChildren();
  for(const [id,name] of names){
   const n=(seen.get(name)??0)+1;
   seen.set(name,n);
   speakers.append(new Option(n===1?name:name+' ('+n+')','speaker:'+id));
  }
  if(names.size)scope.append(speakers);else speakers.remove();
  scope.value=Array.from(scope.options).some(o=>o.value===value)?value:'all';
 }
 const refresh=(step=0,reveal=false)=>{
  list.querySelector('[data-found]')?.removeAttribute('data-found');
  const time=now();
  const visible=root.open?Array.from(list.querySelectorAll<HTMLElement>('li[data-sequence]')):[];
  roster(visible,time);
  if(!root.open||(!input.value.trim()&&scope.value==='all')){
   status.textContent='';older.hidden=newer.hidden=true;selected=undefined;return;
  }
  const rows=visible.filter(row=>
   matchesChat(input.value,Array.from(row.querySelectorAll('strong,span,p'),node=>node.textContent??''),
    Date.parse(row.querySelector('time')?.dateTime??''),time,scope.value,row.hasAttribute('data-mine'),identities.get(row)));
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
 scope.onchange=input.oninput=()=>{selected=undefined;refresh(0,true);};
 input.onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='Enter'){e.preventDefault();e.stopPropagation();refresh(e.shiftKey?1:-1,true);}
  if(e.key==='Escape'&&input.value){e.preventDefault();e.stopPropagation();input.value='';refresh();}
 };
 older.onclick=()=>refresh(-1,true);newer.onclick=()=>refresh(1,true);
 root.ontoggle=()=>{
  if(root.open)input.focus();else {input.value='';scope.value='all';}
  refresh();
 };
 root.append(toggle,scope,input,status,older,newer);
 return {root,refresh,identify:(row:HTMLElement,id:string)=>identities.set(row,id)};
}
