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

type WeaponSkill=keyof typeof WEAPON_SKILL_NAMES;
type WeaponMarks=Partial<Record<WeaponSkill,number>>;

export function weaponRankNotes(before:WeaponMarks|undefined,after:WeaponMarks|undefined){
 const notes:string[]=[];
 for(const skill of Object.keys(WEAPON_SKILL_NAMES) as WeaponSkill[]){
  const from=weaponRank(before?.[skill]??0),to=weaponRank(after?.[skill]??0);
  if(to>from)notes.push(WEAPON_SKILL_NAMES[skill]+' reached rank '+to+'.');
 }
 return notes;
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

export function practiceStatus(marks:number){
 const rank=weaponRank(marks);
 if(rank>=PUMPWORKS_TRAINING_RANK)return 'Pumpworks limit reached at rank '+PUMPWORKS_TRAINING_RANK+'.';
 const remaining=WEAPON_RANK_MARKS[rank+1]-marks;
 const counters=Math.ceil(remaining/contactPracticeMarks('counter'));
 return remaining+' more '+(remaining===1?'mark':'marks')+' to rank '+(rank+1)+
  ' · '+counters+' Hopper '+(counters===1?'counter':'counters');
}

export function practiceHonors(marks:readonly number[]){
 const ranks=marks.map(weaponRank);
 return [
  {id:'footwork',name:'Professor of Ducking',story:'The lecture begins with a practical demonstration. Kindly move.',
   label:'Reach rank '+PUMPWORKS_TRAINING_RANK+' in one combat skill',have:Math.max(0,...ranks),need:PUMPWORKS_TRAINING_RANK},
  {id:'versatile',name:'Visiting Instructor',story:'Three departments claim you. None has approved your travel expenses.',
   label:'Reach rank 2 in three different combat skills',have:ranks.filter(rank=>rank>=2).length,need:3},
 ] as const;
}

// Compare committed marks. A title is personal, even when several skills
// have crossed its threshold. A bonus applies to subsequent hits only.
export function practiceRewards(before:WeaponMarks={},after:WeaponMarks={}){
 const rewards:string[]=[];
 for(const skill of Object.keys(WEAPON_SKILL_NAMES) as WeaponSkill[]){
  const from=before[skill]??0,to=after[skill]??0;
  if(weaponRank(to)<=weaponRank(from))continue;
  const counter=learnedCounter(to)-learnedCounter(from);
  const reach=learnedReach(to)-learnedReach(from);
  if(counter)rewards.push(WEAPON_SKILL_NAMES[skill]+' · +'+counter+' counter damage');
  if(reach)rewards.push(WEAPON_SKILL_NAMES[skill]+' · +'+reach+' tiles of reach');
 }
 const prior=practiceHonors(Object.values(before));
 for(const [i,honor] of practiceHonors(Object.values(after)).entries()){
  if(prior[i].have<honor.need&&honor.have>=honor.need)rewards.push('Title office · '+honor.name);
 }
 return rewards;
}

// Keep a new benefit on the first line even on a narrow field readout.
// Replay uses the saved line rather than recalculating from a later rank.
export function practiceReport(message:string,rewards:readonly string[]){
 return rewards.length?rewards.join(' · ')+'. '+message:message;
}
