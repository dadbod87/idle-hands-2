import type {PaperDollView} from './bag-paper-doll.ts';
import {FIELD_WEAPONS} from '../game/field-weapons.ts';
import {fieldComparison} from './field-comparison.ts';

export function outfitFacts(data:PaperDollView){
 const facts=new Map<string,string>();
 const {weapon,armor,damage,marks,training}=data;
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
   const data=this.read(),art=this.portrait.querySelector('svg');
   if(!data.fitting||!art)return;
   data.fitting.kept={art:art.cloneNode(true) as SVGSVGElement,facts:outfitFacts(data)};
   this.paint(data);
   this.status.textContent='Outfit kept for this visit. Change gear to compare.';
  };
  this.forget.onclick=()=>{
   const data=this.read();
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
   row.textContent=label+' · '+prior+' → '+current;
   this.result.append(row);
  }
  if(!changes.length)this.result.append('Same field stats. Fashion remains unregulated.');
 }
}
