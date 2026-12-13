import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {renderCrossing} from '../src/audio/crossing-score.ts';
import {SCORE_FRAMES} from '../src/audio/score.ts';
import {audioMetrics,wav} from '../src/design/audio-sketch.ts';

test('the ferry master is reproducible and both tracks have headroom and silent seams',()=>{
 for(const combat of [false,true]){
  const track=renderCrossing(combat),metrics=audioMetrics(track);
  assert.equal(metrics.frames,combat?SCORE_FRAMES.battle:793800);
  assert(metrics.rms>.012&&metrics.rms<.03);
  assert(metrics.peak<.15&&metrics.maximumAdjacentDelta<.035);
  assert.equal(metrics.first,0);
  assert.equal(metrics.last,0);
  if(!combat)assert.deepEqual(readFileSync('public/audio/ferry/Last-Ferry.wav'),Buffer.from(wav(track)));
 }
});

test('opening waits for a gesture, lowers music during speech and respects mute on reload',async()=>{
 const script=readFileSync('public/audio/ferry/overture.js','utf8');
 const saved=new Map();
 function visit(){
  const handlers:Record<string,Function>={};
  const control={onclick:()=>{},setAttribute:()=>{}};
  const theme={paused:true,volume:1,async play(){this.paused=false;},pause(){this.paused=true;}};
  const document={hidden:false,body:{classList:{toggle(){}}},addEventListener:(e:string,f:Function)=>handlers[e]=f,
   getElementById:(id:string)=>id==='overture'?theme:control};
  let time=0;
  runInNewContext(script,{document,window:document,
   localStorage:{getItem:(k:string)=>saved.get(k)??null,setItem:(k:string,v:string)=>saved.set(k,v)},
   cancelAnimationFrame(){},requestAnimationFrame(f:Function){time+=600;f();},performance:{now:()=>time}});
  return {control,theme,handlers,document};
 }
 const a=visit();
 assert(a.theme.paused);
 a.handlers.click({isTrusted:false});
 assert(a.theme.paused);
 a.handlers.pointerdown({isTrusted:true});
 await Promise.resolve();
 assert(!a.theme.paused);
 a.handlers['ih2-narrating']({detail:false});
 const full=a.theme.volume;
 assert(full>.3);
 a.handlers['ih2-narrating']({detail:true});
 assert(a.theme.volume<full/3);
 a.handlers['ih2-narrating']({detail:false});
 assert.equal(a.theme.volume,full);
 a.control.onclick();
 assert(a.theme.paused);
 const b=visit();
 b.handlers.keydown({isTrusted:true});
 assert(b.theme.paused);
 b.control.onclick();
 assert(!b.theme.paused);
 b.document.hidden=true;b.handlers.visibilitychange();
 assert(b.theme.paused);
});

import {scoreJourney} from '../src/audio/score.ts';
test('combat holds through a short gap, then returns to the local score and respects door changes',()=>{
 const trip=scoreJourney('square');
 assert.equal(trip.score,'town');
 trip.move('square',{x:100,y:40});
 assert.equal(trip.score,'orchard');
 trip.move('pumpworks');
 assert.equal(trip.score,'pumpworks');
 trip.combat(true,400);
 trip.move('pumpworks');
 assert.equal(trip.score,'battle');
 trip.combat(false,2799);
 assert.equal(trip.score,'battle');
 trip.combat(false,2800);
 assert.equal(trip.score,'pumpworks');
 trip.combat(true,3300);
 trip.move('briar-hollow');
 assert.equal(trip.score,'woodland');
 trip.combat(true,3400);
 assert.equal(trip.score,'battle');
 trip.move('mossbank');
 trip.combat(false,3500);
 assert.equal(trip.score,'mossbank');
});
