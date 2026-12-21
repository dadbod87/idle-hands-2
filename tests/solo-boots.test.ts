import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SOLO_BOOTS,bootReceipt,setSoloBoots,wearingSoloBoots} from '../src/persistence/solo-boots.ts';
import {earnedFieldCertificate,type OutingState} from '../src/game/outing.ts';

const wind={id:'a',variant:'wind',route:'detour',finishedAt:10} as const;
const bank={id:'b',variant:'soft-bank',route:'main',finishedAt:20} as const;
test('old journals qualify on distinct woodland conditions and a later repair keeps the choice',()=>{
 const entries:OutingState['journal']=[];
 const data=new Map<string,string>();
 const storage={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v);}};
 assert.equal(bootReceipt(entries),null);
 assert.equal(setSoloBoots(storage,null,true),false);
 assert.equal(data.size,0);
 for(const step of [wind,{...wind,id:'again'},bank,{...bank,id:'later'}]){
  entries.push(step);
  assert.equal(Boolean(bootReceipt(entries)),earnedFieldCertificate(entries));
 }
 const receipt=bootReceipt([wind,bank]);
 assert.equal(bootReceipt(entries),receipt);
 assert.equal(wearingSoloBoots(storage,receipt),false);
 assert(setSoloBoots(storage,receipt,true));
 assert.deepEqual([...data.keys()],[SOLO_BOOTS]);
 assert(wearingSoloBoots(storage,bootReceipt(entries)));
 assert.equal(wearingSoloBoots(storage,bootReceipt([wind])),false);
 assert.equal(wearingSoloBoots(storage,bootReceipt([{...wind,id:'new'},bank])),false);
 assert(setSoloBoots(storage,receipt,false));
 assert.equal(wearingSoloBoots(storage,receipt),false);
});

test('unavailable storage and silent write failures never confirm a change',()=>{
 const fail=()=>{throw new Error('unavailable');};
 const receipt=bootReceipt([wind,bank]);
 for(const storage of [{getItem:fail,setItem:fail},{getItem:()=>null,setItem:()=>{}}]){
  assert.equal(wearingSoloBoots(storage,receipt),false);
  assert.equal(setSoloBoots(storage,receipt,true),false);
 }
});
