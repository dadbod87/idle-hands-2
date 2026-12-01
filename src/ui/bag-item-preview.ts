type Preview = {name:string; detail:string};

/** Keep one readable preview next to the active item, without reflowing the bag. */
export class BagItemPreview {
 private readonly bubble=document.createElement('div');
 private readonly title=document.createElement('strong');
 private readonly detail=document.createElement('span');
 private readonly reads=new WeakMap<HTMLButtonElement,()=>Preview>();
 private current:HTMLButtonElement|null=null;
 private lookingAt:HTMLButtonElement|null=null;
 private description:string|null=null;
 private timer=0;
 private dismissTimer=0;

 constructor(private readonly root:HTMLElement){
  this.bubble.className='bag-item-preview';
  this.bubble.id='bag-item-preview';
  this.bubble.role='tooltip';
  this.bubble.hidden=true;
  this.bubble.append(this.title,this.detail);
  root.append(this.bubble);
  root.addEventListener('pointerover',this.hover);
  root.addEventListener('pointermove',this.hover);
  root.addEventListener('pointerout',this.leave);
  root.addEventListener('pointerdown',this.hide,true);
  root.addEventListener('focusin',this.focus);
  root.addEventListener('focusout',this.hide);
  root.addEventListener('keydown',this.escape);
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
  if(this.title.textContent!==preview.name)this.title.textContent=preview.name;
  if(this.detail.textContent!==preview.detail)this.detail.textContent=preview.detail;
 }

 destroy(){
  this.hide();
  this.root.removeEventListener('pointerover',this.hover);
  this.root.removeEventListener('pointermove',this.hover);
  this.root.removeEventListener('pointerout',this.leave);
  this.root.removeEventListener('pointerdown',this.hide,true);
  this.root.removeEventListener('focusin',this.focus);
  this.root.removeEventListener('focusout',this.hide);
  this.root.removeEventListener('keydown',this.escape);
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
  if(!button||button===this.lookingAt)return;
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
  if(button&&button===this.lookingAt&&next!==button)this.hide();
  if(!this.current||button!==this.current&&!this.overPreview(event.target))return;
  if(next===this.current||this.overPreview(event.relatedTarget)||this.current.matches(':focus-visible'))return;
  this.cancelDismissal();
  // Allow the pointer to cross the small gap between the item and its preview.
  this.dismissTimer=window.setTimeout(this.hide,180);
 };

 private focus=(event:FocusEvent)=>{
  const button=this.item(event.target);
  if(button?.matches(':focus-visible'))this.show(button);
 };

 private escape=(event:KeyboardEvent)=>{
  if(event.key!=='Escape'||!this.current)return;
  event.preventDefault();
  this.hide();
 };

 private show(button:HTMLButtonElement){
  this.hide();
  if(!button.isConnected||button.getAttribute('aria-expanded')==='true'||!this.reads.has(button))return;
  this.current=button;
  this.description=button.getAttribute('aria-describedby');
  button.setAttribute('aria-describedby',[this.description,this.bubble.id].filter(Boolean).join(' '));
  this.refresh();
  this.bubble.hidden=false;
  const anchor=button.getBoundingClientRect();
  const bag=this.root.getBoundingClientRect();
  this.bubble.style.maxWidth='min(18rem,'+Math.max(64,Math.min(window.innerWidth-16,bag.width-12))+'px)';
  const box=this.bubble.getBoundingClientRect();
  const start=Math.max(8,bag.left+6);
  const end=Math.min(window.innerWidth-8,bag.right-6);
  const leftSide=anchor.left-box.width-7;
  const rightSide=anchor.right+7;
  const side=rightSide+box.width<=end?rightSide:leftSide>=start?leftSide:null;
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
