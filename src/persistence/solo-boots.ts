import type {OutingState} from '../game/outing.ts';

export const SOLO_BOOTS='ih2:solo:mosswalk-boots:v1';
type StoragePair=Pick<Storage,'getItem'|'setItem'>;

// The journal owns the reward. This value remembers only a choice to wear
// the boots, tied to the first qualifying pair of receipts on this profile.
export function bootReceipt(journal:OutingState['journal']){
 const wind=journal.find(e=>e.variant==='wind');
 const bank=journal.find(e=>e.variant==='soft-bank');
 return wind&&bank?JSON.stringify([wind.id,bank.id]):null;
}
export function wearingSoloBoots(storage:StoragePair,receipt:string|null){
 if(!receipt)return false;
 try{return storage.getItem(SOLO_BOOTS)===receipt;}catch{return false;}
}
export function setSoloBoots(storage:StoragePair,receipt:string|null,wear:boolean){
 if(!receipt)return false;
 try{
  const value=wear?receipt:'packed';
  storage.setItem(SOLO_BOOTS,value);
  return storage.getItem(SOLO_BOOTS)===value;
 }catch{return false;}
}
