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
