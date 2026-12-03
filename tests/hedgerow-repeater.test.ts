import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
 REPEATER_CAPACITY, REPEATER_RELOAD_MS, interruptRepeater, readyRepeater,
 reloadRepeater, repeaterMagazineSchema, settleRepeater, spendRepeaterRound,
} from '../src/game/hedgerow-repeater.ts';

test('repeater consumes three rounds and reloads on its exact deadline',()=>{
 const now=30_000;
 let magazine=readyRepeater();
 assert.strictEqual(reloadRepeater(magazine,now),magazine);
 for(let i=1;i<=REPEATER_CAPACITY;i++){
  magazine=spendRepeaterRound(magazine,now)!;
  assert.equal(magazine.rounds,REPEATER_CAPACITY-i);
 }
 assert.equal(spendRepeaterRound(magazine,now),null);
 const loading=reloadRepeater(magazine,now);
 assert.equal(loading.reloadAt,now+REPEATER_RELOAD_MS);
 assert.strictEqual(reloadRepeater(loading,now+100),loading);
 assert.equal(spendRepeaterRound(loading,loading.reloadAt!-1),null);
 assert.deepEqual(spendRepeaterRound(loading,loading.reloadAt!),{rounds:2,reloadAt:null});
});

test('a contact or brace preserves the remaining rounds if it interrupts a reload',()=>{
 const spent=spendRepeaterRound(readyRepeater(),100)!;
 const loading=reloadRepeater(spent,100);
 assert.deepEqual(interruptRepeater(loading,loading.reloadAt!-1),spent);
 assert.deepEqual(interruptRepeater(loading,loading.reloadAt!),readyRepeater());
 assert.deepEqual(settleRepeater(loading,loading.reloadAt!),readyRepeater());
 assert.ok(!repeaterMagazineSchema.safeParse({rounds:3,reloadAt:100}).success);
 assert.ok(!repeaterMagazineSchema.safeParse({rounds:-1,reloadAt:null}).success);
});
