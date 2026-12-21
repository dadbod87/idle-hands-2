import assert from 'node:assert/strict';
import {test} from 'node:test';
import {emptyWickGarden,tendWick,type WickGarden} from '../src/game/wick-garden.ts';
import {crossingHint,DIRECTIONS,nextSong,stone,type Direction} from '../src/game/drowned-path.ts';

const pond={room:'square',position:{x:69,y:68}};
const start:WickGarden={...emptyWickGarden(),tideSeed:true,memories:3,lantern:true,dives:3,flowers:1};
test('songs unlock after three dives, cost one bloom, and leave familiar routes available',()=>{
 for(const g of [{...start,dives:2},{...start,flowers:0},{...start,tideSeed:false}]){
  assert.equal(tendWick(g,0,pond,'song',0),null);
 }
 assert.equal(tendWick(start,0,pond,'dive',0)!.crossing!.score,undefined);
 const active=tendWick(start,0,pond,'song',0)!;
 assert.equal(active.flowers,0);
 assert.equal(tendWick(active,0,pond,'song',0),null);
 assert.equal(tendWick({...active,flowers:1},0,pond,'song',1),null);
 assert.equal(tendWick(active,0,{...pond,room:'workshop'},'north',1),null);
});
test('all 18 chart and song pairs can finish from every reachable position and bell sequence',()=>{
 const pairs=new Set<string>();
 let silent=0,positions=0;
 for(let dives=3;dives<6;dives++)for(let songs=0;songs<6;songs++){
  const g={...start,dives,songs,best:{1:10}};
  const score=nextSong(g);
  const first=tendWick(g,0,pond,'song',0)!;
  const key=first.crossing!.chart+'-'+score;
  pairs.add(key);
  const queue=[first],seen=new Set<string>();
  for(const item of queue){
   const c=item.crossing!;
   const id=c.at+'-'+c.bells;
   if(seen.has(id))continue;
   seen.add(id);positions++;
   for(const d of Object.keys(DIRECTIONS) as Direction[]){
    const moved=tendWick(item,0,pond,d,item.revision);
    if(!moved||!moved.diving)continue;
    const tile=stone(moved.crossing!.at,c.chart);
    const expected=score.split('').find(n=>!(c.bells&(1<<(Number(n)-1))));
    if('123'.includes(tile)&&tile!==expected){
     assert.equal(moved.crossing!.bells,c.bells);
     silent++;
    }
    queue.push(moved);
   }
   let saved:WickGarden=JSON.parse(JSON.stringify(item));
   let steps=0;
   while(saved.diving){
    const d=crossingHint(saved.crossing!);
    assert(d);
    const old=saved;
    saved=tendWick(old,0,pond,d,old.revision)!;
    assert(saved&&++steps<120);
    if(!saved.diving)assert.equal(tendWick(saved,0,pond,d,old.revision),null);
   }
   assert.equal(saved.songs,songs+1);
   assert.equal(saved.dives,dives+1);
   assert.equal(saved.songBest![key],saved.crossing!.steps);
   assert.deepEqual(saved.best,{1:10});
  }
 }
 assert.equal(pairs.size,18);
 assert(silent>0);
 console.log(positions+' recoverable song states across '+pairs.size+' combinations');
});
