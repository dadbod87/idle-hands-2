import type {State} from './coast.ts';
import {friends} from '../../src/art/coastal-companions.ts';
export {friends,portrait,flying} from '../../src/art/coastal-companions.ts';
export function unlocked(s:State){
 return [s.survey.length===3,s.book>0,s.glass.completed>0,s.medals.some(v=>v>0),s.fleet.launched>0,s.restored===3,s.fleet.launched>=12];
}
export function companion(s:State,id:number){
 if(!Number.isInteger(id)||id< -1||id>=friends.length||(id>=0&&!unlocked(s)[id]))return s;
 const next=id===-1?null:id;
 return next===s.friend?s:{...s,friend:next};
}
