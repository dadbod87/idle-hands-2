import assert from 'node:assert/strict';
import {test} from 'node:test';
import {hartAnchor,meadowCue,meadowSignal,reflections,townLight,surfaceLight} from '../src/art/storm-weather.ts';
import {paintWater,paintStorm} from '../src/phaser/StormScenery.ts';
import {ABANDON,BEAT} from '../src/game/stormhart.ts';
import {COMMONS_PONDS} from '../src/game/town-expansion.ts';

test('weather stays per scene and reflections stay inside each pond',()=>{
 const scene={},outside={};
 townLight(scene,1,true);
 assert.equal(surfaceLight(outside).rain,false);
 for(const [x,y,w,h] of COMMONS_PONDS){
  for(let ms=0;ms<60000;ms+=100){
   const rows=reflections(ms,x,y,w,h,surfaceLight(scene));
   assert.equal(rows.length,12);
   for(const r of rows){
    assert(r.x>x*32&&r.x+r.width<(x+w)*32);
    assert(r.y>y*32&&r.y<(y+h)*32);
    assert(r.alpha>0&&r.alpha<1);
   }
  }
 }
 const trace=[];
 const ink=new Proxy({}, {get:(_,name)=>(...args)=>{assert(args.every(Number.isFinite));trace.push(name);return ink;}});
 paintWater(ink,700,0,scene);
 assert.equal(trace.length,0);
 paintWater(ink,700,3,scene);
 assert.equal(trace.filter(x=>x==='strokeEllipse').length,22);
 trace.length=0;
 paintWater(ink,700,1,outside);
 assert.equal(trace.filter(x=>x==='strokeEllipse').length,0);
 assert.equal(trace.filter(x=>x==='lineBetween').length,12);
 trace.length=0;
 paintStorm(ink,'none',0);assert.equal(trace.length,0);
 paintStorm(ink,'surge',0);assert.equal(trace.filter(x=>x==='lineBetween').length,49); // 24 fork segments and 25 rain streaks
});
test('storm beacon warns one beat ahead, expires, and ignores older updates',()=>{
 const start=100_000;
 meadowSignal({clock:start,version:4,fight:{start,last:start},restUntil:0},0);
 assert.equal(meadowCue(0),'clear');
 assert.equal(meadowCue(BEAT),'warning');
 assert.equal(meadowCue(2*BEAT),'surge');
 assert.equal(meadowCue(3*BEAT),'clear');
 assert.equal(meadowCue(ABANDON),'waiting');
 meadowSignal({version:5,clock:start,restUntil:start+3000},0);
 meadowSignal({version:4,clock:start,restUntil:0},0);
 assert.equal(meadowCue(2999),'calm');
 assert.equal(meadowCue(3000),'waiting');
});

import {StormExchange} from '../src/phaser/StormExchange.ts';
import {castInMeadow} from '../src/art/storm-weather.ts';

test('distinct meadow casts, incoming numbers, reduced motion and lethal strikes',()=>{
 const trace=[],labels=[],player={x:5,y:9};
 const ink=new Proxy({}, {get:(_,key)=>()=>{trace.push(key);return ink}});
 const scene={add:{graphics:()=>ink,text(){
  const label={setDepth(){return this},setOrigin(){return this},setColor(){return this},setPosition(){return this},
   setVisible(v){this.visible=v;return this},setText(t){this.text=t;return this}};
  labels.push(label);return label;
 }}};
 const effect=new StormExchange(scene);
 for(const [move,change,shape] of [['spark',-12,'lineBetween'],['echo',-6,'strokeEllipse'],['shelter',12,'fillEllipse']]){
  castInMeadow({move,change,dealt:4,start:0,won:false,surge:false});
  trace.length=0;
  effect.draw(player,true,hartAnchor(0),480);
  assert.ok(trace.includes(shape));
  assert.equal(labels[0].text,'−4');
  assert.equal(labels[1].visible,false);
  effect.draw(player,true,hartAnchor(0),1000);
  assert.ok(trace.includes('strokePath'));
  assert.equal(labels[1].text,change>0?'Blocked +12':'−'+Math.abs(change)+' HP');
  trace.length=0;
  effect.draw(player,false,hartAnchor(0),1100);
  assert.deepEqual(trace,['clear','clear']); // Foreground effects and ground marker.
  assert.equal(labels[1].visible,true);
  effect.draw(player,false,hartAnchor(0),1800);
  assert.ok(labels.every(l=>!l.visible));
 }
 castInMeadow({move:'spark',change:0,dealt:2,start:0,won:true,surge:false});
 effect.draw(player,true,hartAnchor(0),1000);
 assert.equal(labels[1].visible,false);
});

import {showMeadowLoot,meadowLoot} from '../src/art/storm-weather.ts';
test('personal drops wait for impact, display in reduced motion and clear automatically',()=>{
 const labels=[],trace=[];
 const ink=new Proxy({}, {get:(_,name)=>(...args)=>{assert(args.every(Number.isFinite));trace.push(name);return ink;}});
 const scene={add:{graphics:()=>ink,text(){
  const label={setDepth(){return this},setOrigin(){return this},setColor(){return this},setPosition(){return this},
   setVisible(v){this.visible=v;return this},setText(t){this.text=t;return this}};
  labels.push(label);return label;
 }}};
 const effect=new StormExchange(scene),player={x:101,y:80};
 showMeadowLoot({start:5000,rare:true,seal:true});
 assert.equal(meadowLoot(5549),undefined);
 effect.draw(player,true,hartAnchor(0),5700);
 assert.ok(trace.includes('fillTriangle')&&trace.includes('strokeCircle'));
 effect.draw(player,false,hartAnchor(0),6700);
 assert.equal(labels[2].text,'Rare prism saved');
 assert.equal(labels[2].visible,true);
 effect.draw(player,false,hartAnchor(0),8350);
 assert.ok(labels.every(l=>!l.visible));
});
