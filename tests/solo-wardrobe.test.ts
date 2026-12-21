import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SOLO_WARDROBE,readSoloWardrobe,writeSoloWardrobe} from '../src/game/solo-wardrobe.ts';
import {dressSet} from '../src/game/traveler-style.ts';
import {dip} from '../src/game/dye-tub.ts';

function fixture(initial:string|null=null){
 let raw=initial;
 return {getItem(key:string){assert.equal(key,SOLO_WARDROBE);return raw},
  setItem(key:string,value:string){assert.equal(key,SOLO_WARDROBE);raw=value}};
}
test('solo outfits use a separate key and stale tabs cannot replace a dyed look',()=>{
 const storage=fixture(),before=readSoloWardrobe(storage);
 assert.equal(storage.getItem(SOLO_WARDROBE),null);
 const dress=dip(dressSet('wizard'),'coat','lagoon');
 const changed=writeSoloWardrobe(storage,{...before,outfit:dress,looks:[{name:'Market day',dress}]});
 assert.equal(changed.status,200);
 assert.deepEqual(readSoloWardrobe(storage),changed.state);
 assert.deepEqual(writeSoloWardrobe(storage,before),{status:409,state:changed.state});
 assert.equal(readSoloWardrobe(storage).revision,1);
});
test('unreadable wardrobes and newer formats are preserved, private shared awards are excluded',()=>{
 const ordinary={revision:0,outfit:dressSet('plain'),looks:[]};
 for(const raw of ['broken','null','[]',JSON.stringify({...ordinary,extra:true}),JSON.stringify({...ordinary,revision:-1})]){
  const storage=fixture(raw);
  assert.throws(()=>writeSoloWardrobe(storage,ordinary));
  assert.equal(storage.getItem(SOLO_WARDROBE),raw);
 }
 const storage=fixture(),dress=dip(dressSet('crafter'),'head','aurora');
 assert.throws(()=>writeSoloWardrobe(storage,{...ordinary,outfit:dress}));
 assert.throws(()=>writeSoloWardrobe(storage,{...ordinary,looks:[{name:'Borrowed',dress}]}));
 assert.equal(storage.getItem(SOLO_WARDROBE),null);
});
