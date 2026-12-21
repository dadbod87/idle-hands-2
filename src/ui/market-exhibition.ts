import {HOME_KEEPSAKES} from '../game/home-keepsake.ts';
import {ownsQuayPrint} from '../game/quay.ts';
import {availableMarketExhibits,marketExhibitId,type MarketExhibitId} from '../game/market-exhibition.ts';
import {ownsMakersRibbon} from '../game/market-shelter.ts';
import type {TownClient} from './town-client.ts';

type Host={
 open:(title:string)=>void;
 body:HTMLElement;
 atMarket:()=>boolean;
 back:()=>void;
 quay:()=>void;
};

export function showMarketExhibition(host:Host,town:TownClient,requested?:MarketExhibitId){
 const owner=town.snapshot?.playerId;
 if(!owner||!town.snapshot?.marketExhibition||!host.atMarket())return;
 host.open('Makers’ Fair exhibits');
 const panel=document.createElement('section');
 panel.className='market-exhibition';
 host.body.append(panel);
 const present=()=>panel.isConnected&&town.snapshot?.playerId===owner&&host.atMarket();
 const controls=document.createElement('section');
 const heading=document.createElement('h3');
 heading.textContent='Your exhibit';
 const explanation=document.createElement('p');
 explanation.textContent='Choose one keepsake. You keep the original.';
 const yourExhibit=document.createElement('p');
 const select=document.createElement('select');
 select.setAttribute('aria-label','Keepsake to exhibit');
 const status=document.createElement('p');
 status.role='status';
 status.tabIndex=-1;
 const button=(label:string,activate:()=>void)=>{
  const element=document.createElement('button');
  element.type='button';
  element.className='destination';
  element.textContent=label;
  element.onclick=activate;
  return element;
 };
 const exhibit=button('Exhibit with my name',()=>{
  const result=marketExhibitId.safeParse(select.value);
  if(result.success)void change(result.data);
 });
 const remove=button('Take down your exhibit',()=>void change(null));
 const retry=button('Confirm previous request',()=>void change(undefined));
 const front=button('Back to the makers’ board',host.back);
 const gallery=document.createElement('section');
 gallery.className='market-exhibition-gallery';
 const galleryHeading=document.createElement('h3');
 galleryHeading.textContent='On display';
 galleryHeading.tabIndex=-1;
 galleryHeading.id='fair-exhibit-display';
 const jump=document.createElement('a');
 jump.className='market-exhibition-jump';
 jump.href='#fair-exhibit-display';
 jump.textContent='Jump to recent exhibits';
 jump.hidden=true;
 jump.onclick=event=>{
  event.preventDefault();
  galleryHeading.focus({preventScroll:true});
  galleryHeading.scrollIntoView({block:'center'});
 };
 const galleryNote=document.createElement('p');
 galleryNote.textContent='The five most recent exhibits.';
 const display=document.createElement('ul');
 const coast=button('Walk to Bellwether Quay',()=>{
  if(present()&&town.snapshot?.bridge.phase==='open')host.quay();
 });
 const clue=document.createElement('p');
 clue.textContent='Want your own print? Help Iona light the lamp. Find three tide marks at the Quay.';
 gallery.append(galleryHeading,galleryNote,display,clue,coast);
 controls.append(heading,explanation,yourExhibit,select,exhibit,remove,retry,status);
 panel.append(front,jump,controls,gallery);
 let busy=false;
 let lastOptions='';
 let lastDisplay='';
 function render(){
  const snapshot=town.snapshot;
  const wall=snapshot?.marketExhibition;
  if(!present()||!snapshot||!wall)return;
  const items=availableMarketExhibits({ribbon:ownsMakersRibbon(snapshot.quest.awarded),
   quay:ownsQuayPrint(snapshot.quest.awarded),sketches:snapshot.workshop.sketches,key:!!snapshot.filterMiteKeyOwned,chart:!!snapshot.archiveChartOwned,gauge:!!snapshot.collectorGaugeOwned});
  const options=items.join(',');
  if(lastOptions!==options){
   const selected=requested??select.value;
   requested=undefined;
   select.replaceChildren(...items.map(item=>new Option(HOME_KEEPSAKES[item].name,item)));
   if(items.includes(selected as MarketExhibitId))select.value=selected;
   lastOptions=options;
  }
  yourExhibit.hidden=items.length>0&&!wall.own;
  yourExhibit.textContent=wall.own?'You’re showing '+HOME_KEEPSAKES[wall.own].name+'.':
   'Bring a ribbon, field certificate, dungeon keepsake or Bellwether print to exhibit here.';
  const visitor=!items.length&&!wall.own;
  heading.hidden=visitor;
  explanation.hidden=visitor;
  // Put the artwork and its outing ahead of the maker instructions
  // when a visitor has nothing to post.
  if(visitor&&controls.nextElementSibling===gallery)panel.insertBefore(gallery,controls);
  if(!visitor&&gallery.nextElementSibling===controls)panel.insertBefore(controls,gallery);
  select.hidden=!items.length;
  exhibit.hidden=!items.length;
  remove.hidden=wall.own===null;
  retry.hidden=!town.retryAvailable;
  const blocked=busy||town.isSaving||town.retryAvailable;
  select.disabled=blocked;
  exhibit.disabled=blocked||!select.value||select.value===wall.own;
  remove.disabled=blocked;
  retry.disabled=busy;
  coast.hidden=clue.hidden=snapshot.bridge.phase!=='open'||items.includes('quay-print')||
   !wall.display.some(work=>work.keepsake==='quay-print');
  const picture=JSON.stringify(wall.display);
  if(picture===lastDisplay)return;
  lastDisplay=picture;
  jump.hidden=!wall.display.length||!items.length;
  galleryNote.textContent=wall.display.length?'Recent exhibits, newest first.':'The display is empty. Someone will have to be first.';
  display.replaceChildren();
  for(const work of wall.display){
   const info=HOME_KEEPSAKES[work.keepsake];
   const item=document.createElement('li');
   const art=document.createElement('img');
   art.src=info.art;art.alt='';art.width=60;art.height=48;
   const title=document.createElement('strong');
   title.textContent=info.name;
   const credit=document.createElement('span');
   credit.textContent='Shown by '+work.name;
   item.append(art,title,credit);
   display.append(item);
  }
 }
 select.onchange=render;
 async function change(item:MarketExhibitId|null|undefined){
  if(!present()||busy||town.isSaving)return;
  busy=true;
  status.textContent='Saving your exhibit…';
  render();
  try{
   if(item===undefined)await town.retry(present);
   else await town.command({kind:'display-market-exhibit',expectedPlayerId:owner,keepsake:item},present);
   if(present())status.textContent=town.lastMessage;
  }catch(error){
   if(present())status.textContent=(error as Error).message;
  }finally{
   busy=false;
   if(present()){
    render();
    status.focus({preventScroll:true});
    status.scrollIntoView({block:'nearest'});
   }
  }
 }
 const unsubscribe=town.subscribe(()=>{if(!busy)render();});
 const observer=new MutationObserver(()=>{
  if(!panel.isConnected){unsubscribe();observer.disconnect();}
 });
 observer.observe(host.body,{childList:true});
 const fromPrint=requested==='quay-print';
 render();
 if(fromPrint&&!select.hidden)requestAnimationFrame(()=>{
  if(!present())return;
  select.focus({preventScroll:true});
  const dialog=panel.closest('dialog');
  const edge=dialog?.querySelector('.dialog-head')?.getBoundingClientRect().bottom;
  if(dialog&&edge)dialog.scrollTop+=heading.getBoundingClientRect().top-edge-8;
  else select.scrollIntoView({block:'center'});
 });
}
