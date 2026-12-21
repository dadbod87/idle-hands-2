// Draw three drowned arches. Only server-confirmed bells are lit.
export function bellHouse(bits:number,seed:boolean){
 const art=document.createElement('div');
 art.setAttribute('aria-hidden','true');
 const arches=[0,1,2].map(i=>{
  const lit=bits&(1<<i);
  const metal=lit?'#ffe5a0':'#799e98';
  return `<g transform="translate(${63+97*i} 10)">
   <path fill="#101f2c" stroke="#476765" stroke-width="6" d="M-34 72V38Q-34 11 0 0Q34 11 34 38V72"/>
   <path d="M-31 66V36Q-30 14 0 4Q30 14 31 36V66" fill="none" stroke="#79988b"/>
   <path stroke="#a28760" stroke-width="2" d="M0 5V26"/>
   ${lit?'<circle cy="43" r="28" fill="#f8bf64" opacity=".16"/>':''}
   <g fill="${metal}" stroke="#162c35" stroke-width="1.5">
    <circle cy="53" r="4"/>
    <path d="M-15 50Q-9 46-10 36Q-9 26 0 26Q9 26 10 36Q9 46 15 50V53H-15Z"/>
   </g>
   <path d="M-10 47H10M-8 36H8" stroke="#846e50" stroke-width="2"/>
   <path d="M-14 66H14M-9 70H8M-19 75H13" stroke="${metal}" opacity=".75" stroke-width="2"/>
  </g>`;
 }).join('');
 art.innerHTML=`<svg viewBox="0 0 320 92" width="100%" style="display:block">
  <path fill="#183441" d="M0 44L23 22L54 37L118 3L148 30L213 5L278 36L320 16V92H0Z"/>
  ${arches}
  <path fill="#3a8691" opacity=".5" d="M0 73Q65 69 128 74T250 74L320 70V92H0Z"/>
  <path stroke="#8dd4c8" opacity=".6" fill="none" d="M3 80h36m70 5h18m77-7h27m50 6h31"/>
  ${seed?'<g fill="#ffc8ef" stroke="#543951" transform="translate(160 80)"><path d="M0 2Q-19-12 0-25Q19-12 0 2"/><path d="M0 2Q-20 4-23-15Q-6-13 0 2Q6-13 23-15Q20 4 0 2"/><circle r="4" fill="#ffe199"/></g>':''}
 </svg>`;
 return art;
}
