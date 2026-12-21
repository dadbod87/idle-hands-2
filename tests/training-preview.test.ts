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

import {trainingPlans,trainingRoute,planName} from '../src/game/training-preview.ts';
import {applyPumpworks} from '../src/game/pumpworks.ts';
import {allocatedPoints,untrained} from '../src/game/adventurer-attributes.ts';

test('all complete builds are reachable from every legal partial build without unnecessary refunds',()=>{
 for(const n of [0,-1,2.5,4,Infinity])assert.deepEqual(trainingPlans(n),[]);
 for(const earned of [1,2,3]){
  const choices=trainingPlans(earned);
  assert.equal(new Set(choices.map(planName)).size,[0,3,6,7][earned]);
  for(const goal of choices){
   assert.equal(allocatedPoints(goal),earned);
   for(const training of [untrained,...[1,2,3].slice(0,earned).flatMap(trainingPlans)]){
    const state={...freshPumpworks(),training};
    const snapshot=structuredClone(state);
    const route=trainingRoute(state,earned,goal)!;
    assert.deepEqual(state,snapshot);
    const keys=['strength','dexterity','intelligence'] as const;
    assert.equal(route.actions.length,keys.reduce((sum,key)=>sum+Math.abs((goal[key]??0)-(training[key]??0)),0));
    let draft=state;
    for(const action of route.actions){
     const next=applyPumpworks(draft,action,'training',0,{earnedTraining:earned,connected:true});
     assert.ok(next.ok);
     draft={...next.state,training:next.state.training!};
    }
    for(const key of keys)assert.equal(draft.training[key]??0,goal[key]);
   }
  }
 }
});
test('a proposed build shows any lost health and spell preparation, without spending points',()=>{
 const state={...freshPumpworks(),health:9,staffSpell:'bind' as const,training:{strength:1,dexterity:0,intelligence:1}};
 const goal={strength:0,dexterity:2,intelligence:0};
 const plan=trainingRoute(state,2,goal)!;
 assert.deepEqual(plan.actions,['untrain-strength','untrain-intelligence','train-dexterity','train-dexterity']);
 assert.deepEqual(plan.effects.slice(-2),['Current Health falls to 8','Bind switches to Ward']);
 assert.equal(trainingRoute(state,1,goal),undefined);
 assert.equal(trainingRoute(state,2,{...goal,dexterity:3}),undefined);
});

import {stepRecovery} from '../src/game/training-preview.ts';
test('solo Intelligence shortens Step recovery without offering town spells',()=>{
 const state=freshPumpworks();
 assert.match(previewTraining(state,1,'train-intelligence',true)!,/Step recovery 1650 → 1550 ms/);
 const goal={strength:0,dexterity:0,intelligence:2};
 const result=trainingRoute(state,2,goal,true)!;
 assert.equal(stepRecovery(goal),1450);
 assert.match(result.effects.join(' '),/Step recovery 1650 → 1450 ms/);
 assert.doesNotMatch(result.effects.join(' '),/Mana|Bind/);
});

test('solo players can compare before a shift without letting Company spend a solo award',()=>{
 const waiting={...freshPumpworks(),reported:true,overtime:true as const,rematch:true};
 const goal={strength:1,dexterity:0};
 assert.deepEqual(trainingRoute(waiting,1,goal,true)?.actions,['train-strength']);
 assert.equal(trainingRoute(waiting,1,goal),undefined);
 assert.match(previewTraining(waiting,1,'train-strength',true)!,/Max Health 8 → 9/);
 assert.equal(previewTraining({...waiting,fight:{health:4}},1,'train-strength',true),undefined);
});
