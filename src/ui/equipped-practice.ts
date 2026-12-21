import {type FieldWeapon,FIELD_WEAPONS,FIELD_WEAPON_IDS} from '../game/field-weapons.ts';
import type {TrainingAllocation} from '../game/adventurer-attributes.ts';
import {learnedCounter,learnedReach,nextPumpworksPracticeBonus,practiceStatus,weaponRank,WEAPON_SKILL_NAMES,WEAPON_RANK_MARKS,PUMPWORKS_TRAINING_RANK} from '../game/weapon-practice.ts';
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

export function skillHistory(records:Partial<Record<FieldWeapon,number>>,equipped:FieldWeapon|null){
 return FIELD_WEAPON_IDS.filter(id=>(records[id]??0)>0||id===equipped).map(id=>{
  const marks=records[id]??0;
  const next=nextPumpworksPracticeBonus(marks);
  const remaining=next?WEAPON_RANK_MARKS[next.rank]!-marks:0;
  const bonuses=[];
  if(learnedCounter(marks))bonuses.push('+'+learnedCounter(marks)+' counter damage');
  if(learnedReach(marks))bonuses.push('+'+learnedReach(marks)+' tiles of reach');
  return {
   id,marks,rank:weaponRank(marks),name:WEAPON_SKILL_NAMES[id],
   active:id===equipped,bonuses:bonuses.join(' · '),
   goal:next?remaining+(remaining===1?' mark to ':' marks to ')+(next.counter?'+'+next.counter+' counter damage':'+'+next.reach+' tiles of reach'):
     practiceStatus(marks),
  };
 }).sort((a,b)=>Number(b.active)-Number(a.active)||b.marks-a.marks);
}
