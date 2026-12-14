import {test} from 'node:test';
import assert from 'node:assert/strict';
import {benchEstimate,type Project} from '../src/ui/bench-plan.ts';
import {createWorkshop,RECIPES,ITEM_LIMIT} from '../src/game/live-workshop.ts';
import {TRELLIS_ID} from '../src/game/bench-furnishings.ts';

test('A mixed bench plan counts the tutorial once, pools costs and previews the level without spending',()=>{
 const s=createWorkshop(100);
 s.skills.making=28;
 s.inventory.scrap=1;
 const before=structuredClone(s);
 const plan:Project=new Map([['planter',2],[TRELLIS_ID,1]]);
 const r=benchEstimate(s,plan);
 assert.equal(r.ms,5000+RECIPES.planter.durationMs+RECIPES[TRELLIS_ID].durationMs);
 assert.equal(r.jobs,3);
 assert.equal(r.level,1);
 assert.equal(r.after,2);
 assert.equal(r.needs.find(n=>n.key==='scrap')?.missing,3);
 assert.equal(r.needs.find(n=>n.key==='pine')?.total,2);
 assert.equal(r.needs.find(n=>n.key==='marigold')?.total,1);
 assert.deepEqual(s,before);
});
test('A paid planter reserves space, never grants another tutorial and does not duplicate the bill',()=>{
 const s=createWorkshop(100);
 s.job={recipe:'planter',startedAt:100,readyAt:5100};
 s.owned.planter=ITEM_LIMIT-1;
 s.inventory.scrap=58;
 s.skills.making=29;
 const r=benchEstimate(s,new Map([['planter',2]]));
 assert.equal(r.ms,2*RECIPES.planter.durationMs);
 assert.equal(r.level,2);
 assert.deepEqual(r.blocked,[RECIPES.planter.name]);
 assert.equal(r.multipleLoads,true);
 assert.equal(r.needs.find(n=>n.key==='scrap')?.total,4);
});

import {roomProject,benchLines} from '../src/ui/bench-plan.ts';
import {roomDesigns} from '../src/game/room-plans.ts';
import {PLACEMENT_SLOTS} from '../src/game/live-workshop.ts';

test('the room estimate excludes placed, packed and paid copies without changing the bench',()=>{
 const s=createWorkshop(100);
 assert.equal(roomProject(s,roomDesigns[0].layout).size,0);
 const goal={...s.placements};
 for(const slot of PLACEMENT_SLOTS)goal[slot.id]='planter';
 s.owned.planter=2;
 s.placements['north-west']='planter';
 s.job={recipe:'planter',startedAt:100,readyAt:5100};
 const before=structuredClone(s);
 const project=roomProject(s,goal);
 assert.deepEqual([...project],[['planter',3]]);
 const bill=benchEstimate(s,project);
 assert.equal(bill.ms,3*RECIPES.planter.durationMs);
 assert.match(benchLines(bill,true).join(' '),/3 Making XP.*current job/);
 assert.deepEqual(s,before);
});

test('Making preview counts only new collections after the paid job and stops at mastery',()=>{
 const s=createWorkshop(100);
 const two:Project=new Map([['planter',2]]);
 s.skills.making=27;
 assert.equal(benchEstimate(s,two).next,'1 more collection after this plan to reach Thumb Survivor.');
 s.job={recipe:'planter',startedAt:100,readyAt:5100};
 assert.equal(benchEstimate(s,two).next,'Collect planned job 2 to reach Thumb Survivor.');
 s.skills.making=29;
 assert.equal(benchEstimate(s,two).pending,'Thumb Survivor');
 assert.match(benchLines(benchEstimate(s,two),true).join(' '),/current job first to reach Thumb Survivor/);
 assert.equal(benchEstimate(s,two).next,'28 more collections after this plan to reach Bench Regular.');
 s.skills.making=118;
 assert.equal(benchEstimate(s,two).next,'Collect planned job 1 to reach Reason the Shed Stands.');
 s.skills.making=119;
 assert.equal(benchEstimate(s,two).next,'');
 assert.equal(benchLines(benchEstimate(s,new Map()),true).length,0);
});
