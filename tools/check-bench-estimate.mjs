// Exercise real craft and claim commands behind two early bench recipes.
// Only the initial fixtures and top-ups between orders are synthetic.
import assert from 'node:assert/strict';
import {applyWorkshop,createWorkshop,loadWorkshop,RECIPES,skillLevel,RESOURCE_IDS} from '../src/game/live-workshop.ts';
import {benchEstimate} from '../src/ui/bench-plan.ts';
const repetitions=Number(process.argv[2]??1);
assert.ok(Number.isInteger(repetitions)&&repetitions>=1&&repetitions<=1000);
const report={plans:0,orders:0,paid:0,early:0,replayed:0,restored:0,rankUps:0,blocked:0};
for(let pass=0;pass<repetitions;pass++)for(let a=1;a<=9;a++)for(let b=0;b<=9;b++){
 let now=1700000000000+pass*100000+1000*a+b;
 let s=createWorkshop(now);
 const active=(pass+a+b)%3;
 const repeat=(a+b+pass)%2;
 s.stats.plantersCrafted=repeat;
 s.stats.planterPlacedAfterCraft=!!repeat;
 s.skills.making=(pass*11+a*5+b*3)%125;
 s.owned.planter=(pass*17+a+b)%100;
 s.bridgeKits=(pass*19+b)%100;
 if(active&&s.owned.planter<99){
  s.inventory={scrap:10,timber:10,supplies:10};
  const start=applyWorkshop(s,{kind:'craft',recipe:'planter',id:'setup-order',expectedRevision:s.revision},now);
  assert.ok(start.ok,start.message);
  s=start.state;
  report.paid++;
 }
 const plan=new Map([['planter',a]]);
 if(b)plan.set('bridge-kit',b);
 const before=JSON.stringify(s);
 const quote=benchEstimate(s,plan);
 assert.equal(JSON.stringify(s),before);
 assert.equal(quote.jobs,a+b);
 const items=quote.needs;
 const total=Object.fromEntries(RESOURCE_IDS.map(id=>[id,0]));
 let serial=0;
 function act(action,ok=true,replay=false){
  const cmd={...action,id:'project-'+(++serial),expectedRevision:s.revision};
  const result=applyWorkshop(s,cmd,now);
  assert.equal(result.ok,ok,result.message);
  if(!ok){assert.equal(result.state,s);return;}
  s=result.state;
  if(replay){
   const dupe=applyWorkshop(s,cmd,now);
   assert.ok(dupe.replayed);
   assert.equal(dupe.state,s);
   report.replayed++;
  }
 }
 if(s.job){now=s.job.readyAt;act({kind:'claim'},true,true);}
 assert.equal(quote.level,skillLevel(s.skills.making));
 let elapsed=0;
 let stopped=false;
 for(const [recipe,n] of plan){
  for(let i=0;i<n;i++){
   s.inventory={scrap:10,timber:10,supplies:10};
   const full=(recipe==='planter'?s.owned.planter:s.bridgeKits)>=99;
   act({kind:'craft',recipe},!full);
   if(full){
    assert.ok(quote.blocked.includes(RECIPES[recipe].name));
    stopped=true;report.blocked++;break;
   }
   report.orders++;
   for(const id of RESOURCE_IDS)total[id]+=10-s.inventory[id];
   elapsed+=s.job.readyAt-now;
   now=s.job.readyAt-1;
   act({kind:'claim'},false);
   report.early++;
   if((i+pass)%4===0){
    const reload=loadWorkshop(JSON.parse(JSON.stringify(s)),now);
    assert.equal(reload.recovered,false);
    assert.deepEqual(reload.state.job,s.job);
    s=reload.state;report.restored++;
   }
   now++;
   act({kind:'claim'},true,true);
   if(!s.stats.planterPlacedAfterCraft)act({kind:'place',prop:'planter',slot:'north-west'});
  }
  if(stopped)break;
 }
 if(!stopped){
  assert.equal(quote.blocked.length,0);
  assert.equal(quote.ms,elapsed);
  assert.equal(quote.after,skillLevel(s.skills.making));
  if(quote.after>quote.level)report.rankUps++;
  for(const id of RESOURCE_IDS)assert.equal(items.find(it=>it.key===id)?.total??0,total[id]);
 }
 report.plans++;
 if(report.plans%900===0)console.log(JSON.stringify(report));
}
console.log(JSON.stringify(report));
