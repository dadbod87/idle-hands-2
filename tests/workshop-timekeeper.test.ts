import assert from 'node:assert/strict';
import {test} from 'node:test';
import {clockHands} from '../src/game/workshop-timekeeper.ts';

test('workshop clock keeps an analog dial on five-minute town-time steps',()=>{
 assert.deepEqual(clockHands(0),clockHands(720));
 assert.deepEqual(clockHands(180),clockHands(184));
 assert.notDeepEqual(clockHands(184),clockHands(185));
 const three=clockHands(180);
 assert.equal(three.hour.x,7);
 assert.ok(Math.abs(three.hour.y)<1e-10);
 assert.equal(three.minute.y,-11);
});
