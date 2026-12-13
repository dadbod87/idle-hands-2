import {revealAtlasPage} from './atlas-index.ts';
import {plantingMinutes} from '../game/wick-garden.ts';
import {albumSeals} from '../game/night-post.ts';
import {millRank,MILL_EXTENSIONS,MILL_PINS,millStop,MILL_STAGES,nearMillTask,type MillOrder,type MillPlace} from '../game/river-mill.ts';
import {TOWN_SCHEMA} from '../game/protocol-version.ts';

type Board=MillOrder&{crew:{name:string;count:number}[]};
export function showMill(page:HTMLElement,order:Board,here:MillPlace,focus:boolean,walk:(id:string)=>void,refresh:()=>void){
 const box=document.createElement('details');box.open=focus;box.dataset.millTicket=String(order.ticket);
 const summary=document.createElement('summary');
 summary.style.cssText='cursor:pointer;padding:12px 0;font-weight:bold';
 summary.textContent='Riverwalk mill · '+(order.open?'Open for orders':order.total+' / 18 loads');
 box.append(summary);page.append(box);
 if(focus)revealAtlasPage(summary);
 const note=(line:string)=>{const p=document.createElement('p');p.textContent=line;box.append(p);return p;};
 const button=(label:string,run:()=>void)=>{
  const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=run;
  b.style.cssText='white-space:normal;min-height:44px;margin:3px';box.append(b);return b;
 };
 const when=(timestamp:number)=>new Date(timestamp).toLocaleString(undefined,{weekday:'short',hour:'numeric',minute:'2-digit'});
 if(!order.open){
  note('Mara’s crew needs six loads per stage. Each build takes a day. The finished mill grinds compost for every gardener.');
  for(let i=0;i<3;i++){
   const n=Math.max(0,Math.min(6,order.total-i*6));
   const line=note(MILL_STAGES[i]+' · '+(order.stage>i?'Built':order.stage===i&&order.curing?'Building until '+when(order.deadline):n+' / 6'));
   const meter=document.createElement('progress');meter.max=6;meter.value=n;
   meter.setAttribute('aria-label',MILL_STAGES[i]);meter.style.cssText='display:block;width:100%;accent-color:#397865';line.append(meter);
  }
 }else{
  note('The wheel is turning. The crew has brought in '+(order.loads??0)+' supply loads since opening.');
  const level=order.level??0;
  note('Town benefits · Grave bloom '+plantingMinutes(true,level,false)+' min · Tide lily '+plantingMinutes(true,level,false,true)+' min · Album '+albumSeals(level)+' seals');
  note('“Leave a light on the roof. My sister still looks for this bend from the ferry.” — Mara');
  for(const extension of MILL_EXTENSIONS){
   const n=Math.min(order.loads??0,extension.at);
   const line=note(extension.name+' · '+(n===extension.at?'Built':n+' / '+extension.at)+' · '+extension.reward);
   if(n<extension.at){
    const meter=document.createElement('progress');meter.max=extension.at;meter.value=n;
    meter.setAttribute('aria-label',extension.name);meter.style.cssText='display:block;width:100%;accent-color:#397865';line.append(meter);
   }
  }
  note('All residents benefit. Plants already growing keep their original harvest time.');
 }
 const rank=millRank(order.count),pin=MILL_PINS[rank],next=MILL_PINS[rank+1];
 note('Your deliveries · '+order.count+' · '+pin.title);
 if(rank)note(pin.name+' pinned to your pack. Other travelers can see it when your cape is off.');
 if(next){
  const left=next.at-order.count;
  note(next.name+' · '+left+' more '+(left===1?'delivery':'deliveries')+' to earn this pin.');
 }
 if(order.leg)note('Carrying '+order.cargo.toLowerCase()+' · '+order.leg+' / 2 stops. Your load is saved.');
 if(!order.available){
  note('Your next shift opens '+when(Math.max(order.deadline,order.nextAt))+'.');
 }else{
  const stop=millStop(order.destination);
  note(order.task+' at '+stop.name+'. Deliver to Riverwalk once every six hours.');
  if(!nearMillTask(order,here))button('Mill route · '+stop.name,()=>walk(stop.id));
  else{
   const submit=button(order.task,async()=>{
    submit.disabled=true;
    try{
     const r=await fetch('/api/town/mill',{method:'POST',headers:{'X-IH2-Schema':TOWN_SCHEMA,'Content-Type':'application/json'},body:JSON.stringify({version:order.ticket})});
     if(!r.ok)throw Error();
     if(box.isConnected)refresh();
    }catch{note('The crew couldn’t confirm this step. Refresh to see your saved load.').setAttribute('role','status');}
   });
  }
 }
 button('Refresh mill orders',refresh);
 if(order.crew.length)note('Crew ledger · '+order.crew.map(w=>w.name+' × '+w.count).join(' · '));
}
