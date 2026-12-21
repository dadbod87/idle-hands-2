import {test} from 'node:test';
import assert from 'node:assert/strict';
import {animals,findTrack,markSketch,readSketches,sightings,wildlifeKey} from '../src/game/inkwood-wildlife.ts';
import {parcelMarks} from '../src/game/unclaimed-parcel.ts';
import {bestiary} from '../src/game/inkwood-bestiary.ts';
import {lightKey} from '../src/game/moonpool.ts';

function fixture(){
 const data=new Map<string,string>();
 const store={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v)};
 const sign=()=>{for(const id of parcelMarks.slice(0,5))data.set('ih2:solo:unclaimed:v1:'+id,'1');};
 return {data,store,sign};
}
test('climate favors different wildlife without excluding a last missing page',()=>{
 const blank={active:null,pages:[]};
 assert.equal(findTrack(blank,{phase:'day',weather:'clear'},.5),'fox');
 assert.equal(findTrack(blank,{phase:'night',weather:'clear'},.5),'owl');
 assert.equal(findTrack(blank,{phase:'day',weather:'drizzle'},.5),'snail');
 for(const id of animals)for(const roll of [0,.5,.9999]){
  assert.equal(findTrack({active:null,pages:animals.filter(a=>a!==id)},{phase:'day',weather:'clear'},roll),id);
 }
});
test('only a signed receipt opens the survey and each observation requires a fresh lookout visit',()=>{
 const {store,sign}=fixture();
 assert.equal(readSketches(store),null);sign();
 for(const id of animals){
  const book=readSketches(store)!;
  assert.equal(markSketch(store,book,id,sightings[id].site),false);
  assert.equal(markSketch(store,book,id,'lookout'),true);
  assert.equal(markSketch(store,book,id,'lookout'),false);
  const active=readSketches(store)!;
  assert.equal(findTrack(active,{phase:'night',weather:'drizzle'},0),null);
  assert.equal(markSketch(store,active,id,sightings[id].site==='trailhead'?'old-sign':'trailhead'),false);
  assert.equal(markSketch(store,active,id,sightings[id].site),true);
  assert.equal(markSketch(store,active,id,sightings[id].site),false);
 }
 assert.deepEqual(readSketches(store),{active:null,pages:animals});
 assert.equal(findTrack(readSketches(store)!,{phase:'night',weather:'clear'},0),null);
});
test('denied writes and unrecognized sketchbooks leave earlier records intact',()=>{
 const {store,data,sign}=fixture();sign();
 const blank=readSketches(store)!;
 assert.equal(markSketch({...store,setItem(){throw Error();}},blank,'owl','lookout'),false);
 for(const value of ['bad','{}','{"active":"fox","pages":["fox"]}','{"active":null,"pages":["owl","owl"]}','{"active":"constructor","pages":[]}']){
  data.set(wildlifeKey,value);
  assert.equal(readSketches(store),null);
  assert.equal(markSketch(store,blank,'owl','lookout'),false);
  assert.equal(data.get(wildlifeKey),value);
 }
});


test('the bestiary derives six records without mutating the sketchbook or rolling new tracks',()=>{
 const {store,data,sign}=fixture();
 assert.equal(bestiary(store),null);
 sign();
 assert.equal(bestiary(store)?.count,1);
 data.set(wildlifeKey,JSON.stringify({active:'owl',pages:['snail','fox']}));
 const start=new Map(data);
 const entry=bestiary(store)!;
 assert.equal(entry.count,3);
 assert.equal(entry.leaves[2].seen,false);
 assert.match(entry.leaves[2].use,/these tracks/);
 assert.deepEqual(data,start);
 data.set(lightKey+'letter','1');
 assert.equal(bestiary(store)?.count,3);
 data.set('ih2:solo:unclaimed:v1:plate','1');
 assert.equal(bestiary(store)?.count,4);
 data.set(lightKey+'mica','1');
 assert.equal(bestiary(store)?.count,5);
 data.set(wildlifeKey,JSON.stringify({active:null,pages:animals}));
 assert.equal(bestiary(store)?.count,6);
 data.set(wildlifeKey,'broken');
 assert.equal(bestiary(store),null);
 assert.equal(data.get(wildlifeKey),'broken');
});

import {binding,bindingKey,sewLeaf,stitches,trailInk} from '../src/game/leaf-binding.ts';

test('binding copies one earned leaf and follows the actual next clue across reloads',()=>{
 const {store,data,sign}=fixture();
 assert.equal(binding(store),null);
 data.set('ih2:solo:briar:v1:won','1');
 assert.equal(sewLeaf(store,stitches),false);
 data.set('ih2:solo:briar:v1:print','1');
 assert.equal(binding(store),'loose');
 assert.equal(sewLeaf(store,stitches.slice(0,5)),false);
 assert.equal(sewLeaf(store,[...stitches].reverse()),false);
 assert.equal(sewLeaf({...store,setItem:()=>{throw Error('full');}},stitches),false);
 assert.equal(sewLeaf(store,stitches),true);
 assert.equal(sewLeaf(store,stitches),false);
 assert.equal(data.get('ih2:solo:briar:v1:print'),'1');
 assert.equal(trailInk(store),'home');
 for(const [i,expected] of ['stump','leaf','post','home','leaf'].entries()){
  data.set('ih2:solo:unclaimed:v1:'+parcelMarks[i],'1');
  assert.equal(trailInk({...store}),expected);
 }
 sign();
 for(const id of animals){
  assert.equal(markSketch(store,readSketches(store)!,id,'lookout'),true);
  assert.equal(trailInk(store),id);
  assert.equal(markSketch(store,readSketches(store)!,id,sightings[id].site),true);
 }
 assert.equal(trailInk(store),'home');
 data.set(wildlifeKey,'broken');
 assert.equal(trailInk(store),null);
 data.set(bindingKey,'unknown');assert.equal(binding(store),null);
 assert.equal(sewLeaf(store,stitches),false);
 assert.equal(data.get(bindingKey),'unknown');
});

import {calls,woodlandCall} from '../src/audio/inkwood-calls.ts';
import {cueLane,effectChannel} from '../src/audio/world-sounds.ts';
import {AUDIO_RATE} from '../src/design/audio-sketch.ts';
test('each woodland visitor has its own quiet call away from footsteps and rewards',()=>{
 const lengths=new Set<number>();
 for(const cue of [...Object.values(calls),'scout-flight'] as const){
  const wave=woodlandCall(cue,AUDIO_RATE);
  const peak=wave.reduce((a,b)=>Math.max(a,Math.abs(b)),0);
  lengths.add(wave.length);
  assert.ok(peak>.008&&peak<.16);
  assert.ok(Math.abs(wave[0])<.001&&Math.abs(wave.at(-1)!)<.001);
  assert.equal(effectChannel(cue),'activity');
  assert.notEqual(cueLane(cue),cueLane('gather'));
  assert.notEqual(cueLane(cue),'footfall');
 }
 assert.equal(lengths.size,4);
});
