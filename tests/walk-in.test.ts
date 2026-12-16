import assert from 'node:assert/strict';
import {test} from 'node:test';
import {walkable,routeTo,clearSegment} from '../src/game/world.ts';
import {coverOpacity,insideStall} from '../src/game/walk-in.ts';
import {COMMONS_SHELTERS} from '../src/game/town-expansion.ts';
import {marketTap,RUG_COUNTER,MARKET_SHELTER} from '../src/game/market-shelter.ts';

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

import {boards,refrain,PavilionHarmony,chorusKey,knowsChorus,pavilion,pavilionStep,PavilionSong,picnicStop,rememberChorus} from '../src/game/pond-pavilion.ts';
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
test('harmony rings once per occupied board and ignores muted or distant neighbors',()=>{
 const harmony=new PavilionHarmony();
 const neighbor=(id:string,i:number,room='square')=>({id,room,position:boards[i]!});
 const group=[neighbor('fern',0),neighbor('pip',0),neighbor('reed',2),neighbor('ash',1,'trail')];
 const mute=(id:string)=>id==='reed';
 for(const dt of [500,70,70])assert.equal(harmony.tick(group,mute,dt),0);
 assert.equal(harmony.tick(group,mute,10),1);
 assert.equal(harmony.tick(group.slice(1),mute,60),0);
 assert.equal(harmony.held,1);
 for(let i=0;i<3;i++)assert.equal(harmony.tick(group,undefined,70),0);
 assert.equal(harmony.tick(group,undefined,10),4);
 assert.equal(harmony.held,5);
 harmony.tick([],undefined,60);
 assert.equal(harmony.held,0);
 harmony.reset();
 assert.equal(harmony.tick(group,mute,Infinity),0);
});

test('the road behind Nell stays walkable for anyone outside her stall',()=>{
 const loom={x:86.45,y:22.35},nell={x:89,y:22.35};
 for(const target of [loom,nell]){
  assert.equal(marketTap(MARKET_SHELTER.point,target),undefined);
  assert.equal(marketTap({x:89,y:21},target),undefined);
 }
 assert.equal(marketTap(RUG_COUNTER.point,loom),'loom');
 assert.equal(marketTap(RUG_COUNTER.point,nell),'nell');
 assert.equal(marketTap(RUG_COUNTER.point,{x:89,y:25}),undefined);
});

import {Hoofprints,shepherd,chooseCompany,befriend,shepherdKey} from '../src/game/bell-companion.ts';
import {cupKey,tuneKey} from '../src/game/second-cup.ts';
import {springKey} from '../src/game/willow-spring.ts';
import {ramKey} from '../src/game/hydraulic-ram.ts';

test('A four-note door song is independent of the pond chorus and accepts repeated notes only on stepping off',()=>{
 const song=new PavilionSong();
 const tap=(i:number)=>{
  for(let j=0;j<6;j++){
   const note=song.tick(boards[i],65);
   if(note)return note;
  }
 };
 assert.equal(song.call('2210'),false);
 song.tick(picnicStop.point,35);
 assert.equal(song.call('2224'),false);
 assert.equal(song.call('2210'),true);
 assert.equal(tap(0)?.hit,false);
 assert.equal(tap(2)?.hit,true);assert.equal(tap(2),undefined);
 song.tick(picnicStop.point,55);
 assert.equal(tap(2)?.hit,true);assert.equal(tap(1)?.hit,true);
 assert.equal(tap(0)?.finished,true);assert.equal(song.played,4);
 song.leave();assert.equal(song.custom,'');assert.equal(song.next,refrain[0]);
});
test('Calling Hydraulic needs a freed ram and the current tune. Nothing can quietly overwrite a newer choice',()=>{
 const data=new Map([[springKey,'flow'],[springKey+':roof','lantern'],[cupKey,'stamp'],[tuneKey,'1111']]);
 const s={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v);}};
 assert.equal(shepherd(s),null);s.setItem(ramKey,'free');
 assert.equal(shepherd(s),'ready');
 assert.equal(befriend(s,'1111',3),false);
 s.setItem(tuneKey,'1121');
 assert.equal(befriend(s,'1111',4),false);assert.equal(befriend(s,'1121',4),true);
 assert.equal(befriend(s,'1121',4),false);s.setItem(tuneKey,'quiet');
 assert.equal(chooseCompany(s,'walk'),true);assert.equal(chooseCompany(s,'walk'),false);
 assert.equal(chooseCompany(s,'pasture'),true);
 s.setItem(shepherdKey,'future');assert.equal(chooseCompany(s,'walk'),false);
 assert.equal(data.get(shepherdKey),'future');
});
test('A walking ram follows the corner, yields on reversal and never replays a warp',()=>{
 const h=new Hoofprints();
 for(let i=0;i<200;i++)h.trace({x:i*.08,y:4});
 assert.ok(h.length<=64);
 const p=h.trace({x:15.92,y:4.58})!;
 assert.ok(Math.abs(p.x-14.92)<.001);assert.equal(p.y,4);
 assert.equal(h.trace({x:15.92,y:4}),null);
 assert.equal(h.trace({x:80,y:4}),null);assert.equal(h.length,1);
});
