// Index only headings and controls that are already on this character's page.
// A result moves focus. It cannot replay a command or disclose a locked note.
const subjects=[
 [/allotment|seed pocket/i,'garden farm farming crops planting flowers'],
 [/work bench|pine rack|pine workshop|woodland work/i,'craft crafting carpenter carpentry tools furniture'],
 [/skills/i,'levels crafting professions mastery progression'],
 [/title office/i,'achievements titles'],
 [/stump|bailiff|hearing|hollow|bestiary|pumpworks|moonpool|overtime/i,'battle combat monsters enemies fight'],
 [/hearing/i,'crab counterclerk'],
 [/rug|furniture|print|mouse|planter/i,'home house housing workshop decor'],
 [/riverwalk/i,'fishing rod'],
 [/errands/i,'shortcuts stops'],
 [/stamp/i,'post moth companion'],
 [/pip.s post/i,'mail letter'],
 [/trail map|field walk|inkwood|sketchbook|briar hollow|riverwalk/i,'explore exploration places'],
] as const;
const simplify=(s:string)=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
export function pageMatch(label:string,query:string){
 const name=simplify(label);
 const aliases=subjects.filter(([match])=>match.test(label)).map(([,words])=>words).join(' ');
 const words=simplify(query).split(' ');
 if(words.every(w=>name.includes(w)))return 2;
 return words.every(w=>name.includes(w)||aliases.includes(w))?1:0;
}

export function journalFinder(body:HTMLElement){
 const root=document.createElement('div'),toggle=document.createElement('button');
 toggle.type='button';toggle.textContent='Find a page';
 toggle.setAttribute('aria-expanded','false');
 root.append(toggle);
 const close=()=>{
  root.replaceChildren(toggle);
  root.classList.remove('finding');
  toggle.textContent='Find a page';
  toggle.setAttribute('aria-expanded','false');
 };
 toggle.onclick=()=>{
  if(root.classList.contains('finding')){close();return;}
  const box=document.createElement('div'),results=document.createElement('div');
  box.className='journal-finder';
  const search=document.createElement('input');
  search.type='search';search.placeholder='Garden, home, skills…';
  search.setAttribute('aria-label','Search journal pages');search.autocomplete='off';
  search.maxLength=54;
  const note=document.createElement('p');
  note.setAttribute('role','status');
  const index=()=>{
   const targets=[...body.querySelectorAll<HTMLElement>('h3,summary,button')]
    .filter(el=>!el.closest('.personal-tool-switch,[hidden],[aria-hidden="true"],[inert]')&&
     !(el.tagName==='SUMMARY'?el.parentElement?.parentElement:el.parentElement)?.closest('details')&&
     !el.matches(':disabled')&&el.getClientRects().length);
   const seen=new Set<string>();
   const pages=targets.map(el=>{
    const name=el.textContent?.trim().replace(/\s+/g,' ')||'';
    return {el,name,rank:pageMatch(name,search.value)};
   }).filter(({rank,name})=>rank&&name&&!seen.has(name)&&seen.add(name)).sort((a,b)=>b.rank-a.rank);
   results.replaceChildren();
   note.textContent=pages.length?pages.length+' '+(pages.length===1?'page':'pages')+' · Jump to a note.':'No such page. The index denies everything.';
   for(const {el,name} of pages){
    const link=document.createElement('button');
    link.type='button';link.textContent=name;
    link.onclick=()=>{
     if(!body.contains(el)||el.matches(':disabled')||!el.getClientRects().length){index();search.focus();return;}
     close();
     if(el.tagName==='SUMMARY'&&el.parentElement instanceof HTMLDetailsElement)el.parentElement.open=true;
     if(el.tagName==='H3')el.tabIndex=-1;
     el.classList.add('journal-found');
     el.addEventListener('blur',()=>el.classList.remove('journal-found'),{once:true});
     el.focus({preventScroll:true});el.scrollIntoView({block:'center',behavior:'instant'});
    };
    results.append(link);
   }
  };
  root.classList.add('finding');
  toggle.textContent='Close index';toggle.setAttribute('aria-expanded','true');
  search.oninput=index;
  search.onkeydown=e=>{
   if(e.isComposing)return;
   if(e.key==='Enter'){e.preventDefault();results.querySelector('button')?.focus();}
  };
  box.onkeydown=e=>{
   if(e.key==='Escape'&&!e.isComposing){e.preventDefault();e.stopPropagation();close();toggle.focus();}
  };
  box.append(search,note,results);root.append(box);index();search.focus();
 };
 return root;
}
