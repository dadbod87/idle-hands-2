import {canWearDyes} from './dye-tub.ts';
import {isLooks,type Look} from './saved-looks.ts';
import {dressSet,isDress,type Dress} from './traveler-style.ts';

export const SOLO_WARDROBE='ih2:solo-wardrobe:v1';
type Clothes={revision:number;outfit:Dress;looks:Look[]};
type StoragePort=Pick<Storage,'getItem'|'setItem'>;
function valid(value:unknown):value is Clothes{
 if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).length!==3)return false;
 const v=value as Clothes;
 return Number.isSafeInteger(v.revision)&&v.revision>=0&&isDress(v.outfit)&&isLooks(v.looks)&&
  [v.outfit,...v.looks.map(look=>look.dress)].every(dress=>canWearDyes(dress,[]));
}

// Standalone cosmetics live outside every gameplay and resident save. An
// unreadable or newer record stays intact until the player can recover it.
export function readSoloWardrobe(store:StoragePort):Clothes{
 const raw=store.getItem(SOLO_WARDROBE);
 if(raw===null)return {revision:0,outfit:dressSet('plain'),looks:[]};
 const value:unknown=JSON.parse(raw);
 if(!valid(value))throw Error('Unknown wardrobe record');
 return value;
}
export function writeSoloWardrobe(store:StoragePort,change:Clothes){
 const current=readSoloWardrobe(store);
 if(!valid(change)||change.revision===Number.MAX_SAFE_INTEGER)throw Error('Invalid outfit');
 if(change.revision!==current.revision)return {status:409,state:current};
 const state={...change,revision:change.revision+1};
 const raw=JSON.stringify(state);
 store.setItem(SOLO_WARDROBE,raw);
 if(store.getItem(SOLO_WARDROBE)!==raw)throw Error('Save unconfirmed');
 return {status:200,state};
}
export async function soloWardrobe(change?:Clothes){
 if(!change)return {status:200,state:readSoloWardrobe(localStorage)};
 const save=()=>writeSoloWardrobe(localStorage,change);
 return navigator.locks? navigator.locks.request(SOLO_WARDROBE,save):save();
}
