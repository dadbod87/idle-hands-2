import assert from 'node:assert/strict';
import {test} from 'node:test';
import {binTag,binClarity} from '../src/art/depot-plates.ts';

test('only a small correction keeps a depot label inside the camera',()=>{
 assert.equal(binTag(100,52,74,180),104);
 assert.equal(binTag(100,52,50,127),97);
 assert.equal(binTag(100,52,81,200),null);
 assert.equal(binTag(100,52,10,109),null);
 assert.equal(binTag(100,52,40,160),100);
});
test('the player can walk through a sign without disappearing',()=>{
 for(let y=-22;y<=66;y++)assert.equal(binClarity(0,y,24),.18);
 assert.equal(binClarity(0,-36,24),1);
 assert.equal(binClarity(0,80,24),1);
 assert.equal(binClarity(50,0,24),1);
});
