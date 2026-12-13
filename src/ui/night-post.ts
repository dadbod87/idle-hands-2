import {postRequest,postTitle,postBook,postOptions,type PostAction} from '../game/night-post.ts';
import type {WickGarden,WickPlace} from '../game/wick-garden.ts';

export function nightPostPanel(page:HTMLElement,g:WickGarden,p:WickPlace,go:(room:'workshop'|'square',id:string)=>void,submit:(a:PostAction)=>Promise<unknown>,refresh:(conflict?:boolean)=>void,focus=false,level=0,conflict=false){
 const b=postBook(g);
 const panel=document.createElement('details');
 const summary=document.createElement('summary');
 summary.style.cssText='cursor:pointer;padding:12px 0;font-weight:bold';
 summary.textContent='Night post · '+b.cards+' / 6 cards · '+b.seals+' seals';
 panel.append(summary);page.append(panel);
 panel.open=focus;
 if(focus)requestAnimationFrame(()=>summary.scrollIntoView({block:'start'}));
 const note=(line:string)=>{const el=document.createElement('p');el.textContent=line;panel.append(el);return el;};
 if(conflict)note('That action was declined. Here’s the latest saved balance.').setAttribute('role','status');
 if(!b.letters&&!b.albums)note('“The ferry takes no mail. But press a flower between two pages and my sister can smell the orchard.” — Mara');
 if(!b.letters&&!b.albums)note('Press spare blooms at the work bench. Deliver a pair at Market Shelter or save six for a bonus. Cards never expire. Pressing spends the bloom you could use for a dive.');
 if(b.letters||b.albums)note('Delivered · '+b.letters+' letters · '+b.albums+(b.albums===1?' family album':' family albums'));
 if(!b.letters&&!b.albums)note('Send your first letters or album to unlock custom orders at Market Shelter.');
 else{
  if(b.receipt){
   const {customer,seals,marks}=b.receipt;
   const receipt=note('Last delivery · '+customer+' · +'+seals+' seals · +'+marks+(marks===1?' mark':' marks'));
   receipt.setAttribute('role','status');
   receipt.style.cssText='padding:8px;border-left:3px solid #589783;background:#58978322';
  }
  if(b.stamp)note('Copper stamp equipped · Embossed orders earn an extra seal.');
  const {request,goal,filled,destination,seals,marks}=postRequest(b);
  const title=note(postTitle(b.marks??0)+' · '+(b.marks??0)+(b.marks===1?' maker mark · ':' maker marks · ')+(b.completed??0)+(b.completed===1?' order delivered':' orders delivered'));
  title.style.fontWeight='bold';
  note(request.name+' · '+destination.name+' · “'+request.note+'”');
  if(b.order){
   const progress=note(filled+' / '+goal+' bound · '+(b.order.embossed?'Embossed':'Plain')+' · Earn '+seals+' seals and '+marks+(marks===1?' mark':' marks'));
   const meter=document.createElement('progress');meter.max=goal;meter.value=filled;meter.setAttribute('aria-label','Bound cards');
   meter.style.cssText='display:block;width:100%;accent-color:#397865';progress.append(meter);
   note(filled===goal?'The parcel is ready. Take it to '+destination.name+'.':'Press spare blooms and bind cards at the work bench. Bound cards stay in the order between visits.');
  }else note('Pick a size at Market Shelter. You can bind cards in batches at the work bench. Orders never expire.');
  if(b.spire)note('Your dovecote stands beside the lantern garden in Willow meadow.');
 }
 const routes=new Set<string>();
 let pending=false;
 const priority=(a:PostAction)=>a==='deliver-order'?0:a==='fill-order'?1:a==='press-card'||a==='emboss-order'?2:a.startsWith('buy-')?5:3;
 const options=postOptions(g,p,level).sort((a,b)=>priority(a.action)-priority(b.action));
 const catalog=document.createElement('details');
 const heading=document.createElement('summary');
 heading.textContent='Printer’s rewards · Market Shelter';
 heading.style.cssText='cursor:pointer;padding:12px 0;font-weight:bold';
 catalog.append(heading);
 catalog.open=options.some(o=>o.near&&o.enabled&&o.action.startsWith('buy-'));
 for(const o of options){
  const parent=o.action.startsWith('buy-')?catalog:panel;
  if(o.action==='buy-garland'&&b.garland){note('Lantern garland hung at your Willow meadow garden.');continue;}
  if(o.action==='warm-soil'&&g.warmSoil){note('Soil warmed for the next planting.');continue;}
  if(!o.near||!o.enabled){const item=document.createElement('p');item.textContent=o.label;parent.append(item);}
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
    catch(error){
     if(!panel.isConnected)return;
     if(error instanceof Error&&'status' in error&&error.status===409){refresh(true);return;}
     note('Reopen Atlas to check the saved balance before trying again.').setAttribute('role','status');
    }
   };
  }
  parent.append(btn);
 }
 if(catalog.children.length>1)panel.append(catalog);
 note('Warm soil shortens the next grave bloom by 5 minutes or the next tide lily by 10. The garland is permanent.');
}
