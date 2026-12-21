import {cuts,hasMica,permitsLamp,readLamp,type Cut,type MicaSkills} from './moon-mica.ts';
import {lightKey} from './moonpool.ts';
import {pearlEarned} from './counterclerk.ts';
import {foundDace} from './lantern-dace.ts';
import {hasRootglass} from './toll-mole.ts';

type Store=Pick<Storage,'getItem'|'setItem'>;
export type Ring=0|1|2;
type Angles=readonly [number,number,number];
export type LensQuality=1|2;
export type Lens={cut:Cut;quality:LensQuality};
export const blanks={
 lagoon:[3,3,2],amber:[2,1,3],pearl:[1,3,1],
 opal:[1,2,3],rootglass:[2,3,2],sunscale:[3,1,2],
} as const satisfies Record<Cut,Angles>;

// The rings run outside in. The outer gear drags the middle along.
// The middle drives the innermost ring in reverse. No timing window.
export function rotateLens([a,b,c]:Angles,ring:Ring):Angles{
 if(ring===0)return [(a+1)%4,(b+1)%4,c];
 if(ring===1)return [a,(b+1)%4,(c+3)%4];
 return [a,b,(c+1)%4];
}
export function lensPar(cut:Cut){
 const [a,b,c]=blanks[cut],outer=(4-a)%4,middle=(8-b-outer)%4;
 return outer+middle+(middle+4-c)%4;
}
export const aligned=(a:Angles)=>a.every(n=>n===0);
const key=(cut:Cut)=>lightKey+'lens:'+cut;
export function lensQuality(store:Store,cut:Cut):0|LensQuality{
 try{
  const mark=store.getItem(key(cut));
  return mark==='2'?2:mark==='1'?1:0;
 }catch{return 0;}
}
export function lampwright(store:Store){
 const samples=(Object.keys(cuts) as Cut[]).map(cut=>lensQuality(store,cut));
 const rank=samples.filter(Boolean).length,perfect=samples.filter(n=>n===2).length;
 const title=perfect>=3?'Keeper of the Small Hours':rank>=2?'Lampwright':rank?'Wick Inspector':'Apprentice';
 return {rank,perfect,title};
}
export function travelLens(store:Store):Lens|null{
 const lamp=readLamp(store);
 if(!lamp)return null;
 const quality=lensQuality(store,lamp.cut);
 return quality?{cut:lamp.cut,quality}:null;
}

// One monotone mark per finish. A repeated pattern never awards another
// item, and another tab cannot replace a precise lens with a rougher one.
export function grindLens(store:Store,skills:MicaSkills,cut:Cut,moves:readonly Ring[]){
 try{
  if(!Object.hasOwn(blanks,cut)||!hasMica(store)||readLamp(store)?.cut!==cut||
    !permitsLamp({cut,filigree:false},skills,pearlEarned(store),hasRootglass(store),foundDace(store)))return false;
  if(!moves.length||moves.length>48||moves.some(n=>n!==0&&n!==1&&n!==2))return false;
  const finish=moves.reduce<Angles>(rotateLens,blanks[cut]);
  if(!aligned(finish))return false;
  const quality=moves.length===lensPar(cut)?2:1;
  const prior=store.getItem(key(cut));
  if(prior!==null&&(prior!=='1'||quality!==2))return false;
  store.setItem(key(cut),String(quality));
  return lensQuality(store,cut)===quality;
 }catch{return false;}
}
