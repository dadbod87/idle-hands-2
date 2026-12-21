import './water-press.css';

// A dry run lives only in this panel. The last stroke settles the existing
// blank through the same revision check and lock as an idle collection.
export function waterPress(finish:()=>void,sound:(cue:'bell'|'thud')=>void){
 const box=document.createElement('section');
 box.className='water-press';
 box.setAttribute('aria-label','Water press');
 const strokes=[{part:'Collar',target:2},{part:'Breastplate',target:5},{part:'Belt',target:3}];
 let index=0;
 const heading=document.createElement('strong');
 heading.textContent='Water press';
 const hint=document.createElement('span');
 hint.textContent='Match the pressure to finish now, or let the smith work.';
 const drawing=document.createElement('div');
 drawing.className='press-jig';
 const vest=document.createElement('img');
 vest.src='/art/pumpworks/riveted-vest.svg';vest.alt='';
 drawing.append(vest);
 const studs=strokes.map(()=>{
  const stud=document.createElement('i');
  drawing.append(stud);return stud;
 });
 const gauge=document.createElement('label');
 const feedback=document.createElement('span');
 feedback.setAttribute('aria-live','polite');
 const valve=document.createElement('input');
 valve.type='range';valve.min='1';valve.max='6';valve.step='1';valve.value='1';
 valve.setAttribute('aria-label','Water pressure');
 const marks=document.createElement('span');
 marks.className='pressure-marks';marks.setAttribute('aria-hidden','true');
 const scale=Array.from({length:6},(_,i)=>{
  const tick=document.createElement('b');tick.textContent=String(i+1);
  tick.onclick=e=>{
   e.preventDefault();
   if(valve.disabled)return;
   valve.value=String(i+1);paint();valve.focus({preventScroll:true});
  };
  marks.append(tick);return tick;
 });
 gauge.append(feedback,marks,valve);
 const strike=document.createElement('button');
 strike.type='button';
 const paint=()=>{
  const {part,target}=strokes[index];
  const value=valve.valueAsNumber;
  const ready=value===target;
  feedback.textContent=part+' · '+(ready?'Set at '+target:(value<target?'Raise to ':'Lower to ')+target);
  valve.setAttribute('aria-valuetext',value+' of 6. '+part+' needs '+target+'.');
  scale.forEach((tick,i)=>tick.classList.toggle('required',i+1===target));
  studs.forEach((stud,i)=>{stud.className=i<index?'set':i===index?'next':'';});
  strike.textContent=index===2?'Rivet and equip':'Set rivet '+(index+1)+' of 3';
  strike.disabled=!ready;
 };
 valve.oninput=paint;
 strike.onclick=()=>{
  if(index>=strokes.length||valve.valueAsNumber!==strokes[index].target)return;
  strike.disabled=true;
  if(++index===strokes.length){valve.disabled=true;finish();return;}
  sound(index===1?'bell':'thud');
  paint();
  valve.focus({preventScroll:true});
 };
 box.append(heading,hint,drawing,gauge,strike);
 paint();
 return box;
}
