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
test('bell house requires all three memories, verified position, legal moves and current revision',()=>{
 const p={room:'square',position:{x:69,y:68}};
 let g={...emptyWickGarden(),lantern:true,memories:3};
 assert.equal(tendWick({...g,memories:2},0,p,'east',0),null);
 assert.equal(tendWick(g,0,{...p,room:'garden'},'east',0),null);
 assert.equal(tendWick(g,0,p,'west',0),null);
 assert.equal(tendWick(g,0,p,'north',0),null);
 assert.equal(tendWick(g,0,p,'east',1),null);
 assert.equal(tendWick({...g,crossing:{at:13,bells:3,seen:[13]}},0,p,'north',0),null);
 const dirs={n:'north',s:'south',e:'east',w:'west'} as const;
 for(const step of 'enewnwnneeseessseennnn'){
  const next=tendWick(g,0,p,dirs[step as keyof typeof dirs],g.revision);
  assert(next,step+' from '+g.crossing?.at);
  g=JSON.parse(JSON.stringify(next));
 }
 assert.equal(g.tideSeed,true);
 assert.equal(g.crossing?.bells,7);
 assert.equal(tendWick(g,0,p,'south',g.revision),null);
 const meadow={room:'square',position:{x:27,y:62}};
 assert.equal(tendWick(emptyWickGarden(),0,meadow,'plant-lily',0),null);
 const lily=tendWick(g,0,meadow,'plant-lily',g.revision)!;
 assert.equal(tendWick(lily,WICK_GROWTH,meadow,'cut',lily.revision),null);
 const harvest=tendWick(lily,2*WICK_GROWTH,meadow,'cut',lily.revision)!;
 assert.equal(harvest.flowers,2);
 assert.equal(harvest.tideHarvests,1);
 assert.equal(tendWick(harvest,2*WICK_GROWTH,p,'kindle',harvest.revision)?.flowers,1);
});

import {DIRECTIONS,crossingHint,initialCrossing,type Direction} from '../src/game/drowned-path.ts';
import type {WickGarden} from '../src/game/wick-garden.ts';
test('every reachable chamber state has a recoverable route and the optional hint never strands players',()=>{
 const pond={room:'square',position:{x:69,y:68}};
 const start={...emptyWickGarden(),lantern:true,memories:3};
 const queue:WickGarden[]=[start];
 const states=new Set<string>();
 const orders=new Set<string>();
 for(const before of queue){
  const c=before.crossing??initialCrossing();
  const key=c.at+'-'+c.bells;
  if(states.has(key))continue;
  states.add(key);
  assert.equal(new Set(c.seen).size,c.seen.length);
  if(before.tideSeed){assert.equal(c.bells,7);continue;}
  let walk:WickGarden=structuredClone(before);
  for(let i=0;i<100&&!walk.tideSeed;i++){
   const step=crossingHint(walk.crossing??initialCrossing());
   assert(step,'missing hint '+key);
   const next=tendWick(walk,0,pond,step,walk.revision);
   assert(next,'invalid hint '+key);walk=next;
  }
  assert(walk.tideSeed,'hint loop '+key);
  for(const d of Object.keys(DIRECTIONS) as Direction[]){
   const next=tendWick(before,0,pond,d,before.revision);
   if(!next)continue;
   assert.equal(next.revision,before.revision+1);
   assert.equal(tendWick(next,0,pond,d,before.revision),null);
   assert.equal(next.crossing!.bells&c.bells,c.bells);
   if(next.crossing!.bells!==c.bells)orders.add(c.bells+'-'+next.crossing!.bells);
   queue.push(JSON.parse(JSON.stringify(next)));
  }
 }
 assert(states.size>100);
 assert(orders.has('0-1')&&orders.has('0-2')&&orders.has('0-4'));
 console.log('Checked',states.size,'distinct position and bell combinations');
});

test('repeat dives consume one bloom, preserve progress and unlock glass in order',()=>{
 const pond={room:'square',position:{x:69,y:68}};
 let g:WickGarden={...emptyWickGarden(),lantern:true,tideSeed:true,memories:3,flowers:2};
 assert.equal(tendWick(g,0,pond,'glass2',0),null);
 assert.equal(tendWick({...g,flowers:0},0,pond,'dive',0),null);
 assert.equal(tendWick(g,0,{...pond,room:'workshop'},'dive',0),null);
 for(const chart of [1,2,3,1]){
  const cost=g.flowers,revision=g.revision;
  g=tendWick(g,0,pond,'dive',revision)!;
  assert.equal(g.flowers,cost-1);
  assert.equal(g.crossing?.chart,chart);
  assert.equal(tendWick(g,0,pond,'dive',revision),null);
  assert.equal(tendWick(g,0,pond,'dive',g.revision),null);
  const oldest=g.best?.[chart]??Infinity;
  for(let i=0;g.diving&&i<100;i++){
   const step=crossingHint(g.crossing!);
   assert(step,'chart '+chart);
   const moved=tendWick(g,0,pond,step,g.revision);
   assert(moved);g=JSON.parse(JSON.stringify(moved));
  }
  assert.equal(g.diving,false);
  assert.equal(g.best?.[chart],Math.min(oldest,g.crossing!.steps!));
  assert.equal(g.glass,chart);
  assert(g.tideSeed);
  if(g.flowers===0)g={...g,flowers:2};
 }
 assert.equal(g.dives,4);
 for(const kind of ['glass0','glass2','glass3','glass1'] as const){
  g=tendWick(g,0,pond,kind,g.revision)!;
  assert.equal(g.glass,Number(kind.at(-1)));
 }
});

test('all reachable replay states can reach the vault without a reset',()=>{
 const pond={room:'square',position:{x:69,y:68}};
 for(const chart of [1,2,3]){
  const pending:WickGarden[]=[{...emptyWickGarden(),lantern:true,memories:3,tideSeed:true,diving:true,crossing:{...initialCrossing(),chart}}];
  const visited=new Set<string>();
  for(const g of pending){
   const c=g.crossing!;
   const id=c.at+'-'+c.bells;
   if(visited.has(id))continue;
   visited.add(id);
   if(!g.diving){assert.equal(c.bells,7);continue;}
   let next=g;
   for(let i=0;i<100&&next.diving;i++){
    const hint=crossingHint(next.crossing!);
    assert(hint,'chart '+chart+' state '+id);
    next=tendWick(next,0,pond,hint,next.revision)!;
   }
   assert(!next.diving);
   for(const dir of Object.keys(DIRECTIONS) as Direction[]){
    const move=tendWick(g,0,pond,dir,g.revision);
    if(move)pending.push(move);
   }
  }
  console.log('Chart',chart,'checked',visited.size,'states');
 }
});
