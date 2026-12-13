import {test} from 'node:test';
import assert from 'node:assert/strict';
import {STYLES,isDress,readOutfits,dressSet,outfitName} from '../src/game/traveler-style.ts';

test('all 64 original looks validate and mixed styles have no class restriction',()=>{
 for(const head of STYLES)for(const coat of STYLES)for(const hand of STYLES){
  const look={head,coat,hand};
  assert.ok(isDress(look));
  assert.deepEqual(readOutfits([['resident',look]])?.get('resident'),look);
  if(head!==hand||coat!==head)assert.equal(outfitName(look),'Custom outfit');
 }
});
test('a cosmetic look carries no stats or unknown item handles',()=>{
 const look=dressSet('wizard');
 for(const bad of [{...look,attack:3},{...look,hand:'unknown'},null,{},[]])assert.equal(isDress(bad),false);
 assert.equal(readOutfits([['resident',look],['resident',look]]),undefined);
 assert.equal(readOutfits(Array.from({length:11},(_,i)=>[String(i),look])),undefined);
});
