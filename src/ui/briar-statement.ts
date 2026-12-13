import {BriarStatement,statements} from '../game/briar-statement.ts';

export function witnessSection(host:HTMLElement,person:string,book:BriarStatement,owner:string,afterAnswer?:()=>void){
 if(person!=='courier'&&person!=='clerk'&&person!=='caretaker')return;
 const choice=book.read(owner);
 if(!choice&&person!=='courier')return;
 const section=document.createElement('section');
 section.className='journal-ready-return';
 const heading=document.createElement('h3');
 heading.textContent='The incident at Briar Hollow';
 const line=document.createElement('p');
 line.textContent=choice?choice[person]:'Pip unfolds a damp form. “For the record, what exactly happened out there?”';
 section.append(heading,line);
 if(!choice){
  const answers=document.createElement('div');
  for(const option of statements){
   const button=document.createElement('button');
   button.type='button';button.className='destination';button.textContent=option.answer;
   button.onclick=()=>{
    if(!section.isConnected||!book.answer(owner,option))return;
    answers.remove();
    line.textContent=option.courier;
    line.tabIndex=-1;line.focus();afterAnswer?.();
   };
   answers.append(button);
  }
  section.append(answers);
 }
 host.append(section);
}
