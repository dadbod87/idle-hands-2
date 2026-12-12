import {addressForPlot} from '../game/neighborhood.ts';
import type {TownClient,TownPlot} from './town-client.ts';

const maximum=3;
const recordKey=(plot:TownPlot)=>JSON.stringify([plot.id,plot.ownerId]);
const normalize=(value:string)=>value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const ownerName=(plot:TownPlot)=>plot.ownerName??'Resident';

/** Shortcuts are per resident and per browser. The actual visit follows the town's door route. */
export function homeRecords(client:TownClient,owner:string,enter:(plotId:string)=>void){
 const plots=client.snapshot?.plots.filter(plot=>plot.ownerId&&plot.ownerId!==owner)??[];
 if(!plots.length)return;
 const counts=new Map<string,number>();
 for(const plot of plots){
  const name=normalize(ownerName(plot)).trim();
  counts.set(name,(counts.get(name)??0)+1);
 }
 const addressSuffix=(plot:TownPlot)=>(counts.get(normalize(ownerName(plot)).trim())??0)>1
  ?' at '+addressForPlot(plot.id).label:'';
 const directory=new Map(plots.map(plot=>[recordKey(plot),plot]));
 const key='ih2:saved-homes:v1:'+owner;
 const read=():string[]=>{
  try{
   const value:unknown=JSON.parse(localStorage.getItem(key)??'[]');
   return Array.isArray(value)?[...new Set(value.filter(id=>typeof id==='string'&&directory.has(id)))].slice(0,maximum):[];
  }catch{return [];}
 };
 const button=(text:string,action:()=>void)=>{
  const control=document.createElement('button');control.type='button';control.className='destination';
  control.textContent=text;control.onclick=()=>{if(!client.isSaving&&client.snapshot?.playerId===owner)action();};
  return control;
 };
 const visit=(plot:TownPlot)=>{
  if(client.snapshot?.plots.some(current=>current.id===plot.id&&current.ownerId===plot.ownerId))enter(plot.id);
  else status.textContent='The home is no longer listed. Refresh housing information.';
 };
 const shortcuts=document.createElement('section');
 shortcuts.className='housing-saved-homes';
 shortcuts.setAttribute('aria-label','Saved homes');
 const title=document.createElement('h3');title.textContent='Saved homes';
 const saved=document.createElement('div');
 shortcuts.append(title,saved);
 const records=document.createElement('details');
 records.dataset.registryRecords='';
 const summary=document.createElement('summary');
 summary.textContent='Other home records · '+plots.length;
 const status=document.createElement('p');status.className='housing-record-status';status.setAttribute('role','status');
 const searchStatus=document.createElement('p');searchStatus.className='housing-record-status';searchStatus.setAttribute('role','status');
 const list=document.createElement('div');
 records.append(summary,searchStatus,list);
 const toggles=new Map<string,HTMLButtonElement>();
 const rows: {node:HTMLElement;terms:string}[]=[];
 if(plots.length>6){
  const label=document.createElement('label');label.className='housing-record-search';label.textContent='Find a home';
  const search=document.createElement('input');search.type='search';search.autocomplete='off';search.enterKeyHint='search';
  label.append(search);records.insertBefore(label,searchStatus);
  search.oninput=()=>{
   const terms=normalize(search.value).trim().split(/\s+/);
   let visible=0;
   for(const row of rows){row.node.hidden=!terms.every(term=>row.terms.includes(term));if(!row.node.hidden)visible++;}
   searchStatus.textContent=visible?visible+' '+(visible===1?'home':'homes')+' found.':'No homes match.';
  };
  search.onkeydown=event=>{
   if(event.key!=='Enter'||event.isComposing)return;
   event.preventDefault();
   list.querySelector<HTMLElement>('.town-plot:not([hidden]) button')?.focus();
  };
 }
 for(const plot of plots){
  const name=ownerName(plot),suffix=addressSuffix(plot),address=addressForPlot(plot.id).label,id=recordKey(plot);
  const row=document.createElement('section');row.className='town-plot housing-record-row';
  const caption=document.createElement('p');caption.textContent=name+' · '+address;
  const save=button('Save',()=>change(id));
  toggles.set(id,save);
  save.setAttribute('aria-label','Save '+name+'’s home'+suffix);
  const actions=document.createElement('div');actions.className='housing-record-actions';
  const go=button('Visit',()=>visit(plot));
  go.setAttribute('aria-label','Visit '+name+suffix);
  actions.append(go,save);row.append(caption,actions);
  rows.push({node:row,terms:normalize(name+' '+address)});list.append(row);
 }
 function paint(ids:string[]){
  shortcuts.hidden=!ids.length;
  saved.replaceChildren();
  for(const id of ids){
   const plot=directory.get(id)!,name=ownerName(plot),suffix=addressSuffix(plot);
   const row=document.createElement('div');row.className='housing-saved-row';
   const caption=document.createElement('p');caption.textContent=name+suffix;
   const actions=document.createElement('div');actions.className='housing-record-actions';
   const go=button('Visit',()=>visit(plot));
   go.setAttribute('aria-label','Visit '+name+suffix);
   const remove=button('Remove',()=>change(id,true));
   remove.setAttribute('aria-label','Remove '+name+'’s home'+suffix+' from saved homes');
   actions.append(go,remove);
   row.append(caption,actions);saved.append(row);
  }
  for(const [id,control] of toggles){
   const selected=ids.includes(id);
   control.setAttribute('aria-pressed',String(selected));
   control.textContent=selected?'✓ Saved':'Save';
  }
 }
 function change(id:string,quick=false){
  const ids=read(),selected=ids.includes(id);
  if(!selected&&ids.length>=maximum){
   status.textContent='Three homes saved. Remove one to make room.';
   return;
  }
  const updated=selected?ids.filter(value=>value!==id):[...ids,id];
  try{localStorage.setItem(key,JSON.stringify(updated));}
  catch{status.textContent='This browser could not update saved homes.';return;}
  paint(updated);
  const plot=directory.get(id)!;
  const home=ownerName(plot)+'’s home'+addressSuffix(plot);
  status.textContent=selected?`Removed ${home} from saved homes.`:`Saved ${home} in this browser.`;
  if(quick)(saved.querySelector('button')??summary).focus();
 }
 paint(read());
 return {shortcuts,records,status};
}
