import {savedSlot} from './saved-slot.ts';
import {arrangeRoom,parsePlan,planKey,type Layout} from '../game/room-plans.ts';
import {PLACEMENT_SLOTS,PROPS,type SlotId,type WorkshopState} from '../game/live-workshop.ts';
import './room-plans.css';

type Host={
 owner:()=>string; inside:()=>boolean; read:()=>WorkshopState;
 render:(layout:Layout)=>HTMLElement;
 submit:(cmd:Record<string,unknown>)=>{ok:boolean;message:string}|undefined;
};

export function roomPlans(host:Host){
 const owner=host.owner();
 const slot=savedSlot('plan');
 const root=document.createElement('details');
 root.className='room-plans';
 const heading=document.createElement('summary');
 heading.textContent='Furniture plans';
 const help=document.createElement('p');
 help.textContent='Keep three arrangements on this browser. Move one piece at a time inside your workshop. Rugs and prints stay put.';
 const select=document.createElement('select');
 select.setAttribute('aria-label','Furniture plan');
 const input=document.createElement('input');
 input.maxLength=32;input.placeholder='Name this arrangement';input.setAttribute('aria-label','Plan name');
 const preview=document.createElement('div');
 const status=document.createElement('p');status.role='status';
 const button=(text:string)=>{
  const b=document.createElement('button');b.type='button';b.textContent=text;return b;
 };
 const swap=button('Show current room'),apply=button(''),save=button('Save current room'),cancel=button('Cancel');
 const label=(id:SlotId)=>PLACEMENT_SLOTS.find(s=>s.id===id)!.label;
 let index=0,current=false;
 function paint(message=''){
  const key=planKey(owner,index);
  let raw:string|null;
  try{
   raw=localStorage.getItem(key);
   select.replaceChildren(...[0,1,2].map(i=>{
    const value=localStorage.getItem(planKey(owner,i));
    return new Option((i+1)+' · '+(parsePlan(value)?.name??(value?'Unreadable':'Blank plan')),String(i));
   }));
  }catch{root.replaceChildren(heading,'Room plans need browser storage.');return;}
  select.value=String(index);
  const plan=parsePlan(raw),state=host.read();
  const expected=JSON.stringify(state.placements);
  const inside=host.inside();
  const {moves,missing}=arrangeRoom(state,plan?.layout??state.placements);
  const move=moves[0];
  input.value=plan?.name??'';
  swap.hidden=!plan;
  swap.textContent=current?'Show saved plan':'Show current room';
  preview.replaceChildren(host.render(plan&&!current?plan.layout:state.placements));
  const description=!plan?(raw?'Unreadable plan. You can replace it.':'Current room · Blank plan'):
   (current?'Current room':'Saved plan')+' · '+(missing.length?'Missing furniture · '+missing.map(p=>PROPS[p].name).join(', '):
    !move?'Everything in place. The furniture denies moving.':moves.length+' move'+(moves.length===1?'':'s')+' left'+(inside?'':' · Visit your workshop to begin.'));
  status.textContent=[message,description].filter(Boolean).join(' · ');
  apply.hidden=!move||!inside||current;
  cancel.hidden=true;save.hidden=false;
  save.textContent=raw?'Replace with current room':'Save current room';
  save.disabled=!inside;
  const valid=()=>{
   if(!root.isConnected||!host.inside()||owner!==host.owner())return false;
   try{
    if(localStorage.getItem(key)===raw&&JSON.stringify(host.read().placements)===expected)return true;
   }catch{/* repaint reports storage failure */}
   paint('The room or plan changed. Check again.');
   return false;
  };
  if(move){
   const prop=move.kind==='remove'?state.placements[move.slot]!:move.prop;
   const route=move.kind==='remove'?label(move.slot)+' → Bag':(move.fromSlot?label(move.fromSlot):'Bag')+' → '+label(move.slot);
   apply.textContent='Move '+PROPS[prop].name+' · '+route;
   apply.onclick=()=>{
    if(!valid())return;
    const result=host.submit({...move,expectedRevision:host.read().revision});
    paint(result?.message);
    (apply.hidden?swap:apply).focus();
   };
  }else apply.onclick=null;
  slot.bind(key,raw,plan,input,status,()=>root.isConnected&&owner===host.owner(),paint,()=>{
   apply.hidden=swap.hidden=save.hidden=true;cancel.hidden=false;
  });
  let confirm=false;
  save.onclick=()=>{
   if(!valid())return;
   if(raw&&!confirm){
    slot.hide();input.oninput=null;confirm=true;save.textContent='Confirm replacement';cancel.hidden=false;apply.hidden=true;
    status.textContent='Replace plan '+(index+1)+' with the room as it stands now?';
    preview.replaceChildren(host.render(state.placements));swap.hidden=true;return;
   }
   const name=input.value.trim()||'Room '+(index+1);
   const next=JSON.stringify({name,layout:state.placements});
   if(!parsePlan(next)){status.textContent='Check the plan name and furniture.';return;}
   try{
    localStorage.setItem(key,next);
    if(localStorage.getItem(key)!==next)throw Error();
   }
   catch{status.textContent='Could not save this plan. Check browser storage.';return;}
   current=false;paint('Plan saved');
  };
 }
 root.ontoggle=()=>{if(root.open){current=false;paint();}};
 select.onchange=()=>{index=Number(select.value);current=false;paint();};
 swap.onclick=()=>{current=!current;paint();};
 cancel.onclick=()=>paint();
 root.append(heading,help,select,preview,status,swap,apply,input,slot.rename,save,slot.remove,cancel);
 return root;
}
