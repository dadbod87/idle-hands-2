export const BIND_MANA=2;
export const BIND_OPENING_MS=1_050;
export const BREEZE_PREPARATIONS=['prepare-bind','prepare-ward'] as const;
export type BreezePreparation=typeof BREEZE_PREPARATIONS[number];
export const isBreezePreparation=(action:unknown):action is BreezePreparation=>
 action==='prepare-bind'||action==='prepare-ward';
