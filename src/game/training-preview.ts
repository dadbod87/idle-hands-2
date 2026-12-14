import {SLUICE_STEP} from './sluice-step.ts';
import {applyPumpworks,type PumpworksState} from './pumpworks.ts';
import {trainingAttribute,trainingHealth,trainingMana,weaponRecovery,attackRecoveryReduction,type TrainingAction} from './adventurer-attributes.ts';
import {equippedFieldWeapon,FIELD_WEAPONS} from './field-weapons.ts';
import {BIND_MANA} from './breeze-spells.ts';

export const stepRecovery=(training?:TrainingAllocation)=>SLUICE_STEP.recoverMs-100*(training?.intelligence??0);

// Run the same pure transition as the bench. No write or projected reward.
export function previewTraining(state:PumpworksState,earned:number,action:TrainingAction,solo=false){
 const result=applyPumpworks(state,action,'training',0,{earnedTraining:earned,connected:solo?undefined:true});
 if(!result.ok)return;
 const before=state.training,after=result.state.training;
 const attribute=trainingAttribute(action);
 if(attribute==='strength'){
  const cap=trainingHealth(after);
  return 'Max Health '+trainingHealth(before)+' → '+cap+'. '+
   (result.state.health!==state.health?'Current Health falls to '+result.state.health+'.':'Current Health stays at '+state.health+'.');
 }
 if(attribute==='intelligence'){
  if(solo)return 'Step recovery '+stepRecovery(before)+' → '+stepRecovery(after)+' ms.';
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

import {TRAINING_TIER_CAP,TRAINING_POINT_CAP,untrained,type TrainingAllocation} from './adventurer-attributes.ts';

const attributes=['strength','dexterity','intelligence'] as const;
export function trainingPlans(earned:number){
 const choices:TrainingAllocation[]=[];
 if(!Number.isInteger(earned)||earned<1||earned>TRAINING_POINT_CAP)return choices;
 for(let strength=Math.min(earned,TRAINING_TIER_CAP);strength>=0;strength--){
  for(let dexterity=Math.min(earned-strength,TRAINING_TIER_CAP);dexterity>=0;dexterity--){
   const intelligence=earned-strength-dexterity;
   if(intelligence<=TRAINING_TIER_CAP)choices.push({strength,dexterity,intelligence});
  }
 }
 return choices;
}

export function planName(plan:TrainingAllocation){
 return attributes.filter(key=>plan[key]).map(key=>key[0].toUpperCase()+key.slice(1)+' '+plan[key]).join(' · ');
}

// Return only surplus tiers. Refunding every point would shed health and
// unprepare Bind even if the player plans to keep those attributes.
export function trainingRoute(state:PumpworksState,earned:number,goal:TrainingAllocation,solo=false){
 if(!trainingPlans(earned).some(plan=>attributes.every(k=>plan[k]===(goal[k]??0))))return;
 const before=state.training??untrained;
 const actions:TrainingAction[]=[];
 let draft=state;
 for(const direction of [-1,1])for(const key of attributes){
  const delta=(goal[key]??0)-(before[key]??0);
  for(let i=0;i<delta*direction;i++){
   const action:TrainingAction=direction<0?`untrain-${key}`:`train-${key}`;
   const next=applyPumpworks(draft,action,'training',0,{earnedTraining:earned,connected:solo?undefined:true});
   if(!next.ok)return;
   draft=next.state;
   actions.push(action);
  }
 }
 const kit=equippedFieldWeapon(state);
 const profile=kit&&FIELD_WEAPONS[kit];
 const effects=[
  'Max Health '+trainingHealth(before)+' → '+trainingHealth(goal),
  solo?'Step recovery '+stepRecovery(before)+' → '+stepRecovery(goal)+' ms':'Max Mana '+trainingMana(before)+' → '+trainingMana(goal),
  profile?profile.name+' recovery '+weaponRecovery(profile.cooldown,before)+' → '+weaponRecovery(profile.cooldown,goal)+' ms':
   'Recovery reduction '+attackRecoveryReduction(before)+'% → '+attackRecoveryReduction(goal)+'%',
 ];
 if(draft.health<state.health)effects.push('Current Health falls to '+draft.health);
 if(!solo&&state.staffSpell==='bind'&&draft.staffSpell!=='bind')effects.push('Bind switches to Ward');
 else if(!solo&&trainingMana(before)<BIND_MANA&&trainingMana(goal)>=BIND_MANA)effects.push('Enough Mana for Bind');
 return {actions,effects};
}
