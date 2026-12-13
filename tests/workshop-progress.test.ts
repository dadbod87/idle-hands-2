import {test} from 'node:test';
import assert from 'node:assert/strict';
import {orientationMaterials,skillMilestone,tradeProgress,tradePromotion} from '../src/ui/workshop-progress.ts';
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

test('trade meters start over at each title and retire at mastery',()=>{
 for(const id of ['making','gathering'] as const){
  for(let xp=0;xp<120;xp++){
   const progress=tradeProgress(id,xp);
   assert.deepEqual(progress.bar,{value:xp%30,max:30});
   assert.equal(progress.next,tradeProgress(id,xp+progress.left).title);
  }
  assert.equal(tradeProgress(id,1000000).bar,null);
 }
});
test('confirmed work celebrates just the relevant level once',()=>{
 const before=createWorkshop(1),after=createWorkshop(1);
 before.skills.gathering=29;
 after.skills.gathering=32;
 after.revision++;
 assert.equal(tradePromotion(before,after,'gather'),' Gathering level 2 · Twig Inspector!');
 assert.equal(tradePromotion(before,after,'claim'),'');
 assert.equal(tradePromotion(after,after,'gather'),'');
 after.revision++;
 assert.equal(tradePromotion(before,after,'gather'),'');
});
