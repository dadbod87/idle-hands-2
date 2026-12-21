import {ScoutFlight} from '../src/phaser/Moonpool.ts';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {blends,readRound,teaKey,teaMenu,teaStep,teaTin,tinId,type TeaAction} from '../src/game/tiny-tea.ts';
import {lightKey} from '../src/game/moonpool.ts';
import {Session} from '../src/game/session.ts';
import {canStand,routeTo,worlds} from '../src/game/world.ts';
function setup(){
 const data=new Map([[lightKey+'letter','1']]);
 const store={getItem:(key:string)=>data.get(key)??null,setItem:(key:string,v:string)=>data.set(key,v)};
 const current=()=>readRound(store)!;
 const act=(action:TeaAction,site='')=>teaStep(store,current(),action,id=>id===site);
 return {store,data,current,act};
}
test('only a resident who met Stamp can take a tea order, and only the right address serves it',()=>{
 const {store,data,current,act}=setup();
 const original=current();data.clear();
 assert.equal(current(),null);
 assert.equal(teaStep(store,original,{kind:'order',id:'mint'},()=>true),false);
 data.set(lightKey+'letter','1');
 for(const id of blends){
  const before=current();
  assert.equal(act({kind:'wear',id}),false);
  assert.equal(act({kind:'order',id}),false);
  assert.equal(act({kind:'order',id},'cafe'),true);
  assert.equal(teaStep(store,before,{kind:'order',id:'mint'},()=>true),false);
  assert.equal(act({kind:'serve'},teaMenu[id].to),false);
  assert.equal(act({kind:'lift'},teaMenu[id].from),false);
  assert.equal(act({kind:'lift'},tinId),true);
  assert.equal(act({kind:'lift'},tinId),false);
  assert.equal(teaTin(current()),null);
  assert.equal(act({kind:'serve'},teaMenu[id].from),false);
  assert.equal(act({kind:'serve'},teaMenu[id].to),true);
  assert.equal(act({kind:'serve'},teaMenu[id].to),false);
  assert.equal(act({kind:'order',id},'cafe'),false);
  assert.equal(current().bag,before.bag);
  assert.equal(act({kind:'wear',id}),true);
 }
 assert.equal(act({kind:'wear',id:null}),true);
 assert.deepEqual(current(),{active:null,carrying:false,served:blends,bag:null});
 assert.equal(data.size,2);
});
test('each cache has a clear route and only the local trail temporarily exposes the tin',()=>{
 for(const id of blends){
  const {act,current}=setup();act({kind:'order',id},'cafe');
  const tin=teaTin(current())!;
  const from=worlds.trail.stops.find(s=>s.id===teaMenu[id].from)!;
  assert.ok(canStand('trail',tin.point));assert.ok(routeTo('trail',from.point,tin.point).length);
  const saved={version:1,room:'trail',position:tin.point};
  const local=new Session(saved,undefined,true);
  local.setTeaTin(tin);assert.equal(local.nearby()?.id,tinId);
  local.setTeaTin(null);assert.equal(local.nearby(),undefined);
  const shared=new Session();shared.enter('trail',tin.point);shared.setTeaTin(tin);
  assert.ok(!shared.stops.some(s=>s.id===tinId));
 }
});
test('denied writes, malformed tea progress and later save shapes stay intact',()=>{
 const {store,data,current}=setup(),prior=current();
 for(const raw of ['no','null','{}',...[
  {...prior,active:'tea'}, {...prior,served:['mint','mint']},{...prior,carrying:true},
  {...prior,bag:'mint'},{...prior,active:'mint',served:['mint']},{...prior,version:2}
 ].map(row=>JSON.stringify(row))]){
  data.set(teaKey,raw);assert.equal(current(),null);
  assert.equal(teaStep(store,prior,{kind:'order',id:'mint'},()=>true),false);
  assert.equal(store.getItem(teaKey),raw);
 }
 data.delete(teaKey);
 assert.equal(teaStep({...store,setItem(){throw Error();}},prior,{kind:'order',id:'mint'},()=>true),false);
 assert.deepEqual(current(),prior);
});

test('Stamp flies an arc, reverses without snapping and holds still for reduced motion',()=>{
 const flight=new ScoutFlight(),tin={x:156,y:168};
 const move=(scout:boolean,d=65)=>flight.step(56,100,scout?tin:null,d,false);
 assert.deepEqual(move(false),{x:56,y:100,perched:false});
 for(let i=0;i<4;i++)move(true);
 const mid=move(true);
 assert.ok(Math.abs(mid.x-106)<.01&&mid.y<75);
 const turn=move(false);
 assert.ok(turn.x<mid.x&&turn.x>80&&turn.y>mid.y);
 for(let i=0;i<9;i++)move(true);
 assert.deepEqual(move(true),{x:156,y:100,perched:true});
 assert.deepEqual(move(false,800),{x:56,y:100,perched:false});
 assert.deepEqual(flight.step(16,45,tin,0,true),{x:156,y:100,perched:true});
 assert.deepEqual(flight.step(16,45,null,0,true),{x:16,y:45,perched:false});
});

test('Stamp can take a local continuation only with an earned mailbag and a completed delivery here',()=>{
 for(const [i,id] of blends.entries()){
  const {store,data,current,act}=setup();
  const next=blends[(i+1)%3],site=teaMenu[id].to;
  const order={kind:'order',id:next} as const;
  data.set(lightKey+'follow','1');
  assert(!act(order,site));
  assert(act({kind:'order',id},'cafe')&&act({kind:'lift'},tinId)&&act({kind:'serve'},site));
  assert(!act(order,site));
  assert(act({kind:'wear',id}));
  const ready=current();
  data.set(lightKey+'follow','0');
  assert(!act(order,site));
  data.set(lightKey+'follow','1');
  assert(!act(order,teaMenu[id].from));
  assert(!act({kind:'order',id:blends[(i+2)%3]},site));
  assert.deepEqual(current(),ready);
  assert(act(order,site));
  assert(!teaStep(store,ready,order,()=>true));
  assert.deepEqual(current(),{...ready,active:next});
  assert(!act({kind:'serve'},teaMenu[next].to));
 }
});
