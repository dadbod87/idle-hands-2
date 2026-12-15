import assert from 'node:assert/strict';
import {test} from 'node:test';
import {walkable,routeTo,clearSegment} from '../src/game/world.ts';
import {coverOpacity,insideStall} from '../src/game/walk-in.ts';
import {COMMONS_SHELTERS} from '../src/game/town-expansion.ts';
import {RUG_COUNTER,MARKET_SHELTER} from '../src/game/market-shelter.ts';

test('market threshold admits a resident while wings and back stay solid',()=>{
 const stall=COMMONS_SHELTERS[0];
 assert(insideStall(stall,RUG_COUNTER.point));
 assert(!insideStall(stall,MARKET_SHELTER.point));
 assert(clearSegment('square',MARKET_SHELTER.point,RUG_COUNTER.point));
 assert(!clearSegment('square',{x:89,y:22},RUG_COUNTER.point));
 assert(!walkable('square',{x:86,y:26}));
 assert(!walkable('square',{x:93,y:25}));
 const around=routeTo('square',{x:89,y:22},RUG_COUNTER.point);
 assert(around.length>1);
 assert.deepEqual(around.at(-1),RUG_COUNTER.point);
});
test('cutaway is viewer-specific and a quick reversal restores the roof',()=>{
 assert.equal(coverOpacity(1,true,true,0,true),0);
 const moving=coverOpacity(1,true,true,65,false);
 assert(moving>0&&moving<1);
 assert.equal(coverOpacity(moving,false,false,120,false),1);
 assert.equal(coverOpacity(1,false,true,160,false),.55);
});

import {boards,chorusKey,knowsChorus,pavilion,pavilionStep,PavilionSong,picnicStop,rememberChorus} from '../src/game/pond-pavilion.ts';
import {underCover} from '../src/audio/footfalls.ts';

test('pavilion opens the existing footprint, shares the covered audio zone and never shortcuts the counter',()=>{
 const lobby=picnicStop.point;
 assert.equal(insideStall(pavilion,lobby),true);
 assert.equal(underCover('square',lobby),true);
 assert.equal(underCover('square',{x:63.5,y:62}),false);
 assert(!clearSegment('square',{x:63.5,y:56},lobby));
 assert(clearSegment('square',{x:63.5,y:62},lobby));
 for(const b of boards){
  assert(clearSegment('square',lobby,b));
  assert.equal(pavilionStep(lobby,b),b);
  assert.equal(pavilionStep({x:65,y:62},b),lobby);
  assert.deepEqual(routeTo('square',{x:63,y:56},b).at(-1),b);
 }
 assert.deepEqual(pavilionStep(lobby,{x:63.6,y:61.4}),{x:63.5,y:61.3});
 assert.equal(pavilionStep(lobby,{x:62,y:62}),undefined);
});
test('a wrong note can be corrected, repeats and frame stalls cannot advance the tune',()=>{
 const song=new PavilionSong();
 const play=(i:number)=>{
  const p=boards[i]!;
  assert.equal(song.tick(p,1000),undefined);
  song.tick(p,70);
  return song.tick(p,70);
 };
 assert.equal(play(0)?.hit,false);
 assert.equal(play(2)?.hit,true);
 assert.equal(play(2),undefined);
 assert.equal(song.played,1);
 for(const i of [1,0,1,2])assert.equal(play(i)?.hit,true);
 assert.equal(song.next,undefined);
 assert.equal(play(1),undefined);
 song.tick({x:64,y:62},100);
 assert.equal(song.played,0);assert.equal(song.active,false);
});
test('the solo chorus is idempotent and foreign data is preserved',()=>{
 const map=new Map<string,string>();
 let writes=0;
 const s={getItem:(k:string)=>map.get(k)??null,setItem:(k:string,v:string)=>{map.set(k,v);writes++;}};
 assert.equal(knowsChorus(s),false);
 assert(rememberChorus(s)&&rememberChorus(s));
 assert.equal(writes,1);
 map.set(chorusKey,'v2');
 assert.equal(rememberChorus(s),false);assert.equal(map.get(chorusKey),'v2');
 assert.equal(rememberChorus({...s,getItem(){throw Error();}}),false);
});
