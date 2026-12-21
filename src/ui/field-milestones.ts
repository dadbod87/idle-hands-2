import {FIELD_WEAPONS,fieldReachLimit,type FieldWeapon} from '../game/field-weapons.ts';
import {WEAPON_RANK_MARKS,PUMPWORKS_TRAINING_RANK,WEAPON_SKILL_NAMES,contactPracticeMarks,
 learnedReach,learnedCounter,weaponRank} from '../game/weapon-practice.ts';

const honors:Record<FieldWeapon,string>={
 rod:'Inspector of suspicious puddles',blade:'Hedge trimmer emeritus',
 bow:'Correspondent at a distance',staff:'Licensed breeze operator',
 maul:'Chair of the noise committee',pike:'Keeper of personal space',
 repeater:'Deputy of second opinions',stormglass:'Cloud with a pension',
};

export function fieldMilestones(id:FieldWeapon,marks:number){
 const gear=FIELD_WEAPONS[id];
 return WEAPON_RANK_MARKS.slice(1,PUMPWORKS_TRAINING_RANK+1).map((limit,index)=>{
  const rank=index+1,needed=Math.max(0,limit-marks);
  const counter=learnedCounter(limit),reach=learnedReach(limit);
  const title=rank===PUMPWORKS_TRAINING_RANK?honors[id]:undefined;
  const counterGain=counter-learnedCounter(limit-1),reachGain=reach-learnedReach(limit-1);
  const effect=title?'Portrait honor · '+title:counterGain?'+'+counterGain+' counter damage':
   reachGain?'+'+reachGain+' tiles of reach':'First rank · The bell declines to press charges.';
  return {rank,limit,needed,title,effect,earned:marks>=limit,counters:Math.ceil(needed/contactPracticeMarks('counter')),
   counter:gear.counter+counter,reach:Number(fieldReachLimit(id,limit).toFixed(2))};
 });
}

export function fieldHonor(id:FieldWeapon|null,marks:number){
 return id&&weaponRank(marks)>=PUMPWORKS_TRAINING_RANK?honors[id]:null;
}

export function milestoneStrip(id:FieldWeapon,marks:number){
 const rows=fieldMilestones(id,marks);
 const root=document.createElement('div');
 root.className='field-milestones';
 const choices=document.createElement('div');
 choices.role='group';
 choices.setAttribute('aria-label',WEAPON_SKILL_NAMES[id]+' milestones');
 const info=document.createElement('div');
 info.role='status';
 const buttons=rows.map(row=>{
  const button=document.createElement('button');
  button.type='button';
  button.dataset.earned=String(row.earned);
  button.textContent=(row.earned?'✓ ':'')+row.rank;
  button.setAttribute('aria-label',WEAPON_SKILL_NAMES[id]+' rank '+row.rank+(row.earned?' earned':' preview'));
  button.onclick=()=>select(row);
  choices.append(button);
  return button;
 });
 function select(row:typeof rows[number]){
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===row.rank-1)));
  const line=document.createElement('span'),effect=document.createElement('span'),numbers=document.createElement('span');
  line.textContent='Rank '+row.rank+' · '+(row.earned?'Earned':row.needed+(row.needed===1?' mark':' marks')+' left')+' · '+row.limit+' total';
  effect.textContent=row.effect;
  numbers.textContent='At rank '+row.rank+' · '+row.counter+' counter damage · '+row.reach+' tiles';
  info.replaceChildren(line,effect,numbers);
  if(row.needed){
   const count=document.createElement('span');
   count.textContent=row.counters+(row.counters===1?' Hopper counter':' Hopper counters')+' from here.';
   info.append(count);
  }
 }
 select(rows.find(row=>!row.earned)??rows[rows.length-1]!);
 root.append(choices,info);
 return root;
}
