import {threadQuality,type ThreadStore} from './loom.ts';
import {hasRootglass} from './toll-mole.ts';

// The three pattern marks and the mole's original receipt prove ownership.
// Only the choice to wear the offcut needs a new key.
export const sashKey='ih2:solo:loom:v1:rootglass-sash';
export type Sash={quality:1|2;state:'stored'|'worn'};
export function readSash(store:ThreadStore):Sash|null{
 const quality=threadQuality(store,'burrow');
 if(!quality||!threadQuality(store,'orchard')||!threadQuality(store,'shuttle')||!hasRootglass(store))return null;
 try{
  const state=store.getItem(sashKey);
  if(state===null)return {quality,state:'stored'};
  return state==='stored'||state==='worn'?{quality,state}:null;
 }catch{return null;}
}
export function wearSash(store:ThreadStore,expected:Sash){
 const current=readSash(store);
 if(!current||current.state!==expected.state||current.quality!==expected.quality)return false;
 const next=current.state==='worn'?'stored':'worn';
 try{
  store.setItem(sashKey,next);
  return readSash(store)?.state===next;
 }catch{return false;}
}
