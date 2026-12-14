import {Quickstep,landingGuide} from '../tools/briar/quickstep.ts';
import {FootworkQuiz,Rehearsal,warmup} from '../tools/briar/rehearsal.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {SoloBout} from '../tools/briar/session.ts';
import {shotDiagram,drillFeet,dodgeLesson} from '../tools/briar/review.ts';
import {inHollow,briarThreat,briarWindupMs,counterSteps} from '../src/game/briar-hollow.ts';

for(const mode of ['bear','moss','appeal','final'] as const)for(const slow of [false,true]){
 test('Last hit starts at lock, ends on damage, and clears on restart · '+mode+' · '+slow,()=>{
  const bout=new SoloBout();
  bout.start(mode);bout.setSlow(slow);bout.walk({x:12.5,y:10});
  for(let i=0;i<800&&!bout.lastHit;i++)bout.tick(13,{x:0,y:0});
  const hit=bout.lastHit;
  assert.ok(hit);
  const {frames,warning}=hit;
  assert.ok(frames.length>10&&frames.length<70);
  assert.deepEqual(frames[0]!.feet,warning.target);
  const end=frames.at(-1)!;
  assert.ok(briarThreat(end.feet,warning));
  const expected=briarWindupMs(warning.kind==='sweep');
  assert.ok(Math.abs(end.at-frames[0]!.at-expected)<=13);
  const diagram=shotDiagram(hit);
  assert.equal(diagram.arc,mode==='moss'||mode==='appeal');
  assert.ok(diagram.safe.length);
  for(const mark of diagram.safe)assert.ok(!briarThreat(mark,warning));
  assert.doesNotMatch(JSON.stringify(diagram),/NaN|Infinity/);
  bout.start('bear');
  assert.equal(bout.lastHit,undefined);
 });
}


test('one-dodge rehearsal copies a locked attack and never mutates the original visit',()=>{
 for(const mode of ['bear','moss','appeal','final','shuffle','bare'] as const){
  for(const slow of [false,true]){
   let scores=0;
   const live=new SoloBout(()=>scores++);
   if(mode==='shuffle')live.startShuffle(4);
   else if(mode==='bare')live.startCircuit(true);
   else live.start(mode);
   live.walk({x:12.5,y:10});
   const idle={x:0,y:0};
   for(let i=0;!live.lastHit&&i<600;i++)live.tick(17,idle);
   assert.ok(live.lastHit);
   const snapshot=JSON.stringify(live);
   for(const clear of [false,true]){
    const drill=new Rehearsal(live.lastHit,slow);
    const game=drill.attempt;
    assert.deepEqual(game.state.foe.warning,live.lastHit.warning);
    assert.equal(game.stepWait,0);
    if(clear){
     game.walk(shotDiagram(live.lastHit).safe[0]!);
     assert.ok(game.requestStep(idle));
    }
    for(let n=0;n<300&&!drill.outcome;n++){game.tick(16.67,idle);drill.sample();}
    const trail=drill.comparison!;
    assert.ok(trail.length>10&&trail.length<72);
    const lock=live.lastHit.lock;
    assert.deepEqual(drillFeet(trail,lock.at),lock.player);
    assert.equal(drillFeet(trail,lock.at-1),undefined);
    assert.deepEqual(drillFeet(trail,lock.at,true),game.state.player);
    assert.equal(briarThreat(trail.at(-1)!.feet,live.lastHit.warning),!clear);
    assert.doesNotMatch(shotDiagram(live.lastHit,trail).viewBox,/NaN|Infinity/);
    assert.equal(drill.outcome,clear?'clear':'caught',mode);
    assert.equal(game.ribbons.filter(r=>r.earned).length,0);
    assert.equal(JSON.stringify(live),snapshot);
    assert.equal(scores,0);
   }
  }
 }
});

for(const kind of ['rush','sweep'] as const)for(const slow of [true,false]){
 test('Footwork school offers a reachable dodge before the first hit · '+kind+' · '+slow,()=>{
  const trial=warmup(kind,slow)!;
  assert.equal(trial.kind.toLowerCase(),kind);
  assert.equal(trial.attempt.slow,slow);
  const mark=counterSteps(trial.attempt.state.foe.warning!)[0]!;
  assert.ok(mark);
  trial.attempt.walk(mark);
  for(let i=0;i<300&&!trial.outcome;i++)trial.attempt.tick(13,{x:0,y:0});
  assert.equal(trial.outcome,'clear');
  const again=warmup(kind,slow)!;
  for(let i=0;i<300&&!again.outcome;i++)again.attempt.tick(13,{x:0,y:0});
  assert.equal(again.outcome,'caught');
 });
}

test('Review can jump to the final safe sample, first movement or stationary warning',()=>{
 for(const kind of ['rush','sweep'] as const){
  const lock=warmup(kind,false)!.attempt.state;
  const hit={lock,warning:lock.foe.warning!};
  const start=hit.warning.target;
  const safe=counterSteps(hit.warning)[0]!;
  const near={x:start.x+.11,y:start.y};
  assert.ok(briarThreat(near,hit.warning));
  const lesson=(...points:typeof start[])=>dodgeLesson({...hit,frames:points.map((feet,i)=>({at:i*50,feet}))});
  assert.equal(lesson(start,start).index,0);
  assert.match(lesson(start,start).text,/court/);
  assert.equal(lesson(start,start,near,start).index,2);
  assert.match(lesson(start,start,near,start).text,/50 ms/);
  const back=lesson(start,safe,near,safe,start,start);
  assert.equal(back.index,3);
  assert.match(back.text,/clear 100 ms/);
 }
});

test('Directional landing guide matches a complete burst on either tell and distinguishes retreats',()=>{
 for(const kind of ['rush','sweep'] as const){
  const start=warmup(kind,false)!.attempt.state;
  const before=JSON.stringify(start);
  const symbols=new Set();
  for(let angle=0;angle<360;angle++){
   const a=angle*Math.PI/180;
   const d={x:Math.cos(a),y:Math.sin(a)};
   const aim=landingGuide(start,d)!;
   const step=new Quickstep();
   step.begin(start.at,d);
   let state=start;
   for(let i=0;i<9;i++)state=step.advance(state,20);
   assert.ok(Math.hypot(aim.point.x-state.player.x,aim.point.y-state.player.y)<1e-7);
   assert.equal(aim.state,!inHollow(state.player)?'exit':briarThreat(state.player,start.foe.warning)?'danger':'clear');
   symbols.add(aim.state);
  }
  assert.equal(landingGuide(start,{x:0,y:0}),undefined);
  assert.equal(landingGuide(start,{x:NaN,y:1}),undefined);
  assert.equal(landingGuide({...start,player:{x:12.5,y:12}},{x:0,y:1})?.state,'exit');
  assert.ok(symbols.has('clear')&&symbols.has('danger'));
  assert.equal(JSON.stringify(start),before);
 }
});

test('Landing preview stays silent when a burst could catch the corner of scenery',()=>{
 const start=warmup('sweep',false)!.attempt.state;
 const angle=324*Math.PI/180;
 const heading={x:Math.cos(angle),y:Math.sin(angle)};
 const player={x:8.27,y:8.06};
 assert.equal(landingGuide({...start,player},heading),undefined);
});

test('Pop quiz balances both tells, keeps interrupted questions and separates speed records',()=>{
 const exam=new FootworkQuiz();
 for(const slow of [false,true,false]){
  const questions=[];
  let note='';
  for(let n=0;n<4;n++){
   const kind=exam.ask(slow,()=>.2);
   questions.push(kind);
   assert.match(exam.mark(undefined),/paused/);
   assert.equal(exam.ask(!slow),kind);
   assert.equal(exam.pace,slow);
   note=exam.mark(slow?'retreat':'clear');
  }
  assert.deepEqual(questions.sort(),['rush','rush','sweep','sweep']);
  assert.match(note,slow?/70% 0\/4/:/full speed 4\/4.*muddy paw/);
  assert.equal(exam.active,false);
 }
});

test('Step preview warns when a clear landing comes after contact on either tell',()=>{
 for(const kind of ['rush','sweep'] as const){
  const start=warmup(kind,false)!.attempt.state;
  const signs=new Set();
  for(let angle=0;angle<360;angle+=10){
   const a=angle*Math.PI/180;
   const heading={x:Math.cos(a),y:Math.sin(a)};
   if(landingGuide(start,heading)?.state!=='clear')continue;
   for(const left of [1,10,33.5,65,90,120,159,179,180]){
    const state={...start,at:start.foe.until-left};
    const preview=landingGuide(state,heading)!;
    const step=new Quickstep();
    step.begin(state.at,heading);
    let result=state;
    while(result.at<start.foe.until)result=step.advance(result,Math.min(17,start.foe.until-result.at));
    assert.equal(preview.state,result.health<start.health?'late':'clear');
    signs.add(preview.state);
   }
  }
  assert.deepEqual(signs,new Set(['late','clear']));
 }
});
