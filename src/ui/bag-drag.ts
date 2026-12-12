type DragTarget = {
 element: HTMLElement;
 hint: string;
 accept: () => void;
};

const START_DRAG_DISTANCE=8;
const TOUCH_DRAG_HOLD_MS=230;
type BagGesture={
 pointer:number;
 x:number;
 y:number;
 startedAt:number;
 touch:boolean;
 pan?:{dialog:HTMLDialogElement;initialScroll:number};
 ghost?:HTMLElement;
 cue?:HTMLElement;
 target?:DragTarget;
};

/** Direct mouse, pen and touch movement. Changing an item stays with its owning view. */
export function bindBagDrag(root:HTMLElement,handle:HTMLElement,art:HTMLElement,targetAt:(x:number,y:number)=>DragTarget|null,available:()=>boolean){
 let gesture:BagGesture|null=null;
 let preventClick=false;
 let scrollFrame=0;
 let at={x:0,y:0};

 const aim=(x:number,y:number)=>{
  const current=gesture;
  if(!current?.ghost)return;
  const target=targetAt(x,y);
  if(current.target?.element!==target?.element){
   current.target?.element.removeAttribute('data-bag-drop-over');
   target?.element.setAttribute('data-bag-drop-over','');
  }
  current.target=target??undefined;
  if(current.cue){
   const hint=target?.hint??'';
   if(current.cue.textContent!==hint)current.cue.textContent=hint;
   current.cue.hidden=!hint;
  }
 };
 const scrollEdge=()=>{
  scrollFrame=0;
  const dialog=root.closest('dialog');
  if(!dialog||!gesture?.ghost)return;
  const box=dialog.getBoundingClientRect();
  const top=dialog.querySelector('header')?.getBoundingClientRect().bottom??box.top;
  if(at.x<=box.left||at.x>=box.right||at.y<top||at.y>=box.bottom)return;
  const edge=42;
  const delta=at.y<top+edge?-Math.ceil((top+edge-at.y)/4):
   at.y>box.bottom-edge?Math.ceil((at.y-box.bottom+edge)/4):0;
  if(!delta)return;
  const previous=dialog.scrollTop;
  dialog.scrollTop+=delta;
  if(previous!==dialog.scrollTop){
   aim(at.x,at.y);
   scrollFrame=requestAnimationFrame(scrollEdge);
  }
 };

 const cancelKey=(event:KeyboardEvent)=>{
  if(event.key!=='Escape'||!gesture?.ghost)return;
  event.preventDefault();
  event.stopPropagation();
  clear();
 };
 const clear=()=>{
  const previous=gesture;
  if(!previous)return;
  gesture=null;
  window.removeEventListener('keydown',cancelKey,true);
  window.removeEventListener('blur',clear);
  if(scrollFrame)cancelAnimationFrame(scrollFrame);
  scrollFrame=0;
  previous.ghost?.remove();
  previous.target?.element.removeAttribute('data-bag-drop-over');
  handle.removeAttribute('data-bag-dragging');
  if(handle.hasPointerCapture(previous.pointer))handle.releasePointerCapture(previous.pointer);
 };
 const down=(event:PointerEvent)=>{
  if(gesture||!event.isPrimary||event.button!==0)return;
  preventClick=false;
  if(!available())return;
  gesture={pointer:event.pointerId,x:event.clientX,y:event.clientY,startedAt:performance.now(),touch:event.pointerType==='touch'};
  handle.setPointerCapture(event.pointerId);
  window.addEventListener('keydown',cancelKey,true);
  window.addEventListener('blur',clear);
 };
 const move=(event:PointerEvent)=>{
  const current=gesture;
  if(!current||current.pointer!==event.pointerId)return;
  const dx=event.clientX-current.x,dy=event.clientY-current.y;
  if(current.pan){
   event.preventDefault();
   current.pan.dialog.scrollTop=current.pan.initialScroll-dy;
   return;
  }
  if(!current.ghost){
   if(Math.hypot(dx,dy)<START_DRAG_DISTANCE)return;
   if(current.touch&&Math.abs(dy)>Math.abs(dx)&&performance.now()-current.startedAt<TOUCH_DRAG_HOLD_MS){
    const dialog=root.closest('dialog');
    if(dialog&&dialog.scrollHeight>dialog.clientHeight){
     preventClick=true;
     current.pan={dialog,initialScroll:dialog.scrollTop};
     event.preventDefault();
     dialog.scrollTop=current.pan.initialScroll-dy;
     return;
    }
   }
   const ghost=document.createElement('div');
   ghost.className='bag-drag-ghost';
   ghost.setAttribute('aria-hidden','true');
   const illustration=art.cloneNode(true) as HTMLElement;
   illustration.removeAttribute('id');
   const cue=document.createElement('span');
   cue.className='bag-drag-cue';
   cue.hidden=true;
   ghost.append(illustration,cue);
   current.ghost=ghost;
   current.cue=cue;
   root.append(ghost);
   handle.dataset.bagDragging='';
   preventClick=true;
  }
  event.preventDefault();
  const right=event.clientX<window.innerWidth/2;
  const x=event.clientX+(right?10:-10);
  current.ghost.style.left=x+'px';
  current.ghost.style.top=event.clientY+'px';
  current.ghost.toggleAttribute('data-bag-ghost-left',!right);
  current.ghost.toggleAttribute('data-bag-ghost-below',event.clientY<window.innerHeight/2);
  at={x:event.clientX,y:event.clientY};
  aim(at.x,at.y);
  if(!scrollFrame)scrollFrame=requestAnimationFrame(scrollEdge);
 };
 const up=(event:PointerEvent)=>{
  const current=gesture;
  if(!current||current.pointer!==event.pointerId)return;
  const target=current.ghost&&available()?targetAt(event.clientX,event.clientY):null;
  clear();
  target?.accept();
 };
 const cancel=(event:PointerEvent)=>{
  if(gesture?.pointer===event.pointerId)clear();
 };
 const click=(event:MouseEvent)=>{
  if(!preventClick||event.detail===0)return;
  preventClick=false;
  event.preventDefault();
  event.stopImmediatePropagation();
 };
 handle.addEventListener('pointerdown',down);
 handle.addEventListener('pointermove',move);
 handle.addEventListener('pointerup',up);
 handle.addEventListener('pointercancel',cancel);
 handle.addEventListener('lostpointercapture',cancel);
 handle.addEventListener('click',click,true);
 return ()=>{
  clear();
  handle.removeEventListener('pointerdown',down);
  handle.removeEventListener('pointermove',move);
  handle.removeEventListener('pointerup',up);
  handle.removeEventListener('pointercancel',cancel);
  handle.removeEventListener('lostpointercapture',cancel);
  handle.removeEventListener('click',click,true);
 };
}
