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

import {applyWorkshop,loadWorkshop,RESOURCE_IDS} from '../src/game/live-workshop.ts';
import {createCafeProject,serveCafeCandidate} from '../src/game/cafe-candidate.ts';
test('The clerk recognizes a first planter and the same radish before and after the café takes it',()=>{
 const start=1_700_000_000_000;
 let s=createWorkshop(start);
 const act=(command:Record<string,unknown>,when=start)=>{
  const r=applyWorkshop(s,{...command,id:'hearing-'+s.revision,expectedRevision:s.revision},when);
  assert.ok(r.ok,r.message);
  const loaded=loadWorkshop(JSON.parse(JSON.stringify(r.state)),when);
  assert.equal(loaded.recovered,false);s=loaded.state;
 };
 for(const resource of RESOURCE_IDS)act({kind:'gather',resource});
 act({kind:'craft',recipe:'planter'});
 act({kind:'claim'},start+5000);
 act({kind:'place',prop:'planter',slot:'north-west'},start+5000);
 assert.equal(hearing(s,'1').stage,1);
 act({kind:'garden',gardenAction:{action:'plant',bed:0,crop:'radish'}},start+5000);
 const now=s.garden.beds[0]!.readyAt;
 act({kind:'garden',gardenAction:{action:'harvest',bed:0}},now);
 assert.equal(hearing(s,'110').stage,2);
 for(const presentation of ['slices','formal','soup']){
  const r=serveCafeCandidate(s,createCafeProject(start),{presentation,expectedRevision:s.revision},now);
  assert.ok(r.ok,r.message);
  assert.equal(r.state.garden.produce.radish,0);
  assert.equal(hearing(r.state,'110').award?.name,'Toll Collector');
 }
});

import {hearingDestination} from '../src/game/mouse-hearing.ts';
test('The hearing sends an empty-handed visitor back to the beds and never spends a radish',()=>{
 const s=createWorkshop(1);
 assert.equal(hearingDestination(s,0,false),'make');
 s.owned.planter=1;
 assert.equal(hearingDestination(s,0,false),'workshop');
 assert.equal(hearingDestination(s,0,true),'arrange');
 s.stats.planterPlacedAfterCraft=true;
 assert.equal(hearingDestination(s,0,true),undefined);
 assert.equal(hearingDestination(s,1,true),'beds');
 s.garden.harvested.radish=1;
 assert.equal(hearingDestination(s,2,true),'restock');
 s.garden.produce.radish=1;
 assert.equal(hearingDestination(s,2,true),'cafe');
 assert.equal(s.garden.produce.radish,1);
 s.cafe.totalServes=1;
 assert.equal(hearingDestination(s,2,true),undefined);
});
