import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bagMatches,searchableGear} from '../src/ui/bag-finder.ts';

test('bag search respects accents and pocket words without changing stack order or using items',()=>{
 const entries=['Optimistic planter','Planter stand','Café stool'].map(name=>({name,pocket:'Furniture',amount:'1',open:()=>assert.fail()}));
 const before=entries.slice();
 assert.deepEqual(bagMatches(' planter  ',entries),[entries[1],entries[0]]);
 assert.deepEqual(bagMatches('furn CAFE',entries),[entries[2]]);
 assert.deepEqual(bagMatches('equipment',entries),[]);
 assert.deepEqual(bagMatches('[',entries),[]);
 assert.deepEqual(entries,before);
});

test('cross-pocket lookup finds earned hats, never locked rewards or hidden field gear',()=>{
 for(const hidden of [true,false]){
  assert.equal(searchableGear(hidden,'true',true),true);
  assert.equal(searchableGear(hidden,'false',true),false);
  assert.equal(searchableGear(hidden,undefined,true),false);
  assert.equal(searchableGear(hidden,'true',false),!hidden);
 }
 const hat={name:'Inkwood hood',pocket:'Equipment',amount:'Worn',keywords:'Headwear worn equipped',open:()=>assert.fail()};
 assert.deepEqual(bagMatches('worn head',[hat]),[hat]);
 assert.deepEqual(bagMatches('packed',[hat]),[]);
});

test('gear views use actual worn state, even when an item name says otherwise',()=>{
 const items=['Packed','Worn'].map(amount=>({name:'Worn boots',pocket:'Equipment',amount,open:()=>assert.fail()}));
 assert.deepEqual(bagMatches('',items,'Packed'),[items[0]]);
 assert.deepEqual(bagMatches('boots',items,'Worn'),[items[1]]);
 assert.deepEqual(bagMatches('',items,'Furniture'),[]);
 assert.deepEqual(bagMatches('belt',items,'Equipment'),[]);
});

import {readFavourites} from '../src/ui/bag-finder.ts';
test('favorite preferences never import names, commands or inventory records',()=>{
 assert.deepEqual([...readFavourites('{')],[]);
 assert.deepEqual([...readFavourites('["stack:pot",false,null,"stack:pot","gear:hat","bogus",{}]')],['stack:pot','gear:hat']);
});
