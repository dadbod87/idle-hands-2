// Simulated time. Prioritize the mill, buy extra beds, and keep ingredients for both shifts and the order.
import {launch,view,validSave,apply} from './watch.ts';
import {commission} from './market.ts';
import assert from 'node:assert/strict';
function run(schedules,weekdays,bulk=true){
 let s=launch(),visits=[0,0],first=[0,0],opens=[null,null],costs=[0,0],n=0;
 for(let day=0;day<100;day++){
  if(weekdays&&day%7>=5)continue;
  for(let h=0;h<24;h++)for(const [i,who] of ['Mara','Finn'].entries()){
   if(!schedules[i].includes(h))continue;
   const time=Date.UTC(2026,11,14+day,h);
   visits[i]++;
   const state=()=>view(s,who,time),inventory=()=>state().market;
   const act=action=>{
    const next=apply(s,who,s.rev,action,time,()=>99);
    assert.notEqual(next,s);assert(validSave(next));s=next;n++;
   };
   const trade=(job,id)=>act({type:'market',job,id,quote:inventory().serial});
   for(const [k,b] of inventory().beds.entries())if(b&&b.ready<=time)trade('harvest',k);
   const town=state().town;
   for(const [k,p] of town.properties.entries())if(p.stage===3&&opens[k]===null)opens[k]=day+1;
   if(town.rank===6){
    assert.deepEqual(costs,[320,320]);return {schedules,weekdays,opens,visits,first,actions:n};
   }
   const site=town.properties.findIndex(p=>!p.until&&p.stage!==3);
   const b=town.properties[site];
   const reserve=[0,0,0];if(b)reserve[b.crop]=b.quantity;
   if(commission(inventory()).ready&&(!inventory().orders||commission(inventory()).need.every((q,k)=>q+reserve[k]<=inventory().stock[k])))trade('order',inventory().orders);
   if(bulk){
    const offer=state().surplus;
    if(offer.total)act({type:'surplus',key:offer.key});
   }else{
    const items=state().surplus.items;
    for(let k=0;k<3;k++)for(let j=0;j<items[k];j++)trade('sell',k);
   }
   if(!town.minutes&&b&&inventory().stock[b.crop]>=b.quantity&&inventory().coins>=b.cost){
    act({type:'repair',site,ticket:town.ticket});costs[site]+=b.cost;
    if(!first[i])first[i]=day+1;
   }
   while(inventory().level<2&&inventory().coins>=[14,38][inventory().level])trade('buy',inventory().level);
   const goal=state().town.properties.find(p=>!p.until&&p.stage!==3);
   const plan=inventory().stock.slice();
   for(const bed of inventory().beds)if(bed)plan[bed.crop]+=3;
   while(inventory().beds.includes(null)){
    const missing=state().surplus.reserved.findIndex((q,i)=>q>plan[i]);
    const crop=goal&&plan[goal.crop]<goal.quantity?goal.crop:missing>=0?missing:2;
    trade('sow',crop);plan[crop]+=3;
   }
  }
 }
 throw Error('stalled');
}
for(const profiles of [[[9],[]],[[9],[9]],[[9],[17]],[[9,17],[9,17]],[[9,17],[]],[[9,17],[13]]]){
 for(const days of [false,true]){
  const bulk=run(profiles,days,true),single=run(profiles,days,false);
  assert.deepEqual(bulk.opens,single.opens);
  assert.deepEqual(bulk.visits,single.visits);
  assert(bulk.actions<single.actions);
  console.log(JSON.stringify({...bulk,singleActions:single.actions}));
 }
}
