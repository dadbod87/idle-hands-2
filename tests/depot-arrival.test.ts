import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Session} from '../src/game/session.ts';

test('Inspect after following a depot sign still opens the bin you just collected from',()=>{
 for(const local of [false,true])for(const delta of [8,16,33,50]){
  for(const direction of [1,-1]){
   const visit=new Session({version:1,room:'square',position:{x:23-2*direction,y:30}},undefined,local);
   for(const id of ['timber',direction>0?'supplies':'scrap']){
    assert.ok(visit.approach(id));
    let arrived;
    for(let i=0;i<300&&!arrived;i++){
     visit.tick(delta);
     arrived=visit.takeArrival();
    }
    assert.equal(arrived?.id,id);
    visit.lock(true);
    visit.lock(false);
    assert.equal(visit.nearby()?.id,id,`${delta} ms, ${id} at x=${visit.position.x}`);
    assert.equal(visit.snapshot().walking,false);
   }
  }
 }
});
