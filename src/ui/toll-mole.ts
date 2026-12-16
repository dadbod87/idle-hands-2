import {drawBurrow} from '../art/toll-mole.ts';
import type {CaveCue} from '../audio/moonpool.ts';
import {beginBurrow,burrowNames,digLimit,digResult,fileRootglass,hasRootglass,inStep,rumble,sidestep} from '../game/toll-mole.ts';
import {readParcel} from '../game/unclaimed-parcel.ts';
import {hasMica} from '../game/moon-mica.ts';
import {gameMotion} from './motion-preference.ts';
import './toll-mole.css';

type Host={body:HTMLElement;storage:Pick<Storage,'getItem'|'setItem'>;open:(title:string)=>void;
 chase?:()=>void;visitNell?:()=>void;walk:(room:'trail'|'workshop',id:string)=>void;sound:(cue:CaveCue)=>void};

export function moleLink(h:Host,stump:boolean){
 if(!readParcel(h.storage)?.has('receipt'))return;
 const owned=hasRootglass(h.storage);
 const b=document.createElement('button');
 b.type='button';b.className='destination';
 b.textContent=stump?(owned?'Toll Mole · Dig again':'Toll Mole · Dig for Rootglass'):
  (owned?'Toll Mole · Return to the stump':'Follow the rumbling to the stump');
 b.onclick=()=>stump?dig(h,Math.floor(Math.random()*4)):h.walk('trail','trailhead');
 if(stump){
  b.classList.add('mole-invite');
  h.body.prepend(b);
  if(h.chase){
   const field=document.createElement('button');
   field.type='button';field.className='destination primary';
   field.textContent='Lure the mole · On the trail';
   field.onclick=h.chase;
   h.body.prepend(field);
  }
 }else h.body.append(b);
}

function dig(h:Host,seed:number){
 h.open('The Toll Mole');
 let b=beginBurrow(seed),busy=false;
 const moves:number[]=[];
 const area=document.createElement('section'),board=document.createElement('div');
 area.className='toll-mole';board.className='mole-bank';
 const art=document.createElement('canvas');
 art.width=600;art.height=704;art.setAttribute('aria-hidden','true');
 const c=art.getContext('2d')!;
 const note=document.createElement('div');
 const guide=document.createElement('p'),report=document.createElement('div');
 report.setAttribute('role','status');
 const score=document.createElement('strong'),line=document.createElement('p');
 report.append(score,line);
 guide.textContent='Your boot marks the bait. Step off a green crystal before the mole bursts through the marked line. Move one space, even diagonally. Tap a tile or use 1–9.';
 board.append(art);note.append(report,guide);area.append(board,note);h.body.append(area);
 const buttons=burrowNames.map((_,i)=>{
  const button=document.createElement('button');
  button.type='button';button.style.left=(10+i%3*96)/3+'%';
  button.style.top=(94+Math.floor(i/3)*86)/352*100+'%';
  button.setAttribute('aria-keyshortcuts',String(i+1));
  button.onclick=()=>move(i);
  board.append(button);
  return button;
 });
 const add=(name:string,run:()=>void)=>{
  const el=document.createElement('button');el.type='button';el.className='destination';el.textContent=name;el.onclick=run;
  note.append(el);return el;
 };
 const paint=(message:string)=>{
  drawBurrow(c,b);
  const result=digResult(b);
  score.textContent=(3-b.glass.length)+'/3 shards · '+b.hearts+(b.hearts===1?' heart':' hearts')+' · '+(digLimit-b.turn)+' moves';
  buttons.forEach((button,i)=>{
   const danger=rumble(b,i),here=i===b.at,glass=b.glass.includes(i);
   button.disabled=result!=='playing'||!inStep(b,i);
   button.textContent=(i+1)+(danger&&result==='playing'?' !':'');
   button.setAttribute('aria-label',[(i+1)+' '+burrowNames[i],here?'Your boot':'',glass?'Crystal':'',
    result==='playing'?(danger?'Tunnel':'Safe'):''].filter(Boolean).join(' · '));
  });
  if(result==='playing'){
   line.textContent=message+' Avoid the '+(b.row?'row':'column')+' with !';
   return;
  }
  area.onkeydown=null;
  for(const tile of buttons)tile.remove();
  const won=result==='won';
  const filed=won&&fileRootglass(h.storage,seed,moves);
  score.textContent=filed?'Rootglass earned':won?'Could not save':'Dig adjourned';
  line.textContent=filed?'“You’ve broken ground without a permit. Fortunately, so have I.”':
   won?'Check browser storage and try filing again.':b.hearts?'The mole has clocked out.':'Two bumps. The mole recommends a harder hat.';
  const mica=hasMica(h.storage);
  guide.textContent=filed?(mica?'Light a Moonpool lamp or weave a sash with Nell. One crystal does both.':
    'Nell can teach you to weave a sash. For a lamp, follow the bells and turn both Moonpool mirrors toward each other to find mica.'):'Your gear and supplies are safe.';
  if(won&&!filed){
   add('Retry filing',()=>{note.querySelectorAll('button').forEach(el=>el.remove());paint('');}).focus({preventScroll:true});
  }
  if(filed)add(mica?'Take Rootglass to the bench':'Walk to the bells',()=>mica?h.walk('workshop','bench'):h.walk('trail','echo-cleft'));
  if(filed&&h.visitNell)add('Walk to Nell · Learn to weave a sash',h.visitNell);
  add('Dig again',()=>dig(h,seed^3));
  note.querySelector('button')?.focus();
 };
 function move(at:number){
  if(busy||!area.isConnected||!area.closest('dialog[open]'))return;
  const action=sidestep(b,at);
  if(!action)return;
  busy=true;
  const start=performance.now();
  h.sound('tunnel-roll');
  const frame=()=>{
   if(!area.isConnected||!area.closest('dialog[open]'))return;
   const progress=gameMotion().matches?1:Math.min(1,(performance.now()-start)/320);
   if(progress<1){drawBurrow(c,b,Math.sin(Math.PI*progress));requestAnimationFrame(frame);return;}
   b=action.next;moves.push(at);busy=false;
   if(action.cracked)h.sound('root-chord');
   else if(action.hit)h.sound('claw-snap');
   paint(action.hit?'Bumped! No shard.':action.cracked?'Crystal freed!':'Safe. Lure him onto a crystal.');
   if(digResult(b)==='playing')buttons.find(el=>!el.disabled)?.focus({preventScroll:true});
  };
  frame();
 }
 area.onkeydown=e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing||!/^[1-9]$/.test(e.key))return;
  e.preventDefault();if(!e.repeat)move(Number(e.key)-1);
 };
 paint('Dodge off the center crystal.');
 buttons.find(el=>!el.disabled)?.focus({preventScroll:true});
}
