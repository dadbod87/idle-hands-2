// Only edit the local label or forget the checklist. No gameplay action.
export function savedSlot(noun:'set'|'plan'){
 const rename=document.createElement('button'),remove=document.createElement('button');
 rename.type=remove.type='button';
 rename.textContent='Rename '+noun;
 const hide=()=>{rename.hidden=remove.hidden=true;};
 hide();
 function bind(key:string,raw:string|null,saved:{name:string}|null|undefined,input:HTMLInputElement,
  status:HTMLElement,live:()=>boolean,repaint:(message:string)=>void,confirm:()=>void){
  hide();
  input.oninput=null;rename.onclick=remove.onclick=null;
  if(!raw)return;
  let confirming=false;
  remove.hidden=false;
  remove.textContent='Forget '+noun;
  const sync=()=>{rename.hidden=confirming||!saved||input.value.trim()===saved.name;};
  input.oninput=sync;
  sync();
  function write(next:string|null){
   if(!live())return;
   try{
    if(localStorage.getItem(key)!==raw){repaint('This '+noun+' changed. Check again.');return;}
    if(next===null)localStorage.removeItem(key);
    else localStorage.setItem(key,next);
    if(localStorage.getItem(key)!==next)throw Error();
   }catch{status.textContent='Could not update this '+noun+'. Check browser storage.';return;}
   repaint(next===null?'Saved '+noun+' forgotten.':'Saved '+noun+' renamed.');
   input.focus();
  }
  rename.onclick=()=>{
   const name=input.value.trim();
   if(!saved||confirming)return;
   if(!name||name.length>32||/[\p{Cc}\p{Cf}]/u.test(name)){
    status.textContent='Choose a visible name of up to 32 characters.';return;
   }
   write(JSON.stringify({...saved,name}));
  };
  remove.onclick=()=>{
   if(!live())return;
   if(confirming){write(null);return;}
   confirming=true;confirm();sync();
   status.textContent='Forget '+(saved?'“'+saved.name+'”':'this unreadable '+noun)+'? Your '+(noun==='plan'?'room':'equipment')+' stays as it is.';
   remove.textContent='Confirm forget '+noun;
  };
 }
 return {rename,remove,hide,bind};
}

// Native details becomes visible before its queued toggle event. Don't let
// the first keystrokes get erased by a late read of the browser's saved name.
export function loadSlotOnOpen(root:HTMLDetailsElement,input:HTMLInputElement,select:HTMLSelectElement,load:()=>void){
 input.disabled=select.disabled=true;
 root.ontoggle=()=>{
  if(root.open)load();
  input.disabled=select.disabled=!root.open;
 };
}
