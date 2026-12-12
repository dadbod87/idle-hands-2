import type {Headwear} from '../art/headwear.ts';
import {residentArt} from '../art/variety.ts';
import {chartMarks} from '../game/coastal-chart.ts';

const included=()=>!!document.querySelector('meta[name="ih2-coast"]');
function progress(){
 try{return chartMarks(localStorage.getItem('ih2.study.bellwether.v1'))}
 catch{return null}
}
function stamp(count:number|null){
 if(count===null)return 'Save unavailable';
 return count===3?'Low-Water Chart earned':count+' of 3 tide marks surveyed';
}
function trip(trigger:HTMLButtonElement,rig:string,hat:Headwear|null){
 const panel=document.createElement('dialog');
 panel.setAttribute('aria-label','Bellwether Quay');
 panel.style.cssText='margin:0;padding:0;border:0;max-width:none;max-height:none;width:100vw;height:100dvh;position:fixed;inset:0;background:#193d39';
 const back=document.createElement('button');
 back.type='button';
 back.textContent='← Return to Places';
 back.style.cssText='display:block;width:100%;height:44px;min-height:44px;padding:0;border:0;border-radius:0;background:#15352f;color:#ffdfa4;font:bold 17px Georgia';
 const frame=document.createElement('iframe');
 frame.title='Explore Bellwether Quay';
 frame.style.cssText='display:block;width:100%;height:calc(100% - 44px);border:none';
 frame.src='/assets/bellwether.html#'+residentArt(rig)+'/'+(hat??'');
 panel.append(back,frame);
 document.body.append(panel);
 function finish(){
  if(!panel.isConnected)return;
  panel.close();
  panel.remove();
  trigger.textContent='Visit Bellwether Quay · '+stamp(progress());
  trigger.focus({preventScroll:true});
 }
 back.onclick=finish;
 panel.oncancel=event=>{event.preventDefault();finish()};
 panel.onclose=finish;
 panel.showModal();
}
export function coastalRoad(rig:string,hat:Headwear|null){
 if(!included())return;
 const host=document.createElement('section');
 const button=document.createElement('button');
 button.type='button';
 button.className='destination';
 button.dataset.coastalTrip='';
 button.textContent='Visit Bellwether Quay · '+stamp(progress());
 button.onclick=()=>trip(button,rig,hat);
 const note=document.createElement('p');
 note.className='places-intro';
 note.textContent='Optional solo trip. Bring a chart back to your Journal. Supplies, estates and rewards stay at the coast.';
 host.append(button,note);
 return host;
}
export function coastalJournal(host:HTMLElement){
 if(!included())return;
 const marks=progress();
 if(!marks)return;
 const entry=document.createElement('details');
 entry.className='journal-progress';
 entry.dataset.coastalJournal='';
 const title=document.createElement('summary');
 title.textContent='Bellwether Quay · '+stamp(marks);
 const description=document.createElement('p');
 description.textContent=marks===3?'“Water is permitted to reach this line. Appeals may be filed after it goes away.” — Iona':'Finish the shoreline survey from Places in the square.';
 entry.append(title);
 if(marks===3){
  const chart=document.createElement('img');
  chart.src='/assets/low-water.svg';
  chart.alt='Low-Water Chart. From the western breakwater, pass the old mooring and follow the coast east to the beacon.';
  chart.style.cssText='display:block;width:100%;max-width:465px;margin:10px auto';
  entry.append(chart);
 }
 entry.append(description);
 host.append(entry);
}
