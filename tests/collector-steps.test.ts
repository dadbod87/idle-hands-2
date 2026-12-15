import {test} from 'node:test';
import assert from 'node:assert/strict';
import {boilerPose} from '../src/phaser/Collector.ts';
import {collectorSteps} from '../src/art/collector-steps.ts';
import {insideTerritory,warningHits,LOWER_ENEMIES,type LowerWarning} from '../src/game/lower-pumpworks.ts';
import {LOWER_WORLDS} from '../src/game/lower-pumpworks-room.ts';
import {clearSegment} from '../src/game/world.ts';

test('floor arrows pick walkable safe points even beside the four walls',()=>{
 const {room,radius}=LOWER_ENEMIES.collector;
 for(const x of [34.1,42,50.9])for(const y of [6.1,12,18.4]){
  const from={x,y},target={x:x>42?x-2:x+2,y};
  for(const w of [{kind:'pressure',from},{kind:'lunge',from,target},{kind:'lunge',from,target:from}] as LowerWarning[]){
   const feet=w.kind==='lunge'?w.target:from;
   const steps=collectorSteps(w,feet);
   assert.ok(steps.length>0&&steps.length<=2);
   for(const to of steps){
    assert.ok(insideTerritory('collector',to));
    assert.ok(clearSegment(room,feet,to,LOWER_WORLDS[room]));
    assert.ok(!warningHits(to,w,radius));
    assert.deepEqual(collectorSteps(w,to),[]);
   }
  }
 }
});

test('the Collector alternates feet by distance and winds the dial up to impact',()=>{
 const duration=LOWER_ENEMIES.collector.windup;
 assert.deepEqual(boilerPose(0,duration+200,duration,false),{swing:0,load:0});
 assert.deepEqual(boilerPose(1.15/4,duration/2,duration,false),{swing:1,load:.5});
 assert.deepEqual(boilerPose(1.15*3/4,-50,duration,false),{swing:-1,load:1});
 assert.deepEqual(boilerPose(0,0,0,false),{swing:0,load:1});
 assert.deepEqual(boilerPose(.34,duration,duration,true),{swing:0,load:1});
});
