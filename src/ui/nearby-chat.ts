import {gestureLabels,otherGestures,type Gesture} from '../game/town-wave.ts';
import {chatFind} from './chat-find.ts';
import {ChatUnread} from './chat-unread.ts';
import {meetingFor,chatDrafts,appendDraft,recentNames,addressDraft} from './chat-drafts.ts';
import {
 CHAT_BUBBLE_MS,CHAT_HISTORY_LIMIT,CHAT_HISTORY_MS,CHAT_MAX_LENGTH,chatInputSchema,chatRoom,
 type ChatInput,type NearbyMessage,
} from '../game/nearby-chat.ts';
import type {TownClient} from './town-client.ts';

type ChatHost={
 pickGesture:()=>void;
 muted?:()=>void;
 open:()=>void;
 body:HTMLElement;
 room:()=>string;
 ready:()=>boolean;
 activity:()=>void;
 wave:(gesture:Gesture)=>Promise<void>;
 walkToMeeting:(id:string)=>boolean;
};
const ROOM_NAMES={square:'Town square',mossbank:'Mossbank',quay:'Bellwether Quay', 'hidden-valley':'Hidden Valley'};
const MUTE_LIMIT=24;
const muteKey=(resident:string)=>'ih2:practice-chat-mutes:v1:'+resident;
function readMutedSpeakers(resident:string){
 const result=new Map<string,string>();
 if(!resident)return result;
 try{
  const raw=localStorage.getItem(muteKey(resident));
  if(!raw||raw.length>3500)return result;
  const items:unknown=JSON.parse(raw);
  if(!Array.isArray(items))return result;
  for(const row of items.slice(0,MUTE_LIMIT)){
   if(Array.isArray(row)&&row.length===2&&typeof row[0]==='string'&&/^[a-z][a-z0-9-]{0,31}$/.test(row[0])&&
    row[0]!==resident&&typeof row[1]==='string'&&row[1].length>=1&&row[1].length<=40)result.set(row[0],row[1]);
  }
 }catch{/* The mute controls still work for this visit. */}
 return result;
}
const dateFormat=new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit',second:'2-digit'});
function element<K extends keyof HTMLElementTagNameMap>(tag:K,text?:string,className?:string){
 const node=document.createElement(tag);
 if(text!==undefined)node.textContent=text;
 if(className)node.className=className;
 return node;
}

export class NearbyChatView {
 private identity='';
 private unread=new ChatUnread();
 private expiry?:number;
 private badge(){
  window.clearTimeout(this.expiry);
  const toggle=document.querySelector<HTMLButtonElement>('#nearby-chat-toggle');
  if(!toggle)return;
  const now=this.client.serverNow();
  const {count,until}=this.unread.check(now,this.entries);
  if(count&&until!==null){
   toggle.setAttribute('aria-label','Chat');
   toggle.dataset.unread=count>9?'9+':String(count);
   const hint=count+(count===1?' unread nearby message':' unread nearby messages');
   toggle.setAttribute('aria-description',hint);
   toggle.title=hint;
   this.expiry=window.setTimeout(()=>this.badge(),Math.max(1,until-now));
  }else{
   delete toggle.dataset.unread;
   toggle.removeAttribute('aria-label');
   toggle.removeAttribute('aria-description');
   toggle.removeAttribute('title');
  }
 }
 private entries:NearbyMessage[]=[];
 private bubbles=new Map<string,NearbyMessage>();
 private view?:{gestures:HTMLButtonElement[];undo:HTMLButtonElement;count:HTMLElement;prior?:string;find:ReturnType<typeof chatFind>;names:HTMLElement;drafts:HTMLDetailsElement;jump:HTMLButtonElement;root:HTMLElement;list:HTMLOListElement;input:HTMLInputElement;send:HTMLButtonElement;status:HTMLElement;audience:HTMLElement};
 private hiddenSpeech=false;
 private resident='';
 private muted=new Map<string,string>();
 private muteView?:{root:HTMLDetailsElement;select:HTMLSelectElement;toggle:HTMLButtonElement;status:HTMLElement;roster:string};
 private draft='';
 private retry?:{input:ChatInput;until:number};
 private loading?:Promise<void>;
 private sending=false;
 private waving=false;
 constructor(private client:TownClient,private host:ChatHost){}

 sync(){
  const snapshot=this.client.snapshot;
  const current=snapshot?.nearbyChat&&snapshot.serverInstance?snapshot.playerId+':'+snapshot.serverInstance:'';
  if(current!==this.identity){
   if(this.view?.root.isConnected)this.view.root.replaceChildren(element('p','The practice session changed. Reopen Chat.'));
   this.identity=current;
   const resident=current?snapshot!.playerId:'';
   if(resident!==this.resident){
    this.resident=resident;
    this.muted=readMutedSpeakers(resident);
   }
   this.muteView=undefined;
   this.entries=[];
   this.unread.clear();this.badge();
   this.bubbles.clear();
   this.draft='';
   this.retry=undefined;
   this.view=undefined;
   this.loading=undefined;
   this.sending=false;
   this.waving=false;
   this.hiddenSpeech=false;
  }
 }
 isMuted(id:string){return this.muted.has(id);}
 enabled(){this.sync();return !!this.identity;}
 liveSpeech(){
  this.sync();
  const room=this.host.room(),now=this.client.serverNow();
  if(this.hiddenSpeech||!this.bubbles.size||!chatRoom(room))return [];
  for(const [id,entry] of this.bubbles)if(this.muted.has(id)||entry.room!==room||entry.sentAt+CHAT_BUBBLE_MS<=now)this.bubbles.delete(id);
  return [...this.bubbles.values()].sort((a,b)=>b.sequence-a.sequence).slice(0,3);
 }
 receive(entry:NearbyMessage){
  this.sync();
  if(!this.identity||this.entries.some(candidate=>candidate.sequence===entry.sequence))return;
  this.merge([entry]);
  const reading=!!this.view?.root.isConnected&&!!this.view.root.closest('dialog[open]');
  this.unread.receive(entry,this.client.serverNow(),this.resident,this.muted.has(entry.senderId),reading);
  this.badge();
  this.confirm(entry);
  if(!this.muted.has(entry.senderId)&&entry.room===this.host.room()&&entry.sentAt+CHAT_BUBBLE_MS>this.client.serverNow())
   this.bubbles.set(entry.senderId,entry);
  this.paint();
 }
 private merge(messages:NearbyMessage[]){
  const history=new Map(this.entries.map(entry=>[entry.sequence,entry]));
  for(const entry of messages)history.set(entry.sequence,entry);
  const cutoff=this.client.serverNow()-CHAT_HISTORY_MS;
  this.entries=[...history.values()].filter(entry=>entry.sentAt>cutoff)
   .sort((a,b)=>a.sequence-b.sequence).slice(-CHAT_HISTORY_LIMIT);
 }
 private confirm(entry:NearbyMessage){
  if(entry.senderId!==this.client.snapshot?.playerId||entry.id!==this.retry?.input.id)return;
  this.retry=undefined;
  this.draft='';
  if(this.view?.root.isConnected){
   this.view.input.value='';
   this.view.status.textContent='Posted in nearby chat.';
  }
 }
 refresh(){
  if(!this.enabled()||!this.view?.root.isConnected||this.loading)return;
  const identity=this.identity;
  const work=this.client.nearbyHistory().then(entries=>{
   if(identity!==this.identity)return;
   this.merge(entries);
   for(const entry of entries)this.confirm(entry);
   this.paint();
  }).catch(()=>{
   if(identity===this.identity&&this.view?.root.isConnected)
    this.view.status.textContent='Couldn’t refresh the chat journal. Reopen Chat to try again.';
  }).finally(()=>{if(this.loading===work)this.loading=undefined;});
  this.loading=work;
 }
 show(){
  if(!this.enabled())return;
  this.host.open();
  this.unread.clear();this.badge();
  const root=element('section',undefined,'nearby-chat');
  const audience=element('p',undefined,'chat-audience');
  const list=element('ol',undefined,'chat-history');
  list.setAttribute('aria-label','Recent nearby messages');
  list.tabIndex=0;
  const settings=element('label',undefined,'chat-settings');
  const checkbox=element('input');
  checkbox.type='checkbox';
  checkbox.checked=this.hiddenSpeech;
  checkbox.onchange=()=>{
   this.hiddenSpeech=checkbox.checked;
   this.bubbles.clear();
  };
  settings.append(checkbox,document.createTextNode(' Hide speech bubbles'));
  const label=element('label','Say something nearby');
  label.htmlFor='nearby-message';
  const composer=element('div',undefined,'chat-composer');
  const input=element('input');
  input.id=label.htmlFor;
  input.type='text';
  input.maxLength=CHAT_MAX_LENGTH;
  input.dir='auto';
  input.value=this.draft;
  input.placeholder='Message';
  input.oninput=()=>{
   this.draft=input.value;
   if(this.view)this.view.prior=undefined;
   if(this.retry&&this.retry.input.text!==this.draft.trim())this.retry=undefined;
   this.paintControls();
  };
  input.onkeydown=event=>{
   if(event.key!=='Enter'||event.isComposing)return;
   event.preventDefault();
   event.stopPropagation();
   void this.post();
  };
  const send=element('button','Send','primary');
  send.type='button';
  send.onclick=()=>void this.post();
  const status=element('p','', 'chat-status');
  status.setAttribute('role','status');
  const tools=element('div',undefined,'chat-writing');
  const undo=element('button','Undo addition');
  undo.type='button';
  undo.onclick=()=>{
   const view=this.view;
   if(!view||view.input!==input||view.prior===undefined||this.sending||this.retry)return;
   input.value=this.draft=view.prior;
   view.prior=undefined;
   this.paintControls();
   status.textContent='Previous draft restored.';
   input.focus();
   input.setSelectionRange(input.value.length,input.value.length);
  };
  const count=element('span');
  count.id='nearby-remaining';
  input.setAttribute('aria-describedby',count.id);
  const perform=async(gesture:Gesture)=>{
   if(!root.isConnected||this.view?.root!==root||this.waving||this.retry||this.sending||
      !this.host.ready()||!chatRoom(this.host.room()))return;
   const identity=this.identity;
   this.waving=true;
   this.paintControls();
   status.textContent=gestureLabels[gesture].button+'…';
   try{await this.host.wave(gesture);}
   catch(error){
    if(this.view?.root===root&&root.isConnected)
     status.textContent=error instanceof Error?error.message:'Your gesture could not be confirmed.';
   }finally{
    if(identity===this.identity){this.waving=false;this.paintControls();}
   }
  };
  const gestures=(['wave',...otherGestures] as const).map(gesture=>{
   const button=element('button',gestureLabels[gesture].button);
   button.type='button';
   button.title='Greet the room without sending your draft';
   button.onclick=()=>perform(gesture);
   return button;
  });
  const row=element('div',undefined,'chat-gestures');
  row.setAttribute('role','group');
  row.setAttribute('aria-label','Gestures · keeps your draft private');
  row.append(...gestures);
  const pick=element('button','Gestures · G');
  pick.type='button';
  pick.onclick=this.host.pickGesture;
  pick.setAttribute('aria-keyshortcuts','G');
  pick.className='chat-picker';
  tools.append(row,pick,undo,count);
  composer.append(input,send);
  const activity=element('button','Activity journal','chat-activity');
  activity.type='button';
  activity.onclick=this.host.activity;
  const jump=element('button','Jump to latest','chat-jump');
  jump.type='button';
  jump.hidden=true;
  list.onscroll=()=>{
   if(list.scrollHeight-list.clientHeight-list.scrollTop<22)jump.hidden=true;
  };
  jump.onclick=()=>{
   list.scrollTop=list.scrollHeight;
   jump.hidden=true;
   list.focus({preventScroll:true});
  };
  const drafts=element('details',undefined,'chat-drafts');
  const names=element('div',undefined,'chat-names');
  drafts.append(element('summary','Quick phrases'),element('p','Add to your draft. Send a landmark invitation on its own to offer a walk.'),names);
  drafts.ontoggle=()=>{if(drafts.open)this.paintNames();};
  const find=chatFind(list,()=>this.client.serverNow());
  root.append(audience,find.root,list,jump,settings,this.speakerMutes(),drafts,label,composer,tools,status,activity);
  this.view={gestures:[...gestures,pick],undo,count,find,names,drafts,jump,root,list,input,send,status,audience};
  this.host.body.append(root);
  this.paint();
  this.refresh();
 }
 private speakerMutes(){
  const root=element('details',undefined,'chat-speaker-mutes');
  root.append(element('summary','Mute nearby speakers'));
  const controls=element('div',undefined,'chat-mute-controls');
  const label=element('label','Recent speaker');
  const select=element('select');
  select.id='chat-speaker-choice';
  label.htmlFor=select.id;
  const toggle=element('button','Mute speaker','destination');
  toggle.type='button';
  const status=element('p');
  status.setAttribute('role','status');
  controls.append(label,select,toggle,status);
  root.append(controls);
  this.muteView={root,select,toggle,status,roster:''};
  select.onchange=()=>this.paintMutes();
  toggle.onclick=()=>{
   const id=select.value;
   const name=this.muted.get(id)??this.entries.find(entry=>entry.senderId===id)?.senderName;
   if(!id||id===this.resident||!name)return;
   const muted=!this.muted.has(id);
   if(muted&&this.muted.size>=MUTE_LIMIT){
    status.textContent='Unmute a speaker before adding another.';
    return;
   }
   if(muted){
    this.muted.set(id,name);
    this.host.muted?.();
    this.bubbles.delete(id);
   }else this.muted.delete(id);
   let saved=true;
   try{localStorage.setItem(muteKey(this.resident),JSON.stringify([...this.muted]));}
   catch{saved=false;}
   status.textContent=name+(muted?' muted':' unmuted')+(saved?'.':' for this visit.');
   this.paint();
  };
  return root;
 }
 private paintMutes(){
  const view=this.muteView;
  if(!view?.root.isConnected)return;
  const speakers=new Map(this.muted);
  for(const entry of this.entries)if(entry.senderId!==this.resident)speakers.set(entry.senderId,entry.senderName);
  view.root.hidden=speakers.size===0&&!view.root.open;
  const options=[...speakers].map(([id,name])=>[id,this.muted.has(id)?name+' · muted':name] as const);
  const roster=JSON.stringify(options);
  if(view.roster!==roster){
   const selection=view.select.value;
   view.select.replaceChildren(new Option('Choose a speaker',''),...options.map(([id,name])=>new Option(name,id)));
   view.select.value=speakers.has(selection)?selection:'';
   view.roster=roster;
  }
  view.toggle.disabled=!view.select.value;
  view.toggle.textContent=this.muted.has(view.select.value)?'Unmute speaker':'Mute speaker';
 }
 private paintNames(){
  const view=this.view,room=this.host.room();
  if(!view?.root.isConnected||!chatRoom(room))return;
  const recent=()=>recentNames(this.entries,this.resident,room,this.muted,this.client.serverNow());
  const names=recent(),key=JSON.stringify([room,names]);
  if(view.names.dataset.key===key)return;
  view.names.dataset.key=key;
  view.names.replaceChildren();
  if(!names.length)return;
  view.names.append(element('p','Address someone by name. Everyone within earshot can hear you.'));
  for(const name of names){
   const add=element('button','Address '+name);
   add.type='button';
   add.onclick=()=>{
    if(this.sending||this.retry||this.view!==view||room!==this.host.room())return;
    if(!recent().includes(name)){this.paintNames();return;}
    const next=addressDraft(this.draft,name);
    if(next===null){view.status.textContent='That name won’t fit. Shorten your draft first.';return;}
    if(next!==this.draft)view.prior=this.draft;
    view.input.value=this.draft=next;
    view.drafts.open=false;
    view.status.textContent='Nearby draft only. Everyone within earshot can hear it if you send.';
    this.paintControls();
    view.input.focus();
    view.input.setSelectionRange(next.length,next.length);
   };
   view.names.append(add);
  }
 }
 private paintControls(){
  const view=this.view;
  if(!view?.root.isConnected)return;
  const room=this.host.room(),allowed=chatRoom(room);
  view.audience.textContent=allowed?ROOM_NAMES[room]+' · Residents within earshot.':'You can talk in the town square, Mossbank or Hidden Valley.';
  view.input.readOnly=this.sending;
  if(!this.draft||this.sending||this.retry||!allowed||view.drafts.dataset.room!==room)view.prior=undefined;
  view.undo.hidden=view.prior===undefined;
  const remaining=CHAT_MAX_LENGTH-this.draft.length;
  const caption=remaining+' characters left';
  if(view.count.textContent!==caption)view.count.textContent=caption;
  view.count.classList.toggle('chat-low',remaining<20);
  view.drafts.hidden=!allowed||this.sending||!!this.retry;
  if(allowed&&view.drafts.dataset.room!==room){
   view.drafts.dataset.room=room;
   view.drafts.querySelectorAll(':scope > button').forEach(button=>button.remove());
   for(const [label,line] of chatDrafts(room)){
    const add=element('button',label);
    add.type='button';
    add.onclick=()=>{
     if(this.sending||this.retry||room!==this.host.room()||this.view!==view)return;
     const next=appendDraft(this.draft,line);
     if(next===null){view.status.textContent='That phrase won’t fit. Shorten your draft first.';return;}
     if(next!==this.draft)view.prior=this.draft;
     view.input.value=this.draft=next;
     view.drafts.open=false;
     view.status.textContent='Draft updated. Press Send when ready.';
     this.paintControls();
     view.input.focus();
    };
    view.drafts.append(add);
   }
  }
  for(const button of view.gestures){
   button.hidden=!allowed;
   button.disabled=this.waving||this.sending||!!this.retry||!this.host.ready();
  }
  view.send.disabled=this.waving||this.sending||!allowed||!this.draft.trim()||!this.host.ready();
  view.send.textContent=this.sending?'Sending…':this.retry?'Retry':'Send';
 }
 private paint(){
  const view=this.view;
  if(!view?.root.isConnected)return;
  const pinned=view.list.scrollHeight-view.list.clientHeight-view.list.scrollTop<22;
  const oldTop=view.list.getBoundingClientRect().top;
  const anchor=pinned?undefined:Array.from(view.list.children).find(row=>row.getBoundingClientRect().bottom>oldTop);
  const offset=anchor?anchor.getBoundingClientRect().top-oldTop:0;
  const last=view.list.lastElementChild?.getAttribute('data-sequence');
  const rows=this.entries.filter(entry=>!this.muted.has(entry.senderId)).map(entry=>{
   const row=element('li');
   row.dataset.sequence=String(entry.sequence);
   view.find.identify(row,entry.senderId);
   if(entry.senderId===this.resident)row.dataset.mine='';
   const label=element('div',undefined,'chat-meta');
   const name=element('strong',entry.senderName);
   name.dir='auto';
   const stamp=element('time',dateFormat.format(entry.sentAt));
   stamp.dateTime=new Date(entry.sentAt).toISOString();
   const message=element('p',entry.text);
   message.dir='auto';
   label.append(name,stamp,element('span',ROOM_NAMES[entry.room]));
   row.append(label,message);
   const meeting=meetingFor(entry,this.host.room(),this.client.serverNow());
   if(meeting){
    const walk=element('button','Walk to '+meeting.place,'chat-meeting');
    walk.type='button';
    walk.onclick=()=>{
     if(this.view!==view||!walk.isConnected)return;
     if(!this.entries.includes(entry)||this.muted.has(entry.senderId)||
        !meetingFor(entry,this.host.room(),this.client.serverNow())){
      view.status.textContent='That invitation is no longer available here.';return;
     }
     if(this.sending||this.retry||!this.host.ready()){
      view.status.textContent='Finish sending and wait for the town before walking.';return;
     }
     if(!this.host.walkToMeeting(meeting.id))view.status.textContent='That walk is unavailable right now.';
    };
    row.append(walk);
   }
   return row;
  });
  view.list.replaceChildren(...(rows.length?rows:[element('li',this.entries.length?
   'Messages from muted speakers are hidden.':'No nearby messages yet.')]));
  view.find.refresh();
  this.paintMutes();this.paintNames();
  if(pinned){view.list.scrollTop=view.list.scrollHeight;view.jump.hidden=true;}
  else{
   const same=rows.find(row=>row.dataset.sequence===anchor?.getAttribute('data-sequence'));
   if(same)view.list.scrollTop+=same.getBoundingClientRect().top-oldTop-offset;
   else view.list.scrollTop=0;
   if(Number(rows.at(-1)?.dataset.sequence)>Number(last))view.jump.hidden=false;
  }
  this.paintControls();
 }
 private async post(){
  const view=this.view,room=this.host.room(),snapshot=this.client.snapshot;
  if(this.waving||this.sending||!view?.root.isConnected||!chatRoom(room)||!snapshot?.serverInstance||!this.host.ready())return;
  const identity=this.identity,now=this.client.serverNow();
  const raw=this.draft.trim();
  if(!raw)return;
  if(this.retry&&(this.retry.until<=now||this.retry.input.room!==room)){
   const stillRecent=this.retry.until>now;
   if(!stillRecent)this.retry=undefined;
   view.status.textContent=stillRecent?'Return to the original room to retry that message.':'That retry expired. Read the journal before sending it again.';
   this.paintControls();
   this.refresh();
   return;
  }
  const parsed=chatInputSchema.safeParse(this.retry?.input??{
   id:crypto.randomUUID(),room,text:raw,serverInstance:snapshot.serverInstance,
  });
  if(!parsed.success){view.status.textContent='Write one line of up to '+CHAT_MAX_LENGTH+' characters.';return;}
  this.retry??={input:parsed.data,until:now+60_000};
  this.sending=true;
  this.paintControls();
  try{
   const entry=await this.client.sendNearby(parsed.data);
   if(identity===this.identity)this.receive(entry);
  }catch(error){
   if(identity!==this.identity||!this.retry)return;
   const failure=error as Error&{definite?:boolean};
   if(failure.definite)this.retry=undefined;
   if(this.view?.root.isConnected)this.view.status.textContent=failure.definite?failure.message:'Delivery is uncertain. Retry this same message.';
  }finally{
   if(identity===this.identity){this.sending=false;this.paintControls();}
  }
 }
}
