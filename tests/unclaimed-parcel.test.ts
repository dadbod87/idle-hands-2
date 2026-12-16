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

import {balanced,lead,restoreSpring,springKey,springState,SPRING} from '../src/game/willow-spring.ts';
import {freshPumpworks,PUMPWORKS_KEY} from '../src/game/pumpworks.ts';
import {PUMPWORKS_DOOR} from '../src/game/pumpworks-room.ts';
test('Willow spring remembers the survey and a permanent repair through detours and rematches',()=>{
 const s=post(),field={...freshPumpworks(),rod:'equipped',satchel:'carried',oatcake:'packed',cleared:true,reported:true};
 s.setItem(PUMPWORKS_KEY,JSON.stringify(field));
 assert.equal(lead(s),'pip');
 for(const mark of ['pass','lookout','trailhead','delivered','receipt'] as const)assert.ok(recordParcel(s,mark));
 assert.equal(lead(s),'wheel');
 assert.ok(!balanced(['left','right','left','right']));
 assert.ok(!restoreSpring(s,'flow',['bottom','left','top','right']));
 assert.equal(springState(s),'dry');
 assert.ok(restoreSpring(s,'flow',['bottom','top','right','left']));
 assert.ok(!restoreSpring(s,'flow',['top','bottom','left','right']));
 assert.equal(lead(s),'roof');
 assert.ok(!restoreSpring(s,'sail'));
 s.setItem('ih2:solo:loom:v1:shuttle:1','1');
 assert.ok(restoreSpring(s,'sail'));
 s.setItem(PUMPWORKS_KEY,JSON.stringify({...field,cleared:false,rematch:true}));
 assert.equal(lead(s),'return');
 assert.ok(!restoreSpring(s,'lantern'));
 assert.equal(springState(s),'sail');
 s.setItem(springKey,'future');
 assert.equal(lead(s),'unknown');
 assert.ok(!restoreSpring(s,'flow',['left','right','bottom','top']));
 assert.equal(s.getItem(springKey),'future');
});
test('Willow spring and hatch keep independent approaches',()=>{
 const a=new Session(undefined,[PUMPWORKS_DOOR,SPRING],true);
 for(const stop of [PUMPWORKS_DOOR,SPRING]){
  a.enter('square',stop.point);
  assert.equal(a.nearby()?.id,stop.id);
 }
});

import {ramMark,ramStart,ramStep,snag,freeRam,ramKey,type Ram} from '../src/game/hydraulic-ram.ts';
import {springKey as wellKey} from '../src/game/willow-spring.ts';
test('Hydraulic Ram needs actual side travel, accepts either hand and frees just once',()=>{
 const s=post(),p={x:39.5,y:70.15};
 let r=ramStart();
 function until(phase:Ram['phase']){
  for(let i=0;i<150&&r.phase!==phase;i++)r=ramStep(r,p,55)!;
  assert.equal(r.phase,phase);
 }
 assert.equal(ramMark(s),null);
 s.setItem(wellKey,'flow');s.setItem(wellKey+':roof','sail');
 until('paw');
 const early=snag(r,p);
 assert.equal(snag(early,p),early);
 until('run');r=snag(r,p);
 assert.equal(r.phase,'hold');
 assert.equal(ramStep(r,{...p,y:71.6},40)?.phase,'hold');
 assert.equal(ramStep({...r,ms:2440},p,51)?.phase,'slip');
 p.x+=1.42;until('pluck');
 assert.equal(freeRam(s,r),false);
 until('paw');p.x-=1.6;until('miss');p.x=r.feet.x-.94;p.y=r.feet.y;
 r=snag(r,p);
 assert.equal(r.phase,'hold');
 p.x+=1.59;until('pluck');
 assert.equal(r.caught,2);
 assert.equal(freeRam(s,r),true);assert.equal(freeRam(s,r),false);
 s.setItem(ramKey,'future');
 assert.equal(freeRam(s,r),false);assert.equal(s.getItem(ramKey),'future');
});
test('Three bumps, withdrawal and a failed save have no effect on the stall',()=>{
 const p={x:39.5,y:70.15};
 let r:Ram|null=ramStart();
 assert.equal(ramStep(r,{...p,x:48},55),null);
 let bumps=0;
 for(let i=0;i<500&&r;i++){
  bumps=r.bumps;r=ramStep(r,p,65);
 }
 assert.equal(bumps,3);assert.equal(r,null);
 const s=post();s.setItem(wellKey,'flow');s.setItem(wellKey+':roof','lantern');
 assert.equal(freeRam({...s,setItem(){throw Error('full');}},{...ramStart(),caught:2,phase:'pluck'}),false);
 assert.equal(ramMark(s),'tangled');
});

import {cupState,cupKey,tuneKey,hangChime,callIvo} from '../src/game/second-cup.ts';
import {lightKey as moonLetter} from '../src/game/moonpool.ts';
test('The second cup accepts a detour and a resting moth, keeps the chosen messenger and rejects stale edits',()=>{
 for(const via of ['bells','stamp'] as const){
  const s=post();
  assert.equal(callIvo(s,via),false);
  s.setItem(wellKey,'flow');s.setItem(wellKey+':roof','lantern');
  assert.equal(callIvo(s,via),false);
  assert.equal(hangChime(s,'','0120'),false);
  if(via==='bells')s.setItem(ramKey,'free');
  else{s.setItem(moonLetter+'letter','1');s.setItem(moonLetter+'follow','0');}
  assert.equal(callIvo(s,via),true);
  s.setItem(ramKey,'free');s.setItem(moonLetter+'letter','1');
  assert.equal(callIvo(s,via==='bells'?'stamp':'bells'),false);
  assert.equal(cupState(s)?.call,via);
  for(const bad of ['1','0123',' 121','2-12','0.03','01001'])assert.equal(hangChime(s,'',bad),false);
  assert.equal(hangChime(s,'','2021'),true);
  assert.equal(hangChime(s,'','1122'),false);
  assert.equal(hangChime(s,'2021',''),true);
  assert.equal(cupState(s)?.tune,'');
  s.setItem(tuneKey,'later');assert.equal(hangChime(s,'','0122'),false);
  assert.equal(s.getItem(tuneKey),'later');
  s.setItem(cupKey,'later');assert.equal(cupState(s),null);
 }
});
