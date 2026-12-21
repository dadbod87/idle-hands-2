import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorkshop} from '../src/game/live-workshop.ts';
import {acceptsGuest,hostDeed,nextGuest,signedRooms,visitors} from '../src/game/open-house.ts';
import {roomDesigns} from '../src/game/room-plans.ts';

test('first invitation uses starter pieces and only previews the visit',()=>{
 const state=createWorkshop(1000);
 const before=structuredClone(state);
 assert.deepEqual(nextGuest(state,[]),{index:0,craft:0,moves:5,matched:1});
 assert.equal(acceptsGuest(state,0),false);
 assert.deepEqual(state,before);
 const restored=signedRooms(state,()=>true);
 assert.deepEqual(restored,[true,false,false,false,false,false]);
 assert.equal(nextGuest(state,restored)?.index,1);
 assert.equal(hostDeed(restored).earned,false);
});

test('all six furnished rooms offer the ready visit first and skip recorded guests',()=>{
 const state=createWorkshop(1000);
 assert.equal(visitors.length,roomDesigns.length);
 for(const design of roomDesigns)for(const p of Object.values(design.layout))if(p)state.owned[p]=1;
 for(const [i,design] of roomDesigns.entries()){
  state.placements={...design.layout};
  assert.equal(acceptsGuest(state,i),true);
  assert.deepEqual(nextGuest(state,[]),{index:i,craft:0,moves:0,matched:6});
  for(let mask=0;mask<64;mask++){
   const signed=signedRooms(state,n=>!!(mask&(1<<n)));
   const suggestion=nextGuest(state,signed);
   if(mask===63){
    assert.equal(suggestion,undefined);
    assert.equal(hostDeed(signed).earned,true);
   }else{
    assert.ok(suggestion);
    assert.equal(signed[suggestion.index],false);
    if(!signed[i])assert.equal(suggestion.index,i);
   }
  }
 }
});

import {tableTalk} from '../src/game/table-talk.ts';
test('both courses of the fifteen table conversations need both signatures, in either seating order',()=>{
 const lines=new Set<string>();
 for(let mask=0;mask<64;mask++){
  const signed=visitors.map((_,i)=>!!(mask&(1<<i)));
  for(let a=0;a<visitors.length;a++)for(let b=0;b<visitors.length;b++){
   for(const course of [1,2] as const){
    const talk=tableTalk(signed,a,b,course);
    if(a===b||!signed[a]||!signed[b]){assert.equal(talk,undefined);continue;}
    assert.ok(talk);
    assert.deepEqual(talk,tableTalk(signed,b,a,course));
    assert.deepEqual(talk.map(t=>t.name),[visitors[Math.min(a,b)][0],visitors[Math.max(a,b)][0]]);
    lines.add(talk[1].line);
   }
  }
 }
 assert.equal(lines.size,30);
});

import {guestSeal} from '../src/art/guest-seals.ts';
test('each supper guest has their own self-contained seal',()=>{
 const seals=visitors.map((_,seat)=>guestSeal(seat));
 assert.equal(new Set(seals).size,visitors.length);
 for(const svg of seals)assert.doesNotMatch(svg,/<image|<script|href=|foreignObject/i);
 assert.throws(()=>guestSeal(visitors.length),RangeError);
});
