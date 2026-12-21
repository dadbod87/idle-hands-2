import {test} from 'node:test';
import assert from 'node:assert/strict';
import {TIDE_AWARDS} from '../src/game/quay.ts';
import {GLASS_ID,aligned,checkGlass,glassProgress} from '../src/game/salt-glass.ts';

test('one of the 256 orientations joins all four pieces, with no equivalent out-of-range turns',()=>{
 const solutions=[];
 for(let i=0;i<256;i++){
  const turns=[i%4,(i>>2)%4,(i>>4)%4,i>>6];
  if(aligned(turns))solutions.push(turns);
 }
 assert.deepEqual(solutions,[[3,1,2,3]]);
 for(const bad of [[],[3,1,2],[3,1,2,3,0],[3,1,2,-1],[7,1,2,3],[3,1.1,2,3]])assert.equal(aligned(bad),false);
});
test('a light comes only from three readings, both pieces and the finished shade',()=>{
 const all=[...Object.values(TIDE_AWARDS),...Object.values(GLASS_ID)];
 assert(glassProgress(all).made);
 for(const missing of all)assert.equal(glassProgress(all.filter(v=>v!==missing)).made,false);
 assert.equal(glassProgress(null).made,false);
 assert.equal(checkGlass(glassProgress(Object.values(TIDE_AWARDS)),'sea'),null);
 assert.match(checkGlass(glassProgress(all),'amber')!,/already/);
});
