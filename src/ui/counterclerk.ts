import type {EncounterActor} from '../phaser/EncounterActor.ts';
import {stampPortrait} from '../art/tiny-tea.ts';
import {readRound} from '../game/tiny-tea.ts';
import {drawDocket,pearlPrize} from '../art/counterclerk.ts';
import {awardCap,capState,changeCap,lastTurn,type Shift,awardPearl,land,outcome,pearlEarned,qualified,startDuel,stones,warning,type Stone} from '../game/counterclerk.ts';
import type {CaveCue} from '../audio/moonpool.ts';
import {gameMotion} from './motion-preference.ts';

type Court={actor:()=>EncounterActor;storage:Pick<Storage,'getItem'|'setItem'>;body:HTMLElement;open:(title:string)=>void;
 sound:(cue:CaveCue)=>void;bench:()=>void;refresh:()=>void};
export function clerkInvite(h:Court){
 if(!qualified(h.storage))return;
 const b=document.createElement('button');b.type='button';b.className='destination moonpool-action';
 b.dataset.clerkInvite='';b.textContent=pearlEarned(h.storage)?'Rematch the Counterclerk':'Challenge the Counterclerk';
 b.onclick=()=>contest(h,Math.random()<.5);h.body.append(b);
 if(pearlEarned(h.storage))nightButton(h,h.body);
}
function nightButton(h:Court,parent:HTMLElement){
 const night=document.createElement('button');night.type='button';night.className='destination moonpool-action';
 night.textContent=capState(h.storage)?'Night court · One heart':'Night court · Earn Stamp’s deputy cap';
 night.onclick=()=>contest(h,Math.random()<.5,Math.random()<.5?1:2);
 parent.append(night);
}
function contest(h:Court,reverse:boolean,shift:Shift=0){
 h.open(shift?'Night court':'The Counterclerk');
 const box=document.createElement('section');box.className='counterclerk';
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=552;
 canvas.setAttribute('role','img');canvas.setAttribute('aria-label','A crowned crab watches three stepping stones in the moon pool.');
 const c=canvas.getContext('2d')!;
 const score=document.createElement('strong'),hint=document.createElement('p'),feedback=document.createElement('p');
 const choices=document.createElement('div');choices.className='clerk-choices';
 const forecast=document.createElement('div');forecast.className='clerk-forecast';
 const report=document.createElement('div');report.setAttribute('role','status');report.append(score,feedback);
 const guide=document.createElement('details'),summary=document.createElement('summary');
 guide.className='clerk-help';summary.textContent='How to play · tap a stone or press 1–3';
 guide.append(summary,hint);
 box.append(canvas,report,choices,forecast,guide);h.body.append(box);
 const action=(title:string,act:()=>void,parent:HTMLElement)=>{
  const b=document.createElement('button');b.type='button';b.className='destination moonpool-action';
  b.textContent=title;b.onclick=act;parent.append(b);return b;
 };
 let duel=startDuel(reverse,shift),busy=false;
 const route:Stone[]=[];
 const buttons=stones.map((name,i)=>action(name,()=>step(i as Stone),choices));
 // Map the painted stone footprints at any device scale. Native click
 // cancels on touch scroll. The regular buttons remain available at all sizes.
 const stoneAt=(event:MouseEvent)=>{
  const rect=canvas.getBoundingClientRect();
  const x=(event.clientX-rect.left)*540/rect.width;
  const y=(event.clientY-rect.top)*276/rect.height;
  return stones.findIndex((_,i)=>Math.abs(x-(90+180*i))<=83&&y>=171&&y<=261);
 };
 canvas.onmousemove=e=>{
  const target=buttons[stoneAt(e)];
  canvas.style.cursor=target?(target.disabled?'not-allowed':'pointer'):'';
 };
 function pick(i:number){
  if(busy||!choices.isConnected||!buttons[i])return;
  if(buttons[i].disabled){
   feedback.textContent='Too far. Rest without leaping to recharge.';return;
  }
  buttons[i].focus({preventScroll:true});buttons[i].click();
 }
 canvas.onclick=e=>pick(stoneAt(e));
 box.onkeydown=e=>{
  if(!choices.isConnected||e.altKey||e.metaKey||e.ctrlKey||e.isComposing||!['1','2','3'].includes(e.key))return;
  e.preventDefault();if(!e.repeat)pick(Number(e.key)-1);
 };
 buttons.forEach((b,i)=>b.setAttribute('aria-keyshortcuts',String(i+1)));
 const actor=h.actor();
 const reduced=gameMotion();
 const paint=(text:string)=>{
  drawDocket(c,duel,0,undefined,actor);
  const wave=warning(duel);
  feedback.textContent=text;
  if(!wave){
   choices.remove();forecast.remove();guide.replaceWith(hint);
   canvas.onmousemove=null;canvas.onclick=null;canvas.style.cursor='';box.onkeydown=null;
   const won=outcome(duel)==='won';
   if(shift){
    score.textContent=won?'Deputy appointed!':'Hearing adjourned';
    feedback.textContent=won?'“The hat comes with a salary of two crumbs a year. Before tax.”':
     duel.hearts?'All four safe moons must reach the seals.':'One pinch ends the night shift. Your pearl is safe.';
    const file=()=>{
     if(!awardCap(h.storage,reverse,route,shift)){
      hint.textContent='The clerk could not file the cap. Check storage and retry.';return false;
     }
     h.refresh();
     stampPortrait(c,readRound(h.storage)?.bag??null,true);
     canvas.setAttribute('aria-label','Stamp models the deputy cap over the mailbag.');
     hint.textContent='Change Stamp’s deputy cap in the Journal. The mailbag stays the same.';
     if(capState(h.storage)==='stored'){
      const wear=action('Give Stamp the deputy cap',()=>{
       if(!changeCap(h.storage,'stored')){hint.textContent='Reopen the Journal to check the cap.';return;}
       h.refresh();wear.disabled=true;wear.textContent='Deputy cap fitted';
       h.sound('paper-wings');
      },box);
     }
     return true;
    };
    if(won&&!file()){
     const retry=action('Retry filing',()=>{if(file())retry.remove();},box);
    }
    if(!won)hint.textContent='Read the next tide. Rest on an adjacent stone before a long leap.';
    action('Retry this tide',()=>contest(h,reverse,shift),box);
    action('Change the tide',()=>contest(h,!reverse,shift===1?2:1),box);
    box.querySelector('button')?.focus({preventScroll:true});return;
   }
   const earned=won&&awardPearl(h.storage,reverse,route);
   score.textContent=won?'Appeal upheld!':'Office closed';
   feedback.textContent=won?'He places a pearl on the counter. “Keep the receipt. It’s my lunch.”':
    duel.hearts?'The tide took your paperwork. The clerk seems relieved.':'Three pinches. He files you under “squeaky.”';
   hint.textContent=earned?'Clerk’s pearl unlocked. Fit it to the Moonpool lamp at your bench. Your current lamp stays as it was.':
    won?'The finish could not be saved. Check storage and try the filing again.':'Your mica and your letter are safe. Try a different route.';
   if(earned){
    pearlPrize(c);
    canvas.setAttribute('aria-label','A pearl in a velvet-lined shell rests on the middle stone.');
    h.refresh();action('Fit the pearl at the work bench',h.bench,box);nightButton(h,box);
   }else if(won){
    action('Retry filing',()=>{if(awardPearl(h.storage,reverse,route))h.bench();},box);
   }
   action('Try the other tide',()=>contest(h,!reverse),box);
   box.querySelector('button')?.focus({preventScroll:true});return;
  }
  score.textContent=duel.shells+(duel.shells===1?' seal':' seals')+' · '+duel.hearts+(duel.hearts===1?' heart':' hearts')+' · Tide '+(duel.turn+1)+'/'+lastTurn(duel);
  const next=warning(duel,1);
  forecast.textContent=next?
   'Next tide · '+(next.claws.includes(next.moon)?'Moon trapped':stones[next.moon]+' moon')+' · '+next.claws.map(s=>stones[s]).join(' + ')+' claw'+(next.claws.length===1?'':'s'):
   'Final tide · The office closes after this move.';
  buttons.forEach((b,i)=>{
   const side=i as Stone,leap=Math.abs(i-duel.stone)>1;
   const danger=wave.claws.includes(side),shine=wave.moon===side;
   b.dataset.intent=danger?'claw':shine?'moon':'rest';
   b.textContent=stones[i]+'\n'+(danger?'Claw':shine?'Moon':'Rest')+(leap?(duel.dash?'\nLeap':'\nToo far'):'');
   b.disabled=leap&&!duel.dash;
  });
  const stance='Mirror on '+stones[duel.stone]+'. '+(duel.dash?'Leap ready.':'Leap spent.');
  canvas.setAttribute('aria-label',stance+' '+buttons.map(b=>b.textContent?.replaceAll('\n',' ')).join('. '));
  hint.textContent=stance+' Tap a stone or press 1–3. Land on a gold moon to crack a seal. Red claws take a heart, even on a moon. Rest without leaping to recharge.';
  summary.textContent=(duel.dash?'Leap ready':'Leap spent')+' · How to play';
 };
 function step(dest:Stone){
  if(busy||!box.isConnected||!box.closest('dialog[open]'))return;
  const move=land(duel,dest);if(!move)return;
  busy=true;
  const start=performance.now();
  let sounded=false;
  const cue=outcome(move.next)==='won'?'appeal-upheld':move.result==='reflected'?'wax-crack':move.result==='pinched'?'claw-snap':'stone-step';
  function frame(){
   if(!box.isConnected||!box.closest('dialog[open]')||!move)return;
   const t=reduced.matches?1:Math.min(1,(performance.now()-start)/440);
   if(!sounded&&t>=(move.result==='reflected'?.71:.52)){
    sounded=true;h.sound(cue);
   }
   if(t<1){drawDocket(c,duel,t,dest,actor);requestAnimationFrame(frame);return;}
   const leap=Math.abs(dest-duel.stone)>1;
   duel=move.next;route.push(dest);busy=false;
   paint(move.result==='reflected'?'A wax seal cracks.':move.result==='pinched'?'Pinched! One heart lost.':leap?'Clear across. Leap spent.':'Safe footing. Leap ready.');
  }
  frame();
 }
 paint(shift?'One heart. Catch all four safe moons in six tides.':'“Appeals in triplicate. You appear to be alone.”');
 buttons[0].focus({preventScroll:true});
}
