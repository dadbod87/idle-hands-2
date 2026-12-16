import {gripLabel,sealState,starEarned} from '../game/bank-run.ts';
import {qualified} from '../game/counterclerk.ts';
import type {EncounterActor} from '../phaser/EncounterActor.ts';
import {crossing,hasMica,liftMica} from '../game/moon-mica.ts';
import {MICA_SEAM,CAVE_EXIT,EAST_MIRROR,LOST_POST,POST_MAP,WEST_MIRROR,lit,postMoth,readMirrors,setPostMoth,turnMirror} from '../game/moonpool.ts';
import type {Stop} from '../game/world.ts';
import {clerkInvite} from './counterclerk.ts';
import type {CaveCue} from '../audio/moonpool.ts';

type Host={guard:boolean;boots:boolean;bank:()=>void;rematch:()=>void;running:boolean;actor:()=>EncounterActor;
 storage:Pick<Storage,'getItem'|'setItem'>;body:HTMLElement;
 bench:()=>void;open:(title:string)=>void;walk:(stop:Stop)=>void;
 sound:(cue:CaveCue)=>void;refresh:()=>void;
};
export function visitMoonpool(h:Host,stop:Stop){
 const {storage,body}=h;
 h.open(stop.name);
 const line=(text:string)=>{
  const p=document.createElement('p');p.textContent=text;body.append(p);return p;
 };
 const button=(text:string,act:()=>void)=>{
  const b=document.createElement('button');b.type='button';b.className='destination moonpool-action';b.textContent=text;b.onclick=act;body.append(b);return b;
 };
 const walk=(target:Stop)=>button('Walk to '+target.name,()=>h.walk(target));
 const lost='The ink ran. Check browser storage and try again.';
 const next=()=>{
  const m=readMirrors(storage);
  return m.west!=='east'?WEST_MIRROR:!lit(m)?EAST_MIRROR:LOST_POST;
 };
 if(stop.id===MICA_SEAM.id){
  if(hasMica(storage)){
   line('A single flake is enough for a lamp. The rest belongs to the cave.');
   if(h.running){
    button('Leave the bank run',h.bank);
    return;
   }
   clerkInvite(h);
   if(qualified(storage)){
    line('Bank run · Move sideways out of red, then run back onto gold or press Return stamp to run there. A last-moment dodge buys 0.4 seconds more on gold. Return three stamps in five strikes to earn a Tide pin. Leave the bank to quit.');
    line('Once per run, take one short step toward a raised claw. Strike its flashing clasp to send the stamp back. Miss and you’re in pinching distance.');
    if(h.guard)line('Fine Rootglass sash · Blocks the first pinch. A block never returns a stamp.');
    if(h.boots)line('Mosswalk Boots · '+gripLabel+'. The clerk has filed a complaint about traction.');
    button('Bank run · Dodge the stamp',h.bank);
    if(sealState(storage)){
     line('Double entry · The clerk remembers your last dodge. Leave both rings, then return to gold. Three returns, including one double.'+
      (starEarned(storage)?' Your pin already has its star.':' Win star enamel for your Tide pin.'));
     line('Once per run, step between the raised claws to snag the cord, then double back before they snap. The clerk is his own worst enemy.');
     button('Double entry · Face both claws',h.rematch);
    }
   }
   button('Take the mica to the work bench',h.bench);
  }else if(!crossing(readMirrors(storage))){
   line('A loose flake sits in the dark. Two scratched arrows point at each other across the pool.');
   walk(readMirrors(storage).west==='east'?EAST_MIRROR:WEST_MIRROR);
  }else{
   line('A paper-thin flake floats free in the crossed light. Just the size of a lantern pane.');
   const claim=button('Gather moon mica',()=>{
    if(!liftMica(storage)){claim.textContent='Recheck the mirrors and storage';return;}
    h.refresh();h.sound('letter-lock');visitMoonpool(h,stop);
   });
  }
  return;
 }
 if(stop.id===POST_MAP.id){
  line('A letter has been rattling inside the office for eleven winters. The envelope is eating the stationery.');
  line('Light the lock. Send the west beam across the pool, then turn it north at the far bank. Each handle turns one quarter clockwise.');
  walk(postMoth(storage)==='waiting'?next():LOST_POST);
  line('A pencilled footnote. “For a lamp that needs no oil, let the mirrors face each other. Look on the north bank.”');
  walk(MICA_SEAM);
  return;
 }
 if(stop.id===LOST_POST.id){
  if(postMoth(storage)==='waiting'&&!lit(readMirrors(storage))){
   line('The brass letter slot is cold. A muffled voice calls out, “Have you tried turning the moon?”');
   walk(next());walk(POST_MAP);return;
  }
  line('To whom it may concern,');
  line('Please find enclosed one qualified postal moth. I have eaten the application. I trust this settles the matter.');
  line('Yours, Stamp');
  const status=line('');status.setAttribute('role','status');
  const choose=button('',()=>{
   const follow=postMoth(storage)!=='following';
   if(!setPostMoth(storage,follow)){status.textContent=lost;return;}
   h.refresh();h.sound(follow?'paper-wings':'glass-west');paint();
   if(!body.querySelector('[data-clerk-invite]'))clerkInvite(h);
  });
  function paint(){
   const state=postMoth(storage);
   choose.textContent=state==='following'?'Let Stamp rest at the office':'Invite Stamp to follow';
   status.textContent=state==='following'?'Stamp follows you on quiet walks. Change your mind here or in the Journal.':
    state==='resting'?'Stamp is sorting the post. By taste.':'A small golden moth tumbles out of the envelope.';
  }
  paint();
  if(!hasMica(storage)){
   line('Stamp has underlined a note. Face the mirrors toward each other to reveal moon mica on the north bank.');
   walk(EAST_MIRROR);
  }
  clerkInvite(h);walk(CAVE_EXIT);return;
 }
 const side=stop.id===WEST_MIRROR.id?'west':'east';
 line(side==='west'?'The other mirror glints across the water to the east.':'The brass letter slot is north of this mirror.');
 const status=line('');status.setAttribute('role','status');
 button('Turn clockwise',()=>{
  if(!turnMirror(storage,side)){status.textContent=lost;return;}
  h.refresh();h.sound(lit(readMirrors(storage))?'letter-lock':side==='west'?'glass-west':'glass-east');paint();
 });
 const proceed=button('',()=>h.walk(next()));
 const mine=button('Walk to Moon mica',()=>h.walk(MICA_SEAM));
 function paint(){
  const m=readMirrors(storage),target=next();
  status.textContent='Facing '+m[side]+'. '+(lit(m)?'A lock clicks at the dead letter office.':
   m.west==='east'?'The beam crosses the pool and reaches the east mirror.':
   side==='east'?'No light reaches this mirror yet.':'The beam falls short of the far bank.');
  mine.hidden=!crossing(m)||hasMica(storage);
  if(!mine.hidden)status.textContent='The mirrors face each other. A shard glows on the north bank.';
  proceed.hidden=target.id===stop.id;
  proceed.textContent='Walk to '+target.name;
 }
 paint();
}
