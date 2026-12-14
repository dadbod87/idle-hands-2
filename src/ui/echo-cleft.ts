import {ECHO_CLEFT,readParcel,recordParcel,ringCleft,type Bell} from '../game/unclaimed-parcel.ts';
import {WORKSHOP_PRINTS} from '../game/workshop-print.ts';
import type {PondNote} from '../audio/pond-bells.ts';
import './echo-cleft.css';

type Host={
 storage:Pick<Storage,'getItem'|'setItem'>;
 body:HTMLElement;
 open:(name:string)=>void;
 walk:(room:'square'|'trail'|'workshop',id:string)=>void;
 sound:(cue:PondNote|'craft'|'gather')=>void;
 descend:()=>void;
 earned:()=>void;
 display:()=>boolean;
};
const lost='The stamp would not stick. Check browser storage and try again.';
const verse='A star above, a root below, a wing between the two.';
const names:Record<Bell,{sound:PondNote;pitch:string}>={
 Root:{sound:'pond-low',pitch:'Low'},Wing:{sound:'pond-mid',pitch:'Middle'},Star:{sound:'pond-high',pitch:'High'},
};

export class EchoCleft{
 constructor(private host:Host){}
 private get marks(){return readParcel(this.host.storage);}
 private line(text:string){
  const p=document.createElement('p');p.textContent=text;this.host.body.append(p);return p;
 }
 private button(text:string,action:()=>void){
  const b=document.createElement('button');b.type='button';b.textContent=text;b.className='destination';b.onclick=action;
  this.host.body.append(b);return b;
 }
 private picture(){
  const print=document.createElement('img');print.alt='An Inkwood bat carries a letter against an amber moon';
  print.src=WORKSHOP_PRINTS['night-shift'].art;print.className='night-shift-art';
  this.host.body.append(print);
 }
 private toBench(){this.button('Walk to the workshop bench',()=>this.host.walk('workshop','bench'));}
 private toCave(){this.button('Follow the bells',()=>this.host.walk('trail',ECHO_CLEFT.id));}
 receipt(){
  const marks=this.marks;
  if(!marks?.has('receipt'))return;
  if(marks.has('print')){
   this.line('The night shift is in your Journal. Choose it in Workshop prints to change the display.');
   this.toCave();
  }else if(marks.has('plate')){
   this.line('One brass plate from Echo Cleft. Take it to the workshop bench to pull a print.');
   this.toBench();
  }else{
   this.line('On the back, a note in tiny claw marks. “Three bells west of the stump. '+verse+'”');
   this.toCave();
  }
 }
 cave(){
  const {body,open,walk,storage,sound}=this.host,marks=this.marks;
  open(ECHO_CLEFT.name);
  if(!marks?.has('receipt')){
   this.line('Three bells hang in the roots. A small bat points at a notice. “Night post. Please present a signed receipt.”');
   this.button('Visit Pip',()=>walk('square','courier'));return;
  }
  if(marks.has('plate')){
   this.picture();
   this.line('The bat bows. A drawer in the rock has yielded a brass printing plate. It is still warm from the press.');
   this.line('Behind the drawer a stair curls down to a pool of moonlight. Someone is rattling the mail slot.');
   this.button('Descend to Moonpool',this.host.descend);
   if(!marks.has('print'))this.toBench();
   else this.line('Your copy of The night shift is in the workshop print collection.');
   this.line('A notice from Briar Hollow. “The court invites you to dodge the bear. Bring your own objection.”');
   this.button('Walk to Briar Hollow',()=>walk('trail','inkwood-briar-path'));
   this.button('Return to the nest',()=>walk('trail','old-sign'));
   return;
  }
  this.line('A brass drawer sits beneath the bells. A small bat holds the key. Its office hours are upside down.');
  const alcove=document.createElement('section');alcove.className='echo-alcove';
  const row=document.createElement('div');row.className='echo-bells';alcove.append(row);
  body.append(alcove);
  const status=this.line('Ring three bells in the order on the receipt.');status.setAttribute('role','status');
  const hint=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent='Read the signed receipt';hint.className='echo-hint';hint.append(summary,document.createTextNode(verse));body.append(hint);
  let count=0;
  for(const bell of Object.keys(names) as Bell[]){
   const {sound:note,pitch}=names[bell];
   const b=document.createElement('button');b.type='button';b.dataset.bell=bell;
   const icon=document.createElement('span');icon.setAttribute('aria-hidden','true');
   const label=document.createElement('strong');label.textContent=bell;
   const sub=document.createElement('small');sub.textContent=pitch;
   b.append(icon,label,sub);
   b.onclick=()=>{
    sound(note);
    const result=ringCleft(count,bell);
    count=result.next;
    for(const child of Array.from(row.children)){
     if(!result.matched)child.removeAttribute('data-rung');
    }
    if(result.matched||count===1)b.dataset.rung='';
    if(result.solved){
     if(!recordParcel(storage,'plate')){
      count=0;status.textContent=lost;
      for(const child of Array.from(row.children))child.removeAttribute('data-rung');
      return;
     }
     this.cave();return;
    }
    status.textContent=result.matched?bell+' rings true. '+count+' of 3.':
      count?'The star starts a fresh phrase. 1 of 3.':'The bat shakes its head and resets the latch. Try again.';
   };
   row.append(b);
  }
  this.button('Back to the stump',()=>walk('trail','trailhead'));
 }
 bench(atBench:boolean){
  const marks=this.marks;
  if(!marks?.has('plate'))return;
  if(!atBench){
   if(!marks.has('print'))this.button('Take the brass plate to the bench',()=>this.host.walk('workshop','bench'));
   return;
  }
  const {open,storage,sound,earned,display,walk}=this.host;
  this.button(marks.has('print')?'Inspect The night shift':'Print the bat’s night post',()=>{
   open('The night shift');
   if(!this.marks?.has('print')){
    this.line('One engraved plate, a dab of ink and a sheet from the scrap drawer. No stock or job time needed.');
    const press=this.button('Ink the plate',()=>{
     sound('craft');
     press.textContent='Pull the print';
     press.onclick=()=>{
      if(!recordParcel(storage,'print')){status.textContent=lost;return;}
      sound('gather');earned();show();
     };
    });
    const status=this.line('');status.setAttribute('role','status');
   }else show();
  });
  const show=()=>{
   open('The night shift');this.picture();
   this.line(WORKSHOP_PRINTS['night-shift'].story);
   this.line('Added to Workshop prints. Displaying it replaces the picture on the stand. Your other prints stay in the Journal.');
   const b=this.button('Display The night shift',()=>{
    if(!display()){status.textContent=lost;return;}
    sound('craft');status.textContent='On display in the workshop.';
    b.textContent='Walk to the print stand';
    b.onclick=()=>walk('workshop','workshop-print');
   });
   const status=this.line('');status.setAttribute('role','status');
  };
 }
}
