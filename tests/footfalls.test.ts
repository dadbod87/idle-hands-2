import {test} from 'node:test';
import assert from 'node:assert/strict';
import {steps,Footfalls,renderStep} from '../src/audio/footfalls.ts';
import {cueLane,effectChannel} from '../src/audio/world-sounds.ts';
import {AUDIO_RATE} from '../src/design/audio-sketch.ts';

test('world distance alternates boots and skips stationary updates, teleports and room changes',()=>{
 const f=new Footfalls(),p={x:2,y:3};
 assert.equal(f.advance('trail',p,0),undefined);
 p.x+=.9;assert.equal(f.advance('trail',p,120),undefined);
 p.x+=.3;assert.equal(f.advance('trail',p,180),'leaf-right');
 assert.equal(f.advance('trail',p,350),undefined);
 p.y+=1.2;assert.equal(f.advance('trail',p,450),'leaf-left');
 p.x+=12;assert.equal(f.advance('trail',p,680),undefined);
 assert.equal(f.advance('moonpool',p,720),undefined);
 p.y+=1.2;assert.equal(f.advance('moonpool',p,990),'pool-right');
 p.y+=1.2;assert.equal(f.advance('moonpool',p,1000),undefined);
 assert.equal(f.advance('square',p,1210),undefined);
 assert.equal(f.advance('garden',p,1300),undefined);
 p.x+=1.2;assert.equal(f.advance('garden',p,1600),'soil-left');
});

test('surface sounds stay quiet and leave the activity and combat voices free',()=>{
 const sizes=new Set<number>();
 for(const step of steps){
  const wav=renderStep(step,AUDIO_RATE);
  assert.equal(effectChannel(step),'activity');
  for(const other of ['gather','equip','wax-crack','door'] as const)assert.notEqual(cueLane(step),cueLane(other));
  assert(wav.every(v=>Math.abs(v)<.1));
  assert(wav.some(v=>Math.abs(v)>.01));
  assert(Math.abs(wav[0])+Math.abs(wav.at(-1)!)===0);
  sizes.add(wav.length);
 }
 assert.equal(sizes.size,steps.length);
});

test('the Market Shelter opening and floorboards share a footprint, leaving resets stride',()=>{
 const f=new Footfalls(),walk=(y:number,t:number)=>f.advance('square',{x:89,y},t);
 assert.equal(walk(27,0),undefined);
 assert.equal(walk(26.4,120),undefined);
 assert.equal(walk(25.1,400),'board-right');
 assert.equal(walk(26.8,740),undefined);
 assert.equal(walk(26.2,900),undefined);
 assert.equal(walk(24.9,1200),'board-left');
});

test('walking through the square changes the sound without resetting stride or replaying a correction',()=>{
 const f=new Footfalls();
 let ms=0;
 const walk=(x:number,y:number)=>f.advance('square',{x,y},ms+=250);
 assert.equal(walk(18,25),undefined);
 assert.equal(walk(19.3,25),'stone-right');
 assert.equal(walk(40,44),undefined);
 assert.equal(walk(40,42.8),'needles-left');
 assert.equal(walk(40,44.1),'grass-right');
 assert.equal(walk(69,30),undefined);
 assert.equal(walk(69,31.3),'soil-left');
});

test('Inkwood footfalls meet the boards and the shallows at the painted edge',()=>{
 const deck=new Footfalls(),ford=new Footfalls();
 assert.equal(deck.advance('trail',{x:9,y:21.5},0),undefined);
 assert.equal(deck.advance('trail',{x:9,y:22.8},240),'board-right');
 assert.equal(deck.advance('trail',{x:9,y:24.1},480),'board-left');
 assert.equal(deck.advance('trail',{x:9,y:22.8},730),'board-right');
 assert.equal(deck.advance('trail',{x:9,y:21.5},960),'leaf-left');
 assert.equal(ford.advance('trail',{x:7,y:22},0),undefined);
 assert.equal(ford.advance('trail',{x:7,y:23.2},220),'leaf-right');
 assert.equal(ford.advance('trail',{x:7,y:24.5},450),'pool-left');
});

import {lampCrossing} from '../src/audio/lamp-crossing.ts';
test('a lamp answers a single bridge board through the activity mixer',()=>{
 const wav=lampCrossing(AUDIO_RATE);
 const board=renderStep('board-left',AUDIO_RATE);
 const start=Math.floor(.06*AUDIO_RATE);
 assert.deepEqual(wav.slice(0,start),board.slice(0,start));
 assert.equal(cueLane('lamp-crossing'),'activity');
 assert.ok(wav.slice(board.length).some(n=>Math.abs(n)>.002));
 assert.ok(wav.every(n=>Math.abs(n)<.15));
 assert.ok(Math.abs(wav.at(-1)!)<.0001);
});
test('workshop, house, hollow, valley and lower roads have quiet starts and distinct soles',()=>{
 for(const [room,sound] of [
  ['workshop','board'],['home','board'],['home-expanded','board'],['neighborhood','stone'],
  ['briar-hollow','grass'],['glasshouse','stone'],['mossbank','needles'],['hidden-valley','soil'],
  ['pumpworks','stone'],['pumpworks-depths','stone'],['pumpworks-sluice','pool'],
 ] as const){
  const f=new Footfalls();
  assert.equal(f.advance(room,{x:4,y:8},0),undefined);
  assert.equal(f.advance(room,{x:4,y:9.3},300),sound+'-right');
  assert.equal(f.advance(room,{x:4,y:9.3},600),undefined);
 }
});

test('walking off the orchard flags onto packed earth changes the next boot sound',()=>{
 const steps=new Footfalls();
 const walk=(x:number,y:number,ms:number)=>steps.advance('square',{x:91.5+x/32,y:26.5+y/32},ms);
 assert.equal(walk(116,45,0),undefined);
 assert.equal(walk(116,85,300),'stone-right');
 assert.equal(walk(114,129,600),'soil-left');
 assert.equal(walk(153,129,900),'grass-right');
 assert.equal(walk(99*32-92*32,22*32+25,1200),undefined);
 assert.equal(walk(7*32+40,22*32+25,1500),'stone-left');
});

test('Pumpworks footsteps change from dry tile to timber and from the wet bank to dry stone',()=>{
 const steps=new Footfalls();
 const step=(x:number,y:number,t:number)=>steps.advance('pumpworks',{x:x/32-.5,y:y/32-.5},t);
 assert.equal(step(181,380,0),undefined);
 assert.equal(step(220,380,300),'stone-right');
 assert.equal(step(259,380,600),'board-left');
 assert.equal(step(420,182,900),undefined);
 assert.equal(step(459,182,1200),'pool-right');
 assert.equal(step(498,182,1500),'stone-left');
});
