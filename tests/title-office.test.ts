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
test('Cross-training and trade honors read current levels without exposing solo bell goals to town',()=>{
 const s=createWorkshop(7);
 const town={reported:false,stamps:0,skills:[38,11,11],townTrades:{smithing:27,tailoring:5}};
 const jobs=titleDeeds(s,town);
 assert.equal(approvedTitle(jobs,'footwork'),'Professor of Ducking');
 assert.equal(approvedTitle(jobs,'versatile'),'Visiting Instructor');
 assert.equal(approvedTitle(jobs,'two-trades'),'Hem and Hammer');
 assert.equal(approvedTitle(jobs,'anvil'),'First Chair, Anvil');
 assert.equal(approvedTitle(jobs,'needle'),undefined);
 assert.equal(jobs.some(d=>d.id==='shift'),false);
 const changed=titleDeeds(s,{...town,skills:[37,11,10],townTrades:{smithing:4,tailoring:27}});
 for(const id of ['footwork','versatile','two-trades','anvil'])assert.equal(approvedTitle(changed,id),undefined);
 assert.equal(approvedTitle(changed,'needle'),'Thread Count');
 const solo=titleDeeds(s,{reported:true,stamps:0,skills:[38]});
 assert.ok(approvedTitle(solo,'footwork'));
 assert.equal(solo.some(d=>d.id==='needle'),false);
});
test('The Foreman of Puddles title needs both a shift bell and a spotless timecard',()=>{
 const state=createWorkshop(42);
 const field={reported:true,stamps:0};
 assert.equal(approvedTitle(titleDeeds(state,{...field,timeCard:'spotless'}),'foreman'),undefined);
 assert.equal(approvedTitle(titleDeeds(state,{...field,bell:'silent',timeCard:'double'}),'foreman'),undefined);
 assert.equal(approvedTitle(titleDeeds(state,{...field,bell:'silent',timeCard:'spotless'}),'foreman'),'Foreman of Puddles');
});
