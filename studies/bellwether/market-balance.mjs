// Simulated time, isolated rules only. No live saves, external clocks or network.
import {apply,launch,view,validSave} from './watch.ts';
import {commission,crops} from './market.ts';
import assert from 'node:assert/strict';
export function model(interval,paired,invest,days=30){
 let s=launch(),home=null,visits=0;
 const names=paired?['Mara','Finn']:['Mara'];
 for(let minute=0;minute<=days*1440;minute+=interval){
  const now=minute*60000+1000;
  visits++;
  for(const who of names){
   const get=()=>view(s,who,now).market;
   const doIt=(job,id)=>{
    const next=apply(s,who,s.rev,{type:'market',job,id,quote:get().serial},now,()=>99);
    assert.notEqual(next,s);assert(validSave(next));s=next;
   };
   const beds=get().beds;
   for(const [i,p] of beds.entries())if(p&&p.ready<=now)doIt('harvest',i);
   // Reserve for the next order and sell only excess. No retroactive growth.
   while(commission(get()).ready)doIt('order',get().orders);
   const need=commission(get()).need;
   for(let i=0;i<3;i++)while(get().stock[i]>need[i])doIt('sell',i);
   if(invest)while(get().level<2&&get().coins>=[14,38][get().level])doIt('buy',get().level);
   while(get().coins>=18&&s.players[who].cargo<6)doIt('bundle',0);
   const planned=get().stock.slice();
   for(const p of get().beds)if(p)planned[p.crop]+=crops[p.crop].yield;
   while(get().beds.includes(null)){
    const missing=need.findIndex((n,i)=>n>planned[i]);
    const crop=missing>=0?missing:(interval>=240?2:interval>=30?1:0);
    doIt('sow',crop);planned[crop]+=crops[crop].yield;
   }
  }
  if(!home&&s.players.Mara.cargo>=6)home={minute,visits};
 }
 const m=s.players.Mara.market;
 return {interval,paired,invest,home,earned:m.earned,orders:m.orders,coins:m.coins};
}
for(const interval of [5,30,240,1440]){
 for(const paired of [false,true]){
  for(const invest of [false,true]){
   const r=model(interval,paired,invest,interval<60?2:30);
   console.log(JSON.stringify(r));
  }
 }
}
