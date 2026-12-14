/** Original connected residential street surfaces. The accepted 2026-11-12 map remains archived. */
import { writeFileSync } from 'node:fs';
import { BLOCK_SIZE, PARCELS, TOWN_GATE } from '../src/game/neighborhood.ts';

const path=(d:string,fill:string,stroke:string,width:number)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const w=BLOCK_SIZE.width*32,h=BLOCK_SIZE.height*32;
let seed=31083;
function dice(limit:number){
 seed=(Math.imul(seed,1664525)+1013904223)>>>0;
 return Math.floor(seed/4294967296*limit);
}
// One baked surface, with soft changes of value across property lines.
let ground=`<defs>
 <radialGradient id="shade"><stop stop-color="#416446" stop-opacity=".52"/><stop offset="1" stop-color="#466749" stop-opacity="0"/></radialGradient>
 <radialGradient id="sun"><stop stop-color="#efd893" stop-opacity=".48"/><stop offset="1" stop-color="#e8d99b" stop-opacity="0"/></radialGradient>
 <pattern id="meadow" width="337" height="251" patternUnits="userSpaceOnUse">`;
for(let i=0;i<58;i++){
 const x=7+dice(323),y=8+dice(240);
 ground+=`<path d="M${x} ${y}l-4 -6 5 4 1 -6 1 6 4 -3 -3 6Z" fill="${i%3?'#415f40':'#ead885'}" opacity=".${2+dice(2)}"/>`;
}
ground+=`</pattern></defs><rect width="${w}" height="${h}" fill="#92a87b"/>`;
for(let i=0;i<160;i++){
 ground+=`<ellipse cx="${dice(w)}" cy="${dice(h)}" rx="${90+dice(210)}" ry="${42+dice(135)}" fill="url(#${i%3?'sun':'shade'})"/>`;
}
for(const site of PARCELS){
 const x=site.foot.x*32,y=site.foot.y*32;
 ground+=`<ellipse cx="${x+38}" cy="${y-77}" rx="171" ry="160" fill="url(#shade)"/>`;
}
ground+=`<rect width="${w}" height="${h}" fill="url(#meadow)"/>`;
// Paint the connected network before laying different worn surfaces inside its edges.
const laneX=TOWN_GATE.x*32;
const rowY=Array.from({length:4},(_,row)=>{
 const {lot}=PARCELS[row*6];
 return (lot.y+lot.height+1.5)*32;
});
let paths='';
for(const site of PARCELS){
 const side=site.slot%2===0?-1:1;
 const x=site.front.x*32,y=site.front.y*32;
 paths+=`M${x} ${y}Q${x} ${y+28} ${x+side*8} ${y+40}T${x+side*10} ${rowY[Math.floor((site.slot-1)/6)]}`;
}
const streets=`M${laneX} 0V1980`+rowY.map(y=>`M96 ${y}H1952`).join('');
ground+='<g opacity=".26">'+path(streets,'none','#51613e',110)+'</g>';
ground+=path(streets,'none','#918165',98)+path(paths,'none','#a59b79',39);
ground+=path(streets,'none','#d7c39c',88)+path(paths,'none','#d7c39c',32);
ground+=`<defs>
 <linearGradient id="street-surface-fade" x1="96" y1="0" x2="1952" y2="0" gradientUnits="userSpaceOnUse">
  <stop offset="0" stop-color="white" stop-opacity="0"/>
  <stop offset=".055" stop-color="white"/>
  <stop offset=".405" stop-color="white"/>
  <stop offset=".48" stop-color="white" stop-opacity="0"/>
  <stop offset=".51" stop-color="white" stop-opacity="0"/>
  <stop offset=".585" stop-color="white"/>
  <stop offset=".945" stop-color="white"/>
  <stop offset="1" stop-color="white" stop-opacity="0"/>
 </linearGradient>
 <mask id="street-surface" x="0" y="0" width="${w}" height="${h}" maskUnits="userSpaceOnUse">
  <rect width="${w}" height="${h}" fill="url(#street-surface-fade)"/>
 </mask>
 <pattern id="court-setts" width="281" height="79" patternUnits="userSpaceOnUse">
  <path d="M6 14l8 -4 14 1 4 6 -8 5 -13 -1ZM113 45l5 -6 16 1 4 7 -9 4 -13 -1ZM206 29l6 -5 10 1 3 6 -14 1Z" fill="#baa98d" opacity=".48"/>
  <path d="M11 13l13 -1M119 42h12M211 27h8" stroke="#e9daba" fill="none" stroke-width="2"/>
  <path d="M37 19h6m33 43h9m58 -23h3m4 5h9m68 -8h4m25 26h6M14 68h2m58 -48h3" fill="none" stroke="#9b876e" stroke-width="3" stroke-linecap="round" opacity=".36"/>
  <path d="M3 31l67 2 26 -4M176 55l42 1 36 -2" fill="none" stroke="#efdcb6" opacity=".42" stroke-width="3"/>
 </pattern>
 <pattern id="copper-setts" width="50" height="32" patternUnits="userSpaceOnUse">
  <path d="M8 8h16m9-1h11M2 23h12m5 1h15m9 0h5" fill="none" stroke="#ac8065" stroke-width="5" stroke-linecap="round" opacity=".36"/>
  <path d="M11 6h9m3 16h8" fill="none" stroke="#ead0af" stroke-width="2" stroke-linecap="round"/>
 </pattern>
 <pattern id="birch-gravel" width="43" height="41" patternUnits="userSpaceOnUse">
  <path d="m6 9 2 1m20 7 3-1m5 15h1M14 34l2-2M21 7h1M3 25h1" fill="none" stroke="#95866b" stroke-width="2.4" stroke-linecap="round" opacity=".53"/>
  <path d="m17 18 3-1m16-12 2 1m-9 30 3 1" fill="none" stroke="#f3e5c2" stroke-width="2.4" stroke-linecap="round"/>
 </pattern>
 <pattern id="larkspur-track" width="95" height="49" patternUnits="userSpaceOnUse">
  <path d="m10 8 13 1m29-2 15 1m15 0 9 2M1 37l11-1m24 2 18 1m21-2 13 1" fill="none" stroke="#a28563" stroke-width="2.7" stroke-linecap="round" opacity=".38"/>
  <path d="m26 13 13 1m18 18 12-1" fill="none" stroke="#e8d7b0" stroke-width="2.2" stroke-linecap="round"/>
 </pattern>
 </defs>`;
const surfaces=[
 {base:'#d9c9a6',pattern:'court-setts'},
 {base:'#d2b390',pattern:'copper-setts'},
 {base:'#daccab',pattern:'birch-gravel'},
 {base:'#ccb88e',pattern:'larkspur-track'},
];
for(const [row,y] of rowY.entries()){
 const {base,pattern}=surfaces[row];
 const strips=`M96 ${y}H1952`;
 ground+='<g mask="url(#street-surface)">'+path(strips,'none',base,76)+path(strips,'none',`url(#${pattern})`,66)+'</g>';
}
ground+=path(`M${laneX} 12V1970`,'none','url(#court-setts)',60);
// Broken cart tracks, with the intersection and each doorstep left clear.
for(const y of rowY){
 for(const side of [-1,1]){
  for(let x=104;x<1920;x+=26+dice(23)){
   if(Math.abs(x-laneX)<78)continue;
   const v=y+side*(39+dice(4));
   ground+=path(`M${x} ${v}l${11+dice(13)} ${dice(3)-1}`,'none','#c5ad88',3);
   if(side<0&&PARCELS.some(p=>Math.abs(p.front.x*32-x)<35))continue;
   const edge=y+side*(47+dice(6));
   ground+=`<path d="M${x} ${edge}l-5 -6 6 4 1 -9 2 8 5 -4 -4 8Z" fill="#668051" opacity=".68"/>`;
  }
 }
}
// Small public verge planting leaves the house and all five decoration anchors free.
for(const [row,y] of rowY.entries()){
 const dot=['#eee2a6','#c49975','#e9e4c9','#a98cb1'][row];
 for(const x of [158,421,712,1320,1630,1872]){
  const vergeY=y+70;
  ground+=`<ellipse cx="${x}" cy="${vergeY}" rx="15" ry="6" fill="#8e9f76" opacity=".65"/>`;
  ground+=`<path d="M${x-7} ${vergeY}l-2-8m8 9V${vergeY-9}m5 8 3-6" fill="none" stroke="#668254" stroke-width="1.8" stroke-linecap="round"/>`;
  ground+=`<path d="M${x-10} ${vergeY-9}h2m6 0h2m5 3h2" fill="none" stroke="${dot}" stroke-width="3.7" stroke-linecap="round"/>`;
 }
}
writeFileSync('public/art/neighborhood/connected-streets.svg',
 `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><title>Connected residential streets</title>${ground}</svg>\n`);
