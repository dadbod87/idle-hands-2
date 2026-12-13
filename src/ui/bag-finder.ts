export type BagResult={name:string;pocket:string;amount:string;keywords?:string;open:()=>void};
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

export function bagFinder(read:()=>BagResult[]){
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
 for(const label of ['Furniture','Garden','Materials','Equipment','Worn','Packed']){
  scope.add(new Option(label==='Worn'?'Worn gear':label==='Packed'?'Packed gear':label,label));
 }
 const status=document.createElement('p');
 status.setAttribute('role','status');
 const results=document.createElement('div');
 function refresh(){
  results.replaceChildren();
  const matches=bagMatches(input.value,read(),scope.value);
  status.textContent=matches.length?matches.length+(matches.length===1?' match':' matches'):'No matches. Check the spelling or the laundry.';
  if(!input.value.trim())status.textContent=matches.length?
   matches.length+(matches.length===1?' item':' items')+' · Choose one to inspect.':'Nothing here yet.';
  results.scrollTop=0;
  for(const result of matches){
   const button=document.createElement('button');
   button.type='button';
   button.textContent=result.name+' · '+result.pocket+(result.amount?' · '+result.amount:'');
   button.onclick=()=>{
    root.open=false;
    result.open();
   };
   results.append(button);
  }
 }
 scope.onchange=refresh;
 input.oninput=refresh;
 results.onkeydown=e=>{
  if(e.isComposing||!(e.target instanceof HTMLButtonElement))return;
  const next=e.key==='ArrowUp'?e.target.previousElementSibling??input:
   e.key==='ArrowDown'?e.target.nextElementSibling:
   e.key==='Home'?results.firstElementChild:e.key==='End'?results.lastElementChild:null;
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
   refresh();
   if(!matchMedia('(pointer: coarse)').matches)input.focus();
  }
  else results.replaceChildren();
 };
 root.append(toggle,scope,input,status,results);
 return root;
}
