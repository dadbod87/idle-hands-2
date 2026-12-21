export type BagResult={key?:string;name:string;pocket:string;amount:string;keywords?:string;open:()=>void};
// Earned hats hide their detail cards outside Equipment. Their inventory
// flag remains authoritative even while another pocket is on screen.
export function searchableGear(hidden:boolean,owned:string|undefined,earnedHat:boolean){
 return earnedHat?owned==='true':!hidden&&owned!=='false';
}

const plain=(text:string)=>text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();

export function bagMatches(query:string,items:BagResult[],scope=''){
 const words=plain(query).split(/\s+/);
 return items.filter(item=>{
  if(scope==='Worn'||scope==='Packed'){
   if(item.pocket!=='Equipment'||item.amount!==scope)return false;
  }else if(scope&&scope!==item.pocket)return false;
  const haystack=plain([item.name,item.pocket,item.keywords].join(' '));
  return words.every(word=>haystack.includes(word));
 }).sort((a,b)=>Number(plain(b.name).startsWith(words[0]))-Number(plain(a.name).startsWith(words[0]))
  ||a.name.localeCompare(b.name));
}

export function readFavourites(raw:string|null){
 try{
  const keys:unknown=JSON.parse(raw??'[]');
  if(Array.isArray(keys))return new Set<string>(keys.filter(k=>typeof k==='string'&&/^(gear|stack):.{1,120}$/.test(k)));
 }catch{/* Ignore broken browser preferences. */}
 return new Set<string>();
}

export function bagFinder(read:()=>BagResult[],owner:string){
 const storageKey='ih2:bag-stars:v1:'+owner;
 let stars=new Set<string>();
 try{stars=readFavourites(localStorage.getItem(storageKey));}catch{/* Still works this visit. */}
 const root=document.createElement('details');
 root.className='bag-finder';
 const toggle=document.createElement('summary');
 toggle.textContent='Find in all pockets';
 const input=document.createElement('input');
 input.type='search';
 input.maxLength=64;
 input.placeholder='Item, pocket, slot or worn';
 input.setAttribute('aria-label','Search bag');
 const scope=document.createElement('select');
 scope.setAttribute('aria-label','Show bag items');
 scope.add(new Option('All pockets',''));
 scope.add(new Option('★ Favorites','stars'));
 for(const label of ['Furniture','Garden','Materials','Equipment','Worn','Packed']){
  scope.add(new Option(label==='Worn'?'Worn gear':label==='Packed'?'Packed gear':label,label));
 }
 const status=document.createElement('p');
 status.setAttribute('role','status');
 const results=document.createElement('div');
 function refresh(){
  results.replaceChildren();
  const items=read();
  const starred=(item:BagResult)=>!!item.key&&stars.has(item.key);
  const matches=scope.value==='stars'?bagMatches(input.value,items.filter(starred)):
   bagMatches(input.value,items,scope.value).sort((a,b)=>Number(starred(b))-Number(starred(a)));
  status.textContent=matches.length?matches.length+(matches.length===1?' match':' matches'):'No matches. Check the spelling or the laundry.';
  if(!input.value.trim())status.textContent=matches.length?
   matches.length+(matches.length===1?' item':' items')+' · Choose one to inspect.':'Nothing here yet.';
  if(scope.value==='stars'&&!matches.length&&!input.value.trim())status.textContent='Tap a star in All pockets to keep an item here.';
  results.scrollTop=0;
  for(const result of matches){
   const button=document.createElement('button');
   button.type='button';
   button.textContent=result.name+' · '+result.pocket+(result.amount?' · '+result.amount:'');
   button.onclick=()=>{
    root.open=false;
    result.open();
   };
   const row=document.createElement('section');
   row.append(button);
   if(result.key){
    const key=result.key;
    const star=document.createElement('button');
    star.type='button';
    star.className='bag-star';
    star.setAttribute('aria-label','Favorite '+result.name);
    function paint(){
     star.setAttribute('aria-pressed',String(stars.has(key)));
     star.textContent=stars.has(key)?'★':'☆';
    }
    paint();
    star.onclick=()=>{
     if(stars.has(key))stars.delete(key);else stars.add(key);
     let note=stars.has(key)?' added to Favorites.':' removed from Favorites.';
     try{localStorage.setItem(storageKey,JSON.stringify([...stars]));}
     catch{note+=' This change only lasts while the bag is open.';}
     if(scope.value==='stars'){
      const next=row.nextElementSibling??row.previousElementSibling;
      row.remove();
      (next?.querySelector<HTMLButtonElement>('.bag-star')??scope).focus();
     }else paint();
     status.textContent=result.name+note;
    };
    row.append(star);
   }
   results.append(row);
  }
 }
 scope.onchange=refresh;
 input.oninput=refresh;
 results.onkeydown=e=>{
  if(e.isComposing||!(e.target instanceof HTMLButtonElement))return;
  const row=e.target.parentElement!;
  const selector=e.target.classList.contains('bag-star')?'.bag-star':'button';
  const next=e.key==='ArrowUp'?row.previousElementSibling?.querySelector(selector)??input:
   e.key==='ArrowDown'?row.nextElementSibling?.querySelector(selector):
   e.key==='Home'?results.firstElementChild?.querySelector(selector):e.key==='End'?results.lastElementChild?.querySelector(selector):null;
  if(next instanceof HTMLElement){e.preventDefault();e.stopPropagation();next.focus();}
 };
 input.onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='Enter'||e.key==='ArrowDown'){
   e.preventDefault();e.stopPropagation();
   results.querySelector('button')?.focus();
  }
 };
 root.ontoggle=()=>{
  if(root.open){
   // A touch or key change can refresh before the queued toggle event.
   // Keep those rows and their current focus intact.
   if(results.childElementCount||document.activeElement===scope||document.activeElement===input)return;
   refresh();
   if(!matchMedia('(pointer: coarse)').matches)input.focus();
  }
  else results.replaceChildren();
 };
 root.append(toggle,scope,input,status,results);
 return root;
}
