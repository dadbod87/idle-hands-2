import {tradeBadge} from '../art/trade-badge.ts';
import {tradeDeeds} from '../game/title-office.ts';
import {reviewTitle} from './title-office.ts';
import {tradeLesson,type FieldTrade,type FieldTradePractice} from '../game/trade-practice.ts';

export function tradePracticeGuide(trade:FieldTrade,state:FieldTradePractice|undefined,garments=0){
 const lesson=tradeLesson(trade,state,garments);
 const root=document.createElement('details');
 root.className='practice-guide';
 const summary=document.createElement('summary');
 const label=trade==='tailoring'?'Tailoring':'Smithing';
 summary.textContent=label+' · '+(lesson.remaining?
  lesson.remaining+(lesson.remaining===1?' mark':' marks')+' to next level':'Mastered');
 const hint=document.createElement('p');
 hint.textContent=lesson.hint;
 root.append(summary,hint);
 if(lesson.remaining){
  const note=document.createElement('p');
  note.textContent='Each repeat technique earns one mark every six hours. You can still do the work in between.';
  root.append(note);
 }
 if(lesson.repeats.length){
  const list=document.createElement('ul');
  const format=new Intl.DateTimeFormat(undefined,{weekday:'short',hour:'numeric',minute:'2-digit'});
  for(const row of lesson.repeats){
   const item=document.createElement('li');
   const time=document.createElement('time');
   // Round up so the displayed minute never promises credit too early.
   const date=new Date(Math.ceil(row.readyAt/60000)*60000);
   if(!Number.isFinite(date.getTime()))continue;
   time.dateTime=date.toISOString();
   time.textContent=format.format(date);
   item.append(row.name+' · earns a mark again from ',time);
   list.append(item);
  }
  root.append(list);
 }
 return root;
}

export function tradeTitles(body:HTMLElement,practice:FieldTradePractice|undefined,garments=0){
 const list=document.createElement('section');
 list.className='trade-titles';
 const heading=document.createElement('h3');
 heading.textContent='Trade titles';
 list.append(heading);
 const rows=tradeDeeds({smithing:practice?.smithing??0,tailoring:(practice?.tailoring??0)+garments});
 for(const row of rows){
  const button=document.createElement('button');
  button.type='button';
  button.dataset.tradeTitle=row.id;
  const name=document.createElement('strong');
  name.textContent=row.name;
  const progress=document.createElement('span');
  progress.textContent=row.earned?'Ready to wear':row.goals.map(g=>g.label+' '+g.have+'/'+g.need).join(' · ');
  const badge=tradeBadge(row.id,row.earned);
  if(badge)button.append(badge);
  button.append(name,progress);
  button.onclick=()=>{if(button.isConnected)reviewTitle(body,row.id);};
  list.append(button);
 }
 return list;
}
