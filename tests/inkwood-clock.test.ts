import {gearSound,gearCues} from '../src/audio/clock-gears.ts';
import {effectChannel} from '../src/audio/world-sounds.ts';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {clockKey,fitClock,meshed,readClock,wheels} from '../src/game/inkwood-clock.ts';
import {wildlifeKey} from '../src/game/inkwood-wildlife.ts';
import {parcelMarks} from '../src/game/unclaimed-parcel.ts';

function fixture(){
 const data=new Map<string,string>();
 const store={getItem:(key:string)=>data.get(key)??null,setItem:(k:string,v:string)=>data.set(k,v)};
 for(const id of parcelMarks.slice(0,5))data.set('ih2:solo:unclaimed:v1:'+id,'1');
 data.set(wildlifeKey,JSON.stringify({active:null,pages:['owl']}));
 return {store,data};
}
const owl={carving:'owl',inlaid:false} as const;
test('four working gear trains',()=>{
 for(const a of wheels)for(const b of wheels)assert.equal(meshed(a,b),a*b===12);
 assert.equal(meshed(1,12),false);
});
test('earned carving, complete album or Making 2 for inlay, stale writes fail',()=>{
 const {store,data}=fixture();
 assert.equal(fitClock(store,null,{...owl,carving:'fox'},40,2,6),false);
 assert.equal(fitClock(store,null,owl,0,4,4),false);
 assert.equal(fitClock(store,null,owl,0,2,6),true);
 assert.deepEqual(readClock(store),owl);
 assert.equal(fitClock(store,null,owl,0,3,4),false);
 const ornate={...owl,inlaid:true};
 assert.equal(fitClock(store,'owl/pine',ornate,29,3,4),false);
 assert.equal(fitClock(store,'owl/pine',ornate,30,4,3),true);
 assert.equal(fitClock(store,'owl/pine',null,0,0,0),false);
 assert.equal(fitClock(store,'owl/inlay',null,0,0,0),true);
 assert.equal(readClock(store),null);
 data.set(wildlifeKey,JSON.stringify({active:null,pages:['fox','owl','snail']}));
 assert.equal(fitClock(store,'stored',ornate,0,6,2),true);
 assert.equal(data.size,7);
});
test('malformed saves and unavailable storage leave the original untouched',()=>{
 const {store,data}=fixture();
 for(const value of ['future','owl/broken','fox/pine/extra','']){
  data.set(clockKey,value);assert.equal(readClock(store),null);
  assert.equal(fitClock(store,value,owl,0,3,4),false);
  assert.equal(data.get(clockKey),value);
 }
 data.delete(clockKey);
 assert.equal(fitClock({...store,setItem(){throw Error();}},null,owl,0,3,4),false);
 assert.equal(readClock({...store,getItem(){throw Error();}}),null);
});

test('gear clicks and the fitted spring obey activity levels and decay to silence',()=>{
 for(const rate of [22050,44100,48000]){
  for(const cue of gearCues){
   const wave=gearSound(cue,rate);
   assert.equal(effectChannel(cue),'activity');
   assert.ok(wave.every(n=>Number.isFinite(n)&&Math.abs(n)<.25));
   assert.ok(wave.some(n=>Math.abs(n)>.05));
   assert.equal(Math.abs(wave[0]),0);assert.equal(Math.abs(wave.at(-1)!),0);
   assert.equal(wave.length,Math.round((cue==='gear-mesh'?.46:.13)*rate));
  }
 }
});
