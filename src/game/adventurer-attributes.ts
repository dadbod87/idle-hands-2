import {z} from 'zod';

export const BASE_FIELD_HEALTH=8;
export const TRAINING_POINT_CAP=3;
export const TRAINING_TIER_CAP=2;
export const MAX_FIELD_HEALTH=BASE_FIELD_HEALTH+TRAINING_TIER_CAP;
export const BASE_MANA=1;
export const MAX_FIELD_MANA=BASE_MANA+TRAINING_TIER_CAP;
export const WARD_WINDOW_MS=2200;
export const WARD_PREVENTION=1;

const tier=z.number().int().min(0).max(TRAINING_TIER_CAP);
export const trainingAllocationSchema=z.object({strength:tier,dexterity:tier,intelligence:tier.optional()}).strict()
  .refine(value=>value.strength+value.dexterity+(value.intelligence??0)<=TRAINING_POINT_CAP);
export type TrainingAllocation=z.infer<typeof trainingAllocationSchema>;

export const TRAINING_ACTIONS=['train-strength','train-dexterity','train-intelligence','untrain-strength','untrain-dexterity','untrain-intelligence'] as const;
export type TrainingAction=typeof TRAINING_ACTIONS[number];
export function isTrainingAction(value:unknown):value is TrainingAction{
  return TRAINING_ACTIONS.some(action=>action===value);
}

export const untrained:Readonly<TrainingAllocation>={strength:0,dexterity:0};
export const trainingPoints=(surveyFiled:boolean,pipCompleted:boolean,gaugeClaimed=false)=>
 Number(surveyFiled)+Number(pipCompleted)+Number(gaugeClaimed);
export const allocatedPoints=(allocation:TrainingAllocation=untrained)=>allocation.strength+allocation.dexterity+(allocation.intelligence??0);
export const trainingHealth=(allocation:TrainingAllocation=untrained)=>BASE_FIELD_HEALTH+allocation.strength;
export const trainingMana=(allocation:TrainingAllocation=untrained)=>BASE_MANA+(allocation.intelligence??0);
export function trainingAttribute(action:TrainingAction){
 if(action.endsWith('strength'))return 'strength';
 if(action.endsWith('dexterity'))return 'dexterity';
 return 'intelligence';
}
export const attackRecoveryReduction=(allocation:TrainingAllocation=untrained)=>5*allocation.dexterity;
export const weaponRecovery=(baseSeconds:number,allocation:TrainingAllocation=untrained)=>
  Math.ceil(Math.ceil(baseSeconds*1000)*(100-attackRecoveryReduction(allocation))/100);

export function reviseTraining(allocation:TrainingAllocation,action:TrainingAction,earned:number){
  const attribute=trainingAttribute(action);
  const raise=action.startsWith('train-');
  if(raise&&allocatedPoints(allocation)>=earned)return null;
  const parsed=trainingAllocationSchema.safeParse({...allocation,[attribute]:(allocation[attribute]??0)+(raise?1:-1)});
  return parsed.success?parsed.data:null;
}
