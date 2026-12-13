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
