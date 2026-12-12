import {apply,launch,validSave,type Action,type Name} from './watch.ts';
import {building,freshTown,hour} from './restoration.ts';
import {crops} from './market.ts';
import assert from 'node:assert/strict';

// Earn the fixture's resources and restore through the same commands as players.
export function townHistory(shifts:number,solo=false){
 let s=launch(),now=1e9;
 const command=(who:Name,a:Action)=>{
  const next=apply(s,who,s.rev,a,now,()=>99);
  assert.notEqual(next,s,JSON.stringify(a));assert(validSave(next));s=next;
 };
 for(const who of ['Mara','Finn'] as const){
  const get=()=>s.players[who].market!;
  const deal=(job:'sow'|'harvest'|'sell',id:number)=>command(who,{type:'market',job,id,quote:get()?.serial??0});
  for(const [i,n] of [18,9,20].entries())for(let j=0;j<n;j++){
   deal('sow',i);now+=crops[i].minutes*60000;deal('harvest',0);
  }
  for(let j=0;j<135;j++)deal('sell',2);
 }
 const start=now;
 for(let i=0;i<shifts;i++){
  const site=Math.floor(i/18),who=solo||i%2===0?'Mara':'Finn';
  const t=s.town??freshTown(),last=t.log.filter(r=>r.worker===(who==='Mara'?0:1)).at(-1);
  if(last)now=Math.max(now,last.at+6*hour);
  now=Math.max(now,building(t,site,now).until);
  command(who,{type:'repair',site,ticket:i});
 }
 return {s,now,start};
}
