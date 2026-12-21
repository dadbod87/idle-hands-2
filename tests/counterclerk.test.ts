import {test} from 'node:test';
import assert from 'node:assert/strict';
import {awardPearl,land,outcome,pearlKey,startDuel,warning,type Stone} from '../src/game/counterclerk.ts';
import {lightKey} from '../src/game/moonpool.ts';
import {fitLamp,lampKey,micaKey,readLamp} from '../src/game/moon-mica.ts';

const path:Stone[]=[0,1,2,0,1,2];
function fixture(){
 const m=new Map<string,string>();
 return {setItem:(k:string,v:string)=>{m.set(k,v);},getItem:(k:string)=>m.get(k)??null};
}
test('the two moon tides have fair routes, a decoy, a double claw and a spent leap',()=>{
 for(const reverse of [false,true]){
  let d=startDuel(reverse);
  for(const dest of path){
   const next=land(d,(reverse?2-dest:dest) as Stone)!;
   if(d.turn===1)assert.ok(warning(d)?.claws.includes(warning(d)!.moon));
   if(d.turn===3)assert.equal(warning(d)?.claws.length,2);
   if(d.turn===4)assert.equal(land(d,reverse?0:2),null);
   d=next.next;
  }
  assert.equal(d.hearts,2);assert.equal(outcome(d),'won');
  assert.equal(warning(d),null);assert.equal(land(d,1),null);
 }
});
test('three pinches end an attempt and neither early nor invalid claims unlock a pearl',()=>{
 let d=startDuel(false);
 for(const dest of [1,2,0] as const)d=land(d,dest)!.next;
 assert.equal(outcome(d),'lost');
 const s=fixture();
 assert.equal(awardPearl(s,false,path),false);
 s.setItem(micaKey,'1');s.setItem(lightKey+'letter','1');
 for(const route of [[],[1,2,0],[...path,1],[3],[-1],[.5]]){
  assert.equal(awardPearl(s,false,route as Stone[]),false);
 }
 assert.equal(s.getItem(pearlKey),null);
 s.setItem(pearlKey,'future');
 assert.equal(awardPearl(s,false,path),false);assert.equal(s.getItem(pearlKey),'future');
});
test('winning earns a reusable optional pearl setting without touching a displayed lamp',()=>{
 const s=fixture(),skill={making:0,gathering:0};
 s.setItem(micaKey,'1');s.setItem(lightKey+'letter','1');s.setItem(lampKey,'amber/plain');
 const pearl={cut:'pearl' as const,filigree:false};
 assert.equal(fitLamp(s,skill,pearl,'amber/plain'),false);
 assert.equal(awardPearl({...s,setItem(){throw Error();}},false,path),false);
 assert.ok(awardPearl(s,false,path));assert.ok(awardPearl(s,false,path));
 assert.equal(s.getItem(lampKey),'amber/plain');
 assert.ok(fitLamp(s,skill,pearl,'amber/plain'));
 assert.deepEqual(readLamp(s),pearl);
 assert.equal(fitLamp(s,skill,{...pearl,filigree:true},'pearl/plain'),false);
});

test('the tide forecast is honest through both routes, including false moonlight',()=>{
 for(const reverse of [false,true]){
  const d=startDuel(reverse);
  for(let turn=0;turn<9;turn++){
   assert.deepEqual(warning({...d,turn},1),warning({...d,turn:turn+1}));
  }
  assert.equal(warning({...d,turn:8},1),null);
  assert.equal(warning({...d,hearts:0},1),null);
 }
});

import {awardCap,capKey,capState,changeCap,lastTurn} from '../src/game/counterclerk.ts';
test('every night shift has a clean line and one pinch closes the office',()=>{
 for(const shift of [1,2] as const)for(const reverse of [false,true]){
  let d=startDuel(reverse,shift);
  assert.equal(lastTurn(d),6);
  assert.equal(outcome(land(d,warning(d)!.claws[0])!.next),'lost');
  const route=(shift===1?[0,1,2,1,0,2]:[2,0,1,2,1,0]).map(n=>(reverse?2-n:n) as Stone);
  for(const s of route)d=land(d,s)!.next;
  assert.equal(outcome(d),'won');
  const store=fixture();
  store.setItem(micaKey,'1');store.setItem(lightKey+'letter','1');
  assert.equal(awardCap(store,reverse,route,shift),false);
  assert.ok(awardPearl(store,false,path));
  assert.equal(awardCap(store,reverse,route.slice(0,-1),shift),false);
  assert.equal(awardCap(store,false,path,0),false);
  assert.ok(awardCap(store,reverse,route,shift));
  assert.equal(capState(store),'stored');
  assert.ok(changeCap(store,'stored'));
  assert.equal(changeCap(store,'stored'),false);
  assert.ok(awardCap(store,reverse,route,shift));
  assert.equal(capState(store),'worn');
  store.setItem(capKey,'future');
  assert.equal(awardCap(store,reverse,route,shift),false);
  assert.equal(store.getItem(capKey),'future');
 }
});
