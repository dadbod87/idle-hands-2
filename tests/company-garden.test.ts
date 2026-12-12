import test from 'node:test';
import assert from 'node:assert/strict';
import {canStand} from '../src/game/world.ts';
import {companyArrival,discoveries} from '../server/company.ts';
import {residentArt} from '../src/art/variety.ts';
import {emptyWickGarden,tendWick,wickTarget,WICK_GROWTH} from '../src/game/wick-garden.ts';

test('all ten seats support every appearance and have walkable starting points',()=>{
 for(const look of ['aster','bea','casey','devon']){
  const starts=new Set();
  for(let i=1;i<=10;i++){
   const id='crew-'+look+'-'+i;
   assert.equal(residentArt(id),look);
   const p=companyArrival(id);
   assert(canStand(p.room,p.position));
   starts.add(JSON.stringify(p));
   assert(!discoveries(p).includes('commons-west'));
  }
  assert.equal(starts.size,10);
 }
});
test('atlas bounds and interior isolation',()=>{
 for(const n of [0,95,127])for(const mark of discoveries({room:'square',position:{x:n,y:Math.min(n,95)}})){
  if(/^\d+$/.test(mark))assert(Number(mark)<192);
 }
 assert.deepEqual(discoveries({room:'workshop',position:{x:5,y:5}}),['workshop','bench']);
 assert.deepEqual(discoveries({room:'garden',position:{x:5,y:5}}),['garden']);
});
test('grave bloom persists over a long absence and cannot pay twice',()=>{
 const g=emptyWickGarden(),willow=wickTarget(g,0);
 assert.equal(tendWick(g,0,{...willow,position:{x:1,y:2}},'sow',0),null);
 const location={room:willow.room,position:willow.point};
 const planted=tendWick(g,0,location,'sow',0)!;
 assert.equal(tendWick(planted,WICK_GROWTH-1,location,'cut',1),null);
 const flower=tendWick(planted,WICK_GROWTH,location,'cut',1)!;
 assert.deepEqual(tendWick(planted,100*WICK_GROWTH,location,'cut',1),flower);
 assert.equal(tendWick(flower,100*WICK_GROWTH,location,'cut',1),null);
 assert.equal(tendWick(flower,100*WICK_GROWTH,location,'make',2),null);
 assert.equal(g.readyAt,null);
});
test('one lantern, three recollections and a repeatable route',()=>{
 let g=emptyWickGarden(),now=1;
 const stops=[];
 for(let i=0;i<5;i++){
  for(const action of ['sow','cut',i===0?'make':'kindle'] as const){
   if(action==='cut')now+=WICK_GROWTH;
   const target=wickTarget(g,now);
   assert.equal(target.action,action);
   if(action==='kindle')stops.push(target.id);
   g=tendWick(g,now,{room:target.room,position:target.point},action,g.revision)!;
  }
  assert(g.lantern&&g.flowers===0&&g.memories===i);
 }
 assert.deepEqual(stops,['commons-pond','commons-orchard','commons-riverwalk','commons-pond']);
});
