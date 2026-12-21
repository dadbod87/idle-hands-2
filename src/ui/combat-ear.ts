import type {WorldSounds} from '../audio/world-sounds.ts';

const signals=[
 ['lunge','Hopper lunge','A low rising croak. Step to one side of the long mark.'],
 ['double-croak','Second rush','Two short croaks. Cross the new lane. The splash comes next.'],
 ['splash','Hopper splash','A wet hiss. Keep moving until both feet leave the circle.'],
 ['briar-rustle','Bailiff rush','Leaves rustle as his shoulders drop. Dodge across the lane.'],
 ['sweep','Paw sweep','Two swishes. Circle behind the paw or move beyond the fan.'],
 ['opening','Counter ready','Two rising notes. Get in reach and hit during the opening.'],
 ['counter','Counter landed','A falling thump confirms your hit. The complaint is already in the mail.'],
] as const;

export function combatEar(effects:WorldSounds){
 const root=document.createElement('details');
 root.className='combat-ear';
 const title=document.createElement('summary');
 title.textContent='Learn combat sounds';
 const help=document.createElement('p');
 help.textContent='Choose a cue to read its meaning. With effects on, you’ll also hear it at your current volume.';
 const actions=document.createElement('div');
 const note=document.createElement('p');
 note.setAttribute('aria-live','polite');
 const quiz=document.createElement('button'),again=document.createElement('button'),end=document.createElement('button');
 quiz.textContent='Test my ear';
 again.textContent='Hear it again';end.textContent='End practice';
 for(const button of [quiz,again,end])button.type='button';
 let target=-1,last=-1,score=0,tries=0;
 const controls=signals.map(([sound,label,tip],i)=>{
  const button=document.createElement('button');
  button.type='button';button.textContent=label;
  button.onclick=()=>{
   if(target===-1){
    const played=effects.play(sound);
    note.textContent=tip+(played?'':quiet());
    return;
   }
   const [_,name,hint]=signals[target]!;
   const correct=i===target;
   if(correct)score++;
   tries++;
   note.textContent=(correct?'Correct! ':'That was '+name+'. ')+hint+' · '+score+' of '+tries;
   target=-1;paint();
  };
  actions.append(button);
  return button;
 });
 function quiet(){
  return !effects.enabled?' Turn on effects to listen.':!effects.volume?' Raise Effects volume.':
   !effects.level('combat')?' Raise Combat and warnings under Fine-tune sound effects.':' Sound unavailable.';
 }
 function paint(){
  quiz.hidden=target!==-1;
  quiz.textContent=tries?'Next sound':'Test my ear';
  again.hidden=target===-1;
  end.hidden=target===-1&&!tries;
  for(const control of controls)control.classList.toggle('guess',target!==-1);
 }
 function ask(index:number){
  if(!effects.play(signals[index]![0])){
   note.textContent='Practice paused.'+quiet();
   target=-1;paint();return;
  }
  last=target=index;
  note.textContent='Which sound did you hear?';
  paint();
 }
 quiz.onclick=()=>{
  const pick=Math.floor(Math.random()*(signals.length-(last<0?0:1)));
  ask(last>=0&&pick>=last?pick+1:pick);
 };
 again.onclick=()=>{if(target>=0)ask(target);};
 function reset(){
  target=last=-1;score=tries=0;note.textContent='';paint();
 }
 end.onclick=reset;
 root.ontoggle=()=>{if(!root.open)reset();};
 root.append(title,help,actions,note,quiz,again,end);
 paint();
 return root;
}
