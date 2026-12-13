import {test} from 'node:test';
import assert from 'node:assert/strict';
import {orientationMaterials,skillMilestone} from '../src/ui/workshop-progress.ts';
import {createWorkshop,RECIPES} from '../src/game/live-workshop.ts';

test('the first planter route skips empty bins and never sends a working crafter back for materials',()=>{
 const state=createWorkshop(100);
 state.nodes.scrap.stock=0;
 assert.equal(orientationMaterials(state)?.target,'timber');
 state.inventory={...RECIPES.planter.cost,scrap:1};
 assert.equal(orientationMaterials(state)?.target,undefined);
 state.inventory.scrap++;
 assert.equal(orientationMaterials(state)?.target,'bench');
 state.stats.plantersCrafted=1;
 assert.equal(orientationMaterials(state),undefined);
});
test('XP goals match the current curve through the last level',()=>{
 for(let xp=0;xp<155;xp++)assert.deepEqual(skillMilestone(xp),
  {level:Math.min(5,1+Math.floor(xp/30)),left:xp>=120?0:30-xp%30});
});
