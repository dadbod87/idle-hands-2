import type {GearCue} from '../audio/clock-gears.ts';
import {paintClock} from '../art/inkwood-clock.ts';
import {clockKey,fitClock,meshed,readClock,wheels,type Clock} from '../game/inkwood-clock.ts';
import {readSketches,sightings,animals} from '../game/inkwood-wildlife.ts';
import {skillLevel} from '../game/workshop.ts';

type Host={
 storage:Pick<Storage,'getItem'|'setItem'>;body:HTMLElement;
 open:(title:string)=>void;atBench:()=>boolean;walk:()=>void;
 sound:(cue:GearCue)=>void;making:()=>number;minute:()=>number;changed:()=>void;
};
export function clockLink(h:Host){
 const pages=readSketches(h.storage)?.pages;
 if(!pages?.length)return;
 const button=(text:string,action:()=>void,parent=h.body)=>{
  const b=document.createElement('button');
  b.type='button';b.className='destination moonpool-action';b.textContent=text;
  b.onclick=action;parent.append(b);return b;
 };
 if(!h.atBench()){button('Walk to the bench for the Inkwood clock',h.walk);return;}
 button(readClock(h.storage)?'Refit the Inkwood clock':'Make an Inkwood clock',()=>{
  if(!h.atBench())return;
  h.open('Inkwood clock');
  let prior:string|null;
  try{prior=h.storage.getItem(clockKey);}catch{h.body.append('Storage unavailable. Try again.');return;}
  const current=readClock(h.storage);
  const draft:Clock=current??{carving:pages[0],inlaid:false};
  const built=!!current||prior==='stored';
  let first=built?3:2,second=4;
  const art=document.createElement('canvas');
  art.width=320;art.height=424;
  art.setAttribute('role','img');
  art.className='clock-case';
  const caption=document.createElement('p');
  caption.textContent='Your sketch stays in the book. The wood came from a much larger clock.';
  const choices=document.createElement('div');
  choices.className='clock-choices';
  const hint=document.createElement('p');
  hint.textContent='Tap the gears. Aim for 12 minute-hand turns per hour-hand turn.';
  const gears=document.createElement('div');
  gears.className='clock-choices';
  const result=document.createElement('p');result.setAttribute('role','status');
  const work=document.createElement('div');
  work.className='clock-bench';work.append(art,choices,hint,gears,result);
  h.body.append(work);
  const subjects=pages.map(id=>button(sightings[id].name,()=>{draft.carving=id;paint();},choices));
  const inlay=button('Jade inlay',()=>{draft.inlaid=!draft.inlaid;paint();},choices);
  if(skillLevel(h.making())<2&&pages.length<animals.length){
   inlay.disabled=true;inlay.textContent='Jade inlay · Making 2 or all three sketches';
  }
  const next=(v:number)=>wheels[(wheels.findIndex(n=>n===v)+1)%wheels.length];
  function turn(){paint();h.sound(meshed(first,second)?'gear-mesh':'gear-click');}
  const a=button('',()=>{first=next(first);turn();},gears);
  const b=button('',()=>{second=next(second);turn();},gears);
  function save(model:Clock|null){
   if(!h.atBench()||!fitClock(h.storage,prior,model,h.making(),first,second)){
    result.textContent='Could not save. Reopen the bench to check your clock and sketches.';return;
   }
   prior=model?model.carving+'/'+(model.inlaid?'inlay':'pine'):'stored';
   putAway.hidden=!model;h.changed();
   result.textContent=model?'Installed beside the finishing rack. Keeps town time in five-minute steps.':'Packed away. The gears stay fitted.';
  }
  const fit=button('Fit beside the finishing rack',()=>save(draft));
  const putAway=button('Put the clock away',()=>save(null));putAway.hidden=!current;
  function paint(){
   const c=art.getContext('2d');if(c)paintClock(c,draft,h.minute());
   art.setAttribute('aria-label',sightings[draft.carving].name+' clock in '+(draft.inlaid?'jade and pine':'pine'));
   subjects.forEach((el,i)=>el.setAttribute('aria-pressed',String(draft.carving===pages![i])));
   inlay.setAttribute('aria-pressed',String(draft.inlaid));
   for(const [el,n,label] of [[a,first,'First'],[b,second,'Second']] as const){
    if(el.getAttribute('aria-label')===label+' gear ×'+n)continue;
    el.setAttribute('aria-label',label+' gear ×'+n);
    el.textContent='×'+n;
    const wheel=document.createElement('span');wheel.className='clock-wheel';
    wheel.style.transform='rotate('+n*19+'deg) scale('+(.66+n/16)+')';
    el.prepend(wheel);
   }
   fit.disabled=!meshed(first,second);
   const turns=first*second;
   result.textContent=turns+' / 12 turns · '+(turns===12?'A perfect fit. The snail is exactly on time.':
    turns<12?'Too few. The hour hand is racing to lunch.':'Too many. The hour hand has stopped for tea.');
  }
  h.body.append(caption);paint();
 });
}
