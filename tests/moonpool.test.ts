import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CAVE,CAVE_START,CAVE_EXIT,MOONPOOL,directions,lightKey,lit,postMoth,readMirrors,setPostMoth,turnMirror} from '../src/game/moonpool.ts';
import {Session} from '../src/game/session.ts';
import {canStand,routeTo} from '../src/game/world.ts';
function storage(){
 const values=new Map<string,string>();
 return {values,getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>values.set(k,v)};
}
test('Every pair of dial settings has only one way to light the lock',()=>{
 for(const west of directions)for(const east of directions){
  const store=storage();
  store.setItem(lightKey+'west',west);store.setItem(lightKey+'east',east);
  const solved=west==='east'&&east==='north';
  assert.equal(lit(readMirrors(store)),solved);
  assert.equal(setPostMoth(store,true),solved);
  assert.equal(postMoth(store),solved?'following':'waiting');
 }
});
test('Stamp stays earned if the mirrors move again, and rest never clears the letter',()=>{
 const store=storage();
 for(let i=0;i<3;i++)for(const side of ['east','west'] as const)assert.ok(turnMirror(store,side));
 assert.ok(setPostMoth(store,true));
 assert.ok(turnMirror(store,'west'));
 assert.equal(lit(readMirrors(store)),false);
 assert.ok(setPostMoth(store,false));
 assert.equal(postMoth(store),'resting');
 assert.ok(setPostMoth(store,true));
 assert.equal(postMoth(store),'following');
});
test('An unrecognized bearing and blocked storage do not erase a later save or grant Stamp',()=>{
 const store=storage();
 store.setItem(lightKey+'west','upstairs');
 assert.equal(turnMirror(store,'west'),false);
 assert.equal(store.getItem(lightKey+'west'),'upstairs');
 const denied={...store,getItem(){throw Error('blocked');}};
 assert.equal(turnMirror(denied,'west'),false);
 assert.equal(setPostMoth(denied,true),false);
 assert.equal(postMoth(denied),'waiting');
});
test('The moon pool is solid and every station connects around it to a safe exit, solo only',()=>{
 assert.equal(canStand(MOONPOOL,{x:13,y:8},CAVE),false);
 assert.equal(canStand(MOONPOOL,CAVE_START),false);
 assert.throws(()=>new Session().enter(MOONPOOL));
 const session=new Session(undefined,undefined,true);
 session.enter(MOONPOOL);
 for(const a of CAVE.stops)for(const b of CAVE.stops){
  if(a!==b)assert.ok(routeTo(MOONPOOL,a.point,b.point,CAVE).length,a.id+' to '+b.id);
 }
 session.enter('trail',CAVE_EXIT.arrival);
 assert.equal(session.nearby()?.id,'echo-cleft');
});

import {CAVE_CUES,caveSound} from '../src/audio/moonpool.ts';
import {scoreForRoom} from '../src/audio/score.ts';
import {effectChannel} from '../src/audio/world-sounds.ts';
test('Clockwork and moth cues use the activity mix and return quietly to silence',()=>{
 assert.equal(scoreForRoom(MOONPOOL),'woodland');
 for(const rate of [22050,44100,48000]){
  const lengths=new Set<number>();
  for(const cue of CAVE_CUES){
   assert.equal(effectChannel(cue),'activity');
   const wave=caveSound(cue,rate);
   assert.ok(wave.every(Number.isFinite));
   assert.ok(wave.every(value=>Math.abs(value)<.21));
   assert.ok(wave.some(value=>Math.abs(value)>.035));
   assert.ok(wave[0]===0&&wave.at(-1)===0);
   lengths.add(wave.length);
  }
  assert.equal(lengths.size,CAVE_CUES.length);
 }
});

import {blockedPerches,MothFlight} from '../src/phaser/Moonpool.ts';
test('Stamp flies above the hat on a turn, keeps the side on stairs and settles without motion',()=>{
 const flight=new MothFlight();
 assert.equal(flight.step('east',16,false).x,-42);
 for(let i=0;i<6;i++){
  const p=flight.step('west',60,false);
  if(Math.abs(p.x)<20)assert.ok(p.y<-85);
  assert.ok(p.y<=-65);
 }
 assert.equal(flight.step('north',16,false).x,42);
 const quiet={x:-42,y:-68,wings:1};
 assert.deepEqual(flight.step('east',16,true),quiet);
 assert.deepEqual(flight.step('south',50,true),quiet);
 assert.equal(flight.step('west',800,false).x,42);
});

import {HEARING_CUES} from '../src/audio/moonpool.ts';
test('duel cues have distinct lengths, bounded peaks and silent edges on the combat bus',()=>{
 for(const rate of [22050,44100,48000]){
  const lengths=new Set<number>();
  for(const cue of HEARING_CUES){
   assert.equal(effectChannel(cue),'combat');
   const wave=caveSound(cue,rate);
   assert.ok(wave.every(v=>Number.isFinite(v)&&Math.abs(v)<.21));
   assert.ok(wave.some(v=>Math.abs(v)>.035));
   assert.ok(wave[0]===0&&wave.at(-1)===0);
   lengths.add(wave.length);
  }
  assert.equal(lengths.size,HEARING_CUES.length);
 }
});

test('Stamp changes shoulders to leave visible captions clear and keeps the original preference',()=>{
 const sign={x:142,y:32,displayWidth:54,displayHeight:23,visible:true,alpha:1,originX:.5,originY:.5};
 const left={...sign,x:58};
 const flight=new MothFlight();
 const at=(...signs:typeof sign[])=>flight.step('north',16,true,blockedPerches(100,100,signs));
 assert.equal(at(sign).x,-42);
 assert.equal(at(left).x,42);
 assert.equal(at(left,sign).y,-98);
 assert.equal(at({...sign,visible:false}).x,42);
 assert.equal(at({...sign,alpha:.1}).x,42);
 assert.equal(at({...sign,y:105}).x,42);
 assert.equal(at(sign).x,-42);
 assert.equal(at().x,42);
});

test('Northbound Stamp begins the shoulder turn early enough to clear the bed label',()=>{
 const sign={x:371,y:386,displayWidth:115,displayHeight:23,visible:true,alpha:1,originX:.5,originY:.5};
 for(const delta of [16,33,50]){
  const flight=new MothFlight();
  for(let y=580;y>=400;y-=delta*.16){
   const pose=flight.step('north',delta,false,blockedPerches(288,y,[sign],'north'));
   assert.ok(288+pose.x+15<313.5||Math.abs(y+pose.y-sign.y)>26.5);
  }
 }
});
