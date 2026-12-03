import {readFileSync,writeFileSync} from 'node:fs';

const output=new URL('./art/jerkin-poses.svg',import.meta.url);
const width=64,height=80;
const facings=['south','north','east','west'];
const ink='#3e3931';
const panel='#8f6548';
const trim='#bb966f';
const seam='#594233';

function path(d,fill='none',stroke=ink,strokeWidth=1.45){
 return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function body(facing){
 if(facing==='north'){
  return path('M21 35q11-4 22 0l3 8-4 14H22l-4-14Z',panel)+
   path('M32 35v20M20 42l5 6-1 7m20-13-5 6 1 7', 'none',trim,1)+
   path('M25 35q7 4 14 0m-16 18h18','none',seam,1.4);
 }
 if(facing==='east'||facing==='west'){
  const side=path('M24 35l8-2 8 3 3 8-4 13H25l-4-13Z',panel)+
   path('M25 37q4 1 5 5l-1 13m5-19 5 3m-8 13h8','none',trim,1.25)+
   path('M27 52h12l-1 4H26Z',seam,'none');
  return facing==='west'?`<g transform="translate(64 0) scale(-1 1)">${side}</g>`:side;
 }
 return path('M24 33q8 5 16 0l5 6-3 17H22l-3-17Z',panel)+
  path('M24 34q7 6 15 0l-4 8h-6Z','#a98a5d','none')+
  path('M25 38v16m14-16v16','none',trim,1.2)+
  path('m30 42 5 3-5 3 5 3','none','#e8c894',1.05)+
  path('M22 51h20v3H22Z',seam,'none')+
  path('M30 50h5v5h-5Z','#d1ab6c','#4d4a36',1);
}

const frames=facings.flatMap(facing=>Array.from({length:7},(_,pose)=>{
 const bob=pose?Math.abs(Math.sin(2*Math.PI*(pose-1)/6))*.8:0;
 return `<g transform="translate(0 ${-bob.toFixed(2)})">${body(facing)}</g>`;
}));
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width*frames.length}" height="${height}" viewBox="0 0 ${width*frames.length} ${height}"><title>Hedgehide Jerkin movement study</title>${frames.map((frame,index)=>`<g transform="translate(${index*width} 0)">${frame}</g>`).join('')}</svg>\n`;
if(process.argv.includes('--check')){
 if(readFileSync(output,'utf8')!==svg)throw new Error('Regenerate the Hedgehide Jerkin sheet.');
}else writeFileSync(output,svg);
