import {TIDES} from './drowned-path.ts';
import type {WickGarden} from './wick-garden.ts';

// This projection is the entire public payload. Never transmit the garden.
export type LanternLook={tint:number;crowned:boolean};
const shades=[0x88ffdd,0xffcf73,0xafaaff,0xff91ae];
const palette=new Set([...shades,...TIDES.map(t=>t.tint)]);
export function lanternLook(g:WickGarden):LanternLook|undefined{
 if(!g.lantern)return;
 const tint=g.tideSeed?(TIDES[g.glass??0]??TIDES[0]).tint:shades[Math.min(3,g.memories)];
 return {tint,crowned:(g.songs??0)>=3};
}
export function readLights(value:unknown){
 if(!Array.isArray(value)||value.length>10)return;
 const result=new Map<string,LanternLook>();
 for(const entry of value){
  if(!Array.isArray(entry)||entry.length!==2)return;
  const [id,look]=entry;
  if(typeof id!=='string'||id.length>48||result.has(id)||!look||!palette.has(look.tint)||typeof look.crowned!=='boolean')return;
  result.set(id,{tint:look.tint,crowned:look.crowned});
 }
 return result;
}
