import {test} from 'node:test';
import assert from 'node:assert/strict';
import {footworkEntries} from '../src/ui/footwork-guide.ts';
import {canStand,routeTo,worlds,WORKSHOP_FRONT} from '../src/game/world.ts';
import {inHollow} from '../src/game/briar-hollow.ts';
import {HOLLOW_START,INKWOOD_BRIAR_PATH} from '../src/game/briar-hollow-room.ts';
import {PUMPWORKS_ENTRY,PUMPWORKS_DOOR} from '../src/game/pumpworks-room.ts';
import {hopperNotices} from '../src/game/pumpworks-chase.ts';
import {nearStorm} from '../src/game/stormhart.ts';

const access={room:'square' as const,shared:true,company:true,bridge:true,pumpworks:true,won:false};
test('field guide offers available practice without revealing a locked fight as playable',()=>{
 const stops=(options:Parameters<typeof footworkEntries>[0])=>footworkEntries(options).map(e=>e.walk?.id);
 assert.deepEqual(stops({...access,company:false,shared:false,bridge:false}),['pumpworks-locker']);
 assert.deepEqual(stops({...access,company:false,bridge:false,pumpworks:false}),['bridge']);
 assert.deepEqual(stops(access),['briar-practice-post','pumpworks-locker','commons-meadow']);
 assert.match(footworkEntries({...access,won:true})[0].tip,/rematch/);
 for(const room of ['briar-hollow','pumpworks','garden','home'] as const)
  assert.ok(stops({...access,room}).every(id=>id===undefined));
});

test('destinations are reachable and stop short of combat, payment and reward actions',()=>{
 const gate=worlds.square.stops.find(s=>s.id==='trail-gate')!;
 assert.ok(routeTo('square',WORKSHOP_FRONT,gate.point).length);
 assert.ok(routeTo('trail',gate.arrival!,INKWOOD_BRIAR_PATH.point).length);
 assert.ok(routeTo('square',WORKSHOP_FRONT,PUMPWORKS_DOOR.point).length);
 for(const {walk} of [...footworkEntries(access),footworkEntries({...access,bridge:false})[0]]){
  assert.ok(walk);
  const {room,id}=walk;
  const stop=worlds[room].stops.find(s=>s.id===id)!;
  assert.ok(stop&&!stop.transition,id);
  const start=room==='pumpworks'?PUMPWORKS_ENTRY:room==='briar-hollow'?HOLLOW_START:WORKSHOP_FRONT;
  assert.ok(canStand(room,stop.point,worlds[room]),id);
  const steps=routeTo(room,start,stop.point,worlds[room]);
  assert.ok(steps.length,id);
  if(room==='briar-hollow')assert.ok(!steps.some(inHollow));
  if(room==='pumpworks')assert.ok(!steps.some(p=>hopperNotices(p)));
  if(id==='commons-meadow')assert.ok(nearStorm({room,position:stop.point}));
 }
});

test('solo practice routes to the sign for consent after Pip opens Inkwood',()=>{
 const solo={...access,shared:false,company:false,pumpworks:false};
 assert.deepEqual(footworkEntries({...solo,bridge:false}),[]);
 const [entry]=footworkEntries(solo);
 assert.equal(entry.walk?.room,'trail');
 assert.equal(entry.walk?.id,INKWOOD_BRIAR_PATH.id);
 const [appeal]=footworkEntries({...solo,room:'briar-hollow',won:true});
 assert.match(appeal.tip,/rematch/);
 assert.equal(appeal.walk,undefined);
});
