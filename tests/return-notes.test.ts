import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gardenNote,inkwoodNote} from '../src/game/return-notes.ts';
import {createGarden,applyGarden} from '../src/game/garden.ts';
import type {ParcelMark} from '../src/game/unclaimed-parcel.ts';

test('a returning gardener finds the first harvestable bed without changing its saved deadline',()=>{
 const fresh=createGarden(0);
 const first=applyGarden(fresh,{action:'plant',bed:0,crop:'marigold'},0);
 const next=applyGarden(first.state,{action:'plant',bed:2,crop:'radish'},5);
 assert(first.ok&&next.ok);
 const beds=structuredClone(next.state);
 const reveal=gardenNote(next.state,6,false);
 assert.equal(reveal.watch?.bed,2);
 assert.equal(reveal.watch?.readyAt,300005);
 assert.match(gardenNote(next.state,300005,false).text,/Bed 3 · Radish ready/);
 assert.deepEqual(next.state,beds);
 assert.match(gardenNote(fresh,0,false).text,/five minutes/);
});
test('Inkwood keeps the missing clue after either approach and points a signed receipt toward Echo Cleft',()=>{
 const marks=new Set<ParcelMark>(['pass','lookout']);
 assert.match(inkwoodNote(marks),/stump/);
 marks.delete('lookout');marks.add('trailhead');
 assert.match(inkwoodNote(marks),/bird sign/);
 marks.add('lookout');
 assert.match(inkwoodNote(marks),/old sign/);
 marks.add('delivered');
 assert.match(inkwoodNote(marks),/Pip/);
 marks.add('receipt');
 assert.match(inkwoodNote(marks),/Echo Cleft/);
 marks.add('plate');
 assert.match(inkwoodNote(marks),/Moonpool/);
});

test('the wren points to available harvests before admired plants and leaves full stacks alone',async()=>{
 const {wrenPerch}=await import('../src/game/garden-visitor.ts');
 const g=createGarden(0);
 assert.deepEqual(wrenPerch(g,1),{bed:1,ready:false});
 g.beds[0]={plantedAt:0,crop:'radish',readyAt:300000,cared:false};
 g.beds[2]={plantedAt:0,crop:'marigold',readyAt:14400000,cared:true};
 assert.deepEqual(wrenPerch(g,100),{bed:2,ready:false});
 assert.deepEqual(wrenPerch(g,300000),{bed:0,ready:true});
 g.produce.radish=12;
 assert.deepEqual(wrenPerch(g,300000),{bed:2,ready:false});
});

test('a returning weaver gets the next useful step and never skips the receipt or bells',()=>{
 const marks=new Set<ParcelMark>(['pass','lookout','trailhead','delivered']);
 const fine={quality:2,state:'worn'} as const;
 assert.match(inkwoodNote(marks,true,fine),/Return to Pip/);
 marks.add('receipt');
 assert.match(inkwoodNote(marks,true),/Nell/);
 assert.match(inkwoodNote(marks,true,{quality:1,state:'worn'}),/eight moves/);
 assert.match(inkwoodNote(marks,true,{quality:2,state:'stored'}),/Bag → Gear/);
 assert.match(inkwoodNote(marks,true,fine),/bells/);
 marks.add('plate');
 assert.match(inkwoodNote(marks,true,fine),/one pinch/);
});

import {adaAdvice} from '../src/game/ada.ts';
test('Ada recognizes a first harvest, a full basket and an assembled marker without spending produce',()=>{
 const fresh=createGarden(0);
 const plant=applyGarden(fresh,{action:'plant',bed:0,crop:'radish'},0);
 assert(plant.ok);
 assert.match(adaAdvice(plant.state,100).line,/while it grows/);
 assert.equal(adaAdvice(plant.state,300000).route,'beds');
 const picked=applyGarden(plant.state,{action:'harvest',bed:0},300000);
 assert(picked.ok);
 const copy=structuredClone(picked.state);
 assert.match(adaAdvice(picked.state,300000).line,/Sprout Scout/);
 assert.equal(adaAdvice(picked.state,300000).route,'cafe');
 assert.deepEqual(picked.state,copy);
 const full={...plant.state,produce:{radish:12,marigold:0}};
 assert.equal(adaAdvice(full,300000).route,'cafe');
 const errand={accepted:true,assembled:false,pieces:['forked','striped','notched'] as typeof fresh.errand.pieces};
 assert.match(adaAdvice({...copy,errand},300000).line,/Assemble/);
 assert.match(adaAdvice({...fresh,errand:{...errand,assembled:true}},0).line,/inspector/);
});
test('a cut marigold points to a usable reward according to town rights',()=>{
 const state=createGarden(0);
 state.produce.marigold=1;
 for(const use of ['print','locked','trellis'] as const){
  const advice=adaAdvice(state,0,use);
  assert.equal(advice.route,use==='locked'?undefined:use);
  assert.match(gardenNote(state,0,false,use).text,use==='print'?/print/:use==='locked'?/First Pressing/:/trellis/);
 }
 assert.equal(state.produce.marigold,1);
});
