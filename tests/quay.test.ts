import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MARKS,QUAY_ENTRY,QUAY_FORK,QUAY_ROAD,QUAY_WORLD,STEPS,TIDE_MARKS,tideMarks} from '../src/game/quay.ts';
import {Session} from '../src/game/session.ts';
import {canStand,clearSegment,routeTo} from '../src/game/world.ts';
import {MOSSBANK_ENTRY} from '../src/game/mossbank-room.ts';
import {MOSSBANK_VALLEY_FRONT} from '../src/game/hidden-valley-room.ts';
import {canHearChat} from '../src/game/nearby-chat.ts';

test('The new branch leaves the solo coast separate and returns to the public fork',()=>{
 const shared=new Session(),solo=new Session(undefined,[],true);
 for(const finished of [false,true]){
  for(const s of [solo,shared]){
   s.enter('mossbank');s.setHiddenValleyRoad(finished);
   assert.equal(s.stops.includes(QUAY_ROAD),s===shared);
   assert.equal(s.stops.some(stop=>stop.transition==='hidden-valley'),finished);
  }
 }
 assert.ok(routeTo('mossbank',MOSSBANK_ENTRY,QUAY_FORK).length);
 assert.ok(routeTo('mossbank',MOSSBANK_VALLEY_FRONT,QUAY_FORK).length);
 assert.deepEqual(STEPS.arrival,QUAY_ROAD.point);
 assert.ok(canStand('quay',QUAY_ROAD.arrival));
 assert.ok(canHearChat({room:'quay',position:QUAY_ENTRY},{room:'quay',position:STEPS.point}));
 assert.ok(!canHearChat({room:'quay',position:QUAY_ENTRY},{room:'mossbank',position:QUAY_FORK}));
});

test('Both sides of the lamp shop stay open and all marks are reachable in any order',()=>{
 for(const y of [4.55,13.75])assert.ok(clearSegment('quay',{x:5,y},{x:26,y}));
 assert.ok(!canStand('quay',{x:4,y:16}));
 assert.ok(!canStand('quay',{x:16,y:10}));
 const s=new Session();
 for(const from of [QUAY_ENTRY,...QUAY_WORLD.stops.map(stop=>stop.point)]){
  assert.ok(canStand('quay',from));
  for(const stop of QUAY_WORLD.stops){
   if(from===stop.point)continue;
   s.enter('quay',from);
   const [x,y,w,h]=stop.doorArea!;
   assert.ok(s.point({x:x+w*.5-.5,y:y+h*.5-.5}),stop.name);
   for(let i=0;i<400&&s.snapshot().walking;i++)s.tick(40);
   assert.equal(s.takeArrival()?.id,stop.id,stop.name);
  }
 }
 assert.deepEqual(tideMarks(['mossbank-swatch-v1','quay-rope-v1','quay-rope-v1']),['rope']);
 assert.deepEqual(MARKS.map(mark=>TIDE_MARKS[mark].id),['quay-wall','quay-rope','quay-lamp']);
});
