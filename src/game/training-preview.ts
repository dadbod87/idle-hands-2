import {applyPumpworks,type PumpworksState} from './pumpworks.ts';
import {trainingAttribute,trainingHealth,trainingMana,weaponRecovery,attackRecoveryReduction,type TrainingAction} from './adventurer-attributes.ts';
import {equippedFieldWeapon,FIELD_WEAPONS} from './field-weapons.ts';
import {BIND_MANA} from './breeze-spells.ts';

// Run the same pure transition as the bench. No write or projected reward.
export function previewTraining(state:PumpworksState,earned:number,action:TrainingAction){
 const result=applyPumpworks(state,action,'training',0,{earnedTraining:earned,connected:true});
 if(!result.ok)return;
 const before=state.training,after=result.state.training;
 const attribute=trainingAttribute(action);
 if(attribute==='strength'){
  const cap=trainingHealth(after);
  return 'Max Health '+trainingHealth(before)+' → '+cap+'. '+
   (result.state.health!==state.health?'Current Health falls to '+result.state.health+'.':'Current Health stays at '+state.health+'.');
 }
 if(attribute==='intelligence'){
  const mana=trainingMana(after);
  const spell=state.staffSpell==='bind'&&result.state.staffSpell!=='bind'?' Bind switches to Ward.':
   trainingMana(before)<BIND_MANA&&mana>=BIND_MANA?
    state.staff==='unissued'?' Enough Mana for Bind once you have a Breeze staff.':' You can prepare Bind at the dry bench.':'';
  return 'Max Mana '+trainingMana(before)+' → '+mana+'.'+spell;
 }
 const weapon=equippedFieldWeapon(state);
 if(!weapon)return 'Recovery reduction '+attackRecoveryReduction(before)+'% → '+attackRecoveryReduction(after)+'%.';
 const profile=FIELD_WEAPONS[weapon];
 return profile.name+' recovery '+weaponRecovery(profile.cooldown,before)+' → '+weaponRecovery(profile.cooldown,after)+' ms.';
}
