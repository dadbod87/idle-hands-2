import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BriarStatement,statements} from '../src/game/briar-statement.ts';

test('each account gets one private statement with three distinct replies until the session changes',()=>{
 const replies=new Set<string>();
 for(const option of statements){
  const book=new BriarStatement();
  assert.equal(book.answer('a',option),false);
  book.select('a');
  assert.equal(book.read('a'),undefined);
  assert.equal(book.answer('a',option),true);
  for(const other of statements)assert.equal(book.answer('a',other),false);
  book.select('a');
  assert.equal(book.read('a'),option);
  for(const person of ['courier','clerk','caretaker'] as const)replies.add(book.read('a')![person]);
  assert.equal(book.read('b'),undefined);
  book.select('b');
  assert.equal(book.answer('a',option),false);
  assert.equal(book.read('b'),undefined);
  book.select('a');
  assert.equal(book.read('a'),undefined);
 }
 assert.equal(replies.size,9);
});

test('the case needs both signatures and another trip to Pip, in either order, in one session',()=>{
 const endings=new Set<string>();
 for(const answer of statements)for(const order of [['clerk','caretaker'],['caretaker','clerk']]){
  const book=new BriarStatement();
  book.select('a');
  book.visit('a',order[0]!);
  assert.deepEqual(book.caseFile('a')?.stops,['courier']);
  assert.ok(book.answer('a',answer));
  assert.deepEqual(book.caseFile('a')?.stops,['clerk','caretaker']);
  book.visit('a',order[0]!);
  book.visit('a',order[0]!);
  book.visit('b',order[1]!);
  book.visit('a','courier');
  assert.deepEqual(book.caseFile('a')?.stops,[order[1]]);
  book.visit('a',order[1]!);
  assert.deepEqual(book.caseFile('a')?.stops,['courier']);
  assert.equal(book.caseFile('a')?.done,false);
  book.visit('a','courier');
  assert.equal(book.caseFile('a')?.line,answer.verdict);
  assert.ok(book.caseFile('a')?.done);
  endings.add(answer.verdict);
  book.select('b');
  assert.equal(book.caseFile('a'),undefined);
  assert.deepEqual(book.caseFile('b')?.stops,['courier']);
 }
 assert.equal(endings.size,3);
});

test('a verdict unlocks a new challenge, with one private postscript from the appropriate witness',()=>{
 const messages=new Set();
 for(const choice of statements){
  const book=new BriarStatement(),{kind,clean}=choice.challenge;
  book.select('a');
  book.answer('a',choice);
  assert.equal(book.record('a',{kind,result:'clean'}),false);
  assert.equal(book.followUp('a'),undefined);
  for(const person of ['caretaker','clerk','courier'])book.visit('a',person);
  assert.equal(book.followUp('a')?.line,choice.challenge.goal);
  assert.equal(book.record('b',{kind,result:'clean'}),false);
  assert.equal(book.record('a',{kind:'first',result:'clean'}),false);
  assert.equal(book.record('a',{kind,result:'lost'}),false);
  assert.equal(book.record('a',{kind,result:'scratched'}),!clean);
  assert.equal(book.record('a',{kind,result:'clean'}),clean);
  assert.equal(book.record('a',{kind,result:'clean'}),false);
  assert.equal(book.followUp('a')?.line,choice.challenge.ending);
  messages.add(book.followUp('a')?.line);
  book.select('b');
  assert.equal(book.followUp('b'),undefined);
 }
 assert.equal(messages.size,3);
});
