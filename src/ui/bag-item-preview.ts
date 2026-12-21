import {labelChange,type ComparisonCue} from './field-comparison.ts';
import {originLabel,type ItemOrigin} from './item-origin.ts';

export type Fact = {cue?:ComparisonCue; label:string; value:string; equipped?:string};
type Preview = {
 name:string;
 detail:string;
 context?:string;
 art?:string;
 comparing?:string;
 facts?:readonly Fact[];
 origin?:ItemOrigin;
};

/** Keep one readable preview next to the active item, without reflowing the bag. */
export class BagItemPreview {
 private readonly bubble=document.createElement('div');
 private readonly title=document.createElement('strong');
 private readonly detail=document.createElement('span');
 private readonly context=document.createElement('span');
 private readonly art=document.createElement('img');
 private readonly comparison=document.createElement('small');
 private readonly facts=document.createElement('dl');
 private readonly origin=document.createElement('div');
 private readonly reads=new WeakMap<HTMLButtonElement,()=>Preview>();
 private current:HTMLButtonElement|null=null;
 private dismissed:HTMLButtonElement|null=null;
 private socket:HTMLElement|null=null;
 private lookingAt:HTMLButtonElement|null=null;
 private description:string|null=null;
 private timer=0;
 private dismissTimer=0;
 private previewKey='';

 constructor(private readonly root:HTMLElement){
  this.bubble.className='bag-item-preview';
  this.bubble.id='bag-item-preview';
  this.bubble.role='tooltip';
  this.bubble.hidden=true;
  this.origin.className='bag-preview-origin';
  this.detail.className='bag-preview-detail';
  const lead=document.createElement('div');
  lead.className='bag-preview-lead';
  const names=document.createElement('div');
  names.append(this.title,this.context);
  this.art.alt='';
  this.art.draggable=false;
  lead.append(this.art,names);
  this.bubble.append(lead,this.origin,this.comparison,this.facts,this.detail);
  root.append(this.bubble);
  root.addEventListener('pointerover',this.hover);
  root.addEventListener('pointermove',this.hover);
  root.addEventListener('pointerout',this.leave);
  root.addEventListener('pointerdown',this.hide,true);
  root.addEventListener('focusin',this.focus);
  root.addEventListener('focusout',this.hide);
  document.addEventListener('keydown',this.escape,true);
  window.addEventListener('scroll',this.hide,true);
  window.addEventListener('resize',this.hide);
 }

 bind(button:HTMLButtonElement,read:()=>Preview){
  button.dataset.bagPreview='';
  this.reads.set(button,read);
 }

 refresh(){
  const button=this.current;
  if(!button)return;
  const preview=this.reads.get(button)?.();
  if(!preview||!button.isConnected||button.getAttribute('aria-expanded')==='true'){
   this.hide();
   return;
  }
  const key=JSON.stringify(preview);
  if(key===this.previewKey)return;
  this.previewKey=key;
  this.title.textContent=preview.name;
  this.detail.textContent=preview.detail;
  this.context.textContent=preview.context??'';
  this.context.hidden=!preview.context;
  this.art.hidden=!preview.art;
  if(preview.art)this.art.setAttribute('src',preview.art);
  else this.art.removeAttribute('src');
  this.bubble.toggleAttribute('data-compact-origin',!!preview.origin&&!preview.art&&!preview.facts?.length);
  this.origin.hidden=!preview.origin;
  this.origin.replaceChildren(...(preview.origin?[originLabel(preview.origin)]:[]));
  this.comparison.textContent=preview.comparing?'Equipped: '+preview.comparing:'';
  this.comparison.hidden=!preview.comparing;
  this.facts.hidden=!preview.facts?.length;
  this.facts.replaceChildren(...(preview.facts??[]).map(fact=>{
   const row=document.createElement('div');
   const term=document.createElement('dt');
   const value=document.createElement('dd');
   term.textContent=fact.label;
   if(fact.equipped!==undefined&&fact.cue)labelChange(term,fact.cue);
   value.textContent=fact.equipped===undefined?fact.value:fact.equipped+' → '+fact.value;
   row.append(term,value);
   return row;
  }));
 }

 destroy(){
  this.hide();
  this.root.removeEventListener('pointerover',this.hover);
  this.root.removeEventListener('pointermove',this.hover);
  this.root.removeEventListener('pointerout',this.leave);
  this.root.removeEventListener('pointerdown',this.hide,true);
  this.root.removeEventListener('focusin',this.focus);
  this.root.removeEventListener('focusout',this.hide);
  document.removeEventListener('keydown',this.escape,true);
  window.removeEventListener('scroll',this.hide,true);
  window.removeEventListener('resize',this.hide);
 }

 hide=()=>{
  window.clearTimeout(this.timer);
  this.timer=0;
  this.cancelDismissal();
  this.lookingAt=null;
  const button=this.current;
  if(button){
   if(this.description===null)button.removeAttribute('aria-describedby');
   else button.setAttribute('aria-describedby',this.description);
  }
  this.current=null;
  this.socket?.removeAttribute('data-bag-preview-target');
  this.socket=null;
  this.bubble.hidden=true;
 };

 private item(target:EventTarget|null){
  return target instanceof Element?target.closest<HTMLButtonElement>('button[data-bag-preview]'):null;
 }

 private overPreview(target:EventTarget|null){
  return target instanceof Node&&this.bubble.contains(target);
 }

 private cancelDismissal(){
  window.clearTimeout(this.dismissTimer);
  this.dismissTimer=0;
 }

 private hover=(event:PointerEvent)=>{
  if(event.pointerType==='touch'||event.buttons!==0)return;
  if(this.overPreview(event.target)){
   this.cancelDismissal();
   return;
  }
  const button=this.item(event.target);
  if(!button||button===this.lookingAt||button===this.dismissed)return;
  if(button===this.current){
   this.cancelDismissal();
   return;
  }
  this.hide();
  this.lookingAt=button;
  this.timer=window.setTimeout(()=>this.show(button),200);
 };

 private leave=(event:PointerEvent)=>{
  const button=this.item(event.target);
  const next=this.item(event.relatedTarget);
  if(button===this.dismissed&&next!==button)this.dismissed=null;
  if(button&&button===this.lookingAt&&next!==button)this.hide();
  if(!this.current||button!==this.current&&!this.overPreview(event.target))return;
  if(next===this.current||this.overPreview(event.relatedTarget)||this.current.matches(':focus-visible'))return;
  this.cancelDismissal();
  // Allow the pointer to cross the small gap between the item and its preview.
  this.dismissTimer=window.setTimeout(this.hide,180);
 };

 private focus=(event:FocusEvent)=>{
  const button=this.item(event.target);
  this.dismissed=null;
  if(button?.matches(':focus-visible'))this.show(button);
 };

 private escape=(event:KeyboardEvent)=>{
  if(event.key!=='Escape'||!this.current||!this.root.isConnected)return;
  event.preventDefault();
  this.dismissed=this.current;
  this.hide();
 };

 private show(button:HTMLButtonElement){
  this.hide();
  if(!button.isConnected||button.getAttribute('aria-expanded')==='true'||!this.reads.has(button))return;
  this.current=button;
  const slot=button.dataset.bagPreviewSlot;
  if(slot){
   this.socket=this.root.querySelector('[data-bag-gear-slot="'+CSS.escape(slot)+'"]:not([hidden])');
   this.socket?.setAttribute('data-bag-preview-target','');
  }
  this.description=button.getAttribute('aria-describedby');
  button.setAttribute('aria-describedby',[this.description,this.bubble.id].filter(Boolean).join(' '));
  this.refresh();
  this.bubble.hidden=false;
  const anchor=button.getBoundingClientRect();
  const bag=this.root.getBoundingClientRect();
  this.bubble.style.maxWidth='min(18rem,'+Math.max(64,Math.min(window.innerWidth-16,bag.width-12))+'px)';
  const box=this.bubble.getBoundingClientRect();
  const rich=!this.facts.hidden;
  const start=rich?8:Math.max(8,bag.left+6);
  const end=rich?window.innerWidth-8:Math.min(window.innerWidth-8,bag.right-6);
  const leftSide=anchor.left-box.width-7;
  const rightSide=anchor.right+7;
  const available=[rightSide,leftSide].filter(x=>x>=start&&x+box.width<=end);
  const overlap=(x:number)=>Math.max(0,Math.min(x+box.width,bag.right)-Math.max(x,bag.left));
  const side=(rich?available.sort((a,b)=>overlap(a)-overlap(b)):available)[0]??null;
  const centered=Math.max(start,Math.min(end-box.width,anchor.left+(anchor.width-box.width)/2));
  const above=anchor.top-box.height-4;
  const pocket=button.closest('.bag-slots:not([data-bag-gear-details])');
  const pocketTop=pocket?.getBoundingClientRect().top??-Infinity;
  const caption=this.root.querySelector('.bag-count-key');
  const notice=this.root.querySelector('[data-bag-attention="true"]');
  const header=this.root.closest('dialog')?.querySelector('.dialog-head');
  const clearStrip=anchor.top-pocketTop<=12&&above>=Math.max(
   8,bag.top+6,(caption?.getBoundingClientRect().bottom??0)+2,
   (notice?.getBoundingClientRect().bottom??0)+2,(header?.getBoundingClientRect().bottom??0)+2,
  );
  const left=clearStrip?centered:side??centered;
  const top=clearStrip?above:side!==null?anchor.top:above>=Math.max(8,bag.top+6)?above:anchor.bottom+7;
  this.bubble.style.left=left+'px';
  this.bubble.style.top=Math.max(8,Math.min(window.innerHeight-box.height-8,top))+'px';
 }
}
