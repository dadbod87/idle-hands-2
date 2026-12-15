import {test} from 'node:test';
import assert from 'node:assert/strict';
import {advanceRun,awardSeal,bankKey,duration,radius,sealState,startRun,wearSeal,type BankRun} from '../src/game/bank-run.ts';
import {lightKey} from '../src/game/moonpool.ts';

const here={x:13,y:3},safe={x:15,y:3};
function finish(r:BankRun,p=here){
 const phase=r.phase;
 for(let i=0;i<60&&r.phase===phase;i++)r=advanceRun(r,p,50);
 assert.notEqual(r.phase,phase);
 return r;
}
function turn(r:BankRun,back=true){
 const hit=finish(finish(r),safe);
 assert.equal(hit.phase,'impact');
 assert.equal(hit.dodged,true);
 assert.equal(hit.counters,r.counters);
 const open=finish(hit,safe);
 assert.equal(open.phase,'return');
 const result=finish(open,back?here:safe);
 assert.equal(result.phase,back?'counter':'recover');
 return finish(result);
}
function storage(){
 const values=new Map([[lightKey+'letter','1'],[lightKey+'mica','1']]);
 return {values,getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>{values.set(k,v);}};
}
test('aim locks at the feet, damage uses the rendered edge and stalled frames do not swallow a warning',()=>{
 const start=startRun(here);
 for(const dt of [0,-1,NaN,Infinity])assert.equal(advanceRun(start,safe,dt),start);
 const moving={...safe},locked=finish(start,moving);
 moving.x++;
 assert.deepEqual(locked.target,safe);
 assert.equal(advanceRun(locked,here,10000).age,70);
 const edge={x:safe.x+radius(locked)-.00001,y:3};
 assert.equal(finish(locked,edge).hearts,1);
 assert.equal(finish(locked,{...edge,x:edge.x+.00002}).hearts,2);
 assert.equal(advanceRun(locked,{x:6,y:3},10).phase,'left');
});
test('five misses, two hits and retreat never earn a pin or change existing keys',()=>{
 const s=storage(),start=startRun(here);
 let misses=start;
 for(let i=0;i<5;i++)misses=turn(misses,false);
 assert.equal(misses.phase,'lost');
 let hurt=start;
 for(let i=0;i<7;i++)hurt=finish(hurt);
 assert.equal(hurt.phase,'lost');
 assert.equal(hurt.hearts,0);
 for(const r of [hurt,misses,advanceRun(start,{x:19,y:3},1)]){
  assert.equal(advanceRun(r,here,70),r);
  assert.equal(awardSeal(s,r),false);
 }
 assert.equal(s.values.size,2);
});
test('three counters including a last chance win grant one pin, retained on replay',()=>{
 const won=turn(turn(turn(turn(turn(startRun(here),false),false))));
 assert.equal(won.phase,'won');
 const s=storage();
 assert.equal(awardSeal(s,won),true);
 assert.equal(sealState(s),'stored');
 assert.equal(wearSeal(s,'stored'),true);
 assert.equal(wearSeal(s,'stored'),false);
 assert.equal(awardSeal(s,won),true);
 assert.equal(sealState(s),'worn');
 assert.equal(s.values.size,3);
 const open={...startRun(here),phase:'return' as const};
 assert.equal(duration({...open,pin:true})-duration(open),350);
 assert.equal(wearSeal(s,'worn'),true);
 assert.equal(sealState(s),'stored');
});
test('a failed write can be retried and foreign or unqualified data stays intact',()=>{
 const won=turn(turn(turn(startRun(here)))),s=storage();
 assert.equal(awardSeal({...s,setItem(){throw Error('full');}},won),false);
 assert.equal(awardSeal(s,won),true);
 s.values.set(bankKey,'unknown');
 assert.equal(awardSeal(s,won),false);
 assert.equal(s.getItem(bankKey),'unknown');
 s.values.delete(lightKey+'mica');
 s.values.set(bankKey,'worn');
 assert.equal(sealState(s),null);
 assert.equal(awardSeal(s,won),false);
});

test('a late first dodge buys time on gold, stacks with the pin and resets at the next warning',()=>{
 for(const pin of [false,true]){
  const tell=finish(startRun(here,pin));
  const early=finish(finish(tell,safe),safe);
  const deadline=duration(tell)-400;
  const bonus=finish(finish({...tell,age:deadline-25},safe),safe);
  assert.equal(duration(bonus),duration(early)+400);
  assert.equal(duration(early),pin?2150:1800);
  const counter=advanceRun(bonus,here,20);
  assert.equal(counter.phase,'counter');
  const next=finish(finish(counter));
  assert.equal(next.clearedAt,undefined);
  assert.equal(next.dodged,false);
  const fakeOut=advanceRun(tell,safe,50);
  const backIn=advanceRun({...fakeOut,age:deadline},here,25);
  assert.equal(duration(finish(finish(backIn,safe),safe)),duration(early));
  const caught=advanceRun({...tell,age:duration(tell)-60},safe,40);
  assert.equal(advanceRun(caught,here,30).hearts,1);
 }
});

test('every reachable bank stance has a walkable sidestep, including both ends and the water lip',async()=>{
 const {bankLandings}=await import('../src/game/bank-footwork.ts');
 const {canStand,clearSegment}=await import('../src/game/world.ts');
 const {CAVE,MOONPOOL}=await import('../src/game/moonpool.ts');
 const {clearOfClaw,bankHint}=await import('../src/game/bank-run.ts');
 for(const counters of [0,1,2])for(let x=7;x<=18;x+=.125)for(let y=1.75;y<=4.21;y+=.125){
  const p={x,y};
  if(!canStand(MOONPOOL,p,CAVE))continue;
  const lock={...startRun(p),counters,phase:'tell' as const};
  const options=bankLandings(lock);
  assert(options.length>0,'No clear step from '+x+','+y);
  for(const goal of options){
   assert(clearOfClaw(lock,goal));
   assert(clearSegment(MOONPOOL,p,goal,CAVE));
   assert.match(bankHint(lock,goal),/Wait for gold/);
   assert.match(bankHint(lock,p),/Dodge/);
  }
 }
});

test('bank aim assists touch without replaying an action or moving feet outside the bank',async()=>{
 const {bankLandings,bankTap}=await import('../src/game/bank-footwork.ts');
 const p={x:16.25,y:3.375},r={...startRun(p),counters:2,phase:'tell' as const};
 const [goal]=bankLandings(r);
 assert(goal&&goal.y<p.y);
 assert.deepEqual(bankTap(r,p,{...goal,x:goal.x-.3}),goal);
 assert.deepEqual(p,r.target);
 const tap={x:10,y:3};
 assert.equal(bankTap(r,p,tap),tap);
 assert.equal(bankTap(r,goal,tap),tap);
 const back={...r,phase:'return' as const};
 assert.equal(bankTap(back,goal,{x:p.x+.8,y:p.y}),r.target);
 assert.equal(advanceRun(back,goal,16).counters,2);
 assert.equal(advanceRun(back,p,16).counters,3);
 assert.equal(bankTap({...r,phase:'impact'},p,tap),tap);
});

test('Mosswalk grip preserves every existing close shave and gives a late step time to land',()=>{
 for(const counters of [0,1,2])for(const pin of [true,false]){
  const lock=(boots:boolean)=>finish({...startRun(here,pin,boots),counters});
  const plain=lock(false),grip=lock(true);
  const deadline=duration(plain);
  assert.equal(duration(grip),deadline+250);
  assert.equal(radius(grip),radius(plain));
  assert.equal(advanceRun({...plain,age:deadline-20},here,20).hearts,1);
  const extra=advanceRun({...grip,age:deadline-20},here,20);
  assert.equal(extra.phase,'tell');
  assert.equal(finish(extra,here).hearts,1);
  const resting=finish(finish(grip,safe),safe);
  assert.equal(duration(resting),1800-counters*130+(pin?350:0));
  for(const age of [deadline-450,deadline,deadline+200]){
   const impact=finish({...grip,age},safe);
   assert.equal(impact.hearts,2);
   assert.equal(duration(finish(impact,safe)),duration(resting)+400);
  }
 }
});

test('a fine sash catches only the first pinch and never earns a counter',()=>{
 let aim=startRun(here,true,true,true);
 const dodge=finish(finish(aim),safe);
 assert.equal(dodge.guard,'ready');
 aim=finish(finish(finish(dodge,safe),safe),safe);
 const tell=finish(aim);
 const protectedHit=finish(tell);
 assert.equal(protectedHit.hearts,2);
 assert.equal(protectedHit.guard,'caught');
 assert.equal(protectedHit.strikes,2);
 assert.equal(protectedHit.counters,0);
 assert.equal(protectedHit.dodged,false);
 const recovery=finish(protectedHit);
 assert.equal(recovery.phase,'recover');
 const next=finish(finish(recovery));
 assert.equal(next.guard,'spent');
 assert.equal(finish(next).hearts,1);
 assert.equal(finish(finish(startRun(here))).hearts,1);
});
