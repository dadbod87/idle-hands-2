import {trainingAllocationSchema,allocatedPoints,type TrainingAllocation} from '../game/adventurer-attributes.ts';
import {planName} from '../game/training-preview.ts';
import {savedSlot,loadSlotOnOpen} from './saved-slot.ts';
export type Piece={key:string;name:string;amount:string;open:()=>void};
type Entry=Pick<Piece,'key'|'name'>;
type GearSet={name:string;pieces:Entry[];training?:TrainingAllocation};
type TrainingView={training?:TrainingAllocation;fieldTraining?:(goal?:TrainingAllocation)=>void};
export const rackKey=(owner:string,index:number)=>'ih2:gear-rack:v1:'+encodeURIComponent(owner)+':'+index;
function label(v:unknown,limit:number):v is string{
 return typeof v==='string'&&v.length<=limit&&!!v.trim()&&!/[\p{Cc}\p{Cf}]/u.test(v);
}

export function parseSet(raw:string|null):GearSet|undefined{
 if(!raw)return;
 try{
  const {name,pieces,training}=JSON.parse(raw);
  if(!label(name,32)||!Array.isArray(pieces)||!pieces.length||pieces.length>24)return;
  const checked:Entry[]=[];
  for(const p of pieces){
   if(!label(p?.key,132)||!p.key.startsWith('gear:')||!label(p.name,100)||checked.some(c=>c.key===p.key))return;
   checked.push({key:p.key,name:p.name});
  }
  // A damaged optional build must not hide a valid gear checklist.
  const result=trainingAllocationSchema.safeParse(training);
  return result.success&&allocatedPoints(result.data)?{name,pieces:checked,training:result.data}:{name,pieces:checked};
 }catch{return;}
}

export function wornPieces(items:Piece[]){
 return items.filter(p=>p.amount==='Worn').map(({key,name})=>({key,name}));
}
export function compareSet(saved:GearSet,items:Piece[]){
 const found=saved.pieces.map(p=>{
  const current=items.find(i=>i.key===p.key);
  return {key:p.key,name:current?.name??p.name,status:current?.amount??'Unavailable'};
 });
 const extra=wornPieces(items).filter(p=>!saved.pieces.some(s=>s.key===p.key));
 return {found,extra,matched:found.filter(p=>p.status==='Worn').length};
}

export function gearSets(owner:string,read:()=>Piece[],view?:()=>TrainingView){
 const slot=savedSlot('set');
 const root=document.createElement('details');
 root.className='gear-sets';
 const heading=document.createElement('summary');heading.textContent='Saved gear sets';
 const help=document.createElement('p');
 help.textContent='Keep three checklists on this browser. Select a piece to inspect it. Only the usual gear controls change your outfit.';
 const select=document.createElement('select');select.setAttribute('aria-label','Gear set');
 const name=document.createElement('input');
 name.maxLength=32;name.placeholder='Name your set';name.setAttribute('aria-label','Gear set name');
 const note=document.createElement('p');note.role='status';
 const list=document.createElement('ul');
 const button=(text:string)=>{
  const b=document.createElement('button');b.type='button';b.textContent=text;return b;
 };
 const compare=button('Preview saved training');
 const snapshot=()=>{
  const current=view?.()?.training;
  return current&&allocatedPoints(current)?{...current}:undefined;
 };
 const save=button('Save worn gear'),cancel=button('Cancel');
 let index=0;
 function refresh(message=''){
  list.replaceChildren();
  const key=rackKey(owner,index);
  let raw:string|null;
  try{
   raw=localStorage.getItem(key);
   select.replaceChildren(...[0,1,2].map(n=>{
    const data=localStorage.getItem(rackKey(owner,n));
    return new Option((n+1)+' · '+(parseSet(data)?.name??(data?'Unreadable':'Empty hook')),String(n));
   }));
  }catch{root.replaceChildren(heading,'Browser storage is unavailable. Your equipment stays put.');return;}
  select.value=String(index);
  const set=parseSet(raw),items=read(),worn=wornPieces(items);
  const training=snapshot();
  compare.hidden=true;
  compare.onclick=null;
  name.value=set?.name??'';
  let detail='No worn gear yet. Even the coat hook looks concerned.';
  const add=(id:string,text:string,disabled=false)=>{
   const li=document.createElement('li'),control=button(text);
   control.disabled=disabled;
   control.onclick=()=>{
    if(!root.isConnected||!control.isConnected)return;
    const piece=read().find(p=>p.key===id);
    if(!piece){refresh('That piece moved. Check your list.');return;}
    root.open=false;piece.open();
   };
   li.append(control);list.append(li);
  };
  if(set){
   const {found,matched,extra}=compareSet(set,items);
   detail=matched+'/'+found.length+' worn'+(extra.length?' · '+extra.length+' extra':'')+
    (matched===found.length&&!extra.length?' · Perfect fit. The mirror has no further questions.':'');
   for(const p of found)add(p.key,p.status+' · '+p.name,p.status==='Unavailable');
   for(const p of extra)add(p.key,'Extra · '+p.name);
  }else if(worn.length){
   detail='Currently wearing '+worn.length+(worn.length===1?' piece.':' pieces.');
   for(const p of worn)add(p.key,'Worn · '+p.name);
  }
  if(set?.training){
   const goal=set.training;
   detail+=' · Saved training · '+planName(goal);
   if(!training||planName(goal)!==planName(training)){
    detail+=' · Now · '+(training?planName(training):'No points spent');
    compare.hidden=!view?.()?.fieldTraining;
    compare.onclick=()=>{
     if(!root.isConnected)return;
     try{
      if(localStorage.getItem(key)!==raw){refresh('Check the updated set.');return;}
     }catch{refresh();return;}
     view?.()?.fieldTraining?.(goal);
    };
   }
  }else if(!set&&training)detail+=' · Training · '+planName(training);
  note.textContent=[message,detail].filter(Boolean).join(' · ');
  cancel.hidden=true;save.hidden=false;
  save.textContent=raw?'Replace with worn gear':'Save worn gear';
  save.disabled=!worn.length;
  slot.bind(key,raw,set,name,note,()=>root.isConnected,refresh,()=>{
   save.hidden=true;cancel.hidden=false;
  });
  let replace=false;
  save.onclick=()=>{
   if(!root.isConnected||!worn.length)return;
   const data=JSON.stringify({name:name.value.trim()||'Outfit '+(index+1),pieces:worn,training});
   if(!parseSet(data)){note.textContent='Check the name and worn pieces before saving.';return;}
   try{
    if(localStorage.getItem(key)!==raw||JSON.stringify(training)!==JSON.stringify(snapshot())||JSON.stringify(wornPieces(read()))!==JSON.stringify(worn)){
     refresh('Your outfit, training or list changed. Check it again.');return;
    }
    if(raw&&!replace){
     slot.hide();name.oninput=null;replace=true;cancel.hidden=false;save.textContent='Confirm replacement';
     compare.hidden=true;
     note.textContent='Replace set '+(index+1)+' with the gear below? '+(training?planName(training):'No training points spent.');
     list.replaceChildren();
     for(const p of worn){const li=document.createElement('li');li.textContent=p.name;list.append(li);}
     return;
    }
    localStorage.setItem(key,data);
    if(localStorage.getItem(key)!==data)throw Error();
   }catch{note.textContent='Could not save this list. Gear unchanged.';return;}
   refresh('Set saved');
  };
 }
 loadSlotOnOpen(root,name,select,refresh);
 select.onchange=()=>{index=Number(select.value);refresh();};
 cancel.onclick=()=>refresh();
 root.append(heading,help,select,note,compare,list,name,slot.rename,save,slot.remove,cancel);
 return root;
}
