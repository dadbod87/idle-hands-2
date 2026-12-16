import {postmarked} from '../game/return-post.ts';
import {cutLens} from './lampwright.ts';
import {lampwright,lensQuality} from '../game/lampwright.ts';
import {mothHint} from '../game/lamp-trail.ts';
import {foundDace} from '../game/lantern-dace.ts';
import {hasRootglass} from '../game/toll-mole.ts';
import {cuts,fitLamp,hasMica,lampKey,permitsLamp,readLamp,type Cut,type Lamp,type MicaSkills} from '../game/moon-mica.ts';
import {pearlEarned} from '../game/counterclerk.ts';
import {drawMoonLamp} from '../art/moon-lamp.ts';

export type LampHost={
 bloom:boolean;
 tick:(ring:number)=>void;bank:()=>void;
 storage:Pick<Storage,'getItem'|'setItem'>;body:HTMLElement;
 open:(title:string)=>void;atBench:()=>boolean;walk:()=>void;
 skills:()=>MicaSkills;changed:()=>void;
};
export function lampLink(h:LampHost,journal:boolean){
 if(!hasMica(h.storage))return;
 const button=(title:string,action:()=>void,parent=h.body)=>{
  const b=document.createElement('button');b.type='button';b.textContent=title;b.className='destination moonpool-action';
  b.onclick=action;parent.append(b);return b;
 };
 const fitted=readLamp(h.storage);
 if(journal){
  const p=document.createElement('p');
  p.textContent=fitted?'Moonpool lamp · '+cuts[fitted.cut].name+' fitted by the work bench.':'Moon mica · One flake ready for the work bench.';
  if(fitted&&h.bloom)p.textContent+=' Mossward flowers open as you approach.';
  if(foundDace(h.storage)&&fitted?.cut!=='sunscale')p.textContent+=' Sunscale unlocked. A fish has licensed its likeness.';
  if(postmarked(h.storage))p.textContent+=' Post boat found · Return postage at the print stand.';
  else if(fitted&&lensQuality(h.storage,fitted.cut))p.textContent+=' Pause by the post boat west of the bridge.';
  h.body.append(p);
  if(fitted&&lensQuality(h.storage,fitted.cut)&&!postmarked(h.storage))
   button('Walk to the bridge · Find the post boat',h.bank);
 }
 if(!h.atBench()){button('Walk to the bench for the Moonpool lamp',h.walk);return;}
 button(fitted?'Refit the Moonpool lamp':'Make a Moonpool lamp',()=>{
  if(!h.atBench())return;
  h.open('Moonpool lamp');
  let prior:string|null;
  try{prior=h.storage.getItem(lampKey);}catch{h.body.append('Storage unavailable. Try again.');return;}
  const draft:Lamp=readLamp(h.storage)??{cut:'lagoon',filigree:false};
  const preview=document.createElement('canvas');
  preview.width=preview.height=320;
  preview.style.cssText='width:132px;height:132px;display:block;margin:0 auto;background:#233542;border-radius:12px';
  preview.setAttribute('role','img');
  const message=document.createElement('p');message.setAttribute('role','status');
  const choices=document.createElement('div');
  choices.style.cssText='display:grid;gap:.35rem;grid-template-columns:repeat(auto-fit,minmax(min(100%,122px),1fr))';
  h.body.append(preview,message,choices);
  const paint=()=>{
   const c=preview.getContext('2d')!;c.clearRect(0,0,320,320);drawMoonLamp(c,draft);
   preview.setAttribute('aria-label',cuts[draft.cut].name+' lamp with '+(draft.filigree?'brass vines':'a plain brass stand'));
   for(const [id,b] of options)b.setAttribute('aria-pressed',String(id===draft.cut));
   vine.setAttribute('aria-pressed',String(draft.filigree));
   message.textContent='Preview · '+cuts[draft.cut].name+(draft.filigree?' with brass vines.':'.')+' Refit any time. '+mothHint(draft.cut);
  };
  const options=new Map<Cut,HTMLButtonElement>();
  const dace=foundDace(h.storage),pearl=pearlEarned(h.storage),rootglass=hasRootglass(h.storage);
  for(const id of Object.keys(cuts) as Cut[]){
   if(id==='sunscale'&&!dace)continue;
   if(id==='rootglass'&&!rootglass)continue;
   if(id==='pearl'&&!pearl)continue;
   const available=permitsLamp({cut:id,filigree:false},h.skills(),pearl,rootglass,dace);
   const option=button(cuts[id].name+(available?'':' · Gathering 2'),()=>{draft.cut=id;paint();},choices);
   option.disabled=!available;options.set(id,option);
  }
  const vine=button('Brass vines',()=>{draft.filigree=!draft.filigree;paint();},choices);
  if(!permitsLamp({cut:'lagoon',filigree:true},h.skills())){
   vine.disabled=true;vine.textContent='Brass vines · Making 2';
  }
  const practice=document.createElement('p');
  const updatePractice=()=>{
   const on=readLamp(h.storage);
   const rank=lampwright(h.storage);
   const quality=on?lensQuality(h.storage,on.cut):0;
   work.hidden=!on;
   work.textContent=(quality?'Recut':'Make')+' a travel lens'+(on?' · '+cuts[on.cut].name:'');
   practice.textContent='Lampworking · '+rank.title+' · '+rank.rank+' / 6 cuts · '+rank.perfect+' precise. '+
    (on?quality?'Wear this light to flash the Mossward from the side in Briar Hollow.':'Cut a matching belt light from the offcut.':'Fit a lamp to cut a belt light.')+(rank.perfect>=3?'':' Master three precise cuts for Keeper of the Small Hours.');
  };
  const save=(lamp:Lamp|null)=>{
   if(!h.atBench()||!fitLamp(h.storage,h.skills(),lamp,prior)){
    message.textContent='Could not save. Reopen the bench to check the latest finish.';return;
   }
   prior=lamp?lamp.cut+'/'+(lamp.filigree?'vine':'plain'):'stored';
   h.changed();putAway.hidden=!lamp;updatePractice();
   message.textContent=lamp?'Installed to the left of the bench. '+mothHint(lamp.cut):'Lamp packed away. The mica is still yours.';
  };
  button('Fit beside the work bench',()=>save(draft));
  const work=button('Make a travel lens',()=>{
   const on=readLamp(h.storage);
   if(on&&on.cut===prior?.split('/')[0])cutLens(h,on.cut);
   else message.textContent='The lamp changed. Reopen the bench.';
  });
  h.body.append(practice);
  const putAway=button('Put the lamp away',()=>save(null));putAway.hidden=!readLamp(h.storage);
  updatePractice();paint();
 });
}
