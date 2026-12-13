import test from 'node:test';
import assert from 'node:assert/strict';
import {SoloBout} from '../tools/briar/session.ts';
import {shotDiagram} from '../tools/briar/review.ts';
import {briarThreat,briarWindupMs} from '../src/game/briar-hollow.ts';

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
