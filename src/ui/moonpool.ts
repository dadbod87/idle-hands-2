import {CAVE_EXIT,EAST_MIRROR,LOST_POST,POST_MAP,WEST_MIRROR,lit,postMoth,readMirrors,setPostMoth,turnMirror} from '../game/moonpool.ts';
import type {Stop} from '../game/world.ts';
import type {PondNote} from '../audio/pond-bells.ts';

type Host={
 storage:Pick<Storage,'getItem'|'setItem'>;body:HTMLElement;
 open:(title:string)=>void;walk:(stop:Stop)=>void;
 sound:(cue:PondNote|'craft')=>void;refresh:()=>void;
};
export function visitMoonpool(h:Host,stop:Stop){
 const {storage,body}=h;
 h.open(stop.name);
 const line=(text:string)=>{
  const p=document.createElement('p');p.textContent=text;body.append(p);return p;
 };
 const button=(text:string,act:()=>void)=>{
  const b=document.createElement('button');b.type='button';b.className='destination';b.textContent=text;b.onclick=act;body.append(b);return b;
 };
 const walk=(target:Stop)=>button('Walk to '+target.name,()=>h.walk(target));
 const lost='The ink ran. Check browser storage and try again.';
 const next=()=>{
  const m=readMirrors(storage);
  return m.west!=='east'?WEST_MIRROR:!lit(m)?EAST_MIRROR:LOST_POST;
 };
 if(stop.id===POST_MAP.id){
  line('A letter has been rattling inside the office for eleven winters. The envelope is eating the stationery.');
  line('Light the lock. Send the west beam across the pool, then turn it north at the far bank. Each handle turns one quarter clockwise.');
  walk(postMoth(storage)==='waiting'?next():LOST_POST);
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
   h.refresh();h.sound(follow?'craft':'pond-low');paint();
  });
  function paint(){
   const state=postMoth(storage);
   choose.textContent=state==='following'?'Let Stamp rest at the office':'Invite Stamp to follow';
   status.textContent=state==='following'?'Stamp follows you on quiet walks. Change your mind here or in the Journal.':
    state==='resting'?'Stamp is sorting the post. By taste.':'A small golden moth tumbles out of the envelope.';
  }
  paint();walk(CAVE_EXIT);return;
 }
 const side=stop.id===WEST_MIRROR.id?'west':'east';
 line(side==='west'?'The other mirror glints across the water to the east.':'The brass letter slot is north of this mirror.');
 const status=line('');status.setAttribute('role','status');
 const turn=button('Turn clockwise',()=>{
  if(!turnMirror(storage,side)){status.textContent=lost;return;}
  h.refresh();h.sound(lit(readMirrors(storage))?'craft':side==='west'?'pond-low':'pond-high');paint();
 });
 const proceed=button('',()=>h.walk(next()));
 function paint(){
  const m=readMirrors(storage),target=next();
  status.textContent='Facing '+m[side]+'. '+(lit(m)?'A lock clicks at the dead letter office.':
   m.west==='east'?'The beam crosses the pool and reaches the east mirror.':
   side==='east'?'No light reaches this mirror yet.':'The beam falls short of the far bank.');
  proceed.hidden=target.id===stop.id;
  proceed.textContent='Walk to '+target.name;
  turn.textContent='Turn clockwise';
 }
 paint();
}
