import assert from 'node:assert/strict';
import test from 'node:test';
import {applyPumpworks,freshPumpworks,pendingForgeWork,pumpworksRecordSchema,type PumpworksAction,type PumpworksPlace} from '../src/game/pumpworks.ts';
import {FORGE_ORDER_MS} from '../src/game/forge-order.ts';
import {braceCoversCharge,braceWindowMs,BUCKLER_ORDER_MS} from '../src/game/wicket-buckler.ts';

test('the forge delivers one shield and the offhand preserves both weapons when there is a conflict',()=>{
 const now=FORGE_ORDER_MS*2;
 let state=freshPumpworks();
 const use=(action:PumpworksAction,place:PumpworksPlace,at=now,expected=true)=>{
  const result=applyPumpworks(state,action,place,at,{connected:true});
  assert.equal(result.ok,expected,result.message);
  if(result.ok){assert.ok(pumpworksRecordSchema.safeParse(result.state).success);state=result.state;}
 };
 use('start-buckler','forge',now,false);
 use('issue','locker');
 use('start-forge','forge',0);
 use('collect-forge','forge',FORGE_ORDER_MS);
 use('start-buckler','forge');
 assert.deepEqual(pendingForgeWork(state),{item:'buckler',readyAt:now+BUCKLER_ORDER_MS});
 use('start-stamp','forge',now,false);
 use('collect-buckler','forge',now+BUCKLER_ORDER_MS-1,false);
 use('collect-buckler','forge',now+BUCKLER_ORDER_MS);
 use('equip-buckler','elsewhere',now+BUCKLER_ORDER_MS);
 use('borrow-bow','locker',now+BUCKLER_ORDER_MS);
 assert.equal(state.bow,'packed');
 assert.equal(state.rod,'equipped');
 assert.equal(state.buckler?.phase,'equipped');
 use('equip-bow','elsewhere',now+BUCKLER_ORDER_MS,false);
 use('pack-buckler','elsewhere',now+BUCKLER_ORDER_MS);
 use('equip-bow','elsewhere',now+BUCKLER_ORDER_MS);
 use('equip-buckler','elsewhere',now+BUCKLER_ORDER_MS,false);
 assert.equal(state.rod,'packed');
 assert.equal(state.bow,'equipped');
 assert.equal(state.buckler?.phase,'packed');
});

test('charging resolves against the actual impact deadline, with no pressure or late brace protection',()=>{
 const at=1000,normal=at+braceWindowMs(false),shield=at+braceWindowMs(true);
 assert.equal(normal,2500);assert.equal(shield,2750);
 assert.equal(braceCoversCharge(at,shield,at-1,false),false);
 assert.equal(braceCoversCharge(at,normal,2650,false),false);
 assert.equal(braceCoversCharge(at,shield,2650,false),true);
 assert.equal(braceCoversCharge(at,shield,2650,true),false);
 assert.equal(braceCoversCharge(at,shield,shield,false),false);
});
