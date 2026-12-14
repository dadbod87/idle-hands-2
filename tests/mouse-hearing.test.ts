import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hearing,hearingKey,readVotes} from '../src/game/mouse-hearing.ts';
import {createWorkshop} from '../src/game/live-workshop.ts';

test('The hearing respects the first missing deed, including after restoring an earlier workshop',()=>{
 for(let mask=0;mask<8;mask++){
  const s=createWorkshop(0);
  s.stats.planterPlacedAfterCraft=!!(mask&1);
  s.garden.harvested.radish=Number(!!(mask&2));
  s.cafe.totalServes=Number(!!(mask&4));
  const before=structuredClone(s);
  const result=hearing(s,'101');
  assert.equal(result.stage,!(mask&1)?0:!(mask&2)?1:!(mask&4)?2:3);
  assert.equal(!!result.award,mask===7);
  assert.deepEqual(s,before);
 }
});
test('Eight verdicts, each with a separate title, and no entitlement from malformed votes',()=>{
 const state=createWorkshop(0);
 state.stats.planterPlacedAfterCraft=true;
 state.garden.harvested.radish=state.cafe.totalServes=1;
 const awards=new Set(),stories=new Set();
 for(let i=0;i<8;i++){
  const votes=i.toString(2).padStart(3,'0');
  for(let n=0;n<3;n++){
   const row=hearing(state,votes.slice(0,n));
   assert.equal(row.stage,n);assert.ok(row.item?.met);
   assert.equal(row.answers.length,n);assert.equal(row.award,undefined);
  }
  const {award}=hearing(state,votes);
  assert.ok(award?.earned);
  awards.add(award.name);stories.add(award.story);
 }
 assert.equal(awards.size,8);assert.equal(stories.size,8);
 for(const raw of [null,'','012','1111','x','00 ','constructor'])assert.equal(readVotes(raw),'');
 assert.notEqual(hearingKey('one'),hearingKey('two'));
});
