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

import {ECHO_CLEFT,ringCleft,bellOrder} from '../src/game/unclaimed-parcel.ts';
import {earnedWorkshopPrints,setWorkshopPrint,WORKSHOP_PRINT_KEY} from '../src/game/workshop-print.ts';

test('only the mail trail offers Echo Cleft, and every bell has exactly one place in the phrase',()=>{
 const solo=new Session(null,undefined,true),shared=new Session();
 solo.enter('trail');shared.enter('trail');
 assert.ok(solo.stops.some(stop=>stop.id===ECHO_CLEFT.id));
 assert.ok(!shared.stops.some(stop=>stop.id===ECHO_CLEFT.id));
 assert.ok(solo.approach(ECHO_CLEFT.id));
 for(const a of bellOrder)for(const b of bellOrder)for(const c of bellOrder){
  const phrase=[a,b,c];
  let index=0;
  for(const note of phrase)index=ringCleft(index,note).next;
  assert.equal(index===3,phrase.join()===bellOrder.join());
 }
 assert.deepEqual(ringCleft(1,'Star'),{matched:false,next:1,solved:false});
});

test('a plate needs the signed receipt, a print needs its plate, and a new print never replaces another automatically',()=>{
 const storage=post();
 storage.setItem(WORKSHOP_PRINT_KEY,'marigold');
 const rights={marigold:true,woodland:false,pond:false};
 const wall={...storage,removeItem:(key:string)=>{storage.map.delete(key);}};
 assert.equal(recordParcel(storage,'plate'),false);
 for(const step of ['pass','trailhead','lookout','delivered','receipt'] as const)assert.ok(recordParcel(storage,step));
 assert.equal(recordParcel(storage,'print'),false);
 assert.ok(recordParcel(storage,'plate'));
 assert.equal(setWorkshopPrint(wall,'night-shift',rights),false);
 assert.ok(recordParcel(storage,'print'));
 const earned={...rights,nightShift:readParcel(storage)?.has('print')};
 assert.deepEqual(earnedWorkshopPrints(null,earned),['marigold','night-shift']);
 assert.equal(storage.getItem(WORKSHOP_PRINT_KEY),'marigold');
 assert.ok(setWorkshopPrint(wall,'night-shift',earned));
 assert.equal(storage.getItem(WORKSHOP_PRINT_KEY),'night-shift');
 assert.ok(setWorkshopPrint(wall,'marigold',earned));
});
