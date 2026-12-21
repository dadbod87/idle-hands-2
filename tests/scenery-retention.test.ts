import {test} from 'node:test';
import assert from 'node:assert/strict';
import {SceneryRetention} from '../src/game/scenery-retention.ts';

test('turning back across the outer radius buys a fresh grace period',()=>{
 const group=new SceneryRetention({x:0,y:0},5);
 const near={x:3,y:4},far={x:3,y:4.1};
 assert.ok(!group.due(0,false,far,true));
 assert.ok(!group.due(5999,false,near,true));
 assert.ok(!group.due(6001,false,far,true));
 assert.ok(group.due(12001,false,far,true));
 assert.ok(!group.due(60000,false,far,false));
 assert.ok(!group.due(61000,false,far,true));
});

test('never evict a displayed layer or age an absent layer across a room load',()=>{
 const group=new SceneryRetention({x:25.5,y:12.25},9);
 const far={x:70,y:20};
 assert.ok(!group.due(0,false,far,true));
 assert.ok(!group.due(9000,true,undefined,true));
 assert.ok(!group.due(9900,false,undefined,true));
 assert.ok(!group.due(16000,false,undefined,false));
 assert.ok(!group.due(33000,false,undefined,true));
 assert.ok(!group.due(34000,false,{x:NaN,y:6},true));
 assert.ok(!group.due(50000,false,undefined,true));
 assert.ok(group.due(56000,false,undefined,true));
});
