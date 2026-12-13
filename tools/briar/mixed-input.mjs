// Deterministic local stress test of simulated clock, movement and deduplication.
// Uses legal footsteps to steer. Some trials end at the frame limit, without
// a decision. No renderer, sockets, files, or real player data.
import assert from 'node:assert/strict';
import {Rehearsal} from './rehearsal.ts';
import {drillFeet,shotDiagram} from './review.ts';
import {SoloBout} from './session.ts';
import {canStand} from '../../src/game/world.ts';
import {HOLLOW_WORLD,counterSteps,briarStrikeInReach} from '../../src/game/briar-hollow.ts';
const count=Number(process.argv[2]||100);
assert.ok(Number.isInteger(count)&&count>0&&count<=100000);
const rehearse=process.argv.includes('--rehearse');
const centered=process.argv.includes('--center');
const audit=process.argv.includes('--audit');
const shuffle=audit||process.argv.includes('--shuffle');
const buffered=process.argv.includes("--buffered");
const report={drills:0,clears:0,queued:0,bouts:0,ticks:0,steps:0,refused:0,heals:0,downs:0,wins:0,reviewed:0,interrupts:0};
for(let i=1;i<=count;i++){
 let state=i;
 function rnd(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/2**32;}
 let updates=0;
 const bout=new SoloBout(()=>updates++);
 bout.state.at=[0,1e4,24*3600e3,432e6][Math.floor(i/4)%4]+rnd();
 if(shuffle)bout.startShuffle(Math.floor((i-1)/9)%6,audit);
 else bout.start(['bear','moss','appeal','final'][i%4]);
 bout.setSlow(!!(i%3));
 let keys={x:0,y:0},deadline=0,answered=false,goal=0;
 bout.walk({x:11.1+2.8*rnd(),y:9.5+rnd()});
 for(let frame=0;frame<1700&&!bout.done;frame++){
  if(audit){
   assert.ok(bout.acorns>=0&&bout.acorns<=4);
   if(bout.acorn)assert.ok(foeHasMark(bout));
  }
  const now=bout.state.at;
  const {foe,player}=bout.state;
  if(foe.warning&&foe.until!==deadline){
   answered=false;
   deadline=foe.until;
   goal=now+200+1150*rnd();
  }
  if(foe.warning&&now>=goal&&!answered){
   answered=true;
   const marks=counterSteps(foe.warning);
   const p=marks[Math.floor(rnd()*marks.length)];
   assert.ok(p);
   keys={x:0,y:0};
   const wobble=centered ? .64 : .26;
   bout.tap({x:p.x+wobble*(rnd()-.5),y:p.y+wobble*(rnd()-.5)},centered);
   if(rnd()<.86&&(buffered?bout.requestStep(keys):bout.quickstep(keys))){
    if(bout.stepQueued)report.queued++;
    report.steps++;
    assert.equal(buffered?bout.requestStep(keys):bout.quickstep(keys),false);
    report.refused++;
   }
  }
  if(buffered&&bout.canStep&&bout.stepWait&&rnd()<.12){
   assert.ok(bout.requestStep(keys));
   assert.ok(!bout.requestStep(keys));
   report.queued++;
  }
  if(frame%48===0&&rnd()<.14){
   if(rnd()<.5)bout.stop();
   else bout.setSlow(!bout.slow);
   report.interrupts++;
  }
  if(frame%31===0&&rnd()<.045){
   keys={x:rnd()*2-1,y:rnd()*2-1};
   if(bout.quickstep(keys))report.steps++;
  }
  if(frame%31===9)keys={x:0,y:0};
  if(frame%80===0&&foe.phase==='patrol')bout.walk({x:12.4,y:10});
  if(bout.state.health<6&&rnd()<.01){
   const had=bout.state.snack;
   bout.act('eat');
   if(had)report.heals++;
  }
  if(foe.phase==='opening'&&briarStrikeInReach(player,foe.position)&&rnd()<.22)bout.act('strike');
  const dt=1000/[30,48,59.94,60,75,90,120,144,165][i%9]+rnd()*1.25+(rnd()<.015?125:0);
  bout.tick(dt,keys);
  const after=bout.state;
  assert.ok(after.at>now&&after.at<=now+100.001,'clock '+i);
  assert.ok(canStand('trail',after.player,HOLLOW_WORLD),'solid '+i);
  assert.ok(after.health>=0&&after.health<=6&&after.foe.health>=0,'health '+i);
  assert.ok(Math.hypot(after.player.x-player.x,after.player.y-player.y)<=1.37,'speed '+i);
  if(frame%6===0)bout.view();
  report.ticks++;
 }
 if(bout.lastHit){
  assert.ok(bout.lastHit.frames.length<=70);
  report.reviewed++;
  if(rehearse){
   const prior=JSON.stringify(bout);
   const retry=new Rehearsal(bout.lastHit,!bout.slow);
   const aim=counterSteps(bout.lastHit.warning)[i%2]??counterSteps(bout.lastHit.warning)[0];
   assert.ok(aim);
   const copy=retry.attempt;
   const idle={x:0,y:0};
   const delay=i%11*90;
   const frame=[16.67,33.3,50,70.9,100][i%5];
   let moved=false;
   for(let t=0;t<4000&&!retry.outcome;t+=frame){
    if(!moved&&t>=delay){
     moved=true;
     copy.tap(aim,centered);
     if(i%3)copy.requestStep(idle);
    }
    copy.tick(frame,idle);
    retry.sample();
   }
   assert.ok(retry.comparison?.length>1&&retry.comparison.length<=72,'samples '+i);
   const trail=retry.comparison;
   assert.deepEqual(drillFeet(trail,bout.lastHit.lock.at),bout.lastHit.lock.player);
   assert.deepEqual(drillFeet(trail,0,true),copy.state.player);
   const chart=shotDiagram(bout.lastHit,trail);
   assert.doesNotMatch(chart.viewBox,/NaN|Infinity/);
   assert.equal(JSON.stringify(bout),prior);
   assert.ok(!copy.ribbons.some(r=>r.earned));
   report.drills++;
   if(retry.outcome==='clear')report.clears++;
  }
 }
 bout.view();bout.view();
 assert.equal(updates,bout.done&&!shuffle?1:0);
 if(shuffle){
  assert.equal(bout.report!==undefined,bout.done);
  assert.equal(bout.ribbons.some(row=>row.earned&&row.name!==(audit?'Nut accountant':'Well dealt')),false);
  if(audit)assert.equal(bout.ribbons.some(row=>row.earned),!!(bout.done&&bout.state.health&&bout.acorns===4));
  if(bout.done&&bout.state.health)assert.equal(bout.state.foe.health,0);
 }
 if(bout.done)bout.state.health?report.wins++:report.downs++;
 report.bouts++;
 if(i%2000===0)await new Promise(resolve=>setTimeout(resolve,80));
 if(i%10000===0&&i<count)console.log(JSON.stringify(report));
}
console.log(JSON.stringify(report));

function foeHasMark(bout){
 return counterSteps(bout.state.foe.warning).some(p=>p.x===bout.acorn.x&&p.y===bout.acorn.y);
}
