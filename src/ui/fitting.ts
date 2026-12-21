import {sealSeconds} from './tide-pin.ts';
import type {PaperDollView} from './bag-paper-doll.ts';
import {FIELD_WEAPONS} from '../game/field-weapons.ts';
import {fieldComparison} from './field-comparison.ts';

export function outfitFacts(data:PaperDollView){
 const facts=new Map<string,string>();
 const {weapon,armor,damage,marks,training}=data;
 if(data.sash?.quality===2)facts.set('Bank run guards',data.sash.state==='worn'?'1':'0');
 if(data.tidePin?.star)facts.set('Third gold seal',sealSeconds(data.tidePin.state==='worn',true));
 if(data.tidePin)facts.set('First gold seal',sealSeconds(data.tidePin.state==='worn'));
 facts.set('Field gear',weapon?FIELD_WEAPONS[weapon].name:'None');
 if(armor!==undefined)facts.set('Armor',String(armor));
 if(damage!==undefined)facts.set('Base damage',String(damage));
 if(weapon)for(const row of fieldComparison(weapon,marks??0,training,null,0)){
  if(row.label!=='Damage')facts.set(row.label,row.value);
 }
 return facts;
}

export function changedFacts(before:Map<string,string>,now:Map<string,string>){
 return [...new Set([...before.keys(),...now.keys()])].filter(k=>before.get(k)!==now.get(k))
  .map(label=>({label,prior:before.get(label)??'—',current:now.get(label)??'—'}));
}

// Use the figures actually shown on the two portraits. Missing equipment
// is not a zero-second recovery and a minimum reach can make a swap mixed.
export function fittingChange(label:string,prior:string,current:string){
 if(prior===current||prior==='—'||current==='—')return;
 const amount=(n:number)=>new Intl.NumberFormat('en',{maximumFractionDigits:2}).format(Math.abs(n));
 if(label==='Reach'){
  const range=(s:string)=>{
   const parts=s.replace(/ tiles$/,'').split('–').map(Number);
   return [parts.length===2?parts[0]:0,parts.at(-1)!] as const;
  };
  const [oldNear,oldFar]=range(prior),[near,far]=range(current);
  const outer=far-oldFar,inner=oldNear-near;
  if(!Number.isFinite(outer+inner))return;
  const parts=[];
  if(outer)parts.push(amount(outer)+' tiles '+(outer>0?'farther':'shorter'));
  if(inner)parts.push(inner>0?'Closer targets in range':'Larger blind spot');
  return {tone:outer*inner<0?'mixed':(outer||inner)>0?'gain':'cost',text:parts.join(' · ')};
 }
 const recovery=label==='Attack recovery';
 if(!recovery&&!['First gold seal','Base damage','Counter damage','Armor'].includes(label))return;
 const delta=Number(current.replace(/ s$/,''))-Number(prior.replace(/ s$/,''));
 if(!Number.isFinite(delta)||!delta)return;
 if(label==='First gold seal')return {tone:delta>0?'gain':'cost',text:amount(delta)+' s '+(delta>0?'longer':'shorter')};
 return {tone:(recovery?delta<0:delta>0)?'gain':'cost',
  text:recovery?amount(delta)+' s '+(delta<0?'faster':'slower'):(delta>0?'+':'−')+amount(delta)};
}

// Keep an inert copy of confirmed art and formatted facts, never the
// source inventory, action closures or the live paper doll itself.
export type Fitting={owner?:string;kept?:{art:SVGSVGElement;facts:Map<string,string>}};

export class FittingMirror{
 readonly root=document.createElement('section');
 private keep=document.createElement('button');
 private forget=document.createElement('button');
 private result=document.createElement('div');
 private status=document.createElement('p');
 private portrait:HTMLElement;
 constructor(read:()=>PaperDollView,portrait:HTMLElement){
  this.portrait=portrait;
  this.root.className='fitting-mirror';
  this.root.setAttribute('aria-label','Outfit comparison');
  this.keep.type=this.forget.type='button';
  this.forget.textContent='Clear comparison';
  this.status.role='status';
  this.keep.onclick=()=>{
   const data=read(),art=this.portrait.querySelector('svg');
   if(!data.fitting||!art)return;
   data.fitting.kept={art:art.cloneNode(true) as SVGSVGElement,facts:outfitFacts(data)};
   this.paint(data);
   this.status.textContent='Outfit kept for this visit. Change gear to compare.';
  };
  this.forget.onclick=()=>{
   const data=read();
   if(data.fitting)delete data.fitting.kept;
   this.paint(data);
   this.keep.focus();
   this.status.textContent='Comparison cleared. Your outfit is unchanged.';
  };
  this.root.append(this.keep,this.status,this.result,this.forget);
 }
 paint(data:PaperDollView){
  this.root.hidden=!data.fitting;
  const kept=data.fitting?.kept;
  this.keep.textContent=kept?'Replace kept outfit':'Keep outfit to compare';
  this.forget.hidden=!kept;
  this.result.replaceChildren();
  this.status.textContent='';
  if(!kept)return;
  const now=this.portrait.querySelector('svg');
  if(!now)return;
  const pair=document.createElement('div');
  pair.className='fitting-pair';
  for(const [label,art] of [['Kept',kept.art],['Wearing',now]] as const){
   const side=document.createElement('div');
   const image=art.cloneNode(true) as SVGSVGElement;
   image.setAttribute('aria-hidden','true');
   image.removeAttribute('aria-label');
   side.append(image,label);
   pair.append(side);
  }
  this.result.append(pair);
  const changes=changedFacts(kept.facts,outfitFacts(data));
  for(const {label,prior,current} of changes){
   const row=document.createElement('p');
   row.className='fitting-change';
   const title=document.createElement('strong');
   title.textContent=label;
   const values=document.createElement('span');
   values.textContent=prior+' → '+current;
   row.append(title,values);
   const cue=fittingChange(label,prior,current);
   if(cue){
    const badge=document.createElement('b');
    badge.dataset.direction=cue.tone;
    badge.textContent=cue.text;
    row.append(badge);
   }
   this.result.append(row);
  }
  if(!changes.length)this.result.append('Same field stats. Fashion remains unregulated.');
 }
}
