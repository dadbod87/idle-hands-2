import assert from 'node:assert/strict';
import {LOWER_ENEMIES} from '../../src/game/lower-pumpworks.ts';
import {armor,armorContact,impacts} from './armor-model.mjs';

assert.equal(impacts.glancing,LOWER_ENEMIES.mite.damage);
assert.equal(impacts.heavy,LOWER_ENEMIES.collector.damage);
const [jerkin,plate]=armor;
assert.deepEqual(armorContact(jerkin,'glancing'),{damage:1,wear:1});
assert.deepEqual(armorContact(plate,'glancing'),{damage:1,wear:2});
assert.deepEqual(armorContact(jerkin,'heavy'),{damage:2,wear:3});
assert.deepEqual(armorContact(plate,'heavy'),{damage:1,wear:4});
const results=armor.map(item=>{
 const bite=armorContact(item,'glancing');
 const slam=armorContact(item,'heavy');
 return {armor:item.name,bitesUntilBroken:Math.ceil(item.condition/bite.wear),
  slamsUntilBroken:Math.ceil(item.condition/slam.wear),slamsUntilFallAtEightHealth:Math.ceil(8/slam.damage)};
});
console.table(results);
