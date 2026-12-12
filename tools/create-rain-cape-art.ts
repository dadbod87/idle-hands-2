import {readFile,writeFile} from 'node:fs/promises';
import {FACINGS,type Facing} from '../src/art/kit.ts';
import {rainCapeShape} from '../src/art/rain-cape.ts';
import {CAPE_COLORS,CAPE_PALETTES,type CapeColor} from '../src/game/rain-cape.ts';

const ink='#283d37';
function layer(dye:CapeColor,facing:Facing,part:'back'|'shoulder'){
 const shape=rainCapeShape(facing),palette=CAPE_PALETTES[dye];
 const path=(d:string,fill:string,stroke=ink,width=1.4)=>
  '<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round"/>';
 const drawing=part==='back'?
  path(shape.behind,palette.shade)+(facing==='north'?'':path(shape.fold,'none',palette.edge,1.1)):
  path(shape.mantle,palette.cloth)+(facing==='north'?path(shape.fold,'none',palette.edge,1.2):'')+
   (shape.clasp?'<circle cx="'+shape.clasp[0]+'" cy="'+shape.clasp[1]+'" r="1.9" fill="#ecc674" stroke="'+ink+'"/>':'');
 return shape.mirror?'<g transform="translate(64 0) scale(-1 1)">'+drawing+'</g>':drawing;
}

for(const dye of CAPE_COLORS)for(const part of ['back','shoulder'] as const){
 const frames=FACINGS.map((facing,index)=>' <g transform="translate('+(index*64)+' 0)">'+layer(dye,facing,part)+'</g>');
 const art='<svg xmlns="http://www.w3.org/2000/svg" width="256" height="80" viewBox="0 0 256 80">\n'+frames.join('\n')+'\n</svg>\n';
 const file='public/art/tailoring/rain-cape-'+dye+'-'+part+'.svg';
 if(process.argv.includes('--check')){
  if(await readFile(file,'utf8')!==art)throw Error('Cape frame art changed: '+file);
 }else await writeFile(file,art);
}
