import {climateAt,climateFixture,type TownClimate} from '../../src/game/town-climate.ts';
import {flying,portrait} from './companions.ts';
import type {XY} from './geography.ts';

// All weather and companion motion is cosmetic. No timers here can award loot.
export function shoreSky(){
 const get=(id:string)=>document.getElementById(id)!;
 const sky=get('shore-sky'),pal=get('pal'),halo=get('halo'),surface=get('surface');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const fixture=climateFixture(new URLSearchParams(location.search));
 let weather:TownClimate,selected:number|null=null,last:XY|null=null,face=1;
 const lamps=[[257,322],[363,322],[715,138],[829,138],[1031,383],[1137,383],
  [519,368],[621,368],[1124,466],[1233,161]];
 sky.innerHTML=`<defs>
 <radialGradient id="honey"><stop stop-color="#ffef98" stop-opacity=".82"/><stop offset=".4" stop-color="#ffbe56" stop-opacity=".38"/><stop offset="1" stop-color="#ffaf46" stop-opacity="0"/></radialGradient>
 <pattern id="rain" width="160" height="160" patternUnits="userSpaceOnUse">${Array.from({length:10},(_,i)=>`<path d="M${(i*71+12)%151+5} ${(i*53+31)%144}l-4 11" stroke="#e3fbff" opacity="${.32+(i%3)*.12}" stroke-width="1.6"/>`).join('')}</pattern>
 </defs><rect id="wash" width="1440" height="940"/>
 <g id="shore-lights"><g class="wake">${Array.from({length:20},(_,i)=>{
  const x=1124+Math.sin(i*2.4)*12,w=18+Math.cos(i*1.7)*10+i*.66;
  return `<ellipse cx="${x}" cy="${722+i*7}" rx="${w}" ry="${i%3+1}" fill="#ffcf70" opacity="${.62-i*.025}"/><ellipse cx="${x-3}" cy="${721+i*7}" rx="${w*.4}" ry="1" fill="#fff4b6" opacity="${.85-i*.04}"/>`;
 }).join('')}</g>${lamps.map(([x,y])=>`<g transform="translate(${x} ${y})"><circle r="55" fill="url(#honey)"/><rect x="-8" y="-10" width="16" height="20" rx="2" opacity=".6" fill="#ffdf80"/></g>`).join('')}</g>
 <g id="sky-rain"><rect x="-160" y="-485" width="1780" height="1480" fill="url(#rain)"/></g>
 <g id="shore-rings">${Array.from({length:27},(_,i)=>`<ellipse cx="${16+i*53}" cy="${855+Math.sin(i*1.21)*60}" rx="11" ry="3.5" stroke="#e4fff7" stroke-width="1.6" fill="none" style="animation-delay:-${i*.37}s"/>`).join('')}</g>
 <g id="fireflies">${Array.from({length:25},(_,i)=>`<circle cx="${198+i*42}" cy="${394+Math.sin(i*2.9)*203}" r="${2+i%2}" fill="#fffb99" style="animation-delay:-${i*.61}s"/>`).join('')}</g>`;
 function paint(){
  if(document.hidden&&weather)return;
  weather=fixture??climateAt(Date.now());
  sky.dataset.phase=weather.phase;sky.dataset.weather=weather.weather;
  const rain=weather.weather==='drizzle';
  get('wash').setAttribute('fill','#'+weather.tint.color.toString(16).padStart(6,'0'));
  get('wash').style.opacity=String(Math.min(.43,weather.tint.alpha*1.6+(rain?.095:weather.weather==='overcast'?.05:0)));
  get('shore-lights').style.opacity=String(weather.lampStrength);
  get('sky-rain').style.display=get('shore-rings').style.display=rain?'':'none';
  get('fireflies').style.display=!rain&&weather.lampStrength>.55?'':'none';
  halo.style.opacity=String(weather.lampStrength);
  const label=get('sky-label');
  if(label)label.textContent=report();
 }
 function report(){
  const time=[Math.floor(weather.minute/60),weather.minute%60].map(v=>String(v).padStart(2,'0')).join(':');
  return weather.label+' · '+time;
 }
 function follow(pos:XY,id:number|null,moving:boolean){
  if(selected!==id){
   selected=id;
   pal.innerHTML=id===null?'':`<ellipse rx="13" ry="4" opacity=".27" fill="#103430"/><g transform="translate(0 ${flying(id)?-38:-10})"><g class="${flying(id)?'hovering':'trotting'}">${portrait(id)}</g></g>`;
  }
  if(last&&Math.abs(pos[0]-last[0])>.01)face=pos[0]>last[0]?1:-1;
  if(id!==null){
   pal.classList.toggle('travelling',moving);
   pal.setAttribute('transform',`translate(${pos[0]-40*face} ${pos[1]-3}) scale(${face} 1)`);
  }
  halo.setAttribute('transform',`translate(${pos[0]} ${pos[1]-18})`);
  if(last&&moving&&!reduced.matches&&weather.weather==='drizzle'&&Math.hypot(pos[0]-last[0],pos[1]-last[1])>0){
   const now=performance.now();
   if(now-lastSplash>180){
    lastSplash=now;
    const ring=document.createElementNS('http://www.w3.org/2000/svg','ellipse');
    ring.setAttribute('cx',String(pos[0]));ring.setAttribute('cy',String(pos[1]));
    ring.setAttribute('rx','18');ring.setAttribute('ry','6');
    ring.onanimationend=()=>ring.remove();
    if(surface.childElementCount>=4)surface.firstElementChild?.remove();
    surface.append(ring);
   }
  }
  last=pos;
 }
 let lastSplash=0;
 paint();
 let clock=window.setInterval(paint,3000);
 document.addEventListener('visibilitychange',paint);
 window.addEventListener('pagehide',()=>clearInterval(clock));
 window.addEventListener('pageshow',event=>{
  if(event.persisted){paint();clock=window.setInterval(paint,3000)}
 });
 return {report,follow};
}
