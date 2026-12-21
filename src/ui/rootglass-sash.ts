import {RelicCard,type WearChoice} from './relic-card.ts';
import type {Sash} from '../game/rootglass-sash.ts';

export type SashChoice=Sash&WearChoice;

function sashArt(sash:Sash){
 const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
 icon.setAttribute('viewBox','0 0 48 36');icon.setAttribute('aria-hidden','true');
 const edge=sash.quality===2?'#ffd274':'#86b998';
 icon.innerHTML=`<g stroke="#183b3b" stroke-linejoin="round" stroke-width="2">
  <path fill="#1b7267" d="M3 5Q24 10 45 4L44 15Q20 22 4 16Z"/>
  <path fill="#14574e" d="M15 13L20 28L14 32L9 16Z"/>
  <path fill="#248d73" d="M10 12L3 29L10 33L17 15Z"/>
  <path fill="none" stroke="${edge}" d="M5 8Q24 13 43 7M5 13Q25 18 43 12M6 26L11 29M15 26L18 24"/>
  <path fill="${edge}" d="M15 4L24 12L15 21L6 12Z"/>
  <path fill="#9feb63" d="M15 7L20 12L15 17L10 12Z"/>
  <path stroke="#f5ffd9" d="M13 12L15 10"/>
 </g>`;
 return icon;
}

export function sashPortrait(avatar:SVGSVGElement,sash:Sash){
 const layer=sashArt(sash);
 layer.dataset.outfitLayer='rootglass-sash';
 layer.setAttribute('x','17');layer.setAttribute('y','45');
 layer.setAttribute('width','30');layer.setAttribute('height','22.5');
 avatar.append(layer);
}

export const sashCard=(refresh:()=>void)=>new RelicCard<SashChoice>(refresh,{
 name:'Rootglass sash',style:'sash-card',source:'Nell’s loom · Buried light',icon:sashArt,
 rarity:s=>s.quality===2?'Rare · Fine':'Uncommon',
 comparison:s=>s.quality===1?'Reweave in eight moves to guard against a claw.':
  'Bank run · '+(s.state==='worn'?'1 → 0 guards if stored':'0 → 1 guard if worn'),
});
