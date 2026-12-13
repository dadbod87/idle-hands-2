import {type FieldWeapon,FIELD_WEAPONS} from '../game/field-weapons.ts';
import type {TrainingAllocation} from '../game/adventurer-attributes.ts';
import {practiceStatus,weaponRank,WEAPON_SKILL_NAMES,WEAPON_RANK_MARKS,PUMPWORKS_TRAINING_RANK} from '../game/weapon-practice.ts';
import {fieldComparison} from './field-comparison.ts';

export function equippedPractice(id:FieldWeapon,marks:number,training?:TrainingAllocation){
 const rank=weaponRank(marks);
 const floor=WEAPON_RANK_MARKS[rank]!;
 const next=WEAPON_RANK_MARKS[rank+1];
 const progress=next!==undefined&&rank<PUMPWORKS_TRAINING_RANK?{value:marks-floor,max:next-floor}:null;
 return {
  title:FIELD_WEAPONS[id].name+' · '+WEAPON_SKILL_NAMES[id]+' rank '+rank,
  progress,note:practiceStatus(marks),
  facts:fieldComparison(id,marks,training,null,0).filter(row=>row.label!=='Damage'),
 };
}
