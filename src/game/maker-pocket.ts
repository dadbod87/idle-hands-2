import type {WorkshopState} from './live-workshop.ts';
import {activityNotes} from './activity-notebook.ts';
import {GARDEN_RULES} from './garden.ts';

export const pocketNames={plain:'No pocket',garden:'Seed pocket',bench:'Joiner’s pocket'} as const;
export type Pocket=keyof typeof pocketNames;
export const isPocket=(id:unknown):id is Pocket=>typeof id==='string'&&Object.hasOwn(pocketNames,id);
export function pocketNote(s:WorkshopState,kind:Pocket,now:number){
 if(kind==='plain'||!Number.isSafeInteger(now)||now<Math.max(s.observedAt,s.garden.observedAt))return null;
 const note=activityNotes(s,now).find(n=>n.id===kind);
 if(!note)return null;
 if(kind==='bench')return {text:note.summary,readyAt:note.phase==='running'?note.readyAt:null};
 const garden=s.garden;
 const beds=garden.beds.flatMap((bed,i)=>bed?[{...bed,number:i+1}]:[]);
 const next=beds.sort((a,b)=>{
  const priority=(item:typeof a)=>item.readyAt>now?2:garden.produce[item.crop]>=GARDEN_RULES.stack?1:0;
  return priority(a)-priority(b)||a.readyAt-b.readyAt||a.number-b.number;
 })[0];
 if(!next)return {text:'Your beds are empty',readyAt:null};
 const growing=next.readyAt>now;
 const status=growing?'growing':garden.produce[next.crop]>=GARDEN_RULES.stack?'ready · storage full':'ready';
 return {text:'Bed '+next.number+' · '+next.crop+' '+status,readyAt:growing?next.readyAt:null};
}
