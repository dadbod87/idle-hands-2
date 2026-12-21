import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PUMPWORKS_TRAINING_MARKS,practiceGain,practiceStatus,weaponRank} from '../src/game/weapon-practice.ts';
import {FIELD_WEAPON_IDS,wieldWeapon} from '../src/game/field-weapons.ts';
import {freshPumpworks,applyPumpworks} from '../src/game/pumpworks.ts';

test('displayed counters reach each attainable rank, including an odd last mark and the hard limit',()=>{
 for(let marks=0;marks<PUMPWORKS_TRAINING_MARKS;marks++){
  let attempts=0,next=marks;
  while(weaponRank(next)===weaponRank(marks)&&attempts<20){next=practiceGain(next,'counter');attempts++;}
  assert.ok(practiceStatus(marks).endsWith(attempts+' Hopper '+(attempts===1?'counter':'counters')));
 }
 assert.match(practiceStatus(3),/^1 more mark to rank 1 · 1 Hopper counter$/);
 for(const n of [38,39,405])assert.match(practiceStatus(n),/limit reached at rank 4/);
});
test('each Hopper strike uses its equipped description and grants a practice mark',()=>{
 const messages=new Set();
 for(const id of FIELD_WEAPON_IDS){
  const gear=wieldWeapon({...freshPumpworks(),[id]:'packed'},id);
  const state={...freshPumpworks(),...gear,fight:{health:9}};
  const hit=applyPumpworks(state,'strike','arena');
  assert.ok(hit.ok);
  assert.equal(hit.state.weaponPractice?.[id],1);
  if(id!=='rod')assert.doesNotMatch(hit.message,/the rod/i);
  messages.add(hit.message);
 }
 assert.equal(messages.size,8);
});
