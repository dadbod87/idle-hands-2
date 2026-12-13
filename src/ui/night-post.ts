import {postBook,postOptions,type PostAction} from '../game/night-post.ts';
import type {WickGarden,WickPlace} from '../game/wick-garden.ts';

export function nightPostPanel(page:HTMLElement,g:WickGarden,p:WickPlace,go:(room:'workshop'|'square',id:string)=>void,submit:(a:PostAction)=>Promise<unknown>,refresh:()=>void,focus=false,level=0){
 const b=postBook(g);
 const panel=document.createElement('details');
 const summary=document.createElement('summary');
 summary.style.cssText='cursor:pointer;padding:12px 0;font-weight:bold';
 summary.textContent='Night post · '+b.cards+' / 6 cards · '+b.seals+' seals';
 panel.append(summary);page.append(panel);
 panel.open=focus;
 if(focus)requestAnimationFrame(()=>summary.scrollIntoView({block:'start'}));
 const note=(line:string)=>{const el=document.createElement('p');el.textContent=line;panel.append(el);return el;};
 note('“The ferry takes no mail. But press a flower between two pages and my sister can smell the orchard.” — Mara');
 note('Press spare blooms at the work bench. Deliver a pair at Market Shelter or save six for a bonus. Cards never expire. Pressing spends the bloom you could use for a dive.');
 if(b.letters||b.albums)note('Delivered · '+b.letters+' letters · '+b.albums+' family albums');
 const routes=new Set<string>();
 let pending=false;
 for(const o of postOptions(g,p,level)){
  if(o.action==='buy-garland'&&b.garland){note('Lantern garland hung at your Willow meadow garden.');continue;}
  if(o.action==='warm-soil'&&g.warmSoil){note('Soil warmed for the next planting.');continue;}
  if(!o.near||!o.enabled)note(o.label);
  if(!o.enabled||(!o.near&&routes.has(o.stop.id)))continue;
  const btn=document.createElement('button');btn.type='button';btn.style.cssText='white-space:normal;min-height:44px;margin:3px';
  if(!o.near){
   routes.add(o.stop.id);
   btn.textContent='Post route · '+o.stop.name;
   btn.onclick=()=>go(o.room,o.stop.id);
  }else{
   btn.textContent=o.label;
   btn.onclick=async()=>{
    if(pending)return;
    pending=true;
    try{await submit(o.action);if(panel.isConnected)refresh();}
    catch{note('Reopen Atlas to check the saved balance before trying again.').setAttribute('role','status');}
   };
  }
  panel.append(btn);
 }
 note('Warm soil shortens the next grave bloom by 5 minutes or the next tide lily by 10. The garland is permanent.');
}
