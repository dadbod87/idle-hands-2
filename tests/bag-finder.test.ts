import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bagMatches} from '../src/ui/bag-finder.ts';

test('bag search respects accents and pocket words without changing stack order or using items',()=>{
 const entries=['Optimistic planter','Planter stand','Café stool'].map(name=>({name,pocket:'Furniture',amount:'1',open:()=>assert.fail()}));
 const before=entries.slice();
 assert.deepEqual(bagMatches(' planter  ',entries),[entries[1],entries[0]]);
 assert.deepEqual(bagMatches('furn CAFE',entries),[entries[2]]);
 assert.deepEqual(bagMatches('equipment',entries),[]);
 assert.deepEqual(bagMatches('[',entries),[]);
 assert.deepEqual(entries,before);
});
