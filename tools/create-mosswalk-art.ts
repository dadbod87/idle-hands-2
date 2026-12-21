import {footPair} from './traveler-gait.ts';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {FACINGS,type Facing} from '../src/art/kit.ts';

const at='public/art/outfitting/';
function drawPair(facing:Facing,pose:number){
 const pair=footPair(facing,pose).map(([ankle,y])=>{
  const x=ankle-3;
  return `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)})"><path d="M-2 1q-1-4 1-5l2-5h7v5l3 2v3Z" fill="#5a7257" stroke="#364338" stroke-width="1.7" stroke-linejoin="round"/><path d="M1-7h6M0-4h7" stroke="#b6ae7e" stroke-width="1.1" stroke-linecap="round"/><path d="M-1 1h11" stroke="#33463c" stroke-width="2" stroke-linecap="round"/></g>`;
 }).join('');
 return facing==='west'?'<g transform="translate(64 0) scale(-1 1)">'+pair+'</g>':pair;
}
const frames=FACINGS.flatMap(facing=>Array.from({length:7},(_,pose)=>drawPair(facing,pose)));
const art={
 'mosswalk-boots-worn.svg':`<svg xmlns="http://www.w3.org/2000/svg" width="1792" height="80" viewBox="0 0 1792 80"><title>Mosswalk Boots worn frames</title>${frames.map((image,i)=>`<g transform="translate(${i*64} 0)">${image}</g>`).join('')}</svg>\n`,
 'mosswalk-boots-icon.svg':`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="14 48 40 40"><title>Mosswalk Boots</title>${drawPair('south',0)}</svg>\n`,
};
const check=process.argv.includes('--check');
if(!check)mkdirSync(at,{recursive:true});
for(const [name,body] of Object.entries(art)){
 if(check){
  if(readFileSync(at+name,'utf8')!==body)throw new Error('Regenerate '+name);
 }else writeFileSync(at+name,body);
}
