import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorkshop} from '../src/game/live-workshop.ts';
import {approvedTitle,titleDeeds,titleKey} from '../src/game/title-office.ts';

test('The title office derives every honor again and ignores stale choices',()=>{
 const s=createWorkshop(7);
 const before=structuredClone(s);
 const rows=titleDeeds(s,{reported:false,stamps:0});
 assert.deepEqual(s,before);
 assert.equal(rows.length,9);
 assert.ok(rows.every(row=>!row.earned));
 assert.notEqual(titleKey('one'),titleKey('two'));
 assert.equal(approvedTitle(rows,'quiet'),undefined);
 assert.equal(approvedTitle(rows,'constructor'),undefined);
 s.stats.planterPlacedAfterCraft=true;
 assert.equal(approvedTitle(titleDeeds(s),'soil'),'Dirt Diplomat');
 assert.equal(approvedTitle(titleDeeds(s),'inspector'),undefined);
 assert.equal(approvedTitle(titleDeeds(s,{reported:true,stamps:0}),'inspector'),'Damp Inspector');
});
test('The final title requires the clean bell, letterbox and flower, even after spending the bloom',()=>{
 for(let mask=0;mask<8;mask++){
  const s=createWorkshop(7);
  s.commission.madeCount=mask&1;
  s.garden.harvested.marigold=mask&2?1:0;
  const field={reported:true,stamps:4,bell:mask&4?'silent' as const:'bell' as const};
  assert.equal(approvedTitle(titleDeeds(s,field),'quiet'),mask===7?'The Unsplashed':undefined);
  assert.equal(approvedTitle(titleDeeds(s),'quiet'),undefined);
 }
});
