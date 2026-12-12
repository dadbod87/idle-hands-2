import {readFileSync,writeFileSync} from 'node:fs';
import {FACINGS,type Facing} from '../src/art/kit.ts';
import {TROUSERS_COLORS,TROUSERS_DYES,trousersLayerKey,type TrousersDye} from '../src/game/work-trousers.ts';

const target='public/art/tailoring/';
const palettes:Record<TrousersDye,readonly [string,string,string]>={
 slate:['#617a89','#aebdc2','#675743'],
 oat:['#c5ae7f','#eee0b6','#825e48'],
 brick:['#a65d53','#e4a589','#563e3b'],
};
const ink='#3d4642';
const n=(value:number)=>value.toFixed(2);

function garment(facing:Facing,pose:number,dye:TrousersDye){
 const [cloth,seam,patch]=palettes[dye];
 const side=facing==='east'||facing==='west';
 const hips=side?[30,36]:[27,37];
 const swing=pose?Math.sin(2*Math.PI*(pose-1)/6)*4:0;
 const legs=hips.map((hip,i)=>{
  const step=i===0?swing:-swing;
  const ankle=hip+step*.45,hem=67-Math.abs(step)*.4;
  return `<path d="M${hip} 54 L${n(ankle)} ${n(hem)}" fill="none" stroke="${ink}" stroke-width="8.8" stroke-linecap="round"/><path d="M${hip} 54 L${n(ankle)} ${n(hem-.4)}" fill="none" stroke="${cloth}" stroke-width="7.1" stroke-linecap="round"/><path d="M${hip-1} 59 L${n(ankle-1)} ${n(hem-1)}" fill="none" stroke="${seam}" stroke-width="1.1" stroke-linecap="round"/>`;
 }).join('');
 const clothShape=legs+`<path d="M${hips[0]-3.9} 53 h${hips[1]-hips[0]+7.8} l-.6 4 h-${hips[1]-hips[0]+6.6}Z" fill="${cloth}" stroke="${ink}" stroke-width="1.1" stroke-linejoin="round"/><path d="M${hips[0]+1} 59 h3.8 v4 h-3.8Z" fill="${patch}" stroke="${ink}" stroke-width=".65" stroke-linejoin="round"/>`;
 return facing==='west'?'<g transform="translate(64 0) scale(-1 1)">'+clothShape+'</g>':clothShape;
}

function svg(label:string,width:number,height:number,viewBox:string,body:string){
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${viewBox}"><title>${label}</title>${body}</svg>\n`;
}

for(const dye of TROUSERS_DYES){
 const id=trousersLayerKey(dye),label=TROUSERS_COLORS[dye]+' Work trousers';
 const frames=FACINGS.flatMap(facing=>Array.from({length:7},(_,pose)=>garment(facing,pose,dye)));
 const atlas=frames.map((frame,i)=>`<g transform="translate(${i*64} 0)">${frame}</g>`).join('');
 const art={
  [id+'.svg']:svg(label+' walking layer',1792,80,'0 0 1792 80',atlas),
  [id+'-icon.svg']:svg(label,56,56,'18 48 29 29',garment('south',0,dye)),
 };
 for(const [name,body] of Object.entries(art)){
  const path=target+name;
  if(process.argv.includes('--check')){
   if(readFileSync(path,'utf8')!==body)throw Error('Regenerate '+name);
  }else writeFileSync(path,body);
 }
}
