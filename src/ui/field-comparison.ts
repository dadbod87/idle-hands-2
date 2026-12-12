import {FIELD_WEAPONS,type FieldWeapon} from '../game/field-weapons.ts';
import {learnedCounter,learnedReach} from '../game/weapon-practice.ts';
import {weaponRecovery,type TrainingAllocation} from '../game/adventurer-attributes.ts';

const units=new Intl.NumberFormat('en',{maximumFractionDigits:2});
export type ComparisonCue={text:string;tone:'gain'|'cost'|'mixed'};

function stats(id:FieldWeapon,marks:number,training?:TrainingAllocation){
 const profile=FIELD_WEAPONS[id];
 return {
  damage:profile.damage,
  counter:profile.counter+learnedCounter(marks),
  reach:profile.reach+learnedReach(marks),
  minimum:'minimumReach' in profile?profile.minimumReach:0,
  recovery:weaponRecovery(profile.cooldown,training),
 };
}

export function fieldComparison(id:FieldWeapon,marks:number,training:TrainingAllocation|undefined,
 equipped:FieldWeapon|null,previousMarks:number){
 const current=stats(id,marks,training);
 const before=equipped&&id!==equipped?stats(equipped,previousMarks,training):null;
 type Profile=typeof current;
 const rows:{label:string;value:string;prior?:string;cue?:ComparisonCue}[]=[];
 function add(label:string,format:(s:Profile)=>string,delta:number,up:string,down:string,mixed=false){
  const value=format(current),prior=before?format(before):undefined;
  if(!prior||prior===value){rows.push({label,value});return;}
  // A longer maximum reach can come with an inner dead zone.
  const cue:ComparisonCue=mixed?{text:'Range shift',tone:'mixed'}:
   delta>0?{text:up,tone:'gain'}:{text:down,tone:'cost'};
  rows.push({label,value,prior,cue});
 }
 const old=before??current;
 add('Damage',s=>String(s.damage),current.damage-old.damage,'Higher','Lower');
 add('Counter damage',s=>String(s.counter),current.counter-old.counter,'Higher','Lower');
 const far=current.reach-old.reach,near=old.minimum-current.minimum;
 add('Reach',s=>(s.minimum?units.format(s.minimum)+'–':'')+units.format(s.reach)+' tiles',
  far||near,near?'Wider':'Farther',near?'Narrower':'Shorter',far*near<0);
 add('Attack recovery',s=>units.format(s.recovery/1000)+' s',old.recovery-current.recovery,'Faster','Slower');
 return rows;
}

export function labelChange(term:HTMLElement,cue:ComparisonCue){
 const tag=document.createElement('span');
 tag.dataset.change=cue.text;
 tag.dataset.tone=cue.tone;
 tag.textContent=cue.text;
 term.append(' ',tag);
}
