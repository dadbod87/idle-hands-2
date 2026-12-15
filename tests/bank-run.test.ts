import {test} from 'node:test';
import assert from 'node:assert/strict';
import {advanceRun,awardSeal,bankKey,duration,radius,sealState,startRun,wearSeal,type BankRun} from '../src/game/bank-run.ts';
import {lightKey} from '../src/game/moonpool.ts';

const here={x:13,y:3},safe={x:15,y:3};
function finish(r:BankRun,p=here){
 const phase=r.phase;
 for(let i=0;i<60&&r.phase===phase;i++)r=advanceRun(r,p,50);
 assert.notEqual(r.phase,phase);
 return r;
}
function turn(r:BankRun,back=true){
 const hit=finish(finish(r),safe);
 assert.equal(hit.phase,'impact');
 assert.equal(hit.dodged,true);
 assert.equal(hit.counters,r.counters);
 const open=finish(hit,safe);
 assert.equal(open.phase,'return');
 const result=finish(open,back?here:safe);
 assert.equal(result.phase,back?'counter':'recover');
 return finish(result);
}
function storage(){
 const values=new Map([[lightKey+'letter','1'],[lightKey+'mica','1']]);
 return {values,getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>{values.set(k,v);}};
}
test('aim locks at the feet, damage uses the rendered edge and stalled frames do not swallow a warning',()=>{
 const start=startRun(here);
 for(const dt of [0,-1,NaN,Infinity])assert.equal(advanceRun(start,safe,dt),start);
 const moving={...safe},locked=finish(start,moving);
 moving.x++;
 assert.deepEqual(locked.target,safe);
 assert.equal(advanceRun(locked,here,10000).age,70);
 const edge={x:safe.x+radius(locked)-.00001,y:3};
 assert.equal(finish(locked,edge).hearts,1);
 assert.equal(finish(locked,{...edge,x:edge.x+.00002}).hearts,2);
 assert.equal(advanceRun(locked,{x:6,y:3},10).phase,'left');
});
test('five misses, two hits and retreat never earn a pin or change existing keys',()=>{
 const s=storage(),start=startRun(here);
 let misses=start;
 for(let i=0;i<5;i++)misses=turn(misses,false);
 assert.equal(misses.phase,'lost');
 let hurt=start;
 for(let i=0;i<7;i++)hurt=finish(hurt);
 assert.equal(hurt.phase,'lost');
 assert.equal(hurt.hearts,0);
 for(const r of [hurt,misses,advanceRun(start,{x:19,y:3},1)]){
  assert.equal(advanceRun(r,here,70),r);
  assert.equal(awardSeal(s,r),false);
 }
 assert.equal(s.values.size,2);
});
test('three counters including a last chance win grant one pin, retained on replay',()=>{
 const won=turn(turn(turn(turn(turn(startRun(here),false),false))));
 assert.equal(won.phase,'won');
 const s=storage();
 assert.equal(awardSeal(s,won),true);
 assert.equal(sealState(s),'stored');
 assert.equal(wearSeal(s,'stored'),true);
 assert.equal(wearSeal(s,'stored'),false);
 assert.equal(awardSeal(s,won),true);
 assert.equal(sealState(s),'worn');
 assert.equal(s.values.size,3);
 const open={...startRun(here),phase:'return' as const};
 assert.equal(duration({...open,pin:true})-duration(open),350);
 assert.equal(wearSeal(s,'worn'),true);
 assert.equal(sealState(s),'stored');
});
test('a failed write can be retried and foreign or unqualified data stays intact',()=>{
 const won=turn(turn(turn(startRun(here)))),s=storage();
 assert.equal(awardSeal({...s,setItem(){throw Error('full');}},won),false);
 assert.equal(awardSeal(s,won),true);
 s.values.set(bankKey,'unknown');
 assert.equal(awardSeal(s,won),false);
 assert.equal(s.getItem(bankKey),'unknown');
 s.values.delete(lightKey+'mica');
 s.values.set(bankKey,'worn');
 assert.equal(sealState(s),null);
 assert.equal(awardSeal(s,won),false);
});
