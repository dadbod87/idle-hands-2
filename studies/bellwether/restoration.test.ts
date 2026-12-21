import {test} from 'node:test';
import assert from 'node:assert/strict';
import {apply,launch,view,validSave,type Watch,type Action,type Name} from './watch.ts';
import {building,hour} from './restoration.ts';
import {townHistory} from './restoration-fixture.ts';
const play=(s:Watch,who:Name,a:Action,at:number)=>apply(s,who,s.rev,a,at,()=>99);
test('First shift needs supplies, consumes once, blocks a second building for six hours and respects independent neighbors',()=>{
 const old=launch();
 const start={type:'repair',site:0,ticket:0} as const;
 assert(validSave(old));assert.equal(play(old,'Mara',start,1e9),old);
 const {s,now}=townHistory(0);
 const a=play(s,'Mara',start,now);
 assert.equal(a.players.Mara.market!.coins,s.players.Mara.market!.coins-8);
 assert.equal(a.players.Mara.market!.stock[0],s.players.Mara.market!.stock[0]-1);
 assert.equal(play(a,'Mara',start,now+7*hour),a);
 const other={...start,site:1,ticket:1};
 assert.equal(play(a,'Mara',other,now+6*hour-1),a);
 assert.notEqual(play(a,'Mara',other,now+6*hour),a);
 assert.notEqual(play(a,'Finn',other,now),a);
 const moved=play(a,'Finn',{type:'walk',to:'reef'},now);
 assert.equal(play(moved,'Finn',other,now),moved);
});
test('Construction preserves its paid deadline, rejects early work and opens exactly on the boundary',()=>{
 for(const [n,hours,stage] of [[4,12,1],[10,24,2],[18,36,3]]){
  const {s,now}=townHistory(n);
  const copy=JSON.parse(JSON.stringify(s));
  const ready=now+hours*hour;
  assert(validSave(copy));
  assert.equal(view(copy,'Mara',ready-1).town.properties[0].until,ready);
  assert.equal(play(copy,'Finn',{type:'repair',site:0,ticket:n},ready-1),copy);
  assert.equal(view(copy,'Finn',ready).town.properties[0].stage,stage);
  assert.equal(view(copy,'Finn',ready).town.properties[0].until,0);
  assert.equal(view(copy,'Finn',ready).town.rank,stage);
 }
});
test('Earliest mill opening is 108 hours for a pair, 162 solo. Goods cannot be made early or claimed twice',()=>{
 for(const solo of [false,true]){
  const {s,now,start}=townHistory(18,solo);
  const ready=now+36*hour;
  assert.equal(ready-start,(solo?162:108)*hour);
  const action={type:'produce',site:0,quote:s.players.Mara.market!.serial} as const;
  assert.equal(play(s,'Mara',action,ready-1),s);
  const next=play(s,'Mara',action,ready);
  assert.equal(next.players.Mara.cargo,1);
  assert.equal(play(next,'Mara',action,ready),next);
  assert(validSave(next));
 }
});
test('All six stages persist. A restored conservatory produces syrup and malformed logs fail closed',()=>{
 const {s,now}=townHistory(36);
 const at=now+36*hour;
 assert.equal(view(s,'Mara',at).town.rank,6);
 assert.equal(building(s.town!,1,at).stage,3);
 const m=s.players.Finn.market!;
 const next=play(s,'Finn',{type:'produce',site:1,quote:m.serial},at);
 assert.equal(next.players.Finn.market!.coins,m.coins+38);
 assert.equal(next.town!.made[1],1);assert(validSave(next));
 const corrupt=structuredClone(next);
 corrupt.town!.log[2].at=corrupt.town!.log[0].at;
 assert(!validSave(corrupt));
});
