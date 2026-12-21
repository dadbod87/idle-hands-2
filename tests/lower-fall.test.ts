import {test} from 'node:test';
import assert from 'node:assert/strict';
import {confirmedFall,fallFrame} from '../src/art/lower-fall.ts';
import {LowerFall} from '../src/phaser/LowerFall.ts';
import {LOWER_ENEMIES,clearedField,type LowerView} from '../src/game/lower-pumpworks.ts';

for(const id of ['mite','crawler','collector'] as const){
 test(id+' leaves remains only after a confirmed victory and removes them even without another snapshot',()=>{
  const {origin,room}=LOWER_ENEMIES[id];
  const before={room,enemy:{id,position:origin},progress:{[clearedField(id)]:false}} as unknown as LowerView;
  const retreat={...before,enemy:null};
  const after={...retreat,progress:{...before.progress,[clearedField(id)]:true}};
  assert.equal(confirmedFall(null,after),undefined);
  assert.equal(confirmedFall(before,retreat),undefined);
  assert.equal(confirmedFall(before,null),undefined);
  assert.equal(confirmedFall(after,after),undefined);
  assert.deepEqual(confirmedFall(before,after),{id,point:origin});
  let allocations=0,visible=false;
  const mock=new Proxy({} as Record<string,unknown>,{get:(_,key)=> (...args:unknown[])=>{
   if(key==='setVisible')visible=!!args[0];
   else assert.ok(args.every(Number.isFinite),String(key));
   return mock;
  }});
  const renderer=new LowerFall({add:{graphics(){allocations++;return mock;}}} as never);
  renderer.paint(null,after,false,0);
  assert.equal(allocations,0);
  renderer.paint(before,after,false,5);
  for(let ms=10;ms<2605;ms+=17){
   renderer.paint(after,after,false,ms);
   assert.ok(visible);
  }
  renderer.paint(after,after,false,2605);
  assert.ok(!visible);
  renderer.paint(before,after,true,2700);
  assert.ok(visible);
  renderer.paint(after,null,true,2800);
  assert.ok(!visible);
  assert.equal(allocations,1);
 });
}
test('Collector rematch requires the same token and a won outcome',()=>{
 const before={room:LOWER_ENEMIES.collector.room,enemy:{id:'collector',position:{x:10,y:11}},progress:{collectorCleared:true},collectorChallenge:{status:'fighting',token:'one'}} as unknown as LowerView;
 const won={...before,enemy:null,collectorChallenge:{status:'won' as const,token:'one'}};
 assert.ok(confirmedFall(before,won));
 assert.equal(confirmedFall(before,{...won,collectorChallenge:{status:'won',token:'other'}}),undefined);
 assert.equal(confirmedFall(before,{...won,collectorChallenge:{status:'ended',token:'one'}}),undefined);
 assert.deepEqual(fallFrame(0,true),fallFrame(2599,true));
 assert.equal(fallFrame(2600,false),null);
});
