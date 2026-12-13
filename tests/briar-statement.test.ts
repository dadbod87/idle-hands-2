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
