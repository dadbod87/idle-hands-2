// Only index chapters that were actually rendered for this resident.
export function atlasIndex(page:HTMLElement){
 const nav=document.createElement('nav');
 nav.className='atlas-index';
 nav.setAttribute('aria-label','Atlas shortcuts');
 nav.style.cssText='display:flex;align-items:stretch;gap:8px;padding-bottom:12px;border-bottom:1px solid #b7ac94;margin-bottom:12px';
 const map=document.createElement('button');
 map.type='button';map.textContent='Map';
 map.style.cssText='min-height:44px;background:#24564a;color:#fff3cb;margin:0';
 const picker=document.createElement('select');
 picker.style.cssText='flex:1;min-width:0;min-height:44px;padding:6px;font:inherit;color:#233e35;background:#fff9e8;border:1px solid #998666;border-radius:6px';
 picker.setAttribute('aria-label','Jump to an Atlas section');
 picker.add(new Option('Find a page…',''));
 const pages=new Map<string,HTMLElement>();
 function jump(name:string){
  const dest=pages.get(name);
  if(!dest)return;
  if(dest instanceof HTMLDetailsElement)dest.open=true;
  const target=dest.querySelector<HTMLElement>(':scope > summary')??dest;
  if(target===dest)target.tabIndex=-1;
  target.focus({preventScroll:true});
  revealAtlasPage(target);
 }
 map.onclick=()=>jump('Map');
 picker.onchange=()=>{const key=picker.value;picker.selectedIndex=0;jump(key);};
 nav.append(map,picker);page.prepend(nav);
 return (name:string,node:Element|null=page.lastElementChild)=>{
  if(!(node instanceof HTMLElement))return;
  pages.set(name,node);
  if(name!=='Map')picker.add(new Option(name,name));
 };
}

export function revealAtlasPage(target:HTMLElement){
 const dialog=target.closest('dialog');
 const head=dialog?.querySelector('.dialog-head');
 if(!dialog||!head){target.scrollIntoView({block:'start'});return;}
 // Native select popups and disclosure toggles can scroll after the change event.
 requestAnimationFrame(()=>{
  if(!target.isConnected||!dialog.open)return;
  dialog.scrollTop+=target.getBoundingClientRect().top-head.getBoundingClientRect().bottom-12;
 });
}
