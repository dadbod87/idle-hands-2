import assert from 'node:assert/strict';
import {test} from 'node:test';
import {meadowCue,meadowSignal,reflections,townLight,surfaceLight} from '../src/art/storm-weather.ts';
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
 paintStorm(ink,'surge',0);assert.equal(trace.filter(x=>x==='lineBetween').length,24);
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
