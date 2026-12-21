import {apply,launch,validSave,type Action,type Name} from './watch.ts';
import {fairPlan} from './fair.ts';
import {crops} from './market.ts';
import assert from 'node:assert/strict';

// Build a disposable history via normal farm actions. No balance or deadline edits.
export function rehearsal(count:number){
 let s=launch(),now=1e9;
 function act(who:Name,a:Action){
  const result=apply(s,who,s.rev,a,now,()=>90);
  assert.notEqual(result,s);
  assert(validSave(result));
  s=result;
 }
 for(let n=0;n<=count;n++){
  const plan=fairPlan(n),who=n%2?'Finn':'Mara';
  const read=()=>s.players[who].market!;
  const deal=(job:'sow'|'sell'|'harvest',id:number)=>act(who,{type:'market',job,id,quote:read()?.serial??0});
  const grow=(id:number)=>{
   deal('sow',id);now+=crops[id].minutes*60000;deal('harvest',0);
  };
  if(!read()||read().stock[plan.supply]===0)grow(plan.supply);
  while(read().coins<plan.price){
   if(read().stock[2]<2)grow(2);
   deal('sell',2);
  }
  if(n<count)act(who,{type:'pledge',quantity:1,light:n});
 }
 return s;
}
