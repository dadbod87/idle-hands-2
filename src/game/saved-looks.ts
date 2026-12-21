import {isDress,type Dress} from './traveler-style.ts';
import {dip,dyeOf,sameDress,visibleDress} from './dye-tub.ts';

export type Look={name:string;dress:Dress};
export const LOOK_LIMIT=3;
export function isLooks(value:unknown):value is Look[]{
 if(!Array.isArray(value)||value.length>LOOK_LIMIT)return false;
 const names=new Set<string>();
 for(const entry of value){
  if(!entry||typeof entry!=='object'||Object.keys(entry).length!==2||
   typeof entry.name!=='string'||entry.name.trim()!==entry.name||
   !/^[\p{L}\p{M}\p{N} ’'\-]{1,20}$/u.test(entry.name)||!isDress(entry.dress)||
   !sameDress(entry.dress,visibleDress(entry.dress)))return false;
  const key=entry.name.normalize().toLowerCase();
  if(names.has(key))return false;
  names.add(key);
 }
 return true;
}
// Reapply only the two fabrics pictured in the look. Leave other dyes alone.
export function recallLook(current:Dress,look:Look){
 let result:Dress={...current,head:look.dress.head,coat:look.dress.coat,hand:look.dress.hand};
 for(const slot of ['head','coat'] as const)result=dip(result,slot,dyeOf(look.dress,slot));
 return result;
}

// Edit the private book separately from the outfit the town sees. Never copy
// dyes from garments that are not part of the preview into a saved look.
export function reviseLook(looks:readonly Look[],index:number,name:string,dress?:Dress){
 if(!Number.isInteger(index)||index<0||index>looks.length)return null;
 const previous=looks[index];
 if(!previous&&!dress)return null;
 const next=looks.slice();
 next[index]={name:name.trim(),dress:dress?visibleDress(dress):previous.dress};
 return isLooks(next)?next:null;
}

export function wardrobeChange(revision:number,worn:Dress,preview:Dress,looks:Look[],wear:boolean){
 return {revision,outfit:wear?preview:worn,looks};
}
