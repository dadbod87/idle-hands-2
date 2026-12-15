import {repairDiagram} from './waymarker.ts';
import {MOSSWALK_BOOTS} from '../game/mosswalk-boots.ts';
import{OUTING_STOPS,condition,createOuting,earnedFieldCertificate,outingNext,type OutingState,type OutingIntent,type OutingStation}from'../game/outing.ts';
import{OutingSaveWriter}from'../persistence/outing-save.ts';import type{TownClient}from'./town-client.ts';import './outing.css';
type Host={openBoots:()=>void;offerReturn:()=>void;confirmed:(intent:OutingIntent)=>void;open:(title:string)=>void;body:HTMLElement;position:()=>{room:string;position:{x:number;y:number}};go:(id:string)=>void;changed:()=>void;feedback:(message:string)=>void;previewCertificate?:()=>void;openJerkin?:()=>void};
export class OutingUI{
 private local:OutingSaveWriter;private opened=false;private busy=false;private epoch=0;private owner='';private key='';private message='';
 constructor(private host:Host,private town:TownClient|null){
  let locks:ConstructorParameters<typeof OutingSaveWriter>[1];try{const native=navigator.locks;if(native)locks={request:(name,fn)=>native.request(name,async()=>fn())};}catch{/* Restricted coordination makes only outings read-only. */}
  this.local=new OutingSaveWriter({getItem:key=>localStorage.getItem(key),setItem:(key,v)=>localStorage.setItem(key,v)},locks);
  window.addEventListener('storage',()=>{if(!this.town){this.local.reload();this.host.changed();this.refresh();}});
  this.host.body.addEventListener('focusin',event=>{const target=event.target;if(this.opened&&target instanceof HTMLElement&&target.matches('button,summary')&&target.matches(':focus-visible'))requestAnimationFrame(()=>{if(this.opened&&document.activeElement===target)this.reveal(target);});});
  window.addEventListener('resize',()=>{const target=document.activeElement;if(this.opened&&target instanceof HTMLElement&&this.host.body.contains(target))this.reveal(target);});
 }
 snapshot():OutingState{return this.town?this.town.snapshot?.outing??createOuting():this.local.state;}
 benchTrip(){
  if(this.town||this.local.blocked||this.local.canRetry)return;
  const state=this.snapshot();
  if(!state.active&&(state.runs>=10000||state.journal.length>=1000))return;
  const next=outingNext(state);
  if(!state.active)return {
   label:'Walk to the woodland work desk',
   text:'Borrow a tool and mend a waymarker. No materials needed.',
   walk:()=>this.host.go(next),
  };
  if(state.active.stage===4)return {
   label:'Report back at the woodland desk',
   text:'Your waymarker is fixed. Record the repair and return your tool.',
   walk:()=>this.host.go(next),
  };
  return {
   label:next==='outing-crossing'?'Walk to the woodland bend':'Walk to the leaning waymarker',
   text:'Continue your borrowed-tool outing.',
   walk:()=>this.host.go(next),
  };
 }
 closed(){
  const wasOpen=this.opened;
  this.opened=false;this.epoch++;
  this.host.body.closest('dialog')?.classList.remove('outing-dialog');
  // A route button also closes the dialog. Let it select its destination
  // first, then offer the walk only if the player simply put the notes away.
  if(wasOpen&&!this.busy&&this.returnTrip())queueMicrotask(this.host.offerReturn);
 }
 returnTrip(){
  const run=this.snapshot().active;
  if(run?.stage!==4||this.near()!=='outing-post')return;
  if(this.town?this.town.isSaving||this.town.retryAvailable:this.local.blocked||this.local.canRetry)return;
  return run.id;
 }
 refresh(){if(!this.opened||this.busy)return;const key=JSON.stringify([this.town?.snapshot?.playerId??'local',this.snapshot().revision]);if(key!==this.key)this.render();}
 show(){this.host.open('Woodland work');this.opened=true;this.owner=this.town?.snapshot?.playerId??'local';this.message='';this.render();this.host.body.closest('dialog')?.classList.add('outing-dialog');if(this.snapshot().active&&(innerHeight<500||parseFloat(getComputedStyle(document.documentElement).fontSize)>20))this.focusNext();}
 private reveal(element:HTMLElement){const dialog=this.host.body.closest('dialog');if(!dialog)return;const r=element.getBoundingClientRect(),top=(dialog.querySelector('.dialog-head')?.getBoundingClientRect().bottom??dialog.getBoundingClientRect().top)+8,bottom=dialog.getBoundingClientRect().bottom-12;const shift=r.top<top?r.top-top:r.bottom>bottom?r.bottom-bottom:0;if(Math.abs(shift)>.5)dialog.scrollTop+=shift;}
 private focusNext(){const b=this.host.body,button=b.querySelector<HTMLButtonElement>('[data-outing-action=retry]:not(:disabled)')??b.querySelector<HTMLButtonElement>('.outing-pieces button:not(:disabled),[data-outing-action=cross]:not(:disabled),[data-outing-action=detour]:not(:disabled),[data-outing-action=finish]:not(:disabled)')??b.querySelector<HTMLButtonElement>('[data-outing-nav]:not(:disabled)');const target=button??b.querySelector<HTMLElement>('.outing-status');if(target){target.focus({preventScroll:true});this.reveal(target);}}
 private p(text:string,cls=''){const el=document.createElement('p');el.textContent=text;el.className=cls;return el;}
 private button(label:string,action:()=>void,key?:string){const b=document.createElement('button');b.type='button';b.textContent=label;b.className='destination';if(key)b.dataset.outingAction=key;b.onclick=action;b.addEventListener('keydown',event=>{if(event.repeat&&(event.key==='Enter'||event.key===' '))event.preventDefault();});b.disabled=this.busy;return b;}
 private near():OutingStation|null{const p=this.host.position();return p.room==='square'?OUTING_STOPS.find(s=>Math.hypot(s.point.x-p.position.x,s.point.y-p.position.y)<=1.4)?.id??null:null;}
 private walk(id:string,label?:string){const b=this.button(label??'Walk to '+OUTING_STOPS.find(s=>s.id===id)!.name,()=>this.host.go(id));b.dataset.outingNav=id;this.host.body.append(b);}
 private async act(intent:OutingIntent,retry=false){
  if(this.busy||this.owner!==(this.town?.snapshot?.playerId??'local'))return;const station=this.near();if(!station&&!retry){this.message='Walk to the work stop first.';this.render();return;}
  const epoch=this.epoch,owner=this.owner,{revision,active}=this.snapshot();this.busy=true;this.message='Confirming your work…';this.render();
  try{if(this.town){if(this.town.isSaving&&!retry)throw new Error('Another change is being confirmed.');if(retry)await this.town.retry(()=>this.opened&&this.epoch===epoch);else await this.town.command({kind:'outing',outingAction:intent},()=>this.opened&&this.epoch===epoch);this.message=this.town.lastMessage;}
   else{
    // Retry uses a placeholder intent. Never play its suggested reward.
    if(retry)await this.local.retry();
    else if(await this.local.act(intent,station!,crypto.randomUUID(),revision))this.host.confirmed(intent);
    this.message=this.local.message;
   }
   this.host.changed();
  }catch(error){this.message=(error as Error).message;}finally{this.busy=false;if(this.opened&&this.epoch===epoch&&this.owner===owner){this.render(active&&!retry?{id:active.id,from:active.stage}:undefined);if(innerHeight<500||parseFloat(getComputedStyle(document.documentElement).fontSize)>20)this.focusNext();else{const status=this.host.body.querySelector<HTMLElement>('.outing-status');if(status){status.focus({preventScroll:true});this.reveal(status);}}}}
 }
 private fieldCertificate(entries:OutingState['journal']){
  const completed=new Set(entries.map(entry=>entry.variant));
  const earned=earnedFieldCertificate(entries);
  const signoff=document.createElement('section');
  signoff.className='outing-signoff';
  signoff.dataset.outingCertificate=earned?'earned':'in-progress';
  if(earned){
   const art=document.createElement('img');
   art.src='/art/outing/field-certificate.svg';art.alt='';art.width=144;art.height=110;art.loading='lazy';
   signoff.append(art);
  }
  const copy=document.createElement('div');
  const title=document.createElement('h4');
  title.textContent='Field certificate';
  const progress=this.p(earned
   ?'Earned · Qualified to point left. '+MOSSWALK_BOOTS+' are in Gear.'
   :'One more condition to sign off.');
  const checks=document.createElement('ul');
  for(const variant of ['wind','soft-bank'] as const){
   const check=document.createElement('li');
   check.textContent=condition(variant).title+' · '+(completed.has(variant)?'recorded':'still to try');
   checks.append(check);
  }
  copy.append(title,progress,checks);
  signoff.append(copy);
  return signoff;
 }
 private render(transition?:{id:string;from:number}){
  const b=this.host.body,s=this.snapshot(),run=s.active,station=this.near();this.key=JSON.stringify([this.town?.snapshot?.playerId??'local',s.revision]);b.replaceChildren();b.classList.add('outing-panel');
  if(!run)b.append(this.p('A little woodland work. Your other jobs keep going.','outing-scope'));
  if(this.town&&!this.town.snapshot?.outing){b.append(this.p('Update the practice town before starting an outing. Your existing progress is kept.'));return;}
  if(!run||run.stage===0||run.stage===4){const title=document.createElement('h3');title.textContent=run?run.stage===4?'A sign of progress':'Your woodland assignment':s.journal.length?'Waymarker repaired':'An arrow has resigned';b.append(title);}
  if(!run){
   b.append(this.p(earnedFieldCertificate(s.journal)?'Field certificate earned. Open Bag → Gear to try on your '+MOSSWALK_BOOTS+'.':s.journal.length?'Your repair is in the journal. A different condition is ready when you feel like another walk.':'Borrow a support, inspect the bend and mend the town arrow. No materials needed.'));
   const next=condition(s.runs%2===0?'wind':'soft-bank');b.append(this.p((s.journal.length?'Next outing · ':'')+next.title+' · '+next.detail,'outing-condition'));
   if(station==='outing-desk'){for(const tool of(next.tool==='brace'?['brace','rope']as const:['rope','brace']as const))b.append(this.button('Borrow '+tool+(tool===next.tool?' · suited to this route':' · try another way'),()=>void this.act({action:'start',tool}),'start-'+tool));}else this.walk('outing-desk','Walk to the woodland work desk');
  }else{
   const c=condition(run.variant);b.append(this.p(c.title+' · Borrowed '+run.tool,'outing-condition'));
   const anchor=b.lastElementChild!;
   if(run.stage===0){b.append(this.p(c.detail));if(station==='outing-crossing')b.append(this.button('Secure this route with '+run.tool,()=>void this.act({action:'cross',runId:run.id}),'cross'));else this.walk('outing-crossing','Woodland bend · direct route');if(station==='outing-detour')b.append(this.button('Take the marked detour',()=>void this.act({action:'detour',runId:run.id}),'detour'));else this.walk('outing-detour','Marked detour · same waymarker');}
   else if(run.stage<4){
    const instructions=['','Position the arrow toward town, to the west.','Fit the brass pin through the aligned joint.','Fasten the borrowed support. The arrow has no further objections.'];b.append(this.p(instructions[run.stage]));
    if(station!=='outing-post')this.walk('outing-post','Walk to the leaning waymarker');
    else{const pieces=document.createElement('div');pieces.className='outing-pieces';
     if(run.stage===1){pieces.append(this.button('← Point toward town',()=>void this.act({action:'align',runId:run.id,direction:'west'}),'align-west'),this.button('Point away →',()=>void this.act({action:'align',runId:run.id,direction:'east'}),'align-east'));}
     if(run.stage===2)pieces.append(this.button('● Fit the brass pin',()=>void this.act({action:'pin',runId:run.id}),'pin'));
     if(run.stage===3)pieces.append(this.button('⌁ Fasten the '+run.tool,()=>void this.act({action:'secure',runId:run.id}),'secure'));b.append(pieces);
    }
   }else{
    b.append(this.p(station==='outing-desk'?'One last signature. The arrow has supplied its own.':'Follow the west road to the lantern desk, just north of the bend.'));
    if(station==='outing-desk')b.append(this.button('Record repair & return tool',()=>void this.act({action:'finish',runId:run.id}),'finish'));else this.walk('outing-desk','Report back at the desk');}
   const action=b.querySelector<HTMLButtonElement>('.outing-pieces button')??undefined;
   const animate=station==='outing-post'&&transition?.id===run.id&&transition.from+1===run.stage;
   anchor.after(repairDiagram(run,animate,action));
   if(station==='outing-desk'&&run.stage<4){for(const tool of['brace','rope']as const)if(tool!==run.tool)b.append(this.button('Exchange for '+tool+' · free',()=>void this.act({action:'borrow',runId:run.id,tool}),'borrow-'+tool));if(run.stage<4){const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='End this outing';details.append(summary,this.p('Return the tool without recording a repair. Your other progress is untouched.'),this.button('Return tool · leave unfinished',()=>void this.act({action:'leave',runId:run.id}),'leave'));b.append(details);}}
   else if(run.stage<4)this.walk('outing-desk','Back to the tool desk');
  }
  const journal=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent='Woodland journal · '+s.journal.length+(s.journal.length===1?' repair':' repairs');
  journal.append(summary);
  const notes=s.journal.slice(-10).reverse().map(entry=>{
   const note=this.p(condition(entry.variant).title+' · '+(entry.route==='main'?'secured route':'scenic detour')+' · '+new Date(entry.finishedAt).toLocaleDateString());
   note.dataset.outingNote='';note.tabIndex=-1;
   return note;
  });
  if(notes.length){
   journal.append(...notes,this.fieldCertificate(s.journal));
   if(earnedFieldCertificate(s.journal)&&this.host.previewCertificate)
    journal.append(this.button('Preview certificate for your workshop',this.host.previewCertificate));
  }
  else journal.append(this.p('Your first recorded repair will appear here.'));
  journal.addEventListener('toggle',()=>{
   if(this.opened&&journal.open&&journal.isConnected&&document.activeElement===summary&&notes.length){
    notes[0].focus({preventScroll:true});this.reveal(notes[0]);
   }
  });
  const journalAnchor=b.querySelector('.outing-condition');
  if(!run&&earnedFieldCertificate(s.journal)&&journalAnchor){
   journalAnchor.before(this.button('Inspect Mosswalk Boots in Gear',this.host.openBoots));
  }
  if(!run&&this.host.openJerkin&&earnedFieldCertificate(s.journal)){
   const next=this.button('Use your jerkin pattern',this.host.openJerkin);
   b.append(next);
  }
  if(!run&&s.journal.length&&journalAnchor)journalAnchor.before(journal);
  else b.append(journal);
  const status=this.p(this.message||(!this.town&&this.local.blocked?this.local.message:run?'Tools are borrowed. Follow the marked stops, then return to the desk.':s.journal.length?'Tool returned. Your repair is saved.':'Borrowing is free. You can return unfinished.'),'outing-status');status.role='status';status.tabIndex=-1;const conditionLine=b.querySelector('.outing-condition');if(!run&&s.journal.length)journal.after(status);else if(conditionLine)conditionLine.after(status);else b.append(status);
  if(this.town?.retryAvailable||this.local.canRetry)b.append(this.button('Retry the same pending request',()=>void this.act(run?{action:'finish',runId:run.id}:{action:'start',tool:'brace'},true),'retry'));
  if(!this.town&&this.local.blocked)for(const button of b.querySelectorAll<HTMLButtonElement>('[data-outing-action],.joint-target'))button.disabled=true;
 }
}
