import {test} from 'node:test';
import assert from 'node:assert/strict';
import {millSignal,MILL_BUILD,MILL_SHIFT,millOrder,millPhase,millStop,newMill,workMill,type MillState} from '../src/game/river-mill.ts';
import {emptyWickGarden,tendWick} from '../src/game/wick-garden.ts';
import {canStand} from '../src/game/world.ts';

const players=Array.from({length:10},(_,i)=>'crew-bea-'+(i+1));
const hour=3600000;
function step(state:MillState,id:string,now:number){
 const order=millOrder(state,id,now);
 const here={room:'square',position:millStop(order.destination).point};
 assert(canStand('square',here.position));
 const next=workMill(state,id,here,now,order.ticket);
 assert(next);
 assert.equal(workMill(next,id,here,now,order.ticket),null,'retry cannot double count');
 return JSON.parse(JSON.stringify(next)) as MillState;
}
function complete(s:MillState,id:string,now:number){
 for(let i=0;i<3;i++)s=step(s,id,now);
 return s;
}
for(const [size,hours] of [[1,162],[3,90],[10,72]]){
 test(size+' residents need at least '+hours+' hours without travel time',()=>{
  let state=newMill(),now=0;
  while(now<200*hour&&!millPhase(state,now).open){
   for(const id of players.slice(0,size)){
    if(millOrder(state,id,now).available)state=complete(state,id,now);
   }
   now+=hour;
  }
  assert.equal(now,hours*hour);
  assert.equal(millPhase(state,now-1).stage,2);
  assert(millPhase(state,now).open);
  assert.equal(state.deliveries,18);
  assert.equal(state.version,54);
  assert.equal(Object.values(state.workers).reduce((n,w)=>n+w.count,0),18);
  const late=complete(state,'newcomer',now);
  assert.equal(late.deliveries,18);
  assert.equal(late.workers.newcomer.count,1);
  assert(millPhase(late,now).open);
 });
}
test('concurrent crew orders remain valid and cargo survives the last slot and restart',()=>{
 let state=newMill();
 for(const id of players)state=step(step(state,id,0),id,0);
 const ready=players.map(id=>millOrder(state,id,0));
 assert.equal(new Set(ready.map(o=>o.route)).size,3);
 const dock={room:'square',position:{x:70,y:17}};
 for(let i=0;i<6;i++){
  state=workMill(state,players[i],dock,0,ready[i].ticket)!;
  assert(state);
 }
 assert.equal(state.deadline,MILL_BUILD);
 for(let i=6;i<10;i++){
  assert.equal(workMill(state,players[i],dock,MILL_BUILD-1,ready[i].ticket),null);
  assert.equal(state.workers[players[i]].leg,2);
  state=workMill(JSON.parse(JSON.stringify(state)),players[i],dock,MILL_BUILD,ready[i].ticket)!;
  assert(state);
 }
 assert.equal(state.deliveries,10);
 assert.equal(millPhase(state,MILL_BUILD).stage,1);
});
test('only verified stops and a fresh shift can move cargo',()=>{
 const id=players[0],s=newMill(),point=millStop('commons-pond').point;
 assert.equal(workMill(s,id,{room:'garden',position:point},0,0),null);
 assert.equal(workMill(s,id,{room:'square',position:{x:24,y:25}},0,0),null);
 const paid=complete(s,id,0);
 assert(!millOrder(paid,id,MILL_SHIFT-1).available);
 assert(millOrder(paid,id,MILL_SHIFT).available);
 assert.deepEqual(s,newMill());
});
test('mill compost applies only to new plantings, including late joiners',()=>{
 const willow={room:'square',position:{x:27,y:62}};
 const old=tendWick(emptyWickGarden(),0,willow,'sow',0,false)!;
 assert.equal(tendWick(old,35*60000,willow,'cut',1,true),null);
 assert.equal(tendWick(emptyWickGarden(),0,willow,'sow',0,true)?.readyAt,35*60000);
 assert.equal(tendWick({...emptyWickGarden(),tideSeed:true},0,willow,'plant-lily',0,true)?.readyAt,70*60000);
});

test('late arrivals earn visible pins from deliveries without exposing cargo or timers',()=>{
 let s={...newMill(),deliveries:18};
 const id=players[9];
 s=step(s,id,0);
 assert.deepEqual(millSignal(s,0).pins,{});
 s=step(step(s,id,0),id,0);
 for(const [i,rank] of [1,1,2,2,2,3,3].entries()){
  if(i)s=complete(s,id,i*MILL_SHIFT);
  const view=millSignal(JSON.parse(JSON.stringify(s)),i*MILL_SHIFT);
  assert.deepEqual(view.pins,{[id]:rank});
  assert.equal(view.total,18);
  assert(!('workers' in view));
 }
});

test('post-opening work restores the bindery, nursery and beacon from the saved crew ledger',()=>{
 const id=players[0];
 let state:MillState={...newMill(),deliveries:18,workers:{[id]:{count:18,nextAt:0,leg:0,route:1}}};
 const cargos=new Set<string>();
 for(let load=1;load<=73;load++){
  const time=load*MILL_SHIFT;
  cargos.add(millOrder(state,id,time).cargo);
  state=complete(state,id,time);
  const signal=millSignal(state,time);
  assert.equal(signal.total,18);
  assert.equal(signal.loads,load);
  assert.equal(signal.level,load>=72?3:load>=36?2:load>=12?1:0);
  assert.equal(millOrder(state,players[1],time).level,signal.level);
  assert.equal(millOrder(state,id,time+MILL_SHIFT-1).available,false);
 }
 assert.deepEqual(cargos,new Set(['Rag paper','Lily baskets','Beacon oil']));
});
test('opening preserves a construction load that is already on its way',()=>{
 const id=players[1];
 const state=step(newMill(),id,0);
 const old=millOrder(state,id,0);
 const open={...state,deliveries:18};
 assert.equal(millOrder(open,id,1).cargo,old.cargo);
 assert.equal(millOrder(open,id,1).destination,old.destination);
 const finished=step(step(open,id,1),id,2);
 assert.equal(millOrder(finished,id,MILL_SHIFT+2).cargo,'Beacon oil');
});
test('mill improvements never move an existing harvest or allow double album payments',()=>{
 const willow={room:'square',position:millStop('commons-west').point};
 const market={room:'square',position:millStop('commons-market').point};
 const g={...emptyWickGarden(),tideSeed:true,lantern:true,memories:3,post:{cards:6,letters:0,albums:0,seals:0,garland:false}};
 const planted=tendWick(g,0,willow,'plant-lily',0,true,0)!;
 assert.equal(tendWick(planted,60*60000,willow,'cut',1,true,3),null);
 for(const [level,album,lily,bloom] of [[0,8,70,35],[1,9,70,35],[2,9,60,35],[3,10,60,30]]){
  const paid=tendWick(g,0,market,'send-album',0,true,level)!;
  assert.equal(paid.post?.seals,album);
  assert.equal(tendWick(paid,0,market,'send-album',0,true,level),null);
  assert.equal(tendWick(g,0,willow,'sow',0,true,level)?.readyAt,bloom*60000);
  assert.equal(tendWick({...g,warmSoil:true},0,willow,'plant-lily',0,true,level)?.readyAt,(lily-10)*60000);
 }
});
