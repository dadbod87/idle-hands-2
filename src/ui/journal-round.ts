type Stop={id:string;name:string;open?:()=>void};

export function readRound(raw:string|null,options:readonly Stop[]){
 try{
  const saved:unknown=JSON.parse(raw??'[]');
  if(Array.isArray(saved)){
   const ids=new Set(options.filter(s=>s.open).map(s=>s.id));
   return [...new Set<string>(saved.filter(id=>typeof id==='string'&&ids.has(id)))].slice(0,3);
  }
 }catch{/* Discard unreadable preferences. */}
 return [];
}

// Entries are explicit panel openers. No commands, player text, clocks,
// collected state or callbacks are serialized. Visiting never checks a box.
export function journalRound(owner:()=>string,options:Stop[]){
 const resident=owner();
 const key='ih2:journal-round:v1:'+resident;
 const stops=options.filter(stop=>stop.open);
 let current:string[]=[];
 try{current=readRound(localStorage.getItem(key),stops);}catch{/* Allow temporary use. */}
 const root=document.createElement('details');
 root.className='journal-round';
 const heading=document.createElement('summary');
 const note=document.createElement('p');
 note.textContent='Keep up to three stops here. Open one to check on it. Cross it off when you’re done.';
 const list=document.createElement('ol');
 const pick=document.createElement('select');
 pick.setAttribute('aria-label','Choose an errand');
 const add=document.createElement('button');
 add.type='button';add.textContent='Add stop';
 const status=document.createElement('p');
 status.role='status';
 const paint=(message?:string)=>{
  const first=stops.find(stop=>stop.id===current[0]);
  heading.textContent=first?'My errands · '+current.length+' · '+first.name:'Plan my errands';
  list.replaceChildren();
  for(const id of current){
   const stop=stops.find(s=>s.id===id)!;
   const row=document.createElement('li');
   const visit=document.createElement('button');
   visit.type='button';visit.textContent='Visit '+stop.name;
   visit.onclick=()=>{if(owner()===resident&&root.isConnected)stop.open?.();};
   const done=document.createElement('button');
   done.type='button';done.textContent='✓';
   done.setAttribute('aria-label','Cross off '+stop.name);
   done.onclick=()=>{
    current=current.filter(other=>other!==id);
    save(current.length?'Crossed off '+stop.name+'.':'Errands done. The rest of the day is under investigation.');
    pick.focus();
   };
   row.append(visit,done);list.append(row);
  }
  pick.replaceChildren(...stops.filter(s=>!current.includes(s.id)).map(s=>new Option(s.name,s.id)));
  add.hidden=pick.hidden=current.length>=3||!pick.options.length;
  status.textContent=message??'';
 };
 function save(message:string){
  if(owner()!==resident||!root.isConnected)return;
  try{localStorage.setItem(key,JSON.stringify(current));}
  catch{message+=' This browser can only keep the list while this page is open.';}
  paint(message);
 }
 add.onclick=()=>{
  const stop=stops.find(s=>s.id===pick.value);
  if(!stop||current.length>=3||current.includes(stop.id))return;
  current.push(stop.id);
  save(stop.name+' added.');
  if(pick.hidden)list.querySelector('button')?.focus();else pick.focus();
 };
 root.append(heading,note,list,pick,add,status);
 paint();
 return root;
}
