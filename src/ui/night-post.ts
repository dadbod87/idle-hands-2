import {revealAtlasPage} from './atlas-index.ts';
import {REQUESTS,postSignature,postRequest,postTitle,postBook,postOptions,type PostAction} from '../game/night-post.ts';
import type {WickGarden,WickPlace} from '../game/wick-garden.ts';

export function nightPostPanel(page:HTMLElement,g:WickGarden,p:WickPlace,go:(room:'workshop'|'square',id:string)=>void,submit:(a:PostAction)=>Promise<unknown>,refresh:(conflict?:boolean)=>void,focus=false,level=0,conflict=false){
 const b=postBook(g);
 const panel=document.createElement('details');
 const summary=document.createElement('summary');
 summary.style.cssText='cursor:pointer;padding:12px 0;font-weight:bold';
 summary.textContent='Night post · '+b.cards+' / 6 cards · '+b.seals+' seals';
 panel.append(summary);page.append(panel);
 panel.open=focus;
 if(focus)revealAtlasPage(summary);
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
   if(b.receipt.finish)receipt.textContent+=' · '+b.receipt.finish;
   if(b.receipt.signature)receipt.textContent+=' · Signed by '+b.receipt.signature;
   receipt.setAttribute('role','status');
   receipt.style.cssText='padding:8px;border-left:3px solid #589783;background:#58978322';
  }
  if(b.stamp)note('Copper stamp equipped · Embossed orders earn an extra seal.');
  const {source,request,goal,filled,destination,seals,marks}=postRequest(b);
  const title=note(postTitle(b.marks??0)+' · '+(b.marks??0)+(b.marks===1?' maker mark · ':' maker marks · ')+(b.completed??0)+(b.completed===1?' order delivered':' orders delivered'));
  title.style.fontWeight='bold';
  if((b.completed??0)>=3)note('Gilt ink dye ready in your Wardrobe.');
  else note('Gilt ink dye · '+(b.completed??0)+' / 3 custom orders');
  note(request.name+' · '+destination.name+' · “'+request.note+'”');
  if(b.completed){
   note('Optional finish · '+request.finish+' at '+source.name+' after binding. Earn 3 extra seals, 1 mark and a proof for your collection.');
   const album=document.createElement('details');
   const cover=document.createElement('summary');cover.style.cssText='cursor:pointer;padding:10px 0';
   cover.textContent='Printer’s proofs · '+(b.proofs?.length??0)+' / '+REQUESTS.length;
   album.append(cover);
   for(const entry of REQUESTS){
    const proof=document.createElement('p');
    const earned=b.proofs?.includes(entry.id);
    proof.textContent=(earned?'✓ ':'○ ')+entry.finish+' · '+entry.name;
    if(earned)proof.style.cssText='border-left:4px double #997338;padding:6px;font-weight:bold';
    album.append(proof);
   }
   panel.append(album);
  }
  if(b.order){
   const progress=note(filled+' / '+goal+' bound · '+(b.order.embossed?'Embossed':'Plain')+(b.order.finished?' · '+request.finish:'')+' · Earn '+seals+' seals and '+marks+(marks===1?' mark':' marks'));
   const meter=document.createElement('progress');meter.max=goal;meter.value=filled;meter.setAttribute('aria-label','Bound cards');
   meter.style.cssText='display:block;width:100%;accent-color:#397865';progress.append(meter);
   note(filled===goal?'Deliver at '+destination.name+(b.completed&&!b.order.finished?' or visit '+source.name+' for the optional finish first.':'.'):'Press spare blooms and bind cards at the work bench. Bound cards stay in the order between visits.');
  }else note('Pick a size at Market Shelter. You can bind cards in batches at the work bench. Orders never expire.');
  if(b.spire)note('Your dovecote stands beside the lantern garden in Willow meadow.');
 }
 const routes=new Set<string>();
 let pending=false;
 const priority=(a:PostAction)=>a==='deliver-order'?0:a==='fill-order'?1:a==='press-card'||a==='emboss-order'?2:a.startsWith('buy-')?5:3;
 const options=postOptions(g,p,level).sort((a,b)=>priority(a.action)-priority(b.action));
 const signatures=document.createElement('details');
 const signHeading=document.createElement('summary');
 signHeading.textContent='Sign orders as '+postSignature(b)+' · Market Shelter';
 signHeading.style.cssText='cursor:pointer;padding:12px 0;font-weight:bold';
 signatures.append(signHeading);
 const catalog=document.createElement('details');
 const heading=document.createElement('summary');
 heading.textContent='Printer’s rewards · Market Shelter';
 heading.style.cssText='cursor:pointer;padding:12px 0;font-weight:bold';
 catalog.append(heading);
 catalog.open=options.some(o=>o.near&&o.enabled&&o.action.startsWith('buy-'));
 for(const o of options){
  const parent=o.action.startsWith('buy-')?catalog:o.action.startsWith('sign-')?signatures:panel;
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
 if(signatures.children.length>1)panel.append(signatures);
 if(catalog.children.length>1)panel.append(catalog);
 note('Warm soil shortens the next grave bloom by 5 minutes or the next tide lily by 10. The garland is permanent.');
}
