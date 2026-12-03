// These are cumulative practice marks. Higher ranks take longer even when a
// future encounter offers the same marks per hit.
export const WEAPON_RANK_MARKS=[0,4,11,22,38,62,95,141,204,289,405] as const;
export const MAX_WEAPON_RANK=WEAPON_RANK_MARKS.length-1;
export const PUMPWORKS_TRAINING_RANK=4;
export const LOWER_FIRST_CLEAR_PRACTICE_CAP=8;
export const PUMPWORKS_TRAINING_MARKS=WEAPON_RANK_MARKS[PUMPWORKS_TRAINING_RANK];
export const WEAPON_SKILL_NAMES={rod:'Rodwork',bow:'Archery',staff:'Staffcraft',blade:'Bladework',maul:'Maulwork',pike:'Pikework',repeater:'Repeater work',stormglass:'Stormglass craft'} as const;

export function weaponRank(marks:number){
 let rank=0;
 while(rank<MAX_WEAPON_RANK&&marks>=WEAPON_RANK_MARKS[rank+1]!)rank++;
 return rank;
}

export const contactPracticeMarks=(action:'strike'|'counter')=>action==='counter'?2:1;

export const lowerContactPractice=(earned:number,action:'strike'|'counter')=>
 Math.min(LOWER_FIRST_CLEAR_PRACTICE_CAP,earned+contactPracticeMarks(action));

export function advanceWeaponPractice(marks:number,earned:number){
 if(marks>=PUMPWORKS_TRAINING_MARKS)return marks;
 return Math.min(PUMPWORKS_TRAINING_MARKS,marks+earned);
}

export function practiceGain(marks:number,action:'strike'|'counter'){
 return advanceWeaponPractice(marks,contactPracticeMarks(action));
}

export function learnedCounter(marks:number){
 const rank=weaponRank(marks);
 return rank>=7?2:rank>=2?1:0;
}

export function learnedReach(marks:number){
 const rank=weaponRank(marks);
 return rank>=8?.3:rank>=3?.15:0;
}

/** Only rewards reachable inside the current Pumpworks rank cap. */
export function nextPumpworksPracticeBonus(marks:number){
 for(let rank=weaponRank(marks)+1;rank<=PUMPWORKS_TRAINING_RANK;rank++){
  const target=WEAPON_RANK_MARKS[rank]!;
  const counter=learnedCounter(target)-learnedCounter(marks);
  const reach=learnedReach(target)-learnedReach(marks);
  if(counter||reach)return {rank,counter,reach};
 }
 return null;
}
