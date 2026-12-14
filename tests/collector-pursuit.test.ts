import {test} from 'node:test';
import assert from 'node:assert/strict';
import {advanceLowerEnemy,distance,insideTerritory,LOWER_ENEMIES,type LowerEnemy} from '../src/game/lower-pumpworks.ts';

const config=LOWER_ENEMIES.collector;
const boss:LowerEnemy={id:'collector',position:config.origin,health:16,maxHealth:16,phase:'chase',until:0,warning:null};
const target={x:39,y:11};
test('the Collector cuts across a circling runner at its usual speed and can be wrong-footed',()=>{
 const pursue=(y:number)=>advanceLowerEnemy(boss,target,100,.1,0,{x:39,y});
 const south=pursue(10.5),north=pursue(11.5);
 assert.ok(south.position.y>11&&north.position.y<11);
 for(const side of [north,south]){
  assert.ok(Math.abs(distance(boss.position,side.position)-config.chaseSpeed*.1)<1e-8);
  assert.ok(insideTerritory('collector',side.position));
 }
 const straight=advanceLowerEnemy(boss,target,100,.1,0);
 assert.deepEqual(pursue(11),straight);
 assert.deepEqual(pursue(8),straight);
 assert.deepEqual(advanceLowerEnemy(boss,target,100,.1,0,{x:39.5,y:11}),straight);
});
test('neither a lunge nor pressure leads or retargets a locked warning',()=>{
 const feet={x:42,y:11};
 for(const beat of [0,1]){
  const locked=advanceLowerEnemy(boss,feet,100,.1,beat,{x:42,y:10.5});
  assert.equal(locked.phase,'windup');
  assert.deepEqual(locked.warning,beat?{kind:'pressure',from:config.origin}:{kind:'lunge',from:config.origin,target:feet});
  assert.equal(advanceLowerEnemy(locked,target,200,.1,beat,feet),locked);
 }
});
test('a lead beyond the chamber edge falls back to the runner rather than dragging the boss outside',()=>{
 const boundary={...boss,position:{x:44,y:6}};
 const feet={x:39,y:6};
 assert.deepEqual(advanceLowerEnemy(boundary,feet,200,.1,0,{x:39,y:6.4}),advanceLowerEnemy(boundary,feet,200,.1,0));
});
