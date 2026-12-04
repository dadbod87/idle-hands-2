/** Original deterministic street/registry/site illustrations. No downloads or external media. */
import{mkdirSync,writeFileSync,readFileSync}from'node:fs';import{createHash}from'node:crypto';import{PARCELS,BLOCK_SIZE,TOWN_GATE}from'../src/game/neighborhood.ts';
const root='public/art/neighborhood',ink='#343c36',paper='#f8f1df',assets:Array<Record<string,unknown>>=[];mkdirSync(root,{recursive:true});
const rect=(x:number,y:number,w:number,h:number,c:string,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${ink}" stroke-width="2"/>`,path=(d:string,c='none',stroke=ink,sw=2)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`,text=(x:number,y:number,s:string,size=11)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia,serif" font-size="${size}" fill="${ink}">${s}</text>`;
function save(id:string,width:number,height:number,body:string,extra:Record<string,unknown>={}){const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><title>${id.replaceAll('-',' ')}</title>${body}</svg>\n`;writeFileSync(`${root}/${id}.svg`,svg);assets.push({id,file:id+'.svg',width,height,sha256:createHash('sha256').update(svg).digest('hex'),...extra});}
const window=(x:number,y:number)=>rect(x-3,y-3,38,45,'#927e5f',2)+rect(x,y,32,39,'#a2c0bc')+path(`M${x+16} ${y}v39M${x} ${y+21}h32`,'none',paper)+path(`M${x+5} ${y+32}l22-26`,'none','#dce5d4',1.5);
let b='<ellipse cx="104" cy="239" rx="98" ry="8" fill="#5360472e"/>';
b+=rect(22,83,164,153,'#dfcfaa',3)+rect(22,213,164,24,'#ac9270');for(const y of[117,145,173,201])b+=path(`M25 ${y}h158`,'none','#c4b58f',1);
b+=path('M12 85L104 26l92 59v11H12Z','#637c6c')+path('M24 84l80-49 80 49M44 70h120M67 56h74','none','#9cae8c',2)+rect(94,12,20,27,'#8d785f')+rect(91,9,26,8,'#c8b48d');
b+=rect(34,98,140,26,paper,2)+text(104,115,'HOUSING REGISTRY',10)+window(37,141)+window(139,141)+rect(82,150,44,87,'#8e7759',2)+rect(88,156,32,81,'#48685f',2)+rect(93,163,22,26,'#d5dbc3',1)+path('M96 170h16M96 176h12','none',ink,1)+'<circle cx="111" cy="213" r="2.3" fill="#e5bf67"/>'+path('M79 239h50','none','#514939',3)+rect(31,193,42,14,paper,1)+text(52,203,'FORMS',7)+rect(141,193,32,14,paper,1)+text(157,203,'KEYS',7);
save('housing-registry',208,248,b,{foot:{x:104,y:240},lightingWindows:[{x:37,y:141,width:32,height:39},{x:139,y:141,width:32,height:39}],occlusion:{x:12,y:26,width:184,height:214}});
b='<rect x="1" y="1" width="206" height="238" rx="5" fill="#b4c09b"/>'+path('M8 228V14h192v214','none','#8b795b',3)+path('M8 56h192M8 85h192M8 14v214M200 14v214','none','#a69471',2);
for(const x of[8,40,72,104,136,168,200])b+=rect(x-3,7,6,54,'#d9c49b',1);for(const y of[82,121,160,199])for(const x of[8,200])b+=rect(x-3,y-5,6,38,'#d9c49b',1);
let boundary=path('M6 232V14h196v218M6 232h69M133 232h69','none','#8c9470',3);for(const x of[8,40,72,104,136,168,200])boundary+=rect(x-2,4,4,24,'#e3d7b2',1);for(const y of[62,108,154,200])for(const x of[6,202])boundary+=rect(x-2,y-4,4,22,'#e3d7b2',1);save('home-site-boundary',208,248,boundary,{foot:{x:104,y:240},lightingWindows:[]});
b+='<path d="M28 104h152v104H28Z" fill="#d4c7a6" stroke="#ad9a75" stroke-width="2" stroke-dasharray="6 5"/>'+rect(51,117,106,53,paper,3)+text(104,138,'FUTURE HOME',10)+text(104,155,'SITE',10)+path('M104 171v37','none','#8c785a',4)+path('M8 231h67M133 231h67','none','#8b795b',3)+path('M90 230h28M94 221h20','none','#d9c49b',3);
save('future-home-site',208,248,b,{foot:{x:104,y:240},occlusion:{x:1,y:1,width:206,height:239},lightingWindows:[]});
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
save('neighborhood-ground',w,h,ground);
writeFileSync(`${root}/catalog.json`,JSON.stringify({version:1,authoring:'Original deterministic TypeScript SVG; no third-party media.',generator:'tools/create-neighborhood-art.ts',generatorSha256:createHash('sha256').update(readFileSync('tools/create-neighborhood-art.ts')).digest('hex'),assets},null,2)+'\n');
console.log('Generated4original neighborhood assets; unintegrated candidate until runtime/provenance/visual gates.');
