import assert from 'node:assert/strict';
import test from 'node:test';
import {applyPumpworks,freshPumpworks,pumpworksRecordSchema,type PumpworksAction,type PumpworksPlace} from '../src/game/pumpworks.ts';
import {FORGE_ORDER_MS} from '../src/game/forge-order.ts';
import {MAUL_ORDER_MS,MAUL_PROFILE} from '../src/game/gatekeeper-maul.ts';
import {equippedFieldWeapon,FIELD_WEAPONS} from '../src/game/field-weapons.ts';
import {LOWER_ENEMIES,resolveLowerStrike,type LowerEnemy} from '../src/game/lower-pumpworks.ts';

test('a forged two-handed maul keeps every other owned weapon packed',()=>{
 const now=FORGE_ORDER_MS*3;
 let state=freshPumpworks();
 const action=(name:PumpworksAction,at:number,place:PumpworksPlace,ok=true)=>{
  const result=applyPumpworks(state,name,place,at,{connected:true});
  assert.equal(result.ok,ok,result.message);
  if(result.ok){assert.ok(pumpworksRecordSchema.safeParse(result.state).success);state=result.state;}
 };
 action('issue',0,'locker');
 action('start-forge',0,'forge');
 action('collect-forge',FORGE_ORDER_MS,'forge');
 action('start-maul',now,'forge',false);
 state={...state,cleared:true,reported:true};
 action('start-maul',now,'forge');
 action('start-buckler',now,'forge',false);
 action('collect-maul',now+MAUL_ORDER_MS-1,'forge',false);
 action('collect-maul',now+MAUL_ORDER_MS,'forge');
 action('equip-maul',now+MAUL_ORDER_MS,'elsewhere');
 assert.equal(equippedFieldWeapon(state),'maul');
 assert.equal(state.rod,'packed');
 action('equip',now+MAUL_ORDER_MS,'elsewhere');
 assert.equal(state.maul,'packed');
 assert.equal(equippedFieldWeapon(state),'rod');
});

test('a reach-limited maul delivers a stronger opening at the cost of recovery',()=>{
 const {origin,room}=LOWER_ENEMIES.crawler;
 const enemy:LowerEnemy={id:'crawler',position:origin,phase:'opening',health:8,maxHealth:8,until:1000,warning:null};
 assert.equal(resolveLowerStrike(room,enemy,{x:origin.x-1,y:origin.y},'maul',0),5);
 assert.equal(resolveLowerStrike(room,enemy,{x:origin.x-2,y:origin.y},'maul',0),0);
 assert.ok(MAUL_PROFILE.cooldown>FIELD_WEAPONS.blade.cooldown);
 assert.ok(MAUL_PROFILE.reach<FIELD_WEAPONS.bow.reach);
});
