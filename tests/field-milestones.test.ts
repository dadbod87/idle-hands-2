import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FIELD_WEAPON_IDS,FIELD_WEAPONS} from '../src/game/field-weapons.ts';
import {learnedCounter,learnedReach,practiceGain,weaponRank} from '../src/game/weapon-practice.ts';
import {fieldMilestones,fieldHonor} from '../src/ui/field-milestones.ts';

test('rank previews agree with the marks, counter cap and equipped kit at every threshold',()=>{
 for(const id of FIELD_WEAPON_IDS){
  const gear=FIELD_WEAPONS[id];
  for(let marks=0;marks<=40;marks++){
   const rows=fieldMilestones(id,marks);
   assert.equal(rows.length,4);
   for(const row of rows){
    assert.equal(row.earned,weaponRank(marks)>=row.rank);
    assert.equal(row.counter,gear.counter+learnedCounter(row.limit));
    assert.ok(Math.abs(row.reach-gear.reach-learnedReach(row.limit))<1e-8);
    let earned=marks;
    for(let i=0;i<row.counters;i++){
     assert.ok(earned<row.limit);
     earned=practiceGain(earned,'counter');
    }
    assert.ok(earned>=row.limit);
   }
   assert.equal(!!fieldHonor(id,marks),marks>=38);
  }
 }
 assert.equal(fieldHonor(null,38),null);
 assert.equal(new Set(FIELD_WEAPON_IDS.map(id=>fieldHonor(id,38))).size,8);
});
