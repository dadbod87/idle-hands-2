import assert from 'node:assert/strict';
import {test} from 'node:test';
import {windows,totals,retry} from '../tools/briar/check-windows.mjs';

test('simulation windows have a fixed end and reserve enough time for the last sample',()=>{
 assert.deepEqual(windows(7200,900),Array(8).fill(900));
 assert.deepEqual(windows(903,900),[883,20]);
 for(const time of [20,21,39,48,89,899,1801,84599]){
  const schedule=windows(time,900);
  assert.equal(schedule.reduce((a,b)=>a+b),time);
  assert.ok(schedule.every(n=>n>=20&&n<=900));
 }
 for(const time of [0,-1,1.5,Infinity,86401])assert.throws(()=>windows(time,900));
 assert.throws(()=>windows(90,0));
});
test('recover once, preserve error evidence, and surface a repeated failure',()=>{
 const events=[];
 assert.equal(retry(n=>{if(n===1)throw Error('trial timeout');return 7;},row=>events.push(row)),7);
 assert.match(events[0].error,/timeout/);
 assert.throws(()=>retry(()=>{throw Error('stalled');},row=>events.push(row)),/stalled/);
 assert.deepEqual(events.map(e=>e.attempt),[1,1,2]);
});
test('receipt checks reject compensating errors across clients even if global totals match',()=>{
 const clients=Array.from({length:10},()=>({wins:2,receipts:2,canceled:0,expired:0}));
 const read=()=>totals(JSON.stringify({clients,cleared:{bear:20}}));
 assert.equal(read().wins,20);
 clients[0].receipts--;clients[1].receipts++;
 assert.throws(read);
});
