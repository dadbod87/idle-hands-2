import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readRound} from '../src/ui/journal-round.ts';
test('The three-stop errand list only restores current panel IDs without opening them',()=>{
 const stops=['a','b','c','d'].map(id=>({id,name:id,open:()=>assert.fail()}));
 const choices=[...stops,{id:'locked',name:'Unavailable'}];
 assert.deepEqual(readRound('["d","a","d","locked","b","c"]',choices),['d','a','b']);
 for(const raw of [null,'not saved','{}','[{},2,"locked","__proto__"]'])assert.deepEqual(readRound(raw,choices),[]);
});

import {pageMatch} from '../src/ui/journal-finder.ts';
test('Journal finds unlocked headings using natural names, partial words and accents',()=>{
 assert.equal(pageMatch('Café rumor · A table for three','cafe rum'),2);
 assert.equal(pageMatch('Skills & town progress','crafting'),1);
 assert.equal(pageMatch('Your allotment','garden'),1);
 assert.equal(pageMatch('Walk to Echo Cleft for a hearing','crab fight'),1);
 assert.equal(pageMatch('Your allotment','crab'),0);
 assert.equal(pageMatch('Your next step',''),2);
});
