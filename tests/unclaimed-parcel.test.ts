import {test} from 'node:test';
import assert from 'node:assert/strict';
import {recordParcel,readParcel} from '../src/game/unclaimed-parcel.ts';
import {Session} from '../src/game/session.ts';

function post(){
 const map=new Map<string,string>();
 return {map,getItem:(key:string)=>map.get(key)??null,setItem:(key:string,value:string)=>{map.set(key,value);}};
}

test('the two field clues can be logged in either order and the receipt is permanent',()=>{
 for(const first of ['lookout','trailhead'] as const){
  const storage=post();
  assert.equal(recordParcel(storage,first),false);
  assert.equal(recordParcel(storage,'pass'),true);
  assert.equal(recordParcel(storage,first),true);
  assert.equal(recordParcel(storage,'delivered'),false);
  assert.equal(recordParcel(storage,'receipt'),false);
  assert.equal(recordParcel(storage,first==='lookout'?'trailhead':'lookout'),true);
  assert.equal(recordParcel(storage,'delivered'),true);
  assert.equal(recordParcel(storage,'receipt'),true);
  assert.equal(recordParcel(storage,'receipt'),true);
  assert.equal(storage.map.size,5);
  assert.equal(readParcel(storage)?.size,5);
 }
});
test('a failed or unknown local mark cannot be overwritten by the parcel',()=>{
 const storage=post();
 assert.equal(recordParcel({...storage,setItem(){throw Error('full');}},'pass'),false);
 assert.equal(storage.map.size,0);
 recordParcel(storage,'pass');
 const key=[...storage.map.keys()][0];
 storage.setItem(key,'future');
 assert.equal(readParcel(storage),null);
 assert.equal(recordParcel(storage,'pass'),false);
 assert.equal(storage.getItem(key),'future');
});
test('valid solo Inkwood positions resume on foot, while shared play requires the server',()=>{
 const saved={room:'trail',version:1,position:{x:9,y:22}};
 assert.deepEqual(new Session(saved,undefined,true).save(),saved);
 assert.equal(new Session(saved).room,'square');
 assert.equal(new Session({...saved,position:{x:-1,y:0}},undefined,true).room,'square');
});
