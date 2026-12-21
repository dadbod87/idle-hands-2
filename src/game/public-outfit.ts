import {DYES,dyeOf,visibleDress} from './dye-tub.ts';
import {isDress,sets,SLOTS,type Dress} from './traveler-style.ts';

// Inspect only the layers another traveler can see. Keep saved cuts and names private.
export function publicOutfit(value:unknown,field:boolean,buckler:boolean,weapon?:string|null):Dress|undefined{
 if(!isDress(value))return;
 const dress=visibleDress(value);
 if(field||buckler||weapon&&['stormglass','pike','maul','repeater'].includes(weapon))dress.hand='plain';
 return SLOTS.some(slot=>dress[slot]!=='plain')?dress:undefined;
}
export function garmentNames(dress:Dress){
 return SLOTS.flatMap(slot=>{
  const style=dress[slot];
  if(style==='plain')return [];
  const dye=slot==='hand'?undefined:dyeOf(dress,slot);
  return [sets[style][slot]+(dye?' · '+DYES[dye][0]:'')];
 });
}
