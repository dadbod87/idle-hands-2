import {test} from 'node:test';
import assert from 'node:assert/strict';
import {freshPumpworks} from '../src/game/pumpworks.ts';
import {previewTraining} from '../src/game/training-preview.ts';
import {FIELD_WEAPONS,FIELD_WEAPON_IDS,wieldWeapon} from '../src/game/field-weapons.ts';
import {weaponRecovery} from '../src/game/adventurer-attributes.ts';

test('returning a point previews health loss or a spell change without applying it',()=>{
 const state={...freshPumpworks(),health:9,staff:'equipped' as const,staffSpell:'bind' as const,
  training:{strength:1,dexterity:0,intelligence:1}};
 const original=structuredClone(state);
 assert.match(previewTraining(state,2,'untrain-intelligence')!,/2 → 1.*Bind switches to Ward/);
 assert.match(previewTraining(state,2,'untrain-strength')!,/9 → 8.*falls to 8/);
 assert.match(previewTraining(state,3,'train-strength')!,/9 → 10.*stays at 9/);
 assert.equal(previewTraining(state,2,'train-strength'),undefined);
 assert.equal(previewTraining(state,3,'untrain-dexterity'),undefined);
 assert.deepEqual(state,original);
 assert.match(previewTraining({...freshPumpworks(),staff:'packed'},1,'train-intelligence')!,/prepare Bind/);
});
test('bench recovery preview uses the equipped profile and both legal tiers',()=>{
 for(const id of FIELD_WEAPON_IDS)for(const dexterity of [0,1]){
  const state={...freshPumpworks(),...wieldWeapon({...freshPumpworks(),[id]:'packed'},id),training:{strength:0,dexterity}};
  const {cooldown,name}=FIELD_WEAPONS[id];
  const preview=previewTraining(state,2,'train-dexterity');
  assert.equal(preview,name+' recovery '+weaponRecovery(cooldown,state.training)+' → '+weaponRecovery(cooldown,{strength:0,dexterity:dexterity+1})+' ms.');
 }
});
