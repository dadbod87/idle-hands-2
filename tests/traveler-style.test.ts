import {test} from 'node:test';
import assert from 'node:assert/strict';
import {STYLES,isDress,readOutfits,dressSet,outfitName} from '../src/game/traveler-style.ts';

test('all 1,000 looks validate and mixed styles have no class restriction',()=>{
 for(const head of STYLES)for(const coat of STYLES)for(const hand of STYLES){
  const look={head,coat,hand};
  assert.ok(isDress(look));
  assert.deepEqual(readOutfits([['resident',look]])?.get('resident'),look);
  if(head!==hand||coat!==head)assert.equal(outfitName(look),'Custom outfit');
 }
});
test('a cosmetic look carries no stats or unknown item handles',()=>{
 const look=dressSet('wizard');
 for(const bad of [{...look,attack:3},{...look,hand:'unknown'},null,{},[]])assert.equal(isDress(bad),false);
 assert.equal(readOutfits([['resident',look],['resident',look]]),undefined);
 assert.equal(readOutfits(Array.from({length:11},(_,i)=>[String(i),look])),undefined);
});

import {dip,dyeOf,DYES,sameDress,visibleDress,type Dye} from '../src/game/dye-tub.ts';
test('a dye belongs to one garment and comes back with that piece',()=>{
 const original=dressSet('wizard');
 const first=dip(dip(original,'head','bone'),'coat','rose');
 assert.equal(dyeOf(original,'head'),undefined);
 const change={...first,...dressSet('tide')};
 assert.equal(dyeOf(change,'head'),undefined);
 const second=dip(change,'coat','iris');
 assert.deepEqual(visibleDress(second).dyes,{'coat-tide':'iris'});
 const restored={...second,...original};
 assert.equal(dyeOf(restored,'head'),'bone');
 assert.equal(dyeOf(restored,'coat'),'rose');
 assert.deepEqual(visibleDress(restored),first);
 assert.equal(dyeOf(dip(restored,'coat'),'coat'),undefined);
 assert.equal(dyeOf(dip(restored,'coat'),'head'),'bone');
 assert.ok(sameDress(first,dip(dip(original,'coat','rose'),'head','bone')));
 assert.ok(!sameDress(restored,first));
});
test('only known dye colors and dyeable pieces can be saved',()=>{
 for(const style of STYLES)for(const slot of ['head','coat'] as const){
  for(const hue of Object.keys(DYES) as Dye[]){
   const d=dip(dressSet(style),slot,hue);
   assert.ok(isDress(d));
   assert.equal(dyeOf(d,slot),style==='plain'?undefined:hue);
  }
 }
 for(const dyes of [null,[],{'coat-none':'bone'},{'hand-sage':'rose'},{'head-wizard':'gold'},{'coat-wizard':'constructor'},{'head-plain':'soot'}]){
  assert.equal(isDress({...dressSet('sage'),dyes}),false);
 }
});

import {earnedDyes,canWearDyes} from '../src/game/dye-tub.ts';
test('rare recipes are permanent milestones and still checked for stored unworn items',()=>{
 assert.deepEqual(earnedDyes(false,2,2,2),[]);
 assert.deepEqual(earnedDyes(true,3,3,3),['kingfisher','aurora','gilt','pearl']);
 const aurora=dip(dressSet('wizard'),'coat','aurora');
 const stored={...aurora,...dressSet('plain')};
 assert.equal(canWearDyes(stored,earnedDyes(true,2,8,9)),false);
 assert.equal(canWearDyes(stored,earnedDyes(false,3,0,0)),true);
 assert.equal(canWearDyes(dip(dressSet('tide'),'head','rose'),[]),true);
});

import {pigmentStatus} from '../src/game/dye-tub.ts';
test('pigment progress uses the same personal thresholds as wardrobe permission',()=>{
 assert.deepEqual(pigmentStatus(1,2,0,1),{progress:{kingfisher:1,aurora:2,gilt:0,pearl:1},pigments:[]});
 assert.deepEqual(pigmentStatus(2,3,40,2),{progress:{kingfisher:2,aurora:3,gilt:3,pearl:2},pigments:['kingfisher','aurora','gilt']});
});
