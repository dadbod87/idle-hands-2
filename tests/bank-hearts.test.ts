import {test} from 'node:test';
import assert from 'node:assert/strict';
import {advanceRun,duration,startRun,type BankRun} from '../src/game/bank-run.ts';
import {bankDamage} from '../src/phaser/BankHearts.ts';

test('the broken heart outlasts the pinch but never appears for a lost counter or saved sash',()=>{
 const trap={x:12,y:3},escape={x:14,y:3};
 function end(r:BankRun,p=trap){
  return advanceRun({...r,age:duration(r)-1},p,12);
 }
 const lock=end(startRun(trap));
 assert.equal(bankDamage(lock),false);
 const pinch=end(lock);
 assert.equal(pinch.hearts,1);
 assert.ok(bankDamage(pinch));
 const recover=end(pinch);
 assert.ok(bankDamage(recover));
 assert.equal(bankDamage(end(recover)),false);
 const caught=end({...lock,guard:'ready'});
 assert.equal(caught.hearts,2);
 assert.equal(bankDamage(caught)||bankDamage(end(caught)),false);
 const missed=end(end(end(lock,escape),escape),escape);
 assert.equal(missed.phase,'recover');
 assert.equal(missed.hearts,2);
 assert.equal(bankDamage(missed),false);
});
