import {homeItemArt} from '../art/joinery.ts';
import {WORKSHOP_PRINT_STAND,WORKSHOP_PRINTS,type WorkshopPrint} from '../game/workshop-print.ts';
import {HOME_ART} from '../art/home.ts';
import {INDOOR_PROPS,PLACEMENT_SLOTS,PROPS,type PropId,type SlotId,type WorkshopState} from '../game/live-workshop.ts';
import {RUGS,type Rug} from '../game/workshop-rugs.ts';
import {furnishingIcon} from '../game/home-identity.ts';
import {RIVER_RUNNER_ID} from '../game/river-reed-runner.ts';

export function proposedFurniture(room:WorkshopState['placements'],target:SlotId,prop:PropId,source:string){
 const selected=INDOOR_PROPS.find(p=>p===prop);
 if(!selected)return;
 const next={...room};
 if(room[target]){
  next[target]=null;
 }else{
  if(source!=='bag'){
   const from=PLACEMENT_SLOTS.find(slot=>slot.id===source);
   if(!from||room[from.id]!==prop)return;
   next[from.id]=null;
  }
  next[target]=selected;
 }
 return next;
}

// Cropped to the furnishing space of the 576 by 512 room. The locations
// and foot anchors are the same as the world renderer. No simulated grants.
export function roomPreview(state:WorkshopState,target:SlotId,prop:PropId,rug:Rug,source:()=>string,print?:WorkshopPrint|null){
 const root=document.createElement('details');
 root.className='workshop-plan';
 const title=document.createElement('summary');
 title.textContent='Compare room layouts';
 const frame=document.createElement('div');
 frame.className='room-plan-art';
 frame.setAttribute('aria-hidden','true');
 const caption=document.createElement('p');
 caption.role='status';
 const toggle=document.createElement('button');
 toggle.type='button';
 let after=true;
 function paint(){
  if(!root.open)return;
  const now=state.placements;
  const from=source();
  const next=proposedFurniture(now,target,prop,from);
  const preview=!!next&&after;
  const room=preview?next:now;
  toggle.hidden=!next;
  toggle.textContent=preview?'Show current room':'Show proposed room';
  const start=PLACEMENT_SLOTS.find(s=>s.id===from)?.label??'Bag';
  const goal=PLACEMENT_SLOTS.find(s=>s.id===target)!.label;
  const old=now[target];
  const route=old?goal+' → Bag':start+' → '+goal;
  caption.textContent=!next?'No copy available. Showing the current room.':
   preview?'Preview · '+PROPS[old??prop].name+' · '+route:
   'Current · '+goal+' · '+(old?PROPS[old].name:'Empty');
  paintRoom(frame,state,room,rug,print,target,!old?from:undefined);
 }
 toggle.onclick=()=>{after=!after;paint();};
 root.ontoggle=()=>{after=true;paint();};
 root.append(title,frame,caption,toggle);
 return {root,refresh:()=>{after=true;paint();}};
}


function paintRoom(frame:HTMLElement,state:WorkshopState,room:WorkshopState['placements'],rug:Rug,
 print?:WorkshopPrint|null,target?:SlotId,from?:string){
 const layer=(src:string,x:number,y:number,w:number,h:number)=>{
  const img=document.createElement('img');
  img.alt='';
  img.src=src;
  img.style.left=(x-134)/358*100+'%';
  img.style.top=(y-120)/302*100+'%';
  img.style.width=w/358*100+'%';
  img.style.height=h/302*100+'%';
  frame.append(img);
  return img;
 };
  frame.replaceChildren();
  layer('/art/interiors/joinery-room.svg',0,0,576,512);
  layer('/art/interiors/joinery-bench.svg',96,96,160,96);
  if(rug!=='hearth')layer(RUGS.find(r=>r.id===rug)!.art,177,229,224,118);
  for(const slot of PLACEMENT_SLOTS){
   const item=room[slot.id];
   const x=(slot.x+.5)*32,y=(slot.y+.5)*32;
   if(slot.id===target||slot.id===from){
    const ring=document.createElement('span');
    ring.dataset.focus=slot.id===target?'goal':'origin';
    ring.style.left=(x-134)/358*100+'%';
    ring.style.top=(y-120)/302*100+'%';
    frame.append(ring);
   }
   if(!item)continue;
   const art=HOME_ART.furniture[item];
   const src=item==='teapot'?'/art/cafe/teapot-world.svg':item==='letterbox'?
    furnishingIcon(item,state.commission.motif):homeItemArt(art.world);
   const image=layer(src,x-art.foot.x,y-art.foot.y,art.width,art.height);
   image.dataset.planSlot=slot.id;
   image.style.zIndex=item==='rug'||item===RIVER_RUNNER_ID?'1':String(5+slot.y);
  }
  if(print){
   // Same canvas, frame and easel proportions as the workshop stand.
   const {x,y}=WORKSHOP_PRINT_STAND;
   const stand=document.createElement('div');
   stand.className='plan-easel';
   stand.style.left=(x*32-43.5-134)/358*100+'%';
   stand.style.top=(y*32-35.5-120)/302*100+'%';
   stand.style.zIndex=String(Math.round(5+y+1.5));
   const image=document.createElement('img');
   image.alt='';image.src=WORKSHOP_PRINTS[print].art;
   stand.append(image);
   frame.append(stand);
  }
}

export function roomSample(state:WorkshopState,rug:Rug,print:WorkshopPrint|null){
 const frame=document.createElement('div');
 frame.className='room-plan-art';
 frame.role='img';
 frame.setAttribute('aria-label','Room preview · '+RUGS.find(r=>r.id===rug)!.name+' · '+(print?WORKSHOP_PRINTS[print].name:'Empty stand'));
 paintRoom(frame,state,state.placements,rug,print);
 return frame;
}

export function previewToggle(draw:()=>HTMLElement){
 const root=document.createElement('div');
 const toggle=document.createElement('button');
 const view=document.createElement('div');
 toggle.type='button';
 toggle.textContent='Try in my room';
 toggle.setAttribute('aria-expanded','false');
 view.hidden=true;
 function refresh(){
  if(!view.hidden)view.replaceChildren(draw());
 }
 toggle.onclick=()=>{
  view.hidden=!view.hidden;
  toggle.setAttribute('aria-expanded',String(!view.hidden));
  toggle.textContent=view.hidden?'Try in my room':'Hide room preview';
  if(view.hidden)view.replaceChildren();else refresh();
 };
 root.append(toggle,view);
 return {root,refresh};
}
