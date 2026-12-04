/** Original connected residential street surfaces. The accepted 2026-11-12 map remains archived. */
import { writeFileSync } from 'node:fs';
import { BLOCK_SIZE, PARCELS, TOWN_GATE } from '../src/game/neighborhood.ts';

const path=(d:string,fill:string,stroke:string,width:number)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const w=BLOCK_SIZE.width*32,h=BLOCK_SIZE.height*32;let ground=`<rect width="${w}" height="${h}" fill="#aebd94"/>`;
for(let i=0;i<210;i++){const x=(i*277+43)%w,y=(i*419+71)%h;ground+=`<ellipse cx="${x}" cy="${y}" rx="${25+i%6*9}" ry="${11+i%5*5}" fill="${['#b8c59d','#a2b387','#c1cba5','#aabb90'][i%4]}" opacity=".65"/>`;}
for(const p of PARCELS)ground+=`<rect x="${p.lot.x*32}" y="${p.lot.y*32}" width="${p.lot.width*32}" height="${p.lot.height*32}" rx="20" fill="${['#b3c198','#b8c39a','#afbd92'][p.slot%3]}"/>`;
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
ground+=path(streets,'none','#a59b79',100)+path(paths,'none','#a59b79',39);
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
 <pattern id="court-setts" width="46" height="26" patternUnits="userSpaceOnUse">
  <path d="M4 7h16m8 1h11M1 19h9m7 1h16m8-1h5" fill="none" stroke="#aa9e7b" stroke-width="3" stroke-linecap="round" opacity=".45"/>
  <path d="M9 10h9m15 11h5" fill="none" stroke="#f0dec0" stroke-width="2" stroke-linecap="round"/>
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
