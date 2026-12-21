import {supper} from './table-talk.ts';
import {inquest} from './biscuit-inquest.ts';
import {roomProject,benchLines,benchEstimate} from './bench-plan.ts';
import {nextGuest,visitors} from '../game/open-house.ts';
import {guestbook,signatures} from './open-house.ts';
import {savedSlot,loadSlotOnOpen} from './saved-slot.ts';
import {roomDesigns,designProgress,arrangeRoom,parsePlan,planKey,type Layout} from '../game/room-plans.ts';
import {RECIPES,RECIPE_IDS,type RecipeId,PLACEMENT_SLOTS,PROPS,type SlotId,type WorkshopState} from '../game/live-workshop.ts';
import './room-plans.css';

type Host={
 owner:()=>string; inside:()=>boolean; read:()=>WorkshopState;
 recipe?:(id:RecipeId)=>void;
 planter?:()=>{label:string;open:()=>void}|undefined;
 garden?:()=>void;cafe?:()=>void;home?:()=>void;
 render:(layout:Layout)=>HTMLElement;
 submit:(cmd:Record<string,unknown>)=>{ok:boolean;message:string}|undefined;
};

export function roomPlans(host:Host){
 const owner=host.owner();
 const pageKey='ih2:design-page:v1:'+encodeURIComponent(owner);
 const book=guestbook();
 const slot=savedSlot('plan');
 const root=document.createElement('details');
 root.className='room-plans';
 const heading=document.createElement('summary');
 heading.textContent='Furniture plans';
 const help=document.createElement('p');
 help.textContent='Keep three arrangements on this browser. Try a ready-made design below the three slots. Move one piece at a time inside your workshop. Rugs and prints stay put.';
 const select=document.createElement('select');
 select.setAttribute('aria-label','Furniture plan');
 const input=document.createElement('input');
 input.maxLength=32;input.placeholder='Name this arrangement';input.setAttribute('aria-label','Plan name');
 const preview=document.createElement('div');
 const status=document.createElement('p');status.role='status';
 const button=(text:string)=>{
  const b=document.createElement('button');b.type='button';b.textContent=text;return b;
 };
 const suggestion=button('');
 const recipe=button('Check recipe');
 const list=document.createElement('details');
 list.className='room-materials';
 const bill=document.createElement('summary');
 const contents=document.createElement('ul');
 list.append(bill,contents);
 const swap=button('Show current room'),apply=button(''),save=button('Save current room'),cancel=button('Cancel');
 const label=(id:SlotId)=>PLACEMENT_SLOTS.find(s=>s.id===id)!.label;
 let index=0,current=false;
 function firstPage(){
  try{
   const remembered=Number(localStorage.getItem(pageKey));
   if(Number.isInteger(remembered)&&remembered>=3&&roomDesigns[remembered-3])index=remembered;
  }catch{/* personal slots report unavailable storage separately */}
 }
 firstPage();
 function visit(i:number){
  select.value=String(i+3);
  choosePage();
  select.focus();
 }
 const signedHere=()=>host.owner()===owner?signatures(owner,host.read()):undefined;
 const mystery=inquest(owner,signedHere,visit);
 const talk=supper(signedHere,visit);
 function paint(message=''){
  const state=host.read();
  const signed=signatures(owner,state);
  let slots:HTMLOptionElement[]=[];
  let raw:string|null=null;
  try{
   slots=[0,1,2].map(i=>{
    const value=localStorage.getItem(planKey(owner,i));
    if(i===index)raw=value;
    return new Option((i+1)+' · '+(parsePlan(value)?.name??(value?'Unreadable':'Blank plan')),String(i));
   });
  }catch{
   if(index<3)index=3;
   raw=null;
   message='Browser storage unavailable. You can still try the designs.';
  }
  const design=roomDesigns[index-3];
  const guest=(!design||signed[index-3])?nextGuest(state,signed):undefined;
  suggestion.hidden=!guest;
  if(guest){
   const effort=guest.craft?guest.craft+' to craft':guest.moves?guest.moves+' move'+(guest.moves===1?'':'s'):'Room ready';
   suggestion.textContent='Plan a visit · '+visitors[guest.index][0]+' · '+effort;
   suggestion.onclick=()=>{
    if(!root.isConnected||host.owner()!==owner)return;
    visit(guest.index);
   };
  }
  const key=planKey(owner,index);
  heading.textContent=design?'Furniture plans · '+design.name:'Furniture plans';
  select.replaceChildren(...slots,...roomDesigns.map((r,i)=>new Option((signed[i]?'✓ ':'')+'Design · '+r.name,String(i+3))));
  select.value=String(index);
  const plan=design??parsePlan(raw);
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
  const designNote=design?design.story+' · '+designProgress(state,design)+'/6 nooks match':'';
  const next=RECIPE_IDS.find(id=>missing.some(prop=>prop===id));
  const project=plan&&missing.length?roomProject(state,plan.layout):new Map<RecipeId,number>();
  list.hidden=!project.size||current;
  if(!list.hidden){
   const estimate=benchEstimate(state,project);
   bill.textContent='Materials for '+estimate.jobs+' new job'+(estimate.jobs===1?'':'s');
   const lines=[...[...project].map(([id,n])=>n+' × '+RECIPES[id].name),...benchLines(estimate,!!state.job)];
   contents.replaceChildren(...lines.map(text=>{
    const item=document.createElement('li');item.textContent=text;return item;
   }));
  }
  const order=next&&state.job?.recipe===next;
  const locked=next==='apothecary-cabinet'&&!state.owned.teapot;
  const first=next&&!order&&!state.stats.planterPlacedAfterCraft&&host.planter?.();
  const outing=state.garden.produce.radish?host.cafe:host.garden;
  const go=first?first.open:locked?outing:next&&host.recipe?()=>host.recipe!(next):(move||design)&&!inside?host.home:undefined;
  const extra=locked?'Serve three radish tastings for the Brave teapot · '+state.cafe.totalServes+'/3':'';
  recipe.hidden=!go;
  recipe.textContent=first?first.label:locked?(state.garden.produce.radish?'Walk to the café':'Walk to the garden beds'):
   next?(order?'Check job · ':'Check recipe · ')+RECIPES[next].name:'Walk to the workshop';
  recipe.onclick=()=>{
   if(!go||!root.isConnected||host.owner()!==owner)return;
   if(host.read().revision!==state.revision){paint('Check the updated list.');return;}
   go();
  };
  status.textContent=[message,designNote,description,extra].filter(Boolean).join(' · ');
  apply.hidden=!move||!inside||current;
  cancel.hidden=true;input.hidden=save.hidden=!!design;
  save.textContent=raw?'Replace with current room':'Save current room';
  save.disabled=!!design||!inside;
  const valid=()=>{
   if(!root.isConnected||!host.inside()||owner!==host.owner())return false;
   try{
    if((design||localStorage.getItem(key)===raw)&&JSON.stringify(host.read().placements)===expected)return true;
   }catch{/* repaint reports storage failure */}
   paint('The room or plan changed. Check again.');
   return false;
  };
  book.show(index-3,owner,state,inside,valid,paint);
  mystery.paint();talk.paint();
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
   if(design||!valid())return;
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
 loadSlotOnOpen(root,input,select,()=>{current=false;paint();});
 function choosePage(){
  if(!root.isConnected||host.owner()!==owner)return;
  index=Number(select.value);current=false;
  try{
   if(index>=3)localStorage.setItem(pageKey,String(index));
   else localStorage.removeItem(pageKey);
  }catch{paint('This page will not be remembered.');return;}
  paint();
 };
 select.onchange=choosePage;
 swap.onclick=()=>{current=!current;paint();};
 cancel.onclick=()=>paint();
 root.append(heading,help,select,suggestion,preview,status,swap,apply,recipe,list,book.root,mystery.root,talk.root,input,slot.rename,save,slot.remove,cancel);
 return root;
}
