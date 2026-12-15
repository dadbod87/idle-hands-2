import {test} from 'node:test';
import assert from 'node:assert/strict';
import {orientationMaterials,skillMilestone,tradeProgress,tradePromotion,promotionReceipt} from '../src/ui/workshop-progress.ts';
import {createWorkshop,RECIPES,STORAGE_LIMIT} from '../src/game/live-workshop.ts';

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
 assert.equal(promotionReceipt(before,after,'gather')?.cue,'trade-rank');
 assert.equal(promotionReceipt(after,after,'gather'),undefined);
 assert.equal(tradePromotion(before,after,'gather'),' Gathering level 2 · Twig Inspector!');
 assert.equal(tradePromotion(before,after,'claim'),'');
 assert.equal(tradePromotion(after,after,'gather'),'');
 after.revision++;
 assert.equal(tradePromotion(before,after,'gather'),'');
});

import {harvestPracticeHint,workshopHonors,workshopRank,workshopTradesAt,workshopTrades} from '../src/game/workshop-trades.ts';
import {applyWorkshop,loadWorkshop} from '../src/game/live-workshop.ts';
import {serveLocalCafeCandidate} from '../src/game/cafe-candidate.ts';
import {cafeFixture,CAFE_FIXTURE_AT} from './helpers/cafe.ts';
import {approvedTitle} from '../src/game/title-office.ts';

test('trade ranks have consistent next steps, one terminal title and no shared XP',()=>{
 const s=createWorkshop(1);
 for(const id of workshopTrades){
  for(let xp=0;xp<=128;xp++){
   const rank=workshopRank(id,xp);
   if(rank.bar){
    assert.equal(rank.bar.max-rank.bar.value,rank.left);
    assert.equal(workshopRank(id,xp+rank.left).title,rank.next);
    assert.equal(workshopRank(id,xp+rank.left-1).level,rank.level);
   }else assert.equal(rank.left,0);
  }
 }
 s.carpentry.practice=18;
 assert.deepEqual(workshopTradesAt(s).map(t=>t.level),[1,5,1]);
 assert.equal(approvedTitle(workshopHonors(s),'master-carpentry'),'Grandmaster of Splinters');
 assert.equal(approvedTitle(workshopHonors(s),'master-gardening'),undefined);
});

test('only a settled harvest earns the first rested promotion',()=>{
 const s=createWorkshop(1);
 const planted=applyWorkshop(s,{id:'practice-plant',expectedRevision:0,kind:'garden',gardenAction:{action:'plant',bed:0,crop:'radish'}},1);
 assert.ok(planted.ok,planted.message);
 assert.equal(tradePromotion(s,planted.state,'garden'),'');
 const command={id:'practice-harvest',expectedRevision:1,kind:'garden',gardenAction:{action:'harvest',bed:0}};
 const early=applyWorkshop(planted.state,command,2);
 assert.equal(early.ok,false);
 const done=applyWorkshop(planted.state,command,300001);
 assert.ok(done.ok,done.message);
 assert.equal(tradePromotion(planted.state,done.state,'garden'),' Gardening level 2 · Sprout Scout!');
 assert.equal(tradePromotion(planted.state,done.state,'carpentry'),'');
 assert.equal(tradePromotion(done.state,done.state,'garden'),'');
});

test('three paid tastings master cooking even after reload and preserve gardening XP',()=>{
 let s=cafeFixture();
 const saved=s.garden.practice;
 for(let i=0;i<3;i++){
  const r=serveLocalCafeCandidate(s,{expectedRevision:s.revision,presentation:'slices'},CAFE_FIXTURE_AT+i*14400000);
  assert.ok(r.ok,r.message);
  assert.match(tradePromotion(s,r.state,'cafe-serve'),/Cooking level/);
  assert.equal(tradePromotion(s,r.state,'garden'),'');
  s=r.state;
 }
 const restored=loadWorkshop(JSON.parse(JSON.stringify(s)),s.observedAt);
 assert.equal(restored.recovered,false);
 assert.equal(restored.state.garden.practice,saved);
 assert.equal(approvedTitle(workshopHonors(restored.state),'master-cooking'),'Knight of the Round Ladle');
 assert.equal(restored.state.owned.teapot,1);
});

import {cookingPattern,practiceDepot} from '../src/ui/workshop-progress.ts';
test('practice route skips empty depots and never walks to gather with a full bag',()=>{
 const s=createWorkshop(1);
 for(let mask=0;mask<8;mask++){
  s.nodes.scrap.stock=mask&1;
  s.nodes.timber.stock=mask&2;
  s.nodes.supplies.stock=mask&4;
  const target=practiceDepot(s);
  if(!mask)assert.equal(target,undefined);
  else assert.ok(target&&s.nodes[target].stock);
 }
 s.stats.plantersCrafted=1;
 s.inventory={scrap:5,timber:3,supplies:6};
 assert.equal(practiceDepot(s),'timber');
 s.inventory={scrap:20,timber:20,supplies:20};
 assert.equal(practiceDepot(s),undefined);
});


test('the cabinet pattern needs the actual teapot and first placement in either order',()=>{
 for(const planterFirst of [false,true]){
  let s=cafeFixture();
  s.stats.planterPlacedAfterCraft=planterFirst;
  for(let i=0;i<3;i++){
   assert.equal(cookingPattern(s),undefined);
   const receipt=serveLocalCafeCandidate(s,{expectedRevision:s.revision,presentation:'slices'},CAFE_FIXTURE_AT+i*14400000);
   assert.ok(receipt.ok,receipt.message);
   s=receipt.state;
  }
  assert.equal(cookingPattern(s)?.ready,planterFirst);
  if(!planterFirst)assert.match(cookingPattern(s)!.note,/Place your first planter/);
  s.stats.planterPlacedAfterCraft=true;
  const saved=JSON.stringify(s);
  assert.equal(cookingPattern(s)?.ready,true);
  assert.match(cookingPattern(s)!.note,/Apothecary Cabinet/);
  assert.equal(JSON.stringify(s),saved);
 }
});

import {veteranWorkshop} from './helpers/trade-mastery.ts';
test('an older workshop can wear its Gathering title but must collect job 120 for Making',()=>{
 const s=veteranWorkshop();
 const notes=workshopHonors(s);
 assert.equal(s.skills.making,119);
 assert.equal(approvedTitle(notes,'master-gathering'),'Finder of Lost Things');
 assert.equal(approvedTitle(notes,'master-making'),undefined);
 assert.deepEqual(notes.find(d=>d.id==='master-making')?.goals,[{label:'Master Making · XP',have:119,need:120}]);
 const result=applyWorkshop(s,{kind:'claim',id:'mastery-finish',expectedRevision:s.revision},s.job!.readyAt);
 assert.ok(result.ok,result.message);
 assert.equal(promotionReceipt(s,result.state,'claim')?.cue,'trade-mastery');
 assert.match(tradePromotion(s,result.state,'claim'),/Reason the Shed Stands! Wear your title/);
 const restored=loadWorkshop(JSON.parse(JSON.stringify(result.state)),s.job!.readyAt);
 assert.equal(restored.recovered,false);
 assert.equal(approvedTitle(workshopHonors(restored.state),'master-making'),'Reason the Shed Stands');
 assert.equal(tradePromotion(restored.state,restored.state,'claim'),'');
 assert.equal(approvedTitle(workshopHonors(createWorkshop(100)),'master-making'),undefined);
});

test('a ready bed previews the next rank with the current rested bank and stops at mastery',()=>{
 assert.equal(harvestPracticeHint(0,2),'+2 Gardening XP (rested) → Sprout Scout');
 assert.equal(harvestPracticeHint(0,0),'+1 Gardening XP · then 1 XP to Sprout Scout');
 assert.equal(harvestPracticeHint(5,1),'+2 Gardening XP (rested) → Bed Fellow');
 assert.equal(harvestPracticeHint(25,1),'+2 Gardening XP (rested) → Root of All Evil');
 assert.equal(harvestPracticeHint(27,0),'+1 Gardening XP · Root of All Evil');
});

test('a full bag never sends the apprentice to an unusable depot',()=>{
 const state=createWorkshop(100);
 state.inventory.scrap=STORAGE_LIMIT;
 assert.equal(orientationMaterials(state)?.target,undefined);
 state.inventory={scrap:STORAGE_LIMIT-3,timber:2,supplies:1};
 assert.equal(orientationMaterials(state)?.target,'bench');
});

test('only the first confirmed planter collection earns the brass bench cue',()=>{
 const before=createWorkshop(100);
 before.job={recipe:'planter',startedAt:100,readyAt:5100};
 const after=structuredClone(before);
 after.revision++;after.job=null;after.stats.plantersCrafted++;after.skills.making++;
 const first=promotionReceipt(before,after,'claim');
 assert.equal(first?.cue,'trade-rank');
 assert.match(first!.message,/Bag to place/);
 assert.equal(promotionReceipt(before,after,'gather'),undefined);
 assert.equal(promotionReceipt(after,after,'claim'),undefined);
 after.revision++;
 assert.equal(promotionReceipt(before,after,'claim'),undefined);
});
