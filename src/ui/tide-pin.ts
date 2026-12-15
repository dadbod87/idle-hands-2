import {returnWindow} from '../game/bank-run.ts';

export type TidePin={state:'stored'|'worn';change:(expected:'stored'|'worn')=>boolean};
const ns='http://www.w3.org/2000/svg';

// One enamel crab for the bag, portrait and the before/after fitting mirror.
export function enamelCrab(){
 const icon=document.createElementNS(ns,'svg');
 icon.setAttribute('viewBox','0 0 48 40');
 icon.setAttribute('aria-hidden','true');
 icon.innerHTML=`<g stroke="#44262a" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
  <path fill="#bd6726" d="M15 24 7 26 4 32 14 29 9 36 20 30H28L39 36 34 29 44 32 41 26 33 24Z"/>
  <path fill="#f6ab32" d="M17 23Q-3 19 6 5L10 13 17 6Q20 14 13 17L19 19M31 23Q51 19 42 5L38 13 31 6Q28 14 35 17L29 19"/>
  <path fill="#ffd264" d="M11 23Q13 11 24 12Q35 11 37 23L31 32H17Z"/>
  <path fill="#135460" d="M14 22 19 15 29 15 34 22 29 29 19 29Z"/>
  <path fill="#4bddd2" stroke="none" d="M16 22 20 17H28L31 21 24 26Z"/>
  <path fill="none" stroke="#fff9ce" d="M20 21 22 19H25M6 14 8 16M42 14 40 16"/>
 </g>`;
 return icon;
}
export function pinPortrait(avatar:SVGSVGElement){
 const pin=enamelCrab();
 pin.dataset.outfitLayer='tide-pin';
 pin.setAttribute('x','21');pin.setAttribute('y','34');
 pin.setAttribute('width','11');pin.setAttribute('height','10');
 avatar.append(pin);
}
export const sealSeconds=(worn:boolean)=> (returnWindow(0,worn)/1000).toFixed(2)+' s';

export class TideCard{
 readonly root=document.createElement('section');
 private label=document.createElement('strong');
 private facts=document.createElement('span');
 private toggle=document.createElement('button');
 private current?:TidePin;
 constructor(refresh:()=>void){
  this.root.hidden=true;this.root.className='tide-card';
  const description=document.createElement('div');
  this.label.textContent='Tide pin · Rare';
  const source=document.createElement('span');
  source.textContent='Moonpool · Bank run';
  this.facts.setAttribute('role','status');
  description.append(this.label,source,this.facts);
  this.toggle.type='button';
  this.toggle.onclick=()=>{
   const pin=this.current;
   if(!pin)return;
   if(!pin.change(pin.state)){
    refresh();
    this.facts.textContent='Pin unchanged. Check storage and reopen the Bag.';
    return;
   }
   refresh();
  };
  this.root.append(enamelCrab(),description,this.toggle);
 }
 paint(pin?:TidePin){
  if(this.current?.state===pin?.state)return;
  this.current=pin;
  this.root.hidden=!pin;
  if(!pin)return;
  const worn=pin.state==='worn';
  this.label.textContent='Tide pin · Rare'+(worn?' · Worn':'');
  this.toggle.textContent=worn?'Store':'Wear';
  this.toggle.setAttribute('aria-label',this.toggle.textContent+' the Tide pin');
  this.facts.textContent='First gold seal · '+sealSeconds(worn)+' → '+sealSeconds(!worn)+' if '+(worn?'stored':'worn');
 }
}
