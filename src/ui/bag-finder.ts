export type BagResult={name:string;pocket:string;amount:string;keywords?:string;open:()=>void};
// Earned hats hide their detail cards outside Equipment. Their inventory
// flag remains authoritative even while another pocket is on screen.
export function searchableGear(hidden:boolean,owned:string|undefined,earnedHat:boolean){
 return earnedHat?owned==='true':!hidden&&owned!=='false';
}

const plain=(text:string)=>text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();

export function bagMatches(query:string,items:BagResult[]){
 const words=plain(query).split(/\s+/);
 return items.filter(item=>{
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
 const status=document.createElement('p');
 status.setAttribute('role','status');
 const results=document.createElement('div');
 function refresh(){
  results.replaceChildren();
  if(!input.value.trim()){status.textContent='Choose a result to inspect it.';return;}
  const matches=bagMatches(input.value,read());
  status.textContent=matches.length?matches.length+(matches.length===1?' match':' matches'):'No matches. Check the spelling or the laundry.';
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
 input.oninput=refresh;
 input.onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='Enter'){
   e.preventDefault();e.stopPropagation();
   results.querySelector('button')?.focus();
  }
 };
 root.ontoggle=()=>{
  if(root.open){refresh();input.focus();}
  else results.replaceChildren();
 };
 root.append(toggle,input,status,results);
 return root;
}
