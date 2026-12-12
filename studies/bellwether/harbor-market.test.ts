import {test} from 'node:test';
import assert from 'node:assert/strict';
import {apply,view,validSave,launch,type Watch,type Name} from './watch.ts';
import type {Trade} from './market.ts';
function transact(s:Watch,who:Name,job:Trade['job'],id=0,now=1000){
 const action={type:'market' as const,job,id,quote:s.players[who].market?.serial??0,time:9e12,coins:999};
 return apply(s,who,s.rev,action,now,()=>0);
}
test('server clock owns growth, pending crops survive reload and a second client cannot harvest for the grower',()=>{
 const original=launch();
 const planted=transact(original,'Mara','sow');
 assert(validSave(planted));
 assert.equal(planted.players.Mara.market!.beds[0]!.ready,301000);
 assert.equal(transact(planted,'Mara','harvest',0,300999),planted);
 assert.equal(transact(planted,'Finn','harvest',0,301000),planted);
 const next=transact(JSON.parse(JSON.stringify(planted)),'Mara','harvest',0,301000);
 assert.equal(next.players.Mara.market!.stock[0],5);
 assert.equal(transact(next,'Mara','harvest',0,301000),next);
 assert(validSave(next));
 assert.equal(view(next,'Finn',301000).market.stock[0],2);
 assert(!JSON.stringify(view(next,'Finn',301000)).includes('Harvest ·'));
});
test('two staggered orders pay each seat once and old requests cannot repeat a bonus or a cargo purchase',()=>{
 const a=transact(launch(),'Mara','order');
 assert.equal(a.players.Mara.market!.coins,11);
 const b=transact(a,'Finn','order');
 assert(validSave(b));
 for(const p of Object.values(b.players))assert.equal(p.market!.coins,17);
 const old={type:'market',job:'order',id:0,quote:0} as const;
 assert.equal(apply(b,'Finn',a.rev,old,1001,()=>0),b);
 assert.equal(apply(b,'Finn',b.rev,old,1001,()=>0),b);
 const c=transact(b,'Mara','sell',2);
 const d=transact(c,'Mara','bundle');
 assert.equal(d.players.Mara.cargo,1);
 assert.equal(d.players.Mara.market!.coins,3);
 assert.equal(d.players.Finn.market!.coins,17);
 assert.equal(transact(d,'Mara','bundle'),d);
 assert(validSave(d));
 const reef=apply(d,'Finn',d.rev,{type:'walk',to:'reef'},2000,()=>0);
 assert.equal(transact(reef,'Finn','buy'),reef);
});
test('old saves work without farms, malformed beds, extra balances and invalid stock fail validation',()=>{
 assert(validSave(launch()));
 const s=transact(launch(),'Mara','sow');
 for(const bad of [{coins:99},{orders:22},{stock:[3,-1,1]},{beds:[null,null]},{beds:[{crop:5,ready:500,trip:1}]}]){
  const draft=structuredClone(s);
  Object.assign(draft.players.Mara.market!,bad);
  assert(!validSave(draft));
 }
});
