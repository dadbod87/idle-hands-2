import {surveyBearing,surveySheets} from '../game/ledgerwick-survey.ts';
import type {Point} from '../game/world.ts';

// Original single-ink cuts for the twelve proof prints.
const cuts=[
 'M7 14h23v6a11 10 0 0 1-22 0ZM30 16h4q6 6-5 8M6 33h27M14 5q-4 3 0 6M21 5q-4 3 0 6M23 14l-4 5 4 3-4 7',
 'M7 9h6m-3 0 3 23M17 7h7m-3 0-1 27M28 10h6m-3 0-4 22',
 'M20 6a14 14 0 1 0 .01 0M20 6v28M6 20h28M10 10l20 20M30 10 10 30',
 'M20 12v22M6 19h28l-6-4m6 4-6 4M15 32h10M15 15l-4-7 8 4 3-5 6 3-4 2-1 3Z',
 'M10 17a7 7 0 1 0 0-14 7 7 0 1 0 0 14M15 15l17 17m-7-7 4-4m0 8 4-4',
 'M5 19l15 6 15-6-7 11H12ZM11 21l8-14 11 14M19 8v16M7 34h26',
 'M7 28h26l-5-7v-5a8 8 0 0 0-16 0v5ZM17 31q3 5 6 0M20 5v3',
 'M20 12C8 12 16 20 9 24Q6 35 20 35Q34 35 31 24C24 20 32 12 20 12ZM20 12l3-8M21 10Q15 1 9 7q4 5 12 3',
 'M11 12h18l-3 20H14ZM8 12l12-7 12 7M20 18q-8 10 0 10t0-10M13 35h14',
 'M20 15Q0 0 7 21l7 2q-9 13 6 5 15 5 6-5l7-2Q40 0 20 15ZM20 15v15m0-15-4-7m4 7 4-7',
 'M17 32 12 9M22 33l4-23M7 34h26M17 27 8 19m15 8 9-10M11 6l2 10m14-9-2 10',
 'M23 5 9 23h10l-2 12 15-20H21ZM8 8l4 5m18 14 4 5'
];
export type SurveyPin={sector?:number;set:(sector?:number)=>void};
export function surveyBook(marks:Set<string>,point:Point|undefined,focus:(sector?:number)=>void,pin?:SurveyPin){
 const sheets=surveySheets(marks),earned=sheets.filter(s=>s.print).length;
 const book=document.createElement('details'),title=document.createElement('summary');
 title.textContent='Cartographer’s prints · '+earned+' / 12';
 title.style.cssText='cursor:pointer;padding:10px 0;font-weight:bold';
 const intro=document.createElement('p');
 intro.textContent=earned===12?'Master cartographer · Every corner of Ledgerwick is inked.':'Fill a sheet of 16 sectors to uncover its print and a local tale. Choose a sheet to find a gap.';
 const grid=document.createElement('div');
 grid.style.cssText='display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px';
 const note=document.createElement('p');note.setAttribute('role','status');note.style.marginTop='10px';
 book.append(title,intro,grid,note);
 const track=document.createElement('button');
 track.type='button';track.hidden=true;track.style.minHeight='44px';
 if(pin)book.append(track);
 const buttons:HTMLButtonElement[]=[];
 function choose(i:number){
  const s=sheets[i],bearing=point&&surveyBearing(s.missing,point);
  for(const [n,b] of buttons.entries()){
   b.setAttribute('aria-pressed',String(i===n));
   b.style.borderColor=i===n?'#b36121':'#907b54';
   b.style.outline=i===n?'2px solid #b36121':'none';
  }
  note.textContent=s.print?s.print.name+' · '+s.print.story:bearing?
   'Look '+bearing.direction+' toward '+bearing.grid+'. Explore near the outlined square, then reopen the Atlas.':
   'Return outdoors in Ledgerwick for a bearing.';
  if(pin){
   track.hidden=!bearing;
   if(bearing){
    track.textContent='Track '+bearing.grid+' on foot';
    track.onclick=()=>pin.set(bearing.sector);
   }
  }
  focus(bearing?.sector);
 }
 for(const s of sheets){
  const b=document.createElement('button');b.type='button';
  b.style.cssText='padding:4px 0;min-width:0;min-height:46px;border:1px solid #907b54;border-radius:6px;color:#fbe2aa;background:#233f45;font:bold 13px Georgia';
  const tag='Sheet '+(s.index+1)+' · '+(s.print?.name??s.count+' of 16 sectors');
  b.title=tag;b.setAttribute('aria-label',tag);
  if(s.print)b.innerHTML='<svg aria-hidden="true" viewBox="0 0 40 40" height="37" width="37" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+cuts[s.index]+'"/></svg>';
  else b.textContent=s.count+' / 16';
  b.onclick=()=>choose(s.index);grid.append(b);buttons.push(b);
 }
 book.ontoggle=()=>{
  if(!book.open){focus();return;}
  const missing=sheets.flatMap(s=>s.missing);
  const closest=point&&surveyBearing(missing,point);
  choose(closest?sheets.find(s=>s.missing.includes(closest.sector))!.index:0);
 };
 return book;
}
