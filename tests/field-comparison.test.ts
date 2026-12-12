import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fieldComparison} from '../src/ui/field-comparison.ts';
import {FIELD_WEAPON_IDS} from '../src/game/field-weapons.ts';

test('gear comparisons show actual practice, trained recovery and neutral unchanged stats',()=>{
 const bow=fieldComparison('bow',0,undefined,'rod',0);
 assert.deepEqual(bow.map(r=>r.cue?.text),[undefined,'Lower','Farther','Slower']);
 assert.deepEqual(bow.map(r=>r.value),['1','3','3.6 tiles','0.82 s']);
 const trained=fieldComparison('bow',22,{strength:0,dexterity:2},'rod',0);
 assert.deepEqual(trained[1],{label:'Counter damage',value:'4'});
 assert.equal(trained[2].value,'3.75 tiles');
 assert.equal(trained[3].value,'0.74 s');
 assert.equal(trained[3].prior,'0.41 s');
 assert.deepEqual(fieldComparison('rod',0,undefined,'bow',0)[3].cue,{text:'Faster',tone:'gain'});
});

test('minimum reach matters and a moved range is never presented as a straight upgrade',()=>{
 assert.deepEqual(fieldComparison('pike',0,undefined,'rod',0)[2].cue,{text:'Range shift',tone:'mixed'});
 assert.equal(fieldComparison('pike',0,undefined,'repeater',0)[2].cue?.text,'Narrower');
 assert.equal(fieldComparison('repeater',0,undefined,'pike',0)[2].cue?.text,'Wider');
 for(const id of FIELD_WEAPON_IDS){
  for(const other of [null,id])assert.ok(fieldComparison(id,22,undefined,other,0).every(r=>!r.cue&&!r.prior));
  for(const other of FIELD_WEAPON_IDS){
   if(other===id)continue;
   const right=fieldComparison(id,22,undefined,other,0);
   const left=fieldComparison(other,0,undefined,id,22);
   right.forEach((row,i)=>{
    const opposite=left[i]!;
    assert.equal(row.prior??row.value,opposite.value);
    assert.equal(opposite.prior??opposite.value,row.value);
    assert.equal(opposite.cue?.tone,row.cue?({gain:'cost',cost:'gain',mixed:'mixed'} as const)[row.cue.tone]:undefined);
   });
  }
 }
});
