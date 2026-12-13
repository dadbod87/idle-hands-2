import assert from 'node:assert/strict';
import {test} from 'node:test';
import {startHollow,stepHollowAt,strikeHollow,HOLLOW_START,HOLLOW_WORLD} from '../src/game/briar-hollow.ts';
import {canStand,clearSegment} from '../src/game/world.ts';
import {freshHopper,stepHopper,patrolHopper,braceForHopper} from '../src/game/pumpworks-chase.ts';
import {pursuitIntent} from '../src/game/pursuit.ts';
import {BriarHollowPractice} from '../server/briar-hollow-practice.ts';
import {briarPracticeViewSchema} from '../src/game/briar-practice-protocol.ts';

test('notice distance is smaller than chase range and never crosses sanctuary',()=>{
 const feet={x:0,y:0},player={x:6,y:0};
 assert.equal(pursuitIntent(feet,player,5,true,false),'patrol');
 assert.equal(pursuitIntent(feet,player,5,true,true),'follow');
 assert.equal(pursuitIntent(feet,feet,5,false,true),'return');
 assert.equal(pursuitIntent(feet,feet,5,false,false),'patrol');
 assert.equal(pursuitIntent(feet,player,8,true,false,false),'patrol');
});
for(const variant of [undefined,'mossward'] as const)test((variant??'Bailiff')+' cancels a warned attack, cannot be farmed on return, then notices again',()=>{
 let s=startHollow(0,variant);
 const home=s.foe.position;
 for(let i=1;i<=50&&s.foe.phase!=='warning';i++)s=stepHollowAt(s,i*50,{x:12.5,y:12.4});
 assert.equal(s.foe.phase,'warning');
 const old=s.foe.position;
 s=stepHollowAt(s,s.foe.until,HOLLOW_START);
 assert.equal(s.foe.phase,'returning');
 assert.notDeepEqual(s.foe.position,old);
 assert.notDeepEqual(s.foe.position,home);
 assert.equal(s.foe.warning,null);
 assert.equal(s.health,6);
 for(let i=0;i<45&&s.foe.phase==='returning';i++){
  const before=s.foe.position;
  assert.equal(strikeHollow(s),s);
  s=stepHollowAt(s,s.at+50,before);
  assert.ok(Math.hypot(s.foe.position.x-before.x,s.foe.position.y-before.y)<.226);
  assert.ok(clearSegment('trail',before,s.foe.position,HOLLOW_WORLD));
 }
 assert.equal(s.foe.phase,'patrol');
 assert.equal(s.foe.health,7);
 assert.equal(s.wins,0);
 assert.equal(stepHollowAt(s,s.at+50,home).foe.phase,'warning');
});
test('Hollow routes a retreat around the trees without crossing solid tiles',()=>{
 let s=startHollow();
 s.foe.position={x:7.6,y:4.4};
 assert.ok(canStand('trail',s.foe.position,HOLLOW_WORLD));
 s.foe.phase='chase';s.foe.health=2;
 for(let i=0;i<70&&s.foe.phase!=='patrol';i++){
  const before=s.foe.position;
  s=stepHollowAt(s,s.at+50,HOLLOW_START);
  assert.ok(clearSegment('trail',before,s.foe.position,HOLLOW_WORLD));
  assert.equal(s.foe.health,s.foe.phase==='patrol'?7:2);
 }
 assert.equal(s.foe.phase,'patrol');
});
test('the server delivers a returning creature only to its owner',()=>{
 const practice=new BriarHollowPractice();
 const safe={room:'briar-hollow',position:HOLLOW_START};
 for(let i=0;i<15;i++)practice.tick('hunter',{room:'briar-hollow',position:{x:12.5,y:12.3}},i*50);
 const view=practice.tick('hunter',safe,750);
 assert.equal(briarPracticeViewSchema.parse(view).field.foe.phase,'returning');
 assert.equal(practice.snapshot('peer',safe,750)?.field.foe.phase,'patrol');
});
test('Hopper walks home after a pull, with no stale aim or repeat hit',()=>{
 let h=freshHopper();
 for(let i=0;i<15;i++)h=stepHopper(h,{x:13,y:11},.05).motion;
 const feet=h.feet;
 const retreat=stepHopper(h,{x:11,y:11},.05);
 assert.equal(retreat.impact,null);
 h=retreat.motion;
 assert.deepEqual(h.feet,feet);
 assert.equal(h.returning,true);
 assert.equal(h.aim,null);
 assert.equal(braceForHopper(h,feet),null);
 for(let i=0;i<20&&h.returning;i++)h=patrolHopper(h,.05);
 assert.deepEqual(h,freshHopper());
});

test('a direct rush lands beside the traveler and resets before the next dodge',()=>{
 const point={x:12.5,y:10};
 let s=stepHollowAt(startHollow(),50,point);
 assert.equal(s.foe.phase,'warning');
 s=stepHollowAt(s,s.foe.until,point);
 assert.equal(s.health,4);
 assert.ok(Math.hypot(s.foe.position.x-point.x,s.foe.position.y-point.y)>1.2);
 assert.equal(strikeHollow(s).foe.health,7);
 assert.equal(s.foe.phase,'chase');
 assert.equal(stepHollowAt(s,s.foe.until-1,point).foe.warning,null);
 s=stepHollowAt(s,s.foe.until,point);
 assert.equal(s.foe.phase,'warning');
 assert.notDeepEqual(s.foe.warning?.from,s.foe.warning?.target);
});

import {rushLanding} from '../src/game/pursuit.ts';
test('vertical rushes settle beside the traveler without changing spacing or an escaped target',()=>{
 const player={x:12,y:10};
 for(const spacing of [1.28,1.35])for(const y of [7,13]){
  const from={x:12,y};
  const hit=rushLanding(from,player,player,()=>true,spacing);
  assert.ok(Math.abs(hit.x-player.x)>1);
  assert.ok(Math.abs(Math.hypot(hit.x-player.x,hit.y-player.y)-spacing)<1e-8);
  const other=rushLanding(from,player,player,p=>p.x<12,spacing);
  assert.ok(other.x<12);
  const narrow=rushLanding(from,player,player,p=>Math.abs(p.x-12)<.01,spacing);
  assert.equal(narrow.x,12);
  assert.deepEqual(rushLanding(from,player,player,()=>false,spacing),from);
  assert.deepEqual(rushLanding(from,player,{x:17,y:10},()=>true,spacing),player);
 }
});
