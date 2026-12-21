import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BEACH,CALL_MS,ShoreGreetings,beachApproach,onSignalBeach,MARKS,QUAY_ENTRY,QUAY_FORK,QUAY_ROAD,QUAY_WORLD,STEPS,TIDE_MARKS,tideMarks} from '../src/game/quay.ts';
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

test('The shore visitor waits for a different resident, an unexpired call and both sets of feet',()=>{
 const g=new ShoreGreetings();
 const both=new Set(['a','b']),justB=new Set(['b']);
 assert.equal(g.wave('a',0,both),undefined);
 assert.equal(g.wave('a',20,both),undefined);
 assert.equal(g.wave('b',30,justB),undefined);
 g.leave('b');
 assert.equal(g.wave('a',50,both),undefined);
 assert.equal(g.wave('b',50+CALL_MS,both),undefined);
 assert.equal(g.wave('a',50+CALL_MS*2-1,both),'b');
 assert.equal(g.wave('b',50+CALL_MS*2,both),undefined);
 g.leave('b');
 assert.equal(g.wave('a',50+CALL_MS*2+1,both),undefined);
});

test('A signal beach approach finishes beside a friend and stays on dry sand',()=>{
 const peer={id:'a',room:'quay',position:BEACH.point};
 const second=beachApproach('b',[peer])!;
 assert.ok(onSignalBeach(second));
 assert.ok(canStand('quay',second));
 assert.ok(Math.abs(second.x-peer.position.x)>1);
 assert.equal(beachApproach('b',[{...peer,room:'square'}]),undefined);
 const game=new Session();
 game.enter('quay',QUAY_ENTRY);
 assert.ok(game.approach(BEACH.id));
 for(let i=0;i<300&&game.snapshot().walking;i++){
  game.shareBeach('b',[peer]);game.tick(40);
 }
 assert.deepEqual(game.position,second);
 assert.equal(game.takeArrival()?.id,BEACH.id);
});

test('The long Mossbank walk never clips the flume between movement packets',()=>{
 const a={x:30,y:23},b={x:38,y:20};
 assert.equal(clearSegment('mossbank',a,b),false);
 assert.equal(clearSegment('mossbank',b,a),false);
 for(const [start,finish] of [[MOSSBANK_ENTRY,QUAY_FORK],[QUAY_FORK,MOSSBANK_ENTRY]]){
  let from=start;
  const route=routeTo('mossbank',from,finish);
  assert.deepEqual(route.at(-1),finish);
  for(const to of route){
   for(let i=0;i<=10000;i++){
    const t=i/10000;
    assert(canStand('mossbank',{x:from.x+(to.x-from.x)*t,y:from.y+(to.y-from.y)*t}));
   }
   from=to;
  }
 }
});
