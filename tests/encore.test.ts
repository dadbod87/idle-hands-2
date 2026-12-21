import test from 'node:test';
import assert from 'node:assert/strict';
import {splitSong,strike,type Bell} from '../src/game/encore.ts';

test('each confirmed pair carries complementary, distinct short parts across locales',()=>{
 const pairs=new Set();
 for(let end=1797920000000;end<1797920000132;end++){
  const a=splitSong('X-2','a-10',end)!;
  const b=splitSong('a-10','X-2',end)!;
  assert.notEqual(a.first,b.first);
  assert.equal(a.send,b.play);assert.equal(a.play,b.send);
  assert.notEqual(a.send,a.play);
  assert.match(a.play,/^[123]{3}$/);
  pairs.add(a.send+b.send);
  const hit=(n:number)=>Number(b.send[n]) as Bell;
  let notes=strike(a,'',hit(0));
  assert.equal(strike(a,notes,(hit(1)%3+1) as Bell),'');
  notes=strike(a,notes,hit(1));notes=strike(a,notes,hit(2));
  assert.equal(notes,a.play);assert.equal(strike(a,notes,2),notes);
 }
 assert.equal(pairs.size,132);
});
test('a self wave and malformed visits never produce a phrase',()=>{
 assert.equal(splitSong('','a',1000),undefined);
 assert.equal(splitSong('a','',1000),undefined);
 assert.equal(splitSong('a','a',1000),undefined);
 for(const end of [0,-1,NaN,4.5,Infinity])assert.equal(splitSong('a','b',end),undefined);
});
