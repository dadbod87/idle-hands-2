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

import {bankLedger} from '../src/phaser/BankSeal.ts';
import {stampFlightMs} from '../src/game/bank-run.ts';
test('star credit in Double entry follows the returning seal and clears on a rematch',()=>{
 const feet={x:12,y:3},second={x:14,y:3};
 const start=startRun(feet,true,false,true,{double:true,star:true});
 assert.deepEqual(bankLedger(start),{seals:0,star:'empty'});
 assert.equal(bankLedger({...start,double:false}).star,'hidden');
 const one={...start,counters:1,strikes:1,phase:'aim' as const};
 assert.deepEqual(bankLedger(one),{seals:1,star:'empty'});
 const pair={...one,second,phase:'tell' as const};
 assert.equal(bankLedger(pair).star,'offered');
 assert.equal(bankLedger({...pair,phase:'impact',guard:'caught'}).star,'empty');
 const sent=advanceRun({...pair,phase:'return',dodged:true},feet,10);
 assert.deepEqual(bankLedger({...sent,age:stampFlightMs-1}),{seals:1,star:'offered'});
 assert.deepEqual(bankLedger({...sent,age:stampFlightMs}),{seals:2,star:'lit'});
 assert.equal(bankLedger({...sent,second:undefined,counters:3}).star,'lit');
 assert.equal(bankLedger(start).star,'empty');
});
