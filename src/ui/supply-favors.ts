import {RESOURCE_IDS,type ResourceId} from '../game/live-workshop.ts';
import {SUPPLY_FAVOR_LABELS,type SupplyFavorAction,type SupplyFavors} from '../game/supply-favors.ts';
import type {TownClient} from './town-client.ts';
import './supply-favors.css';

type Host={open:(title:string)=>void;body:HTMLElement;back:()=>void;backLabel:string;atShelf:()=>boolean;walk:()=>void;walkLabel:string};
function element<K extends keyof HTMLElementTagNameMap>(tag:K,text?:string,className?:string){
 const node=document.createElement(tag);
 if(text!==undefined)node.textContent=text;
 if(className)node.className=className;
 return node;
}
const refreshDelay=100;
const deadline=new Intl.DateTimeFormat(undefined,{weekday:'short',hour:'numeric',minute:'2-digit'});
function expires(at:number){
 const time=element('time','Until '+deadline.format(at));
 time.dateTime=new Date(at).toISOString();
 return time;
}
function button(label:string,act:()=>void,primary=false){
 const control=element('button',label,primary?'destination primary':'destination');
 control.type='button';
 control.onclick=act;
 return control;
}

export function showSupplyFavors(host:Host,client:TownClient){
 const player=client.snapshot?.playerId,service=client.snapshot?.serverInstance;
 if(!client.snapshot?.supplyFavors)return;
 host.open('Supply favors');
 const root=element('section',undefined,'supply-favors');
 const contents=element('div',undefined,'supply-favor-content');
 const status=element('p','Checking the shelf…','supply-favor-status');
 status.role='status';
 status.tabIndex=-1;
 root.tabIndex=-1;
 root.append(element('p','Offer one material. It stays in your Bag until the other resident accepts.'),status,contents,
  button(host.backLabel,host.back));
 host.body.append(root);

 let view:SupplyFavors|undefined,recipient='',resource:ResourceId|'',timer:number|undefined;
 let reading=false,requested=false,saving=false,readFailed=false;
 let refreshTimer:number|undefined;
 const current=()=>root.isConnected&&client.snapshot?.playerId===player&&client.snapshot?.serverInstance===service;
 function refresh(){
  if(!current())return;
  requested=true;
  scheduleRead();
 }
 function scheduleRead(){
  if(reading||saving||refreshTimer!==undefined||!requested||!current())return;
  // A command reply and its live invalidation can describe the same change.
  refreshTimer=window.setTimeout(()=>{
   refreshTimer=undefined;
   if(current()&&!reading&&!saving)void load();
  },refreshDelay);
 }
 async function load(){
  reading=true;requested=false;
  try{
   const next=await client.supplyFavors();
   if(!current())return;
   view=next;
   readFailed=false;
   if(status.textContent==='Checking the shelf…')status.textContent='';
   render();
  }catch{
   if(current()){
    readFailed=true;
    if(status.textContent==='Checking the shelf…')status.textContent='';
    render();
   }
  }finally{
   reading=false;
   scheduleRead();
  }
 }
 function render(){
  if(!current()){if(root.isConnected)root.replaceChildren(element('p','The practice session changed. Reopen the shelf.'));return;}
  if(timer!==undefined)window.clearTimeout(timer);
  const now=client.serverNow();
  const atShelf=host.atShelf();
  const enabled=!readFailed&&!saving&&!client.retryAvailable&&!client.isSaving&&atShelf;
  const incoming=view?.incoming.filter(offer=>offer.expiresAt>now)??[];
  const outgoing=view?.outgoing&&view.outgoing.expiresAt>now?view.outgoing:null;
  const reads=[...incoming,...(outgoing?[outgoing]:[])];
  if(reads.length)timer=window.setTimeout(refresh,Math.max(25,Math.min(...reads.map(offer=>offer.expiresAt))-now+20));
  const active=document.activeElement;
  const focus=active instanceof HTMLElement&&contents.contains(active)?active.dataset.favorFocus:undefined;
  contents.replaceChildren();
  if(client.supplyFavorRetryAvailable){
   contents.append(button('Retry the same favor',()=>void submit(null),true));
   return;
  }
  if(readFailed){
   const error=element('p','Could not read the shelf. Refresh it to see current offers.');
   error.setAttribute('role','status');
   const retry=button('Refresh shelf',refresh,true);
   retry.dataset.favorFocus='refresh';
   contents.append(error,retry);
  }
  if(!view)return;

  if(!atShelf){
   contents.append(element('p','Visit the café shelf to accept or decline.'),button(host.walkLabel,host.walk,true));
  }
  if(incoming.length){
   contents.append(element('h3','Offered to you'));
   for(const offer of incoming){
    const card=element('article',undefined,'supply-favor-card');
    const name=element('strong','1 '+SUPPLY_FAVOR_LABELS[offer.resource]+' from '+offer.name);
    name.dir='auto';
    const accept=button('Accept',()=>void submit({kind:'accept',offerId:offer.id}),true);
    const refuse=button('Decline',()=>void submit({kind:'decline',offerId:offer.id}));
    accept.setAttribute('aria-label','Accept '+SUPPLY_FAVOR_LABELS[offer.resource]+' from '+offer.name);
    refuse.setAttribute('aria-label','Decline '+SUPPLY_FAVOR_LABELS[offer.resource]+' from '+offer.name);
    accept.disabled=refuse.disabled=!enabled;
    accept.dataset.favorFocus=offer.id+':accept';
    refuse.dataset.favorFocus=offer.id+':decline';
    const details=element('div',undefined,'supply-favor-details');
    details.append(name,expires(offer.expiresAt));
    card.append(details);
    if(atShelf){
     const actions=element('div',undefined,'supply-favor-actions');
     actions.append(accept,refuse);
     card.append(actions);
    }
    contents.append(card);
   }
  }else contents.append(element('p','No offers for you right now.'));
  if(outgoing){
   const card=element('article',undefined,'supply-favor-card');
   const name=element('strong','1 '+SUPPLY_FAVOR_LABELS[outgoing.resource]+' for '+outgoing.name);
   name.dir='auto';
   const withdraw=button('Withdraw offer',()=>void submit({kind:'withdraw',offerId:outgoing.id}));
   withdraw.disabled=!enabled;
   withdraw.dataset.favorFocus='withdraw';
   card.append(name,expires(outgoing.expiresAt));
   if(atShelf)card.append(withdraw);
   contents.append(element('h3','Your offer'),card);
  }else if(atShelf){
   const card=element('div',undefined,'supply-favor-compose');
   const neighbor=element('select');
   const materials=element('select');
   const first=element('label','Neighbor'),second=element('label','Material');
   neighbor.dataset.favorFocus='neighbor';
   materials.dataset.favorFocus='material';
   neighbor.append(new Option('Choose a neighbor',''),...view.neighbors.map(peer=>new Option(peer.name,peer.id)));
   materials.append(new Option('Choose a material',''),...RESOURCE_IDS.map(id=>new Option(SUPPLY_FAVOR_LABELS[id],id)));
   neighbor.value=recipient||'';
   materials.value=resource||'';
   first.htmlFor=neighbor.id='favor-neighbor';
   second.htmlFor=materials.id='favor-material';
   const stock=element('p','');
   const send=button('Post offer',()=>{if(recipient&&resource)void submit({kind:'offer',recipientId:recipient,resource});},true);
   send.dataset.favorFocus='offer';
   const paint=()=>{
    const selected=RESOURCE_IDS.find(id=>id===materials.value);
    recipient=neighbor.value;
    resource=selected??'';
    const have=selected?client.snapshot?.workshop.inventory[selected]??0:0;
    const name=selected==='supplies'&&have!==1?'Supplies':selected?SUPPLY_FAVOR_LABELS[selected]:'';
    stock.textContent=selected?'In your Bag · '+have+' '+name:'';
    send.disabled=!enabled||!recipient||!selected||have===0;
   };
   neighbor.onchange=materials.onchange=paint;
   neighbor.disabled=materials.disabled=!enabled;
   paint();
   card.append(first,neighbor,second,materials,stock,send);
   contents.append(element('h3','Offer a material'),card);
  }
  if(focus){
   const next=Array.from(contents.querySelectorAll<HTMLElement>('[data-favor-focus]')).find(node=>node.dataset.favorFocus===focus);
   if(next||focus==='refresh')(next??root).focus({preventScroll:true});
  }
 }
 async function submit(action:SupplyFavorAction|null){
  if(saving||!current()||!host.atShelf()||action&&(!view||readFailed))return;
  saving=true;
  status.textContent='Confirming the favor…';
  render();
  try{
   const response=await client.supplyFavor(action,Math.max(view?.revision??0,client.snapshot?.workshop.revision??0),current);
   if(!current())return;
   status.textContent=response.message;
  }catch(error){
   if(current())status.textContent=error instanceof Error?error.message:'The favor could not be confirmed.';
  }finally{
   saving=false;
   if(!current())return;
   render();
   status.focus({preventScroll:true});
   if(!client.supplyFavorRetryAvailable)refresh();
  }
 }
 if(client.supplyFavorRetryAvailable)render();
 else refresh();
 return {refresh,repaint:render,close:()=>{
  if(timer!==undefined)window.clearTimeout(timer);
  if(refreshTimer!==undefined)window.clearTimeout(refreshTimer);
 }};
}
