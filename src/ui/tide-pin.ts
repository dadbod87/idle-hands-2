import {RelicCard,type WearChoice} from './relic-card.ts';
import {returnWindow} from '../game/bank-run.ts';

export type TidePin=WearChoice&{star?:boolean};
const ns='http://www.w3.org/2000/svg';

// One enamel crab for the bag, portrait and the before/after fitting mirror.
export function enamelCrab(star=false){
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
 if(star){
  icon.dataset.finish='star';
  icon.innerHTML+='<path d="M24 1L28 14L41 20L28 24L24 38L20 24L7 20L20 14Z" fill="#ffde72" stroke="#523434" stroke-width="2"/><path d="M24 7L27 19L35 20L25 22L24 31L22 21L14 20L22 18Z" fill="#fffbe2"/>';
 }
 return icon;
}
export function pinPortrait(avatar:SVGSVGElement,star=false){
 const pin=enamelCrab(star);
 pin.dataset.outfitLayer='tide-pin';
 pin.setAttribute('x','21');pin.setAttribute('y','34');
 pin.setAttribute('width','11');pin.setAttribute('height','10');
 avatar.append(pin);
}
export const sealSeconds=(worn:boolean,star=false)=> (returnWindow(star?2:0,worn,star)/1000).toFixed(2)+' s';

export const tideCard=(refresh:()=>void)=>new RelicCard<TidePin>(refresh,{
 name:'Tide pin',style:'tide-card',source:'Moonpool · Bank run',icon:p=>enamelCrab(p.star),rarity:p=>p.star?'Rare · Star enamel':'Rare',
 comparison:pin=>{
  const worn=pin.state==='worn';
  if(pin.star)return 'Double entry · Third seal · '+sealSeconds(worn,true)+' → '+sealSeconds(!worn,true)+' if '+(worn?'stored':'worn');
  return 'First gold seal · '+sealSeconds(worn)+' → '+sealSeconds(!worn)+' if '+(worn?'stored':'worn');
 },
});

// Use the exact enamel design from the paper doll. This only appears
// after a confirmed save, including a successful retry after storage failed.
export function tidePresentation(star:boolean){
 const stage=document.createElement('figure');
 stage.className='tide-presentation';
 const brooch=enamelCrab(star);
 const caption=document.createElement('figcaption');
 const title=document.createElement('strong');
 title.textContent=star?'Star enamel':'Tide pin';
 const subtitle=document.createElement('span');
 subtitle.textContent=star?'Rare · Double entry':'Rare · Moonpool';
 caption.append(title,subtitle);
 stage.append(brooch,caption);
 return stage;
}
