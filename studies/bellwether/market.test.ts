import test from 'node:test';
import assert from 'node:assert/strict';
import {act,empty,type Move} from './coast.ts';
import {sponsorLog} from './orders-fixture.ts';
import {commission,forage,rank,newMarket,trade,type Trade} from './market.ts';
import {route} from './moss.ts';
function world(){
 const log=sponsorLog(1);
 let s=log.s;
 function doIt(m:Move){
  const next=act(s,m);
  assert.notEqual(next,s,JSON.stringify(m));
  s=next;log.moves.push(m);
 }
 const deal=(job:Trade['job'],id:number,time=1000):Trade=>({type:'market',job,id,time,quote:s.moss.market.serial});
 const walk=()=>{
  const round=s.moss.runs;
  for(const id of route(round).slice(1))doIt({type:'trail',id});
  doIt({type:'deliver',round,roll:99});
 };
 return {deal,doIt,walk,read:()=>s,replay:()=>log.moves.reduce((a,m)=>act(a,m),empty())};
}
test('No payment before delivery, no extra picks on loops or undo, quotes expire and orders pay once',()=>{
 const {deal,doIt,walk,read,replay}=world();
 const locked=empty();
 assert.equal(act(locked,deal('sow',1)),locked);
 assert.deepEqual(forage([0,1,0,1,5,6,7,11]),[2,1,1]);
 const old=deal('sow',0);
 doIt({type:'trail',id:1});doIt({type:'rewind'});
 assert.deepEqual(read().moss.market,newMarket());
 walk();
 assert.equal(act(read(),old),read());
 const order=deal('order',0);
 doIt(order);
 assert.equal(read().moss.market.coins,13);
 assert.equal(act(read(),order),read());
 assert.equal(act(read(),deal('order',0)),read());
 assert.deepEqual(read().moss.market.stock,[0,0,1]);
 doIt(deal('sell',2));
 doIt(deal('buy',0));
 assert.equal(read().moss.market.beds.length,2);
 assert.equal(read().moss.market.coins,3);
 assert.deepEqual(replay(),read());
});
test('Beds wait for their real deadline or delivery goal, survive reload and cannot be double harvested',()=>{
 const {deal,doIt,walk,read,replay}=world();
 doIt(deal('sow',0));
 for(const m of [deal('harvest',0,300999),deal('sow',0),deal('sow',2),deal('buy',0),deal('sell',1),deal('harvest',0,Infinity),deal('bundle',0)])
  assert.equal(act(read(),m),read());
 const pick=deal('harvest',0,301000);
 doIt(pick);assert.equal(act(read(),pick),read());
 doIt(deal('sow',2,302000));
 for(let i=0;i<6;i++){assert.equal(act(read(),deal('harvest',0,303000)),read());walk()}
 const prior=read().moss.market.stock[2];
 doIt(deal('harvest',0,304000));
 assert.equal(read().moss.market.stock[2],prior+9);
 assert.deepEqual(replay(),read());
});
test('All six recipes scale to a cap, bonus is every fifth, supply exchanges are atomic and play continues after upgrades',()=>{
 const {deal,doIt,walk,read,replay}=world();
 for(let i=0;i<35;i++){
  let n=0;
  while(!commission(read().moss.market).ready){assert(n++<20);walk()}
  const m=read().moss.market,order=commission(m);
  assert.equal(order.bonus,(i+1)%5?0:10);
  doIt(deal('order',i));
  assert.equal(read().moss.market.coins,m.coins+order.price);
 }
 assert.equal(rank(read().moss.market.orders),'Market keeper');
 for(let i=0;i<4;i++)doIt(deal('buy',i));
 const free=read();
 assert.equal(act(free,deal('buy',4)),free);
 const bundle=deal('bundle',0);
 doIt(bundle);
 assert.equal(read().moss.market.coins,free.moss.market.coins-18);
 assert.deepEqual(read().stock,free.stock.map(v=>v+1));
 assert.equal(act(read(),bundle),read());
 assert.deepEqual(replay(),read());
});
test('Malformed trades do not touch balances',()=>{
 const m=newMarket();
 for(const id of [-1,1.1,42,NaN])assert.equal(trade(m,{type:'market',job:'sow',id,time:100,quote:0},0),false);
 assert.deepEqual(m,newMarket());
});

test('A hundred deliveries under opposite seed rolls give identical market progress and replay cleanly',()=>{
 const results=[];
 for(const roll of [0,99]){
  const {doIt,deal,read,replay}=world();
  const market=()=>read().moss.market;
  const farm=(job:Trade['job'],id:number)=>doIt(deal(job,id,1000+100*read().rev));
  for(let round=0;round<100;round++){
   if(market().beds.includes(null))farm('sow',round%3);
   for(const id of route(round).slice(1))doIt({type:'trail',id});
   doIt({type:'deliver',round,roll});
   for(const [i,p] of market().beds.entries())if(p&&p.trip<=round+1)farm('harvest',i);
   if(commission(market()).ready)farm('order',market().orders);
   if(market().coins>=[14,38,58,110][market().level])farm('buy',market().level);
  }
  assert.deepEqual(replay(),read());
  assert.equal(market().level,4);
  assert(market().orders>=30);
  results.push(market());
 }
 assert.deepEqual(results[0],results[1]);
});
