import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CourtDay} from '../tools/briar/court-day.ts';
import {SoloBout} from '../tools/briar/session.ts';

const loss={win:false,hits:3,acorns:4},clean={win:true,hits:0,acorns:2},perfect={...clean,acorns:4};

test('a Court Day scores only the active attempt, and an appeal keeps one whole result',()=>{
 const day=new CourtDay(),bout=new SoloBout();
 assert.equal(day.begin(bout,true),false);
 assert.ok(day.begin(bout));
 assert.equal(day.begin(bout),false);
 day.record({index:0},perfect);
 assert.equal(day.total,0);
 day.record(bout.file!,clean);
 day.record(bout.file!,perfect);
 assert.equal(day.total,2);
 assert.ok(day.begin(bout,true));
 day.record(bout.file!,{...perfect,hits:1});
 assert.equal(day.total,2);
 assert.equal(day.begin(bout,true),false);
 for(let i=1;i<6;i++){
  assert.ok(day.begin(bout));
  assert.equal(bout.file?.index,i);
  day.record(bout.file!,i===1?loss:perfect);
 }
 assert.equal(day.total,14);
 assert.equal(day.complete,true);
 assert.equal(day.begin(bout),false);
 assert.equal(day.begin(bout,true),false);
 assert.deepEqual(day.marks,['2','0','3','3','3','3']);
});

test('the final case is appealable, even after the initial verdict',()=>{
 const day=new CourtDay(),bout=new SoloBout();
 for(let i=0;i<6;i++){
  assert.ok(day.begin(bout));
  day.record(bout.file!,i===5?loss:perfect);
  assert.equal(day.canAppeal,i===5);
 }
 assert.ok(day.complete&&day.begin(bout,true));
 assert.equal(day.complete,false);
 assert.equal(bout.file?.index,5);
 day.record(bout.file!,perfect);
 assert.ok(day.complete);
 assert.equal(day.total,18);
 assert.match(day.report,/stunned silence/);
 assert.equal(day.canAppeal,false);
});
