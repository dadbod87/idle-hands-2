import {callIvo,cupState,hangChime,noteNames,type Call} from '../game/second-cup.ts';
import {SPRING,springKey} from '../game/willow-spring.ts';

export type CupHost={
 ram:()=>void;below:()=>boolean;
 storage:Pick<Storage,'getItem'|'setItem'>;body:HTMLElement;
 here:()=>boolean;open:(s:string)=>void;close:()=>void;
 walk:(room:'square'|'trail'|'moonpool'|'workshop',id:string|null)=>void;
 preview:(s:string)=>void;note:(n:number)=>void;changed:(s:string)=>void;
};
export function secondCup(h:CupHost,editing=false){
 const state=cupState(h.storage);
 if(!state)return;
 h.open('The second cup');
 const card=document.createElement('section');card.className='spring-letter';card.dataset.cup=state.call??'waiting';
 h.body.append(card);
 function line(text:string,tag='p'){
  const p=document.createElement(tag);p.textContent=text;card.append(p);return p;
 }
 function add(label:string,run:()=>void,parent:HTMLElement=card){
  const b=document.createElement('button');b.type='button';b.className='destination';b.setAttribute('aria-label',label);
  b.textContent=label;b.onclick=()=>{if(!busy&&b.isConnected)run();};parent.append(b);return b;
 }
 let busy=false;
 const problem=document.createElement('p');problem.role='status';
 async function commit(write:()=>boolean,done:()=>void){
  if(busy||!h.here())return;
  busy=true;let ok=false;
  try{ok=await navigator.locks.request(springKey,()=>card.isConnected&&!document.hidden&&h.here()&&write());}
  catch{/* Leave stale and unsupported saves intact. */}
  busy=false;
  if(!card.isConnected)return;
  if(ok)done();else problem.textContent='Check the spring again. No changes saved.';
 }
 const visit=()=>h.walk('square',SPRING.id);
 if(!state.call){
  line('The bell maker’s promise','h3');
  line('Miri turns over the spare cup. “My brother Ivo made this. When the spring ran dry, he took his bells on the road. He said he’d come back the day he heard two rings from home.”');
  line('“I’ve kept his tea warm. For eighteen years. I’m beginning to suspect it’s cheese.”');
  function signal(via:Call){
   void commit(()=>callIvo(h.storage,via),()=>{
    h.close();h.changed(via==='bells'?'Two rings. A cart answers from the east.':'Stamp flies low. A cart answers from the east.');
    h.preview('0202');
   });
  }
  if(h.here()){
   if(state.bells)add('Ring both bells for Ivo',()=>signal('bells'));
   if(state.stamp)add('Send Stamp with the spare cup',()=>signal('stamp'));
  }else add('Meet Miri at the spring',visit);
  if(!state.bells){
   line('The meadow route · Untangle Hydraulic’s fleece to recover the missing bells.');
   if(h.here())add('Call the ram',h.ram);
  }
  if(!state.stamp){
   line('The quiet route · The postal moth in Moonpool can carry the sound in a cup. Turn the west mirror east and the east mirror north. Invite Stamp at the dead letter office. A resting moth can help too.');
   if(h.below()){
    const label=state.light==='lost-post'?'Dead letter office':state.light==='west-mirror'?'West mirror':'East mirror';
    add('Walk to '+label,()=>h.walk('moonpool',state.light));
   }else add('Follow the bells to Echo Cleft',()=>h.walk('trail','echo-cleft'));
  }
 }else{
  if(!editing){
   line('Room for one more','h3');
  line(state.call==='stamp'?'Stamp brought back a receipt for one brother, slightly dented in transit.':'Two rings reached Ivo on the road. He turned his cart around before the second one faded.');
  line('Ivo sits down beside Miri. “I came as soon as I heard.” She pours his tea. “You still take two sugars?”');
  line('The spring has an address, a bell maker and a scandalously old pot of tea. The road is yours.');
   if(!h.here())add('Visit Ivo to tune the workshop door',visit);
   else if(state.tune===null)line('Ivo cannot read this tune. The original is untouched.');
   else add('Make a door chime',()=>secondCup(h,true));
  }else if(h.here()&&state.tune!==null){
   const current=state.tune;
   const names=(s:string)=>[...s].map(n=>noteNames[Number(n)]).join(' · ');
   line('Ivo’s door chime','h3');
   if(current)line('On your door · '+names(current));
   line('Pick four notes. They’ll play when you enter your workshop.');
   const keys=document.createElement('div');keys.className='cup-keys';card.append(keys);
   const strip=line('');strip.role='status';strip.className='cup-music';
   let draft='';
   const notes=noteNames.map((name,i)=>add(name,()=>{
    if(draft.length===4)return;
    h.note(i);draft+=i;paint();
   },keys));
   const undo=add('Undo a note',()=>{draft=draft.slice(0,-1);paint();});
   const play=add('Hear the tune',()=>h.preview(draft||current));
   const change=(song:string)=>void commit(()=>hangChime(h.storage,current,song),()=>{
    h.changed(song?'Chime hung on the workshop door.':'Workshop chime packed away.');
    if(song)h.preview(song);
    secondCup(h,true);
   });
   const fit=add('Hang on my workshop door',()=>change(draft));
   function paint(){
    strip.textContent=(names(draft)||'')+'   ◦'.repeat(4-draft.length);
    for(const key of notes)key.disabled=draft.length===4;
    undo.hidden=!draft;play.hidden=draft.length!==4&&(!!draft||!current);
    fit.hidden=draft.length!==4||current===draft;
   }
   paint();
   if(current){
    add('Walk home to hear it',()=>h.walk('workshop',null));
    add('Pack the door chime',()=>change(''));
   }
  }
 }
 card.append(problem);add('Keep exploring',h.close);
}
