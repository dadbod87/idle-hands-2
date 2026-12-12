import{test}from'node:test';import assert from'node:assert/strict';import{recipeView,benchWork,craftDuration}from'../src/game/crafting-view.ts';import{createWorkshop,applyWorkshop,RECIPES,RESOURCE_IDS,type WorkshopState}from'../src/game/workshop.ts';
function fixtures(){let at=10000,s=createWorkshop(at),seq=0;const states=[structuredClone(s)];function act(command:Record<string,unknown>){const r=applyWorkshop(s,{...command,id:'view-'+(++seq),expectedRevision:s.revision},at);assert.equal(r.ok,true,r.message);s=r.state;states.push(structuredClone(s));}for(const resource of RESOURCE_IDS)act({kind:'gather',resource});act({kind:'craft',recipe:'planter'});at+=5000;states.push({...structuredClone(s),observedAt:at});act({kind:'claim'});act({kind:'place',prop:'planter',slot:'north-west'});act({kind:'craft',recipe:'bridge-kit'});at+=12*3600_000;states.push({...structuredClone(s),observedAt:at});act({kind:'claim'});return states;}
test('crafting cards use authoritative names, exact costs/tutorial duration and actual eligibility without mutating progress',()=>{
 for(const s of fixtures()){const before=structuredClone(s);for(const id of['planter','bridge-kit']as const){const view=recipeView(s,id),result=applyWorkshop(s,{kind:'craft',recipe:id,id:'compare-view',expectedRevision:s.revision},s.observedAt);assert.equal(view.reason===null,result.ok,JSON.stringify({view,message:result.message}));assert.equal(view.name,RECIPES[id].name);assert.deepEqual(view.cost,RECIPES[id].cost);assert.equal(view.quantity,1);assert.equal(view.durationMs,id==='planter'&&!s.stats.plantersCrafted?5000:RECIPES[id].durationMs);}assert.deepEqual(s,before);}
 assert.equal(craftDuration(5000),'5 seconds');assert.equal(craftDuration(8*3600_000),'8 real hours');assert.equal(craftDuration(12*3600_000),'12 real hours');assert.equal(craftDuration(90*60_000),'1h 30m real time');assert.throws(()=>craftDuration(-1));
 const empty=recipeView(createWorkshop(1),'planter');assert.deepEqual(empty.missing,['2 scrap','2 timber','1 supplies']);
});
test('ready presentation keeps output unclaimed, respects exact deadline and does not invent ownership',()=>{
 const states=fixtures(),working=states.find(s=>s.job?.recipe==='planter')!,before=structuredClone(working),deadline=working.job!.readyAt;
 assert.equal(benchWork(working,deadline-1).canClaim,false);assert.equal(benchWork(working,deadline).canClaim,true);assert.equal(benchWork(working,deadline+10000).canClaim,true);assert.equal(benchWork(working,deadline).title,'1 Optimistic planter');assert.match(benchWork(working,deadline).detail,/Bag · Furniture/);assert.equal(working.owned.planter,0);assert.deepEqual(working,before);
 const full:WorkshopState={...structuredClone(working),owned:{...working.owned,planter:99}};assert.equal(benchWork(full,deadline).phase,'blocked');assert.equal(benchWork(full,deadline).canClaim,false);assert.match(benchWork(full,deadline).detail,/waits safely/);
});

test('a recipe points to an available missing material without changing the ledger',()=>{
 const empty=createWorkshop(1);
 empty.inventory={scrap:0,timber:1,supplies:0};
 empty.nodes.scrap.stock=0;
 const before=structuredClone(empty);
 assert.equal(recipeView(empty,'planter').depot,'timber');
 assert.equal(recipeView(empty,'bridge-kit').depot,undefined);
 assert.deepEqual(empty,before);
 empty.inventory={scrap:0,timber:1,supplies:59};
 assert.equal(recipeView(empty,'planter').depot,undefined);
});

test('a trellis offers the next material route without consuming or promising ingredients',()=>{
 const state=createWorkshop(1);
 const read=()=>recipeView(state,'orchard-trellis');
 const empty=structuredClone(state);
 assert.equal(read().furnishingRoute,'nella');
 assert.deepEqual(read().missing,['2 pine bundles','1 cut marigold']);
 assert.deepEqual(state,empty);
 state.carpentry.saw.owned=true;
 assert.equal(read().furnishingRoute,'saw');
 state.carpentry.saw.equipped=true;
 assert.equal(read().furnishingRoute,'pine');
 state.carpentry.pine.carried=2;
 assert.equal(read().furnishingRoute,'marigold');
 state.garden.produce.marigold=1;
 assert.equal(read().furnishingRoute,undefined);
 assert.equal(read().reason,null);
 assert.equal(read().depot,undefined);
});
