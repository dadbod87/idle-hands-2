// One shared best depth per feat. No merchandise, turn choices or private rolls.
import type {Contribution} from './policy.ts';
export type Honors=[number,number,number];
export const fresh=():Honors=>[0,0,0];
export const goals=[
 ['Crossed oars','Each player contributes in two different ways.'],
 ['Fair weather','Finish with at least 7 hull.'],
 ['Swift passage','Recover the bell in three rounds or fewer.']
] as const;
export function contribution(entries:Contribution[],who:string){
 return new Set(entries.filter(e=>e.active&&e.resident===who&&e.credit!=='nearby').map(e=>e.credit)).size;
}
export function score(previous:Honors,crew:readonly string[],credits:Contribution[],round:number,hull:number,depth:number):Honors{
 const variety=crew.map(who=>contribution(credits,who));
 if(!hull||variety.some(n=>!n))return previous;
 return [variety.every(n=>n>=2),hull>=7,round<=3].map((met,i)=>met?Math.max(previous[i],depth):previous[i]) as Honors;
}
export function validHonors(record:Honors,victories:number){
 return Array.isArray(record)&&record.length===3&&[0,1,2].every(i=>{
  const d=record[i];
  return Number.isInteger(d)&&d>=0&&d<=3&&(!d||victories>=2*d-1);
 });
}
