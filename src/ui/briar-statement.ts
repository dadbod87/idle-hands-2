import {BriarStatement,statements} from '../game/briar-statement.ts';

function postscript(host:HTMLElement,book:BriarStatement,owner:string){
 const note=book.followUp(owner);
 if(!note)return;
 const text=document.createElement('p');
 text.textContent=(note.done?'Postscript · ':'Optional · ')+note.line;
 host.append(text);
}

export function witnessSection(host:HTMLElement,person:string,book:BriarStatement,owner:string,afterAnswer?:()=>void){
 if(person!=='courier'&&person!=='clerk'&&person!=='caretaker')return;
 const choice=book.read(owner);
 if(!choice&&person!=='courier')return;
 if(!afterAnswer)book.visit(owner,person);
 const section=document.createElement('section');
 section.className='journal-ready-return';
 const heading=document.createElement('h3');
 heading.textContent='The incident at Briar Hollow';
 const line=document.createElement('p');
 line.textContent=choice?choice[person]:'Pip unfolds a damp form. “For the record, what exactly happened out there?”';
 section.append(heading,line);
 const update=()=>{
  if(afterAnswer)return;
  const file=book.caseFile(owner);
  if(!file)return;
  const status=document.createElement('p');
  status.textContent=file.line;
  if(file.done)heading.textContent='Case closed · The People v. Your Shoes';
  section.append(status);
  postscript(section,book,owner);
 };
 if(choice)update();
 if(!choice){
  const answers=document.createElement('div');
  for(const option of statements){
   const button=document.createElement('button');
   button.type='button';button.className='destination';button.textContent=option.answer;
   button.onclick=()=>{
    if(!section.isConnected||!book.answer(owner,option))return;
    answers.remove();update();
    line.textContent=option.courier;
    line.tabIndex=-1;line.focus();afterAnswer?.();
   };
   answers.append(button);
  }
  section.append(answers);
 }
 host.append(section);
}


export function caseJournal(host:HTMLElement,book:BriarStatement,owner:string,walk?:(id:string)=>void){
 const file=book.caseFile(owner);
 if(!file)return;
 const heading=document.createElement('h4'),line=document.createElement('p');
 heading.textContent=file.done?'The People v. Your Shoes · Case closed':'The People v. Your Shoes';
 line.textContent=file.line;
 host.append(heading,line);
 postscript(host,book,owner);
 for(const id of file.stops){
  if(!walk)break;
  const button=document.createElement('button');
  button.type='button';
  button.className='destination';
  button.textContent='Walk to '+(id==='clerk'?'Marlow':id==='caretaker'?'Jun':'Pip');
  button.onclick=()=>{if(host.isConnected&&book.caseFile(owner)?.stops.some(stop=>stop===id))walk(id);};
  host.append(button);
 }
}
