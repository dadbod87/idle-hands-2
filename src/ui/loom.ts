import {cuffLesson} from './waxed-cuff.ts';
import {readSash,type Sash} from '../game/rootglass-sash.ts';
import {bestMoves,finishWeave,lessonLock,shiftBand,solved,startWeave,threadQuality,weaves,weaving,
 type LoomAccess,type Pattern,type ThreadStore,type Weave} from '../game/loom.ts';
import {RUGS} from '../game/workshop-rugs.ts';
import {gameMotion} from './motion-preference.ts';
import './loom.css';

export type LoomHost={wear:(sash:Sash)=>boolean;refreshSash:()=>void;store:ThreadStore;access:()=>LoomAccess;active:()=>boolean;
 fit:(id:Weave)=>boolean;sound:(cue:'shuttle-pass'|'warp-set'|'trade-rank'|'trade-mastery')=>void;
 visit:()=>void;home:()=>void;cart:()=>void;stump:()=>void;back:()=>void;open:(title:string)=>void;body:HTMLElement};
function button(text:string,click:()=>void){
 const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=click;return b;
}
function line(text:string){
 const p=document.createElement('p');p.textContent=text;return p;
}
const art=(id:Weave)=>RUGS.find(r=>r.id===id)!.art;
function swatch(sample:HTMLImageElement,fine:boolean){
 if(!fine)return sample;
 const mount=document.createElement('span');
 mount.className='loom-fine';
 sample.alt='Fine weave · '+sample.alt;
 mount.append(sample);
 return mount;
}
export function weavingDesk(h:LoomHost){
 const desk=document.createElement('section');desk.className='loom-desk';
 const {rank,title,perfect}=weaving(h.store);
 const offcut=cuffLesson(h);
 if(offcut)desk.append(offcut);
 desk.append(line('Weaving '+rank+' / 3 · '+title+' · '+perfect+' fine'));
 for(const pattern of weaves){
  const {id,name}=pattern,q=threadQuality(h.store,id),lock=lessonLock(h.store,id,h.access());
  const card=document.createElement('div'),sample=document.createElement('img');
  sample.src=art(id);sample.alt=q===2?name:'';sample.width=112;sample.height=59;
  const start=button((q?'Reweave ':'Weave ')+name,()=>play(h,pattern));
  start.disabled=!!lock;card.append(swatch(sample,q===2),start);
  if(lock)card.append(line(id==='burrow'?'Rootglass sash · '+lock:lock));
  if(id==='orchard'&&lock&&threadQuality(h.store,'shuttle'))card.append(button('Walk to the work bench',h.visit),button('Walk to the packing cart',h.cart));
  if(id==='burrow'&&!lock){
   card.append(line(q===2?'Your fine Rootglass sash can catch one claw in Bank run.':
    'Win a Rootglass sash with this weave. Eight moves add a claw guard for Moonpool.'));
   if(q)card.append(line('Wear or store it in Bag → Gear.'));
  }
  if(id==='burrow'&&lock&&threadQuality(h.store,'orchard'))card.append(button('Walk to the stump',h.stump));
  if(q){
   const fit=button('Fit '+(q===2?'fine ':'')+name,()=>{
    if(!fit.isConnected||!h.active())return;
    const saved=h.fit(id);
    fit.textContent=saved?'Fitted · '+name:'Could not fit · retry';fit.disabled=saved;
    if(saved)card.append(button('Visit workshop',h.home));
   });
   card.append(fit);
  }
  desk.append(card);
 }
 return desk;
}
export function play(h:LoomHost,pattern:Pattern){
 if(!h.active()||lessonLock(h.store,pattern.id,h.access()))return;
 h.open(pattern.name);
 const frame=document.createElement('section');frame.className='loom-frame';
 const label=line('Slide the bands until the gold seams meet. Match the sample in '+bestMoves(pattern)+' moves for fine quality.');
 const sample=document.createElement('img');sample.src=art(pattern.id);sample.width=112;sample.height=59;sample.alt=pattern.name+' sample';
 const status=line('');status.setAttribute('role','status');
 frame.append(sample,label,status);h.body.append(frame);
 let work=startWeave(pattern);
 const route:number[]=[];
 const bands=work.offsets.map((_,i)=>{
  const band=document.createElement('div');band.className='loom-band';
  const strip=document.createElement('span');
  strip.style.backgroundImage='url("'+art(pattern.id)+'")';
  strip.style.backgroundSize='100% '+work.offsets.length*100+'%';
  const left=button('‹',()=>move(i,-1)),right=button('›',()=>move(i,1));
  band.append(left,strip,right);frame.append(band);
  return {band,strip,left,right};
 });
 const reset=button('Start over',()=>play(h,pattern));
 const back=button('Back to Nell',h.back);
 frame.append(reset,back);
 function paint(){
  status.textContent=work.offsets.filter(v=>!v).length+' / '+bands.length+' aligned · '+work.moves+' moves';
  for(const [i,{band,strip,left,right}] of bands.entries()){
   const offset=work.offsets[i],where=offset?Math.abs(offset)+(offset>0?' right':' left'):'aligned';
   strip.style.backgroundPositionY=i/(bands.length-1)*100+'%';
   // With a full-width repeat, percentage positions would resolve to zero.
   strip.style.backgroundPositionX='calc('+offset+' * (20cqw - 20px))';
   band.dataset.aligned=String(!offset);
   strip.textContent=offset?'':'✓';
   for(const [b,dir] of [[left,'left'],[right,'right']] as const){
    b.setAttribute('aria-label','Band '+(i+1)+' · shift '+dir+' · '+where);
    b.disabled=route.length>=128;
   }
  }
  if(route.length>=128)status.textContent='Out of thread. Start over for free.';
 }
 function move(index:number,dir:-1|1){
  if(!frame.isConnected||!h.active()||solved(work)||route.length>=128)return;
  work=shiftBand(work,index,dir);route.push((index+1)*dir);
  // The strip repeats every five steps. Slide one step from the previous
  // image even across the wrap, never four steps in the opposite direction.
  const strip=bands[index].strip;
  strip.getAnimations().forEach(a=>a.cancel());
  paint();
  if(!solved(work)){
   if(!gameMotion().matches){
    const from='calc('+(work.offsets[index]-dir)+' * (20cqw - 20px))';
    strip.animate([{backgroundPositionX:from},{backgroundPositionX:strip.style.backgroundPositionX}],
     {duration:145,easing:'cubic-bezier(.18,.7,.26,1)'});
   }
   h.sound(work.offsets[index]?'shuttle-pass':'warp-set');return;
  }
  finish();
 }
 function finish(){
  if(!frame.isConnected||!h.active())return;
  const previous=threadQuality(h.store,pattern.id);
  const quality=finishWeave(h.store,pattern.id,h.access(),route);
  if(!quality){
   status.textContent='The pattern could not be saved. Check storage.';
   if(!frame.querySelector('[data-retry]')){
    const retry=button('Retry saving',finish);retry.dataset.retry='';frame.prepend(retry);
   }
   return;
  }
  if(quality>previous)h.sound(quality===2?'trade-mastery':'trade-rank');
  else h.sound('warp-set');
  const skill=weaving(h.store);
  status.textContent=(quality===2?'Fine weave · gold corners':previous===2?'Weave complete · fine kept':'Weave complete')+' · '+work.moves+' moves · '+skill.title;
  const fit=button('Fit in my workshop',()=>{
   if(!fit.isConnected||!h.active())return;
   if(!h.fit(pattern.id)){fit.textContent='Fit failed · retry';return;}
   fit.replaceWith(button('Visit workshop',h.home));status.textContent='Fitted · '+pattern.name+' · '+skill.title;
  });
  frame.replaceChildren(swatch(sample,quality===2||previous===2),status,line('“'+pattern.story+'”'),fit,reset,back);
  if(pattern.id==='shuttle'&&h.access().packedApples&&!threadQuality(h.store,'orchard')){
   const next=button('Weave Windfall',()=>{
    if(next.isConnected)play(h,weaves.find(w=>w.id==='orchard')!);
   });
   next.className='primary';
   frame.insertBefore(line('“Jun sent the wrapper. I’ve taken the liberty of removing the crumbs.”'),fit);
   frame.insertBefore(next,fit);
  }
  h.refreshSash();
  if(pattern.id==='shuttle'){
   const offcut=cuffLesson(h);if(offcut)frame.insertBefore(offcut,fit);
  }
  if(skill.perfect===3)frame.insertBefore(line('“Look up on your way out. I hung your colors over the market.”'),fit);
  if(pattern.id==='burrow'){
   const sash=readSash(h.store);
   if(sash){
    const note=line(sash.quality===2?'Fine Rootglass sash · Blocks one pinch per Bank run.':'Rootglass sash · Reweave in eight moves to block one pinch per Bank run.');
    frame.insertBefore(note,fit);
    if(sash.state==='stored'){
     const wear=button('Wear the Rootglass sash',()=>{
      if(!wear.isConnected||!h.active())return;
      if(!h.wear(sash)){note.textContent='Check the sash in Bag → Gear. Your weave is saved.';return;}
      wear.replaceWith(line('Sash worn. “That was going to be a bookmark.”'));
     });
     frame.insertBefore(wear,fit);
    }else note.append(' Worn.');
   }
  }
  sample.width=224;sample.height=118;fit.focus({preventScroll:true});
 }
 paint();bands[0].left.focus({preventScroll:true});
}
