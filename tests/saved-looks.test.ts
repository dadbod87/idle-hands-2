import test from 'node:test';
import assert from 'node:assert/strict';
import {isLooks,recallLook} from '../src/game/saved-looks.ts';
import {dressSet} from '../src/game/traveler-style.ts';
import {dip,visibleDress} from '../src/game/dye-tub.ts';

const wizard=dip(dressSet('wizard'),'head','iris');
const look={name:'Moon watch',dress:wizard};
test('recall restores original and dyed cloth, preserving unrelated garments',()=>{
 const current=dip(dip(dip(wizard,'head','fern'),'coat','bone'),'head','soot');
 const mixed=dip({...current,head:'sage'},'head','rose');
 const applied=recallLook(mixed,look);
 assert.deepEqual(visibleDress(applied),wizard);
 assert.equal(applied.dyes?.['head-sage'],'rose');
 assert.equal(mixed.dyes?.['coat-wizard'],'bone');
 assert.deepEqual(recallLook(applied,look),applied);
});
test('private look slots reject duplicate names, hidden dyes, forged keys and overflow',()=>{
 assert.ok(isLooks([look,{...look,name:'Été'},{...look,name:'Dock 3'}]));
 for(const value of [[look,{...look,name:'moon watch'}],[{...look,name:'<script>'}],[{...look,name:' '}],
  [{...look,dress:{...wizard,dyes:{'coat-sage':'iris'}}}],[{...look,attack:3}],
  [1,2,3,4].map(n=>({...look,name:String(n)}))])assert.equal(isLooks(value),false);
});

import {reviseLook,wardrobeChange} from '../src/game/saved-looks.ts';

test('a full book can rename or replace a single look without altering the other slots or equipped dyes',()=>{
 const full=[look,{...look,name:'Pond duty'},{...look,name:'The audit'}];
 const renamed=reviseLook(full,1,'  Court date  ')!;
 assert.equal(renamed[1].name,'Court date');
 assert.deepEqual(renamed[1].dress,wizard);
 const worn=dip({...wizard,head:'sage'},'head','rose');
 const replaced=reviseLook(renamed,1,'Court date',worn)!;
 assert.equal(replaced[1].dress.dyes?.['head-sage'],'rose');
 assert.equal(replaced[1].dress.dyes?.['head-wizard'],undefined);
 assert.equal(worn.dyes?.['head-wizard'],'iris');
 assert.deepEqual([replaced[0],replaced[2]],[full[0],full[2]]);
 assert.equal(full[1].name,'Pond duty');
 assert.equal(reviseLook(full,1,'MOON WATCH'),null);
 assert.equal(reviseLook(full,3,'Fourth',wizard),null);
 assert.equal(reviseLook(full,-1,'Missing',wizard),null);
 assert.equal(reviseLook(full,0,'  '),null);
});

test('saving only the private book sends the worn outfit and keeps the optimistic revision check',()=>{
 const preview=dressSet('sage'),looks=reviseLook([],0,'Shift change',preview)!;
 assert.deepEqual(wardrobeChange(7,wizard,preview,looks,false),{revision:7,outfit:wizard,looks});
 assert.deepEqual(wardrobeChange(7,wizard,preview,looks,true),{revision:7,outfit:preview,looks});
});
