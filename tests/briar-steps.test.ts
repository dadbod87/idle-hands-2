import {test} from 'node:test';
import assert from 'node:assert/strict';
import {briarStrikeInReach,briarThreat,inHollow,counterSteps,startHollow,stepHollowAt} from '../src/game/briar-hollow.ts';
import {HOLLOW_WORLD} from '../src/game/briar-hollow-room.ts';
import {clearSegment} from '../src/game/world.ts';

test('chalk soles clear the locked shape, allow a counter and stay on the playable side of the fence',()=>{
 let samples=0,shown=0,pairs=0;
 for(const kind of ['lunge','sweep'] as const)
 for(const from of [{x:12.5,y:8.1},{x:9,y:10},{x:16,y:8.5},{x:10,y:5.2},{x:15,y:12.25}])
 for(const gap of [0,.75,1.5,2.5,kind==='sweep'?2.9:2.55])
 for(let degree=0;degree<360;degree+=5){
  const a=degree*Math.PI/180;
  const target={x:from.x+gap*Math.cos(a),y:from.y+gap*Math.sin(a)};
  if(!inHollow(target)||!clearSegment('trail',from,target,HOLLOW_WORLD))continue;
  const warning={from,target,kind},steps=counterSteps(warning);
  const hasRoom=(p:{x:number;y:number})=>[0,Math.PI/2,Math.PI,3*Math.PI/2].every(a=>
   inHollow({x:p.x+.619*Math.cos(a),y:p.y+.619*Math.sin(a)}));
  if(steps.some(hasRoom))assert.ok(steps.every(hasRoom));
  const base=startHollow(0,kind==='sweep'?'mossward':undefined);
  const issued=stepHollowAt({...base,foe:{...base.foe,position:from}},1,target);
  if(steps.length)assert.deepEqual(issued.foe.warning,warning);
  else {
   assert.equal(issued.foe.phase,'returning');
   assert.equal(issued.foe.warning,null);
   assert.match(issued.message,/center/);
  }
  samples++;
  if(steps.length)shown++;
  if(steps.length===2)pairs++;
  if(from.x===12.5)assert.ok(steps.length);
  for(const p of steps){
   assert.ok(Math.hypot(p.x-target.x,p.y-target.y)/4.25+.5<(kind==='sweep'?1.62:1.16));
   for(const q of [p,{x:p.x+.2,y:p.y},{x:p.x-.2,y:p.y},{x:p.x,y:p.y+.2},{x:p.x,y:p.y-.2}]){
    assert.equal(briarThreat(q,warning),false);
    assert.ok(briarStrikeInReach(q,kind==='sweep'?from:target));
    assert.ok(clearSegment('trail',target,q,HOLLOW_WORLD));
   }
  }
 }
 assert.ok(shown>samples*.95);
 assert.ok(pairs>samples*.6);
 console.log({samples,shown,pairs});
});

test('making room preserves a landed counter, but actually leaving abandons it',()=>{
 const base=startHollow();
 const trapped={x:7.5,y:5.2};
 const retreat=stepHollowAt({...base,rematch:'lunge',foe:{...base.foe,health:3,position:{x:10,y:5.2}}},50,trapped);
 assert.equal(retreat.foe.phase,'returning');
 for(const leave of [false,true]){
  let state=retreat;
  for(let i=1;i<=70&&state.foe.phase==='returning';i++){
   state=stepHollowAt(state,state.at+50,leave?base.player:trapped);
  }
  assert.equal(state.foe.phase,'patrol');
  assert.equal(state.foe.health,leave?7:3);
  assert.equal(state.foe.yieldSpace,undefined);
  assert.equal(state.rematch,'lunge');
 }
});

test('following a yielding Bailiff into space resumes the pair before it reaches home',()=>{
 const base=startHollow();
 const trapped={x:7.5,y:5.2};
 let state=stepHollowAt({...base,rematch:'lunge',pairStep:2,
  foe:{...base.foe,health:3,position:{x:10,y:5.2}}},50,trapped);
 assert.equal(state.foe.phase,'returning');
 for(let i=1;i<=10&&state.foe.phase==='returning';i++){
  state=stepHollowAt(state,state.at+50,{x:trapped.x+i*.21,y:trapped.y});
 }
 assert.equal(state.foe.phase,'chase');
 assert.equal(state.foe.health,3);
 assert.equal(state.foe.warning,null);
 assert.equal(state.foe.yieldSpace,undefined);
 assert.equal(state.pairStep,2);
 const resume=state.foe.until;
 assert.ok(resume-state.at>=300);
 const held=stepHollowAt(state,resume-1,state.player);
 assert.deepEqual(held.foe,state.foe);
 const windup=stepHollowAt(held,resume,held.player);
 assert.equal(windup.foe.warning?.kind,'lunge');
 assert.equal(counterSteps(windup.foe.warning!).length,2);
 assert.equal(windup.foe.until-resume,1160);
 const dodge=counterSteps(windup.foe.warning!)[0];
 const clear=stepHollowAt(windup,windup.foe.until,dodge);
 assert.equal(clear.foe.phase,'opening');
 assert.equal(clear.health,base.health);
 assert.equal(clear.foe.health,3);
 assert.equal(clear.pairStep,1);
});

test('the Mossward checks the current feet after making room and never follows over the posts',()=>{
 const base=startHollow(0,'mossward');
 const player={x:12.5,y:10.7};
 const returning={...base,foe:{...base.foe,position:{x:12.5,y:8.5},phase:'returning' as const,yieldSpace:true as const}};
 const turn=stepHollowAt(returning,50,player);
 assert.equal(turn.foe.phase,'chase');
 assert.equal(turn.foe.warning,null);
 assert.match(turn.message,/sweep/);
 const newFeet={x:13.3,y:10.65};
 const lock=stepHollowAt(turn,turn.foe.until,newFeet);
 assert.deepEqual(lock.foe.warning,{kind:'sweep',target:newFeet,from:turn.foe.position});
 assert.equal(lock.foe.until-turn.foe.until,1620);
 const moving=stepHollowAt(lock,lock.at+50,player);
 assert.deepEqual(moving.foe.warning,lock.foe.warning);
 const left=stepHollowAt(turn,turn.foe.until,base.player);
 assert.equal(left.foe.warning,null);
 assert.equal(left.foe.yieldSpace,undefined);
 const abandoned=stepHollowAt({...returning,foe:{...returning.foe,yieldSpace:undefined}},50,player);
 assert.equal(abandoned.foe.phase,'returning');
});
