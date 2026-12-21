import {bestiary} from '../game/inkwood-bestiary.ts';
import {drawLeaf} from '../art/inkwood-bestiary.ts';
import './inkwood-bestiary.css';

export function bestiaryLink(body:HTMLElement,store:Pick<Storage,'getItem'|'setItem'>,open:(title:string)=>void){
 const book=bestiary(store);
 if(!book)return;
 const {leaves,count,bag,worn}=book;
 const button=(parent:HTMLElement,name:string,act:()=>void)=>{
  const b=document.createElement('button');
  b.type='button';b.textContent=name;b.onclick=act;parent.append(b);return b;
 };
 const link=button(body,'Inkwood bestiary · '+count+' / '+leaves.length,()=>{
  open('Inkwood bestiary');
  const page=document.createElement('section');
  page.className='wild-book';
  const nav=document.createElement('div'),card=document.createElement('div');
  const prev=button(nav,'‹ Previous',()=>show(index-1));
  const counter=document.createElement('strong');
  nav.append(counter);
  const next=button(nav,'Next ›',()=>show(index+1));
  const art=document.createElement('canvas');art.width=600;art.height=308;
  art.setAttribute('aria-hidden','true');
  const area=document.createElement('div');
  area.setAttribute('aria-live','polite');area.setAttribute('aria-atomic','true');
  const label=document.createElement('small'),title=document.createElement('h3');
  const note=document.createElement('p'),use=document.createElement('p');
  area.append(label,title,note,use);
  card.append(art,area);
  page.append(nav,card);body.append(page);
  let index=0;
  function show(i:number){
   index=(i+leaves.length)%leaves.length;
   const leaf=leaves[index];
   counter.textContent=(index+1)+' / '+leaves.length;
   label.textContent=(leaf.seen?'Recorded':'Clue')+' · '+leaf.habitat;
   title.textContent=leaf.title;note.textContent=leaf.note;use.textContent=leaf.use;
   const c=art.getContext('2d');if(c){c.clearRect(0,0,600,308);drawLeaf(c,leaf,bag,worn);}
  }
  page.onkeydown=e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();(e.key==='ArrowLeft'?prev:next).click();
   }
  };
  show(0);next.focus({preventScroll:true});
 });
 link.className='destination';
}
