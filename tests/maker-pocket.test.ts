import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorkshop,applyWorkshop} from '../src/game/live-workshop.ts';
import {isPocket,pocketNote} from '../src/game/maker-pocket.ts';
import {GARDEN_RULES} from '../src/game/garden.ts';

test('pocket selects the earliest harvest with space and honors future clocks',()=>{
 const s=createWorkshop(1000);
 assert.equal(pocketNote(s,'garden',999),null);
 assert(!isPocket('constructor'));assert(!isPocket('Garden'));
 assert.equal(pocketNote(s,'plain',1000),null);
 s.garden.beds=[{crop:'radish',plantedAt:1000,readyAt:5000,cared:false},
  {crop:'marigold',plantedAt:1000,readyAt:7000,cared:false},null];
 assert.equal(pocketNote(s,'garden',4999)?.readyAt,5000);
 assert.equal(pocketNote(s,'garden',5000)?.text,'Bed 1 · radish ready');
 s.garden.produce.radish=GARDEN_RULES.stack;
 assert.match(pocketNote(s,'garden',5000)!.text,/storage full/);
 const saved=JSON.stringify(s);
 assert.equal(pocketNote(s,'garden',7000)?.text,'Bed 2 · marigold ready');
 assert.equal(JSON.stringify(s),saved);
});
test('pocket observes an actual bench job without spending or claiming it',()=>{
 let s=createWorkshop(1000);
 for(const resource of ['scrap','timber','supplies'] as const)
  s=applyWorkshop(s,{kind:'gather',resource,id:'gather-'+resource,expectedRevision:s.revision},1000).state;
 s=applyWorkshop(s,{kind:'craft',recipe:'planter',id:'first-planter',expectedRevision:s.revision},1000).state;
 const before=JSON.stringify(s);
 assert(s.job);
 assert.equal(pocketNote(s,'bench',1000)?.readyAt,s.job.readyAt);
 assert.match(pocketNote(s,'bench',s.job.readyAt)!.text,/ready to collect/);
 assert.equal(JSON.stringify(s),before);
});
