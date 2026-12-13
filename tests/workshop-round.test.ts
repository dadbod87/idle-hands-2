import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readRound} from '../src/ui/journal-round.ts';
test('The three-stop errand list only restores current panel IDs without opening them',()=>{
 const stops=['a','b','c','d'].map(id=>({id,name:id,open:()=>assert.fail()}));
 const choices=[...stops,{id:'locked',name:'Unavailable'}];
 assert.deepEqual(readRound('["d","a","d","locked","b","c"]',choices),['d','a','b']);
 for(const raw of [null,'not saved','{}','[{},2,"locked","__proto__"]'])assert.deepEqual(readRound(raw,choices),[]);
});
