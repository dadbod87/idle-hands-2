import {test} from 'node:test';
import assert from 'node:assert/strict';
import {equippedPractice,skillHistory} from '../src/ui/equipped-practice.ts';
import {FIELD_WEAPON_IDS} from '../src/game/field-weapons.ts';
import {fieldComparison} from '../src/ui/field-comparison.ts';

test('the worn skill tracks progress within this rank and agrees with all eight inspected weapons',()=>{
 const training={strength:0,dexterity:2};
 for(const id of FIELD_WEAPON_IDS)for(let marks=0;marks<=38;marks++){
  const skill=equippedPractice(id,marks,training);
  assert.deepEqual(skill.facts,fieldComparison(id,marks,training,null,0).slice(1));
  if(marks<38){
   assert.ok(skill.progress);
   assert.ok(skill.progress.value>=0&&skill.progress.value<skill.progress.max);
  }else assert.equal(skill.progress,null);
 }
 const rod=equippedPractice('rod',23,training);
 assert.equal(rod.title,'Sounding rod · Rodwork rank 3');
 assert.deepEqual(rod.progress,{value:1,max:16});
 assert.deepEqual(rod.facts.map(row=>row.value),['5','1.95 tiles','0.41 s']);
 assert.match(equippedPractice('pike',0).facts[1]!.value,/–/);
});

test('skill history keeps the equipped skill first and excludes unpracticed items and future bonuses',()=>{
 const rows=skillHistory({rod:38,pike:21,staff:10,bow:0},'blade');
 assert.deepEqual(rows.map(row=>row.id),['blade','rod','pike','staff']);
 assert.equal(rows[0]!.active,true);
 assert.match(rows[1]!.goal,/limit reached/);
 assert.equal(rows[1]!.bonuses,'+1 counter damage · +0.15 tiles of reach');
 assert.equal(rows[2]!.goal,'1 mark to +0.15 tiles of reach');
 assert.equal(rows[3]!.goal,'1 mark to +1 counter damage');
 assert.deepEqual(skillHistory({},null),[]);
});
