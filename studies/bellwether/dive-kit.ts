import type {State} from './coast.ts';
import {seals} from './guild.ts';
export const kits=[
 {name:'Harbor issue',source:'Available from the start',note:'Standard air, full caches and 3 air per vent.',air:0,wave:2,vent:3},
 {name:'Kelp bellows',source:'Escape once or earn 2 guild seals',note:'Start with 2 extra air. Each cache holds just 1 supply, even at depth.',air:2,wave:2,vent:3},
 {name:'Reef fins',source:'Complete 2 charters or earn 4 guild seals',note:'Waves cost only 1 air. Vents restore 1 instead of 3.',air:0,wave:1,vent:1},
 {name:'Wrecker’s satchel',source:'Escape Spring surge twice or earn 7 guild seals',note:'The first cache holds 2 extra supplies. Start with 1 less air.',air:-1,wave:2,vent:3}
] as const;
export function kitAccess(s:State){
 const n=seals(s);
 return [true,s.wins.some(v=>v>0)||n>=2,s.medals.reduce((a,b)=>a+b,0)>=2||n>=4,s.wins[1]>=2||n>=7];
}
export const airAt=(kit:number,depth:number)=>10-depth+kits[kit].air;
export const contents=(kit:number,depth:number,first:boolean)=>kit===1?1:depth+1+Number(kit===3&&first)*2;
export function kitArt(i:number){
 const forms=[
  '<circle r="21" fill="#edb45a"/><circle r="16" fill="#286161"/><path d="M-3-4L7-14 4 2-8 14Z" fill="#fff5cf"/><path d="M-3-4L7-14 4 2Z" fill="#f57752"/>',
  '<path d="M-6-18Q-21-15-19 5Q-16 21 0 22Q21 17 18-1Q17-17 6-18Z" fill="#86bb85"/><path d="M-7-23H7V-15H-7ZM-16 10Q0 15 16 10L12 17Q0 22-12 17Z" fill="#edaf5a"/><path d="M-7-11Q-17 3-5 8M6-10Q18 3 5 7" fill="none" stroke="#39786a"/><circle cy="-2" r="6" fill="#c9f5dc"/>',
  [-1,1].map(k=>`<g transform="scale(${k} 1) rotate(-14 -10 0)"><path d="M-4-17Q-11-28-17-18L-16-7-23 16-14 13-8 21-2 6Z" fill="#4ebcb1"/><ellipse cx="-10" cy="-14" rx="4" ry="6" fill="#275664"/><path d="M-16-6L-5-4-4 2-17 0Z" fill="#ffd173"/><path d="M-12 2L-15 10M-8 3L-9 12"/></g>`).join(''),
  '<path d="M-14-8Q-13-31 8-19Q16-16 16-7" stroke-width="5" fill="none"/><path d="M-19-10H18L22 13 14 21H-14L-22 12Z" fill="#b36439"/><path d="M-19-10H18L15 3Q0 10-17 3Z" fill="#ed9a54"/><path d="M-5-10H5V13H-5Z" fill="#643f30"/><path d="M-6 0H6V9H-6Z" fill="#ffce62"/><path d="M-15-5H-9M10-5H14" stroke="#ffdc97"/>'
 ];
 return `<svg aria-hidden="true" viewBox="-28 -28 56 56" stroke="#432f2c" stroke-linejoin="round" stroke-width="2.3">${forms[i]}</svg>`;
}
