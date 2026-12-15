import {test} from 'node:test';
import assert from 'node:assert/strict';
import {beginBurrow,digResult,fileRootglass,hasRootglass,inStep,rootglassKey,rumble,sidestep} from '../src/game/toll-mole.ts';
import {fitLamp,lampKey,micaKey,readLamp} from '../src/game/moon-mica.ts';
import {recordParcel,parcelMarks} from '../src/game/unclaimed-parcel.ts';

test('all four digs telegraph before moving, allow diagonal escapes and end on a clean break',()=>{
 for(let seed=0;seed<4;seed++){
  let b=beginBurrow(seed);
  assert.deepEqual(bursts(b),b.row?[3,4,5]:[1,4,7]);
  for(const at of [NaN,9,-1,4,3.5])assert.equal(sidestep(b,at),null);
  const [a,,z]=b.glass;
  for(const at of [a,4,z,4]){
   assert(!rumble(b,at));
   const move=sidestep(b,at)!;
   assert.equal(move.hit,false);
   b=move.next;
   if(at!==4)assert(!inStep(b,8-at));
  }
  assert.equal(digResult(b),'won');
  assert.equal(b.hearts,2);
  assert.equal(sidestep(b,3),null);
 }
 function bursts(b:ReturnType<typeof beginBurrow>){
  return Array.from({length:9},(_,i)=>i).filter(i=>rumble(b,i));
 }
});

test('a second hit ends the dig, a miss does not break the glass, and a safe detour can run out of turns',()=>{
 let b=beginBurrow(1);
 const hit=sidestep(b,3)!;
 assert(hit.hit);assert.deepEqual(hit.next.glass,b.glass);
 assert.equal(digResult(sidestep(hit.next,4)!.next),'lost');
 for(const step of [1,2,5,4,1,2,5])b=sidestep(b,step)!.next;
 assert.equal(digResult(b),'lost');assert.equal(b.hearts,2);
});

test('only a verified local win unlocks the lamp finish, and duplicate or corrupt saves cannot add rewards',()=>{
 const data=new Map<string,string>();let writes=0;
 const store={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{writes++;data.set(k,v);}};
 const route=[0,4,8,4];
 assert(!fileRootglass(store,0,route));
 for(const mark of parcelMarks.slice(0,5))assert(recordParcel(store,mark));
 for(const path of [[1,4],route.slice(1),[...route,3],[0,8,4]])assert(!fileRootglass(store,0,path));
 data.set(micaKey,'1');
 const lamp={cut:'rootglass' as const,filigree:false},skills={making:0,gathering:0};
 assert(!fitLamp(store,skills,lamp,null));
 assert(fileRootglass(store,0,route));
 const prior=writes;
 assert(fileRootglass(store,0,route));assert.equal(writes,prior);
 assert(fitLamp(store,skills,lamp,null));assert.deepEqual(readLamp(store),lamp);
 data.set(rootglassKey,'wrong');
 assert(!hasRootglass(store));assert(!fileRootglass(store,0,route));
 assert.equal(readLamp(store),null);assert(!fitLamp(store,skills,null,'rootglass/plain'));
 assert.equal(data.get(lampKey),'rootglass/plain');
});
