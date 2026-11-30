import {z} from 'zod';

export const BASE_FIELD_HEALTH=8;
export const TRAINING_POINT_CAP=2;
export const MAX_FIELD_HEALTH=BASE_FIELD_HEALTH+TRAINING_POINT_CAP;

const tier=z.number().int().min(0).max(TRAINING_POINT_CAP);
export const trainingAllocationSchema=z.object({strength:tier,dexterity:tier}).strict()
  .refine(value=>value.strength+value.dexterity<=TRAINING_POINT_CAP);
export type TrainingAllocation=z.infer<typeof trainingAllocationSchema>;

export const TRAINING_ACTIONS=['train-strength','train-dexterity','untrain-strength','untrain-dexterity'] as const;
export type TrainingAction=typeof TRAINING_ACTIONS[number];
export function isTrainingAction(value:unknown):value is TrainingAction{
  return TRAINING_ACTIONS.some(action=>action===value);
}

export const untrained:Readonly<TrainingAllocation>={strength:0,dexterity:0};
export const trainingPoints=(surveyFiled:boolean,pipCompleted:boolean)=>Number(surveyFiled)+Number(pipCompleted);
export const allocatedPoints=(allocation:TrainingAllocation=untrained)=>allocation.strength+allocation.dexterity;
export const trainingHealth=(allocation:TrainingAllocation=untrained)=>BASE_FIELD_HEALTH+allocation.strength;
export const attackRecoveryReduction=(allocation:TrainingAllocation=untrained)=>5*allocation.dexterity;
export const weaponRecovery=(baseSeconds:number,allocation:TrainingAllocation=untrained)=>
  Math.ceil(Math.ceil(baseSeconds*1000)*(100-attackRecoveryReduction(allocation))/100);

export function reviseTraining(allocation:TrainingAllocation,action:TrainingAction,earned:number){
  const attribute=action.endsWith('strength')?'strength':'dexterity';
  const raise=action.startsWith('train-');
  if(raise&&allocatedPoints(allocation)>=earned)return null;
  const parsed=trainingAllocationSchema.safeParse({...allocation,[attribute]:allocation[attribute]+(raise?1:-1)});
  return parsed.success?parsed.data:null;
}
