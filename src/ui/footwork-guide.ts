import {FIELD_WEAPONS} from '../game/field-weapons.ts';
import {BRIAR_HOLLOW,BRIAR_PRACTICE_POST,INKWOOD_BRIAR_PATH} from '../game/briar-hollow-room.ts';
import type {BriarPracticeView} from '../game/briar-practice-protocol.ts';
import {briarStrikeInReach,canDriveBailiff} from '../game/briar-hollow.ts';
import type {Room} from '../game/world.ts';

export const safeTrailHint='You’re on the safe side. Cross the posts to spar with the Bailiff.';
export const ringHint='Dodge onto the footprints. Step close to counter.';

const choice='Dodge onto the footprints or step in and hit the clasps.';
const guardBreak='Hit the green clasps. Follow him in for the finish.';
const firstHit='Diamonds by the paws. Hit now, then follow up.';
const lastHit='One more. A gold notch queues it. Diamonds strike now.';
const singleHit='Diamonds by the paws. Land one counter.';
const closed='Guard returning. Get ready to dodge.';
const closer='Step closer before the guard comes up.';
const retry='Walk to the practice post to try again.';
const retrySweep='Walk to the wide-sweep post to try again.';
const orientation=new Set([safeTrailHint,ringHint,choice,guardBreak,firstHit,lastHit,singleHit,closed,closer,retry,retrySweep]);

// Never take the feedback line back from a print, reward or a guided walk.
export function hollowHint(current:string,inside:boolean,view:BriarPracticeView|null,now:number){
 if(!orientation.has(current))return current;
 const field=view?.field;
 if(field&&!field.health)return field.foe.variant?retrySweep:retry;
 if(!inside)return safeTrailHint;
 if(field&&now>=(field.readyAt??0)&&canDriveBailiff(field.player,field.foe,now,!!field.rematch||!!field.pairStep))return guardBreak;
 if(field&&!field.rematch&&!field.pairStep&&!field.foe.variant&&field.foe.phase==='warning'&&
    field.foe.warning?.kind==='lunge'&&field.foe.until-now>450)return choice;
 if(!field||field.foe.phase!=='opening'||now>=field.foe.until)return ringHint;
 if((field.readyAt??0)>=field.foe.until)return closed;
 if(!briarStrikeInReach(field.player,field.foe.position))return closer;
 if(field.rematch||field.pairStep)return singleHit;
 return field.foe.health<=FIELD_WEAPONS.rod.counter?lastHit:firstHit;
}

type Access={room:Room;shared:boolean;company:boolean;bridge:boolean;pumpworks:boolean;won:boolean};
type Walk={room:Room;id:string;label:string;arrival:string};
type Entry={title:string;tip:string;walk?:Walk};

export function footworkEntries(access:Access):Entry[]{
 const {room,shared,company,bridge,pumpworks,won}=access;
 const fromTown=room==='square'||room==='workshop'||room==='trail';
 const entries:Entry[]=[];
 if(shared||bridge||room===BRIAR_HOLLOW){
  if(bridge||room===BRIAR_HOLLOW){
   entries.push({
    title:won?'Briar Hollow · The appeal':'Briar Hollow · The Bailiff',
    tip:won?'Win a bout and use the practice post for a rematch. Circle the raised paw, then sidestep the rush. One counter per dodge. Win again for the final appeal, where you dodge twice per counter. The judge is also the defendant.':
     'Cross the posts when ready. When the bear lowers his shoulders, sidestep and wait for the rush to pass. Move close and hit. Or walk into his crouch, strike the green clasps and chase him down. The safe side is exempt from jury duty.',
    walk:fromTown&&!shared?{room:'trail',id:INKWOOD_BRIAR_PATH.id,label:'Walk to the Briar Hollow sign',
     arrival:'Inspect the sign to enter. Your first win earns a leaf for the workshop.'}:fromTown?{room:BRIAR_HOLLOW,id:BRIAR_PRACTICE_POST.id,label:'Walk to the safe posts',
     arrival:safeTrailHint}:undefined
   });
  }else entries.push({title:'Briar Hollow · Across the bridge',
   tip:'The bridge to Inkwood must open first. The Bailiff has agreed to wait. It was his plan for the winter anyway.',
   walk:fromTown?{room:'square',id:'bridge',label:'Walk to the bridge',arrival:'Inspect the bridge to check the crew’s progress.'}:undefined});
 }
 if(pumpworks)entries.push({
  title:'Pumpworks · Silt hopper',
  tip:'Get equipped at the survey locker. Test a swing at the bell before crossing. Sidestep a lunge, back out of a splash, then close in while the shell is open.',
  walk:fromTown?{room:'pumpworks',id:'pumpworks-locker',label:'Walk to the survey locker',
   arrival:'The locker and practice bell are on the safe bank. Cross the footbridge when ready.'}:undefined
 });
 if(company)entries.push({
  title:'South meadow · Stormhart',
  tip:'Cast, move out of your last ring and cast again. Stay inside the meadow. Shelter helps when the antlers flash gold.',
  walk:fromTown?{room:'square',id:'commons-meadow',label:'Walk to South meadow',
   arrival:'Cast and step clear of your ring. Use Shelter when the antlers flash gold.'}:undefined
 });
 return entries;
}

export function footworkGuide(access:Access,go:(walk:Walk)=>void){
 const guide=document.createElement('details');
 guide.className='guide-reference footwork-guide';
 const summary=document.createElement('summary');
 summary.textContent='Dodging and countering';
 guide.append(summary);
 if(!access.shared&&document.querySelector('meta[name="ih2-briar-practice"][content="1"]')){
  const link=document.createElement('a'),text=document.createElement('p');
  link.className='solo-briar-link';
  link.href='./Briar-Hollow.html';link.target='_blank';link.rel='noopener noreferrer';
  link.textContent='Spar in Briar Hollow ↗';
  text.textContent='Opens a separate practice tab. Close it to come back. No town progress or rewards carry over.';
  guide.append(link,text);
 }
 for(const {title,tip,walk} of footworkEntries(access)){
  const name=document.createElement('h4'),text=document.createElement('p');
  name.textContent=title;text.textContent=tip;
  guide.append(name,text);
  if(walk){
   const button=document.createElement('button');
   button.type='button';button.className='destination';button.textContent=walk.label;
   button.onclick=()=>go(walk);
   guide.append(button);
  }
 }
 const help=document.createElement('p');
 help.textContent='Move with WASD, arrow keys or a drag. Use the on-screen actions as you move. Space swings and Shift braces in the Pumpworks.'+
  (access.pumpworks&&!access.shared?' Press Q or tap Step to slip sideways, or steer to pick a direction. Keep running from a splash.':'')+
  (access.company?' In the meadow, use 1 for Spark, 2 for Shelter and 3 for Echo.':'');
 guide.append(help);
 return guide;
}
