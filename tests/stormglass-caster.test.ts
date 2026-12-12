import assert from 'node:assert/strict';
import {test} from 'node:test';
import {defenseAgainst,defensiveCast,STORMGLASS_PROFILE} from '../src/game/stormglass-caster.ts';
import {FIELD_WEAPONS} from '../src/game/field-weapons.ts';

test('Ground has a narrow pressure window while Breeze covers any one contact',()=>{
 const ground=defensiveCast('stormglass')!;
 const ward=defensiveCast('staff')!;
 assert.ok(STORMGLASS_PROFILE.reach<FIELD_WEAPONS.staff.reach);
 assert.equal(ground.mana,2);
 assert.equal(ward.mana,1);
 assert.ok(ground.duration<ward.duration);
 assert.equal(defenseAgainst('stormglass',5500,5499,'pressure'),2);
 assert.equal(defenseAgainst('stormglass',5500,5500,'pressure'),0);
 assert.equal(defenseAgainst('stormglass',5500,5499,'sweep'),0);
 assert.equal(defenseAgainst('stormglass',5500,5499,'lunge'),0);
 assert.equal(defenseAgainst('staff',5500,5499,'lunge'),1);
 assert.equal(defenseAgainst('staff',5500,5499,'pressure'),1);
 assert.equal(defenseAgainst('pike',5500,5499,'pressure'),0);
});
